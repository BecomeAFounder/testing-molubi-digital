// Cloudflare Worker: server-side checkout creation and PayFast ITN verification. UNTESTED against live PayFast: run in sandbox first.
import {PACKAGES,PAYFAST_HOSTS} from './config.js';
import {checkoutFields,verifySignature,ipAllowed,validateWithPayFast,money} from './payfast.js';
import {send} from './emails.js';
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{'Content-Type':'application/json'}});
const db=(env,path,o={})=>fetch(env.SUPABASE_URL+'/rest/v1/'+path,{...o,headers:{apikey:env.SUPABASE_SERVICE_KEY,Authorization:'Bearer '+env.SUPABASE_SERVICE_KEY,'Content-Type':'application/json',Prefer:'return=representation',...(o.headers||{})}});
const audit=(env,actor,action,entity,id,detail)=>db(env,'audit_logs',{method:'POST',body:JSON.stringify({actor,action,entity,entity_id:id,detail})});
async function user(req,env){const t=(req.headers.get('Authorization')||'').replace('Bearer ','');if(!t)return null;const r=await fetch(env.SUPABASE_URL+'/auth/v1/user',{headers:{apikey:env.SUPABASE_ANON_KEY,Authorization:'Bearer '+t}});return r.ok?r.json():null}
const DOMAIN=/^(?!-)[a-z0-9-]{1,63}(\.[a-z0-9-]{1,63})+$/i,EMAIL=/^[^@\s]+@[^@\s]+\.[^@\s]+$/;
async function createOrder(req,env){const u=await user(req,env);if(!u)return J({error:'Sign in required'},401);let b;try{b=await req.json()}catch(e){return J({error:'Bad request'},400)}
 const pkg=PACKAGES[b.packageId];if(!pkg)return J({error:'Unknown package'},400);const c=b.customer||{};
 if(!b.acceptedTerms||!EMAIL.test(c.email||'')||!DOMAIN.test(b.domain||'')||!EMAIL.test(b.customEmail||'')||!(b.mailboxes>=1&&b.mailboxes<=pkg.mailboxes))return J({error:'Invalid or incomplete order details'},400);
 // ownership: the approved version must belong to this user
 const v=(await (await db(env,`project_versions?id=eq.${encodeURIComponent(b.versionId)}&select=id,project_id,projects!inner(owner_id,template_id)`)).json())[0];
 if(!v||v.projects.owner_id!==u.id)return J({error:'Website version not found'},404);
 const key=req.headers.get('Idempotency-Key')||crypto.randomUUID();
 let order=(await (await db(env,`orders?idempotency_key=eq.${encodeURIComponent(key)}&owner_id=eq.${u.id}&select=*`)).json())[0];
 if(!order){const row={owner_id:u.id,project_id:v.project_id,version_id:v.id,checkout_ref:crypto.randomUUID(),idempotency_key:key,package_id:b.packageId,setup_cents:pkg.setupCents,monthly_cents:pkg.monthlyCents,due_today_cents:pkg.setupCents+pkg.monthlyCents,customer:c,business:b.business||{},domain:b.domain.toLowerCase(),custom_email:b.customEmail.toLowerCase(),mailboxes:b.mailboxes,terms_accepted_at:new Date().toISOString(),terms_version:b.termsVersion||'1',status:'pending_payment'};
  const r=await db(env,'orders',{method:'POST',body:JSON.stringify(row)});if(!r.ok)return J({error:'Could not create order'},500);order=(await r.json())[0];await audit(env,u.id,'order.created','order',order.id,{package:b.packageId})}
 if(order.status!=='pending_payment')return J({error:'Order already processed'},409);
 const d=new Date();d.setMonth(d.getMonth()+1);const host=PAYFAST_HOSTS[env.PAYFAST_MODE==='live'?'live':'sandbox'];
 const fields=checkoutFields({env,pkg,billingDate:d.toISOString().slice(0,10),order:{id:order.id,checkoutRef:order.checkout_ref,dueTodayCents:order.due_today_cents,customer:{firstName:(c.name||'').split(' ')[0],lastName:(c.name||'').split(' ').slice(1).join(' ')||'-',email:c.email}}});
 return J({action:'https://'+host+'/eng/process',fields})}
