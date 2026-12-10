/* Packages and settings. Keep prices in sync with backend/worker/config.js (the server's prices are the ones charged). */
/* Fill these in at deployment. The Supabase anon key is public by design; never put secret keys here. */
const SUPABASE_URL='',SUPABASE_ANON_KEY='',API_URL='';
const AUTH_ENABLED=!!(SUPABASE_URL&&SUPABASE_ANON_KEY),LIVE_PAYMENTS=AUTH_ENABLED&&!!API_URL;
const PACKAGES=[
 {id:'starter',name:'Starter',setup:799,monthly:199,pages:5,edits:1,mailboxes:1,support:'Standard support',features:['Domain registration, first year','1 custom email mailbox','Domain and email setup','Website template licence','Up to 5 pages','Hosting and SSL','1 editing request monthly']},
 {id:'business',name:'Business',popular:true,setup:1199,monthly:399,pages:8,edits:3,mailboxes:2,support:'Standard support',features:['Domain registration, first year','2 custom email mailboxes','Domain and email setup','Premium website template licence','Up to 8 pages','Hosting and SSL','3 editing requests monthly','Product and service catalogue','WhatsApp and contact forms']},
 {id:'professional',name:'Professional',setup:1699,monthly:699,pages:12,edits:6,mailboxes:5,support:'Priority support',features:['Domain registration, first year','5 custom email mailboxes','Domain and email setup','Premium website template licence','Up to 12 pages','Hosting and SSL','6 editing requests monthly','Product and service catalogue','WhatsApp and contact forms','Priority support','Basic performance reporting']}];
const DEPLOY_STATUSES=['New paid order','Processing','Domain registration','Email configuration','Website deployment','Quality assurance','Published','Deployment issue'];
const SETUP_CHECKS=['Domain availability checked and registered in the customer\'s name','DNS records added','Mailboxes created'];
const QA_CHECKS=['Desktop layout checked','Mobile layout checked','Contact form tested','WhatsApp links tested','Navigation tested','SSL certificate active'];
const POLICY={retryDays:[1,3,7],graceDays:14,retainDays:90};
const fmt=n=>'R'+Number(n).toLocaleString('en-US');
