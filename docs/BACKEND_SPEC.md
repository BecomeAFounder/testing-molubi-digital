# Molubi Digital: checkout, payment and deployment (backend spec)

Status: the frontend demo (checkout.html, admin.html) simulates this flow in the browser. `backend/` holds the real implementation, NOT yet run against live services. Test everything in PayFast sandbox first.

## Flow
1. Editor "Proceed to Checkout": save project, create an immutable approved `project_versions` row (locked on payment), create `checkout_ref`.
2. Customer picks Starter/Business/Professional, enters details, domain, custom email, mailboxes, accepts terms and recurring billing.
3. `POST /api/orders` (Worker): checks sign-in, version ownership, validates input, takes prices from `worker/config.js` (never from the browser), creates a `pending_payment` order (idempotent via `Idempotency-Key`), returns signed PayFast form fields. Browser POSTs the form to PayFast.
4. PayFast calls `POST /api/payfast/itn`. The Worker accepts a payment ONLY after: source IP in PayFast ranges, signature valid, merchant_id matches, server-to-server validate call returns VALID, order exists, `amount_gross` equals the expected amount, and `pf_payment_id` is new (UNIQUE constraint = idempotency). The success page is never proof of payment.
5. On first COMPLETE: order -> `paid`, deployment -> "New paid order", version locked, subscription row stored (PayFast token), audit log written, emails sent to customer and to the Molubi business email. The website itself lives in the database (not email attachments).

## Amounts (decision to confirm with PayFast)
Initial charge = setup fee + first month (Starter R799+R199, Business R1,199+R399, Professional R1,699+R699); `recurring_amount` = monthly fee starting one month later (`subscription_type=1`, `frequency=3`, `cycles=0`). Confirm this matches your PayFast subscription configuration.

## Order and deployment states
Order: pending_payment -> paid | payment_failed | cancelled.
Deployment: New paid order, Processing, Domain registration, Email configuration, Website deployment, Quality assurance, Published, Deployment issue.
"Published" requires: domain availability checked and registered in the customer's name, DNS records, mailboxes, desktop and mobile checks, contact form, WhatsApp links, navigation and SSL tested, and a live https address. Enforce in an admin-only RPC/trigger as well as the UI.

## Subscriptions
Failed payment: retry after day 1, 3, 7 (PayFast retry plus our reminders), then a 14-day grace period with emails, then suspend the site (offline) while keeping the project and versions for 90 days. Never delete on failure. Package limits (pages, edits per month, mailboxes, support) come from `PACKAGES` and are checked server-side.

## Emails
Payment confirmation, setup started, progress updates, published (live URL and mailbox instructions), subscription payment failed, cancelled or expired, and an internal new-paid-order alert.

## Security and POPIA
Secrets only in Worker secrets. Row level security separates customers from each other and from payment records; only the service role writes payments, subscriptions and audit logs. No card data is ever stored (PayFast handles cards). Audit log for payments, deployment and admin actions. Backups: enable Supabase point-in-time backups and export locked versions. Collect only needed personal data, record terms acceptance, provide privacy policy, retention and deletion on request. Admin accounts need MFA.

## Go-live checklist
Sandbox end-to-end test; confirm PayFast IP list and subscription behaviour; set live merchant credentials; add admin RPC for publish rule; build the admin UI on real data; real Terms and Privacy Policy; test failed-payment and cancellation paths.