async function itn(req,env,ctx){const entries=[...new URLSearchParams(await req.text()).entries()],p=Object.fromEntries(entries),host=PAYFAST_HOSTS[env.PAYFAST_MODE==='live'?'live':'sandbox'];
 const bad=why=>{console.warn('ITN rejected:',why);return new Response('ignored',{status:200})};
 if(env.PAYFAST_SKIP_IP_CHECK!=='1'&&!ipAllowed(req.headers.get('CF-Connecting-IP')))return bad('ip');
 if(!verifySignature(entries,env.PAYFAST_PASSPHRASE))return bad('signature');
 if(p.merchant_id!==env.PAYFAST_MERCHANT_ID)return bad('merchant');
 if(!(await validateWithPayFast(entries,host)))return bad('server validation');
 const o=(await (await db(env,`orders?id=eq.${encodeURIComponent(p.m_payment_id)}&select=*`)).json())[0];if(!o)return bad('unknown order');
 const sub=(await (await db(env,`subscriptions?order_id=eq.${o.id}&select=*`)).json())[0],first=o.status==='pending_payment',pkg=PACKAGES[o.package_id];
 const expected=first?o.due_today_cents:pkg.monthlyCents;if(p.amount_gross!==money(expected))return bad('amount mismatch');
 // idempotency: pf_payment_id is UNIQUE, so a repeated notification inserts nothing and is not processed twice
 const ins=await db(env,'payments',{method:'POST',headers:{Prefer:'return=representation,resolution=ignore-duplicates'},body:JSON.stringify({order_id:o.id,pf_payment_id:p.pf_payment_id,payment_status:p.payment_status,amount_gross_cents:Math.round(parseFloat(p.amount_gross)*100),raw:p})});
 if(!ins.ok)return new Response('retry',{status:500});if(!(await ins.json()).length)return new Response('ok',{status:200});
 const who={name:o.customer.name,email:o.customer.email,ref:o.id.slice(0,8),pkg:pkg.name,domain:o.domain};
 if(p.payment_status==='COMPLETE'&&first){const d=new Date();d.setMonth(d.getMonth()+1);
  await db(env,`orders?id=eq.${o.id}&status=eq.pending_payment`,{method:'PATCH',body:JSON.stringify({status:'paid',paid_at:new Date().toISOString(),deployment_status:'New paid order'})});
  await db(env,`project_versions?id=eq.${o.version_id}`,{method:'PATCH',body:JSON.stringify({approved:true,locked:true})});
  await db(env,'subscriptions',{method:'POST',headers:{Prefer:'resolution=ignore-duplicates'},body:JSON.stringify({order_id:o.id,payfast_token:p.token||null,status:'active',next_billing_date:d.toISOString().slice(0,10)})});
  await audit(env,'payfast','payment.verified','order',o.id,{pf_payment_id:p.pf_payment_id});
  ctx.waitUntil(Promise.all([send(env,o.customer.email,'paymentConfirmation',who),send(env,env.ADMIN_EMAIL,'adminNewOrder',who)]))}
 else if(sub&&p.payment_status==='COMPLETE'){await db(env,`subscriptions?id=eq.${sub.id}`,{method:'PATCH',body:JSON.stringify({status:'active',failed_attempts:0,grace_until:null})});await audit(env,'payfast','subscription.renewed','order',o.id,{})}
 else if(sub&&p.payment_status!=='COMPLETE'){const n=sub.failed_attempts+1,g=new Date(Date.now()+14*864e5).toISOString();await db(env,`subscriptions?id=eq.${sub.id}`,{method:'PATCH',body:JSON.stringify({status:n>3?'grace':'past_due',failed_attempts:n,grace_until:n>3?g:null})});await audit(env,'payfast','subscription.payment_failed','order',o.id,{attempt:n});ctx.waitUntil(send(env,o.customer.email,'paymentFailed',who))}
 return new Response('ok',{status:200})}
export default{async fetch(req,env,ctx){const u=new URL(req.url),cors={'Access-Control-Allow-Origin':env.SITE_ORIGIN||'','Access-Control-Allow-Headers':'Authorization,Content-Type,Idempotency-Key','Access-Control-Allow-Methods':'POST,OPTIONS'};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(req.method==='POST'&&u.pathname==='/api/orders'){const r=await createOrder(req,env);return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json',...cors}})}
 if(req.method==='POST'&&u.pathname==='/api/payfast/itn')return itn(req,env,ctx);
 return new Response('Not found',{status:404})}};
