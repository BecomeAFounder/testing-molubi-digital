import {createHash} from 'node:crypto'; // enable with compatibility_flags = ["nodejs_compat"] (Web Crypto has no MD5)
import {PAYFAST_CIDRS} from './config.js';
// PHP-style urlencode (what PayFast signs): uppercase hex, spaces as +, and !'()*~ encoded.
export const enc=v=>encodeURIComponent(String(v)).replace(/[!'()*~]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase()).replace(/%20/g,'+');
// entries: [[key,value],...] IN ORDER. Checkout: skip blank values. ITN: keep every posted field except signature, in posted order.
export function sign(entries,passphrase='',skipBlank=false){
 const s=entries.filter(([k,v])=>k!=='signature'&&!(skipBlank&&(v===''||v==null))).map(([k,v])=>k+'='+enc(v)).join('&');
 return createHash('md5').update(passphrase?s+'&passphrase='+enc(passphrase):s).digest('hex')}
export function verifySignature(entries,passphrase){const got=(entries.find(([k])=>k==='signature')||[])[1]||'',want=sign(entries,passphrase,false);
 return got.length===32&&createHash('sha256').update(got).digest('hex')===createHash('sha256').update(want).digest('hex')}
const ip4=s=>s.split('.').reduce((a,o)=>(a<<8)+(+o),0)>>>0;
export function ipAllowed(ip){if(!/^\d+\.\d+\.\d+\.\d+$/.test(ip||''))return false;const n=ip4(ip);return PAYFAST_CIDRS.some(c=>{const[b,m]=c.split('/'),mask=m==='0'?0:(~0<<(32-+m))>>>0;return (n&mask)===(ip4(b)&mask)})}
export const money=cents=>(cents/100).toFixed(2);
// Build the signed fields for the PayFast checkout form (once-off setup + monthly subscription).
export function checkoutFields({env,order,pkg,billingDate}){
 const t=v=>String(v).trim().slice(0,100),f=[['merchant_id',env.PAYFAST_MERCHANT_ID],['merchant_key',env.PAYFAST_MERCHANT_KEY],['return_url',env.SITE_URL+'/checkout.html?status=success'],['cancel_url',env.SITE_URL+'/checkout.html?status=cancelled'],['notify_url',env.API_URL+'/api/payfast/itn'],
  ['name_first',t(order.customer.firstName)],['name_last',t(order.customer.lastName)],['email_address',t(order.customer.email)],['m_payment_id',order.id],
  ['amount',money(order.dueTodayCents)],['item_name','Molubi Digital '+pkg.name+' website'],['custom_str1',order.checkoutRef],
  ['subscription_type','1'],['billing_date',billingDate],['recurring_amount',money(pkg.monthlyCents)],['frequency','3'],['cycles','0']];
 // DESIGN DECISION to confirm with PayFast: initial amount = setup fee + first month; recurring starts one month later.
 f.push(['signature',sign(f,env.PAYFAST_PASSPHRASE,true)]);return f}
export async function validateWithPayFast(entries,host){const body=entries.filter(([k])=>k!=='signature').map(([k,v])=>k+'='+enc(v)).join('&');
 const r=await fetch('https://'+host+'/eng/query/validate',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body});return (await r.text()).trim()==='VALID'}
