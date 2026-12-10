/* Customer sign-in using Supabase Auth (public anon key only). Active once SUPABASE_URL and SUPABASE_ANON_KEY are set in js/config.js. */
const BUNDLE=typeof __qs!=='undefined',go=(page,hash)=>BUNDLE?parent.postMessage({type:'nav',hash},'*'):(location.href=page),box=document.getElementById('box');
const api=(p,o={},tok)=>fetch(SUPABASE_URL+p,{...o,headers:{apikey:SUPABASE_ANON_KEY,'Content-Type':'application/json',...(tok?{Authorization:'Bearer '+tok}:{})}});
const sess=()=>{try{const s=JSON.parse(store.get('molubi-session'));return s&&s.exp>Date.now()?s:null}catch(e){return null}};
const bt=(t,f,c)=>{const b=el('button',{type:'button',class:'b '+(c||''),text:t});b.onclick=f;return b};
function view(){box.replaceChildren();
 if(!AUTH_ENABLED)return box.append(el('h1',{text:'Customer accounts'}),el('p',{text:'Sign-in is not switched on for this site. The site owner turns it on by adding the Supabase project details to js/config.js.'}));
 const s=sess();if(s)return account(s);
 const em=el('input',{type:'email',id:'em',autocomplete:'email'}),pw=el('input',{type:'password',id:'pw',autocomplete:'current-password'}),m=el('p',{role:'alert',class:'err'});
 const run=async(kind)=>{m.textContent='';m.className='err';const e=em.value.trim(),p=pw.value;if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e))return m.textContent='Enter a valid email address.';
  try{if(kind==='reset'){await api('/auth/v1/recover',{method:'POST',body:JSON.stringify({email:e})});m.className='ok';return m.textContent='If that email has an account, a reset link is on its way.'}
   if(p.length<8)return m.textContent='Use a password of at least 8 characters.';
   if(kind==='up'){const r=await api('/auth/v1/signup',{method:'POST',body:JSON.stringify({email:e,password:p})});if(!r.ok)return m.textContent='Could not create the account. It may already exist.';m.className='ok';return m.textContent='Account created. Check your email to confirm, then sign in.'}
   const r=await api('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:e,password:p})});if(!r.ok)return m.textContent='Incorrect email or password.';const d=await r.json();
   store.set('molubi-session',JSON.stringify({token:d.access_token,user:{id:d.user.id,email:d.user.email},exp:Date.now()+(d.expires_in||3600)*1000-60000}));
   if(store.get('molubi-return')==='checkout'){store.set('molubi-return','');let t='';try{t=JSON.parse(store.get('molubi-approved-'+store.get('molubi-current'))).templateId}catch(x){}return go('checkout.html','checkout-'+t)}view()}
  catch(x){m.textContent='Something went wrong. Check your connection and try again.'}};
 box.append(el('h1',{text:'Sign in'}),el('label',{for:'em'},'Email',em),el('label',{for:'pw'},'Password',pw),m,el('div',{class:'row'},bt('Sign in',()=>run('in'),'pri'),bt('Create account',()=>run('up')),bt('Forgot password',()=>run('reset'))))}
async function account(s){box.append(el('h1',{text:'Your account'}),el('p',{text:'Signed in as '+s.user.email}));const l=el('div',{},el('p',{class:'empty',text:'Loading your orders...'}));box.append(el('h2',{text:'Your orders'}),l,bt('Sign out',()=>{store.set('molubi-session','');view()}));
 try{const r=await api('/rest/v1/orders?select=id,package_id,status,deployment_status,live_url,created_at&order=created_at.desc',{},s.token);if(!r.ok)throw 0;const a=await r.json();l.replaceChildren(...(a.length?a.map(o=>el('table',{class:'sum'},el('tr',{},el('td',{text:'Order '+o.id.slice(0,8)}),el('td',{text:o.package_id+' · '+o.status})),el('tr',{},el('td',{text:'Website status'}),el('td',{text:o.deployment_status||'Awaiting payment'})),o.live_url?el('tr',{},el('td',{text:'Live address'}),el('td',{},el('a',{href:o.live_url,rel:'noopener',text:o.live_url}))):null)):[el('p',{class:'empty',text:'You have no orders yet.'})]))}catch(e){l.replaceChildren(el('p',{class:'err',text:'Could not load your orders.'}))}}
view();
