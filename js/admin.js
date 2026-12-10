/* Demo order dashboard: view orders, update deployment status, notes, subscription actions. No authentication in this demo. */
const BUNDLE=typeof __qs!=='undefined',go=(page,hash)=>BUNDLE?parent.postMessage({type:'nav',hash},'*'):(location.href=page),$=id=>document.getElementById(id);
const load=()=>{try{return JSON.parse(store.get('molubi-orders'))||[]}catch(e){return[]}};
let orders=load(),selId=orders[0]&&orders[0].id,msg='';
const persist=()=>{try{store.set('molubi-orders',JSON.stringify(orders))}catch(e){msg='Could not save: storage unavailable.'}};
const now=()=>new Date().toLocaleString('en-ZA'),cur=()=>orders.find(o=>o.id===selId);
const log=(o,w)=>o.audit.unshift({t:now(),who:'admin (demo)',what:w}),notify=(o,s)=>o.notifications.unshift({t:now(),to:o.customer.email,subject:s,sent:'simulated'});
const bt=(t,f,c)=>{const b=el('button',{type:'button',class:'b '+(c||''),text:t});b.onclick=f;return b};
const badge=(t,c)=>el('span',{class:'badge '+(c||''),text:t});
const kv=rows=>el('table',{class:'sum'},...rows.map(([a,b])=>el('tr',{},el('td',{text:a}),el('td',{text:b==null||b===''?'None':String(b)}))));
const pcls=s=>s==='paid'?'ok':s==='pending_payment'?'warn':'bad';
function list(){const l=$('list');l.replaceChildren(el('h2',{text:'Orders ('+orders.length+')'}));if(!orders.length)l.append(el('p',{class:'empty',text:'No orders yet. Customise a template, choose Proceed to Checkout and complete the demo payment.'}));
 orders.forEach(o=>{const b=el('button',{type:'button',class:'orow','aria-pressed':String(o.id===selId)},el('b',{text:o.id+' '}),badge(o.status.replace('_',' '),pcls(o.status)),el('div',{text:o.business.name+' · '+o.package.name}),el('small',{text:o.deployment.status||'Awaiting payment'}));b.onclick=()=>{selId=o.id;msg='';draw()};l.append(b)})}
