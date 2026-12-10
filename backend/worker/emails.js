// Transactional emails via Resend (or swap in another provider). Secrets stay in Worker env, never in frontend code.
const T={
 paymentConfirmation:o=>['Payment received: order '+o.ref,`Hi ${o.name}, thank you. We received your payment for the ${o.pkg} package. We are starting your website setup now and will keep you updated.`],
 adminNewOrder:o=>['New paid order '+o.ref,`Customer: ${o.name} (${o.email}). Package: ${o.pkg}. Domain: ${o.domain}. Open the admin dashboard to start deployment.`],
 setupStarted:o=>['Your website setup has started',`Hi ${o.name}, we have started setting up your website for ${o.domain}.`],
 progress:o=>['Website progress: '+o.status,`Hi ${o.name}, your website is now at: ${o.status}.`],
 published:o=>['Your website is live',`Hi ${o.name}, your website is live at ${o.url}. Your email setup instructions: ${o.emailHelp}`],
 paymentFailed:o=>['Subscription payment failed','We could not take your monthly payment. We will retry automatically. Please make sure your payment method is up to date. Your website stays online during the grace period.'],
 cancelled:o=>['Subscription cancelled or expired','Your subscription has ended. Your website project is kept safely for a limited period so you can reactivate.']};
export async function send(env,to,kind,data){const [subject,text]=T[kind](data);
 const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:env.MAIL_FROM,to:[to],subject,text})});
 if(!r.ok)console.error('email failed',kind,r.status)}
