-- Molubi Digital database. Run in the Supabase SQL editor. Customers and payments are separated by row level security.
create table profiles(id uuid primary key references auth.users on delete cascade,role text not null default 'customer' check(role in('customer','admin')),full_name text,created_at timestamptz default now());
create table projects(id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users,template_id text not null,name text,data jsonb not null,edits_used int not null default 0,created_at timestamptz default now(),updated_at timestamptz default now());
create table project_versions(id uuid primary key default gen_random_uuid(),project_id uuid not null references projects on delete cascade,data jsonb not null,approved boolean not null default false,locked boolean not null default false,created_at timestamptz default now());
create table orders(id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users,project_id uuid not null references projects,version_id uuid not null references project_versions,checkout_ref text unique not null,idempotency_key text not null,package_id text not null,setup_cents int not null,monthly_cents int not null,due_today_cents int not null,customer jsonb not null,business jsonb not null,domain text not null,custom_email text not null,mailboxes int not null,terms_accepted_at timestamptz not null,terms_version text not null,
 status text not null default 'pending_payment' check(status in('pending_payment','paid','payment_failed','cancelled')),
 deployment_status text check(deployment_status in('New paid order','Processing','Domain registration','Email configuration','Website deployment','Quality assurance','Published','Deployment issue')),live_url text,checks jsonb not null default '{}',created_at timestamptz default now(),paid_at timestamptz,unique(owner_id,idempotency_key));
create table payments(id uuid primary key default gen_random_uuid(),order_id uuid not null references orders,pf_payment_id text unique not null,payment_status text not null,amount_gross_cents int not null,raw jsonb not null,created_at timestamptz default now()); -- never any card data
create table subscriptions(id uuid primary key default gen_random_uuid(),order_id uuid unique not null references orders,payfast_token text,status text not null default 'active',failed_attempts int not null default 0,next_billing_date date,grace_until timestamptz,suspended_at timestamptz,cancelled_at timestamptz);
create table order_notes(id uuid primary key default gen_random_uuid(),order_id uuid not null references orders,author uuid references auth.users,note text not null,created_at timestamptz default now());
create table audit_logs(id bigserial primary key,actor text,action text not null,entity text,entity_id uuid,detail jsonb,created_at timestamptz default now());
create function is_admin() returns boolean language sql security definer stable as $$select exists(select 1 from profiles where id=auth.uid() and role='admin')$$;
-- Locked (approved) versions are immutable.
create function block_locked() returns trigger language plpgsql as $$begin if old.locked and (new.data is distinct from old.data) then raise exception 'approved version is locked';end if;return new;end$$;
create trigger lock_versions before update on project_versions for each row execute function block_locked();
alter table profiles enable row level security;alter table projects enable row level security;alter table project_versions enable row level security;alter table orders enable row level security;alter table payments enable row level security;alter table subscriptions enable row level security;alter table order_notes enable row level security;alter table audit_logs enable row level security;
create policy own_profile on profiles for select using(id=auth.uid() or is_admin());
create policy own_projects on projects for all using(owner_id=auth.uid() or is_admin()) with check(owner_id=auth.uid());
create policy own_versions on project_versions for select using(exists(select 1 from projects p where p.id=project_id and (p.owner_id=auth.uid() or is_admin())));
create policy own_versions_ins on project_versions for insert with check(exists(select 1 from projects p where p.id=project_id and p.owner_id=auth.uid()));
create policy own_orders on orders for select using(owner_id=auth.uid() or is_admin());
create policy admin_orders_upd on orders for update using(is_admin()) with check(is_admin());
create policy own_subs on subscriptions for select using(exists(select 1 from orders o where o.id=order_id and (o.owner_id=auth.uid() or is_admin())));
create policy admin_payments on payments for select using(is_admin());
create policy admin_notes on order_notes for all using(is_admin()) with check(is_admin());
create policy admin_audit on audit_logs for select using(is_admin());
-- No insert/update policies exist for payments, subscriptions or audit_logs: only the Worker (service role key) can write them.
-- Enforce the publish rule in the database too: do this in an admin RPC or trigger that requires all checks and an https live_url before deployment_status='Published'.