function detail(){const d=$('detail'),o=cur();d.replaceChildren();if(!o)return;
 let snap=null;try{snap=JSON.parse(store.get(o.approvedKey))}catch(e){}
 const paid=o.status==='paid',dp=o.deployment,sub=o.subscription;
 // status panel
 const sel=el('select',{id:'st'},DEPLOY_STATUSES.map(s=>{const x=el('option',{value:s,text:s});if(s===(dp.status||DEPLOY_STATUSES[0]))x.selected=true;return x})),note=el('textarea',{rows:'2',maxlength:'400',id:'nt'}),url=el('input',{id:'lu',placeholder:'https://www.customer-domain.co.za',value:dp.liveUrl||''}),err=el('p',{class:'err',role:'alert',text:msg});
 const checks=el('div',{},...[['Domain and email setup',SETUP_CHECKS],['Quality assurance',QA_CHECKS]].map(([t,arr])=>el('div',{},el('h3',{text:t}),...arr.map(c=>{const i=el('input',{type:'checkbox'});i.checked=!!dp.checks[c];i.disabled=!paid;i.onchange=()=>{dp.checks[c]=i.checked;persist()};return el('label',{class:'chk'},i,el('span',{text:c}))}))));
 const upd=bt('Update status',()=>{if(!paid){msg='This order is not paid yet.';return draw()}const t=sel.value;
  if(t==='Published'){const miss=[...SETUP_CHECKS,...QA_CHECKS].filter(c=>!dp.checks[c]);if(miss.length){msg='Cannot publish yet. Tick all checks first. Missing: '+miss.join('; ')+'.';return draw()}if(!/^https:\/\/\S+\.\S+/.test(url.value.trim())){msg='Enter the live website address (starting with https://) before publishing.';return draw()}dp.liveUrl=url.value.trim()}
  dp.status=t;log(o,'Status changed to "'+t+'"'+(note.value.trim()?'. Note: '+note.value.trim():''));if(note.value.trim())dp.notes.unshift({t:now(),text:note.value.trim()});
  if(t==='Processing')notify(o,'Website setup started');else if(t==='Published')notify(o,'Your website is live: '+dp.liveUrl+' (includes email setup instructions)');else if(t!=='Deployment issue'&&t!=='New paid order')notify(o,'Progress update: '+t);
  msg='Status updated.';persist();draw()},'pri');upd.disabled=!paid;sel.disabled=!paid;
 d.append(el('div',{class:'card'},el('h2',{},o.id+' ',badge(o.status.replace('_',' '),pcls(o.status)),' ',badge(dp.status||'Awaiting payment',dp.status==='Published'?'ok':dp.status==='Deployment issue'?'bad':'')),
  el('label',{for:'st'},'Deployment status',sel),checks,el('label',{for:'lu'},'Live website address (needed to publish)',url),el('label',{for:'nt'},'Internal note (optional)',note),err,upd));
 d.append(el('div',{class:'card'},el('h2',{text:'Customer and business'}),kv([['Customer',o.customer.name],['Email',o.customer.email],['Phone',o.customer.phone],['Business',o.business.name],['Domain requested',o.domain+(o.domain2?' (alt: '+o.domain2+')':'')],['Custom email requested',o.customEmail],['Mailboxes requested',o.mailboxes],['Ordered',o.createdAt]])));
 d.append(el('div',{class:'card'},el('h2',{text:'Package and payment'}),kv([['Package',o.package.name+' ('+o.package.pages+' pages, '+o.package.edits+' edits/month, '+o.package.mailboxes+' mailboxes, '+o.package.support+')'],['Setup fee',fmt(o.setup)],['Monthly subscription',fmt(o.monthly)],['Due at checkout',fmt(o.dueToday)],['Payment reference',o.payment&&o.payment.ref],['Paid at',o.payment&&o.payment.paidAt],['Subscription reference',sub&&sub.ref],['Subscription status',sub&&sub.status],['Next billing',sub&&sub.nextBilling],['Failed attempts',sub&&sub.failedAttempts],['Edits used this month',paid?o.editsUsed+' of '+o.package.edits:'']])));
 // subscription actions
 if(paid){const act=el('select',{id:'sa'},['Record a failed subscription payment','Record a successful retry','Suspend after grace period','Cancel subscription','Record a website edit'].map(x=>el('option',{value:x,text:x})));
  d.append(el('div',{class:'card'},el('h2',{text:'Subscription (demo actions)'}),el('p',{class:'hint',text:'Policy: retry after day '+POLICY.retryDays.join(', ')+'; then a '+POLICY.graceDays+'-day grace period with reminders; if still unpaid the site is suspended (not deleted) and the project is kept for '+POLICY.retainDays+' days.'}),el('div',{class:'row'},act,bt('Apply',()=>{const a=act.value;
   if(a.startsWith('Record a failed')){sub.failedAttempts++;sub.status=sub.failedAttempts>POLICY.retryDays.length?'grace period ('+POLICY.graceDays+' days)':'past due, retry scheduled day '+POLICY.retryDays[sub.failedAttempts-1];notify(o,'Subscription payment failed ('+sub.failedAttempts+')')}
   else if(a.startsWith('Record a successful')){sub.failedAttempts=0;sub.status='active'}
   else if(a.startsWith('Suspend')){sub.status='suspended (site offline, project kept '+POLICY.retainDays+' days)';notify(o,'Website suspended: payment outstanding')}
   else if(a.startsWith('Cancel')){sub.status='cancelled';notify(o,'Subscription cancelled')}
   else{if(o.editsUsed>=o.package.edits){msg='Monthly edit allowance used up.';return draw()}o.editsUsed++}
   log(o,a);persist();draw()}))))}
 // website
 const pv=el('iframe',{class:'pv',title:'Approved website version',hidden:''});
 const show=bt('Preview approved version',()=>{pv.hidden=false;if(snap){BUNDLE?pv.srcdoc=previewDoc(o.templateId,'embed'):pv.src='preview.html?t='+o.templateId+'&embed=1';pv.onload=()=>pv.contentWindow.postMessage({type:'project',project:snap.project},'*')}});
 d.append(el('div',{class:'card'},el('h2',{text:'Website project'}),kv([['Template',o.templateName+' ('+o.templateId+')'],['Project ID',o.projectId],['Checkout reference',o.checkoutRef],['Approved version saved',snap?snap.approvedAt:'Missing'],['Terms accepted',o.terms.acceptedAt+' ('+o.terms.version+')']]),snap?el('div',{},show,pv,el('details',{},el('summary',{text:'Approved version data (JSON)'}),(()=>{const t=el('textarea',{class:'json',readonly:'','aria-label':'Approved version JSON'});t.value=JSON.stringify(snap.project,null,1);return t})())):el('p',{class:'err',text:'The approved version is not available in this browser.'})));
 d.append(el('div',{class:'card'},el('h2',{text:'Internal notes'}),dp.notes.length?el('ul',{class:'log'},dp.notes.map(n=>el('li',{text:n.t+': '+n.text}))):el('p',{class:'empty',text:'No notes yet. Add one when you update the status.'})));
 d.append(el('div',{class:'card'},el('h2',{text:'Emails (simulated, none are sent)'}),o.notifications.length?el('ul',{class:'log'},o.notifications.map(n=>el('li',{text:n.t+' to '+n.to+': '+n.subject}))):el('p',{class:'empty',text:'None yet.'})),el('div',{class:'card'},el('h2',{text:'Audit log'}),el('ul',{class:'log'},o.audit.map(n=>el('li',{text:n.t+' ['+n.who+'] '+n.what})))))}
function draw(){list();detail()}
let armed=false;$('clear').onclick=()=>{if(!armed){armed=true;$('clear').textContent='Click again to clear all demo orders';return}orders=[];selId=null;persist();armed=false;$('clear').textContent='Clear demo data';draw()};
$('home').onclick=e=>{e.preventDefault();go('index.html','top')};draw();
