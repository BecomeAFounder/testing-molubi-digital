/* Editor: edits one structured project object; the preview iframe re-renders it via postMessage. Demo storage = localStorage (not secure). */
const $=id=>document.getElementById(id);
const q=new URLSearchParams(location.search),tid=TEMPLATES.some(x=>x.id===q.get('t'))?q.get('t'):TEMPLATES[0].id,KEY='molubi-demo-'+tid;
let P;try{P=clean(JSON.parse(store.get(KEY)))}catch(e){P=buildProject(tid)}
let hist=[JSON.stringify(P)],hi=0,sel=P.sections[0]?P.sections[0].id:'',tab='sec',pv=false;
const frame=$('frame'),cur=()=>P.sections.find(s=>s.id===sel);
const FIELDS={hero:[['eyebrow','Small line above the headline'],['title','Headline'],['text','Description',1],['cta','Button text']],cards:[['title','Section heading']],about:[['title','Heading'],['text','Your story',1]],steps:[['title','Heading']],gallery:[['title','Heading']],testimonials:[['title','Heading']],contact:[['title','Heading'],['text','Short introduction',1]]};
const ITEM={cards:[['name','Name'],['desc','Description',1],['price','Price (for example R250)']],steps:[['name','Step title'],['desc','Details',1]],testimonials:[['name','Customer name'],['desc','What they said',1]],gallery:[]};
const ILAB={cards:'Item',steps:'Step',testimonials:'Review',gallery:'Photo'},ADD={cards:'Add another item',steps:'Add a step',testimonials:'Add a review',gallery:'Add a photo'};
const HELP={hero:'The first thing visitors see at the top of your website.',cards:'List what you sell or offer. Click an item to open and edit it.',about:'Tell visitors who you are.',steps:'Explain how it works, step by step.',gallery:'Show photos of your work, products or place.',testimonials:'Show what customers say about you.',contact:'Visitors contact you here. Your contact details are set in the "Whole website" tab.'};
function status(m,c){const s=$('status');s.textContent=m;s.title=m;s.className='st '+(c||'')}
const send=()=>frame.contentWindow&&frame.contentWindow.postMessage({type:'project',project:P,sel:pv?'':sel},'*');
function save(){try{store.set(KEY,JSON.stringify(P));status('All changes saved (in this browser)','ok')}catch(e){status('Not saved: browser storage is full. Use a smaller image.','err')}}
function commit(){const j=JSON.stringify(P);if(j===hist[hi])return;hist=hist.slice(0,hi+1).concat(j).slice(-100);hi=hist.length-1;save();btns()}
const live=()=>{send();status('Unsaved changes','warn')};
const btns=()=>{$('undo').disabled=hi<1;$('redo').disabled=hi>=hist.length-1};
function restore(i){hi=i;P=clean(JSON.parse(hist[hi]));if(!cur())sel=P.sections[0]?P.sections[0].id:'';save();all()}
function all(){left();right();send();btns();$('bname').value=P.business.name}
const btn=(t,f,c)=>{const b=el('button',{type:'button',class:'b '+(c||''),text:t});b.onclick=f;return b};
function field(label,val,set,o={}){const id='f'+Math.random().toString(36).slice(2,8),i=el(o.multi?'textarea':'input',{id,type:o.type||'text'}),msg=el('span',{class:'msg','aria-live':'polite'});if(o.multi)i.rows=3;i.value=val;
 i.addEventListener('input',()=>{const m=o.v&&i.value?o.v(i.value):'';msg.textContent=m;if(m)return;set(i.value);live()});i.addEventListener('change',()=>{if(!msg.textContent)commit()});
 return el('div',{class:'fld'},el('label',{for:id,text:label}),o.hint?el('span',{class:'hint',text:o.hint}):null,i,msg)}
function pick(cb){const i=el('input',{type:'file',accept:'image/png,image/jpeg,image/webp'});i.onchange=()=>{const f=i.files[0];if(!f)return;if(!/^image\/(png|jpeg|webp)$/.test(f.type))return status('Only PNG, JPEG or WebP images are allowed.','err');if(f.size>1.5e6)return status('Image is larger than 1.5 MB. Choose a smaller file.','err');const r=new FileReader();r.onload=()=>{const u=safeImg(r.result);if(!u)return status('That file is not a valid image.','err');cb(u);commit();all()};r.readAsDataURL(f)};i.click()}
function imgField(o,key,label){const u=safeImg(o[key]);return el('div',{class:'fld'},el('span',{class:'lbl',text:label}),u?el('img',{class:'thumb',src:u,alt:''}):el('div',{class:'thumb ph',text:'Placeholder picture'}),el('div',{class:'row'},btn(u?'Replace picture':'Upload picture',()=>pick(v=>o[key]=v)),u?btn('Remove',()=>{o[key]='';commit();all()},'danger'):null))}
function select(label,opts,val,set){const s=el('select');Object.entries(opts).forEach(([k,v])=>{const o=el('option',{value:k,text:v});if(k===val)o.selected=true;s.append(o)});s.onchange=()=>{set(s.value);commit();send()};return el('div',{class:'fld'},el('label',{},label,s))}
function ask(msg,fn){const d=el('div',{class:'dlg',role:'alertdialog','aria-modal':'true','aria-label':msg}),row=el('div',{class:'row'}),yes=btn('Confirm',()=>{d.remove();fn()},'pri');row.append(btn('Cancel',()=>d.remove()),yes);d.append(el('div',{class:'dbox'},el('p',{text:msg}),row));d.addEventListener('keydown',x=>{if(x.key==='Escape')d.remove()});document.body.append(d);yes.focus()}
function secTab(r){const s=cur();if(!s)return r.append(el('p',{class:'empty',text:'Nothing selected. Click a section in your website or in the list on the left, or add a new section.'}));const c=s.content;
 r.append(el('h2',{text:'Editing: '+TYPES[s.type]}),el('p',{class:'help',text:HELP[s.type]}));
 (FIELDS[s.type]||[]).forEach(([k,l,m])=>r.append(field(l,c[k],v=>c[k]=v,{multi:m})));
 if(s.type==='hero'||s.type==='about')r.append(imgField(c,'img','Picture'));
 if(ITEM[s.type]){c.items.forEach((it,i)=>{const d=el('details',{class:'item'},el('summary',{text:ILAB[s.type]+' '+(i+1)+(it.name?': '+it.name.slice(0,24):'')}));d.open=c.items.length<=3||i===0;ITEM[s.type].forEach(([k,l,m])=>d.append(field(l,it[k],v=>it[k]=v,{multi:m})));if(s.type==='cards'||s.type==='gallery')d.append(imgField(it,'img','Picture'));d.append(btn('Delete this '+ILAB[s.type].toLowerCase(),()=>ask('Delete this '+ILAB[s.type].toLowerCase()+'?',()=>{c.items.splice(i,1);commit();all()}),'danger'));r.append(d)});
  if(!c.items.length)r.append(el('p',{class:'empty',text:'Nothing here yet. Add the first one.'}));
  r.append(btn(ADD[s.type],()=>{if(c.items.length>=24)return status('Maximum 24 items per section.','err');c.items.push({name:'New item',desc:'',price:'',img:''});commit();all()},'pri'))}
 r.append(el('details',{class:'grp'},el('summary',{text:'Menu settings'}),field('Name in the top menu',s.nav,v=>s.nav=v.slice(0,24),{hint:'Leave blank to keep this section out of the menu.'})))}
const vEmail=v=>/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)?'':'Enter a valid email address.',vPhone=v=>/^[+\d][\d\s()-]{6,}$/.test(v)?'':'Enter a valid phone number.',vWa=v=>/^\d{8,15}$/.test(v.replace(/\D/g,''))?'':'Enter 8 to 15 digits, including the country code.',vUrl=v=>/^https:\/\/\S+$/i.test(v)?'':'Links must start with https://';
const grp=(t,o,...k)=>{const d=el('details',{class:'grp'},el('summary',{text:t}),...k);d.open=!!o;return d};
function siteTab(r){const b=P.business,br=P.branding,l=P.layout,F=(k,lb,v,m,hint)=>field(lb,b[k],x=>{b[k]=x;if(k==='name')$('bname').value=x},{v,multi:m,hint});
 r.append(el('p',{class:'help',text:'These details appear across your whole website.'}),
  grp('Business name and contact',1,F('name','Business name'),F('description','Short description',0,1),F('email','Email',vEmail),F('phone','Telephone',vPhone),F('address','Address'),F('hours','Opening hours'),F('announce','Announcement bar (top of page)',0,0,'Leave blank for none.')),
  grp('WhatsApp',1,F('whatsapp','WhatsApp number',vWa,0,'Include the country code, for example 27821234567. This is a sample number: replace it with yours.'),F('whatsappMessage','Message customers start with',0,1,'Leave blank to use a friendly default.')),
  grp('Social media',0,F('instagram','Instagram link',vUrl),F('facebook','Facebook link',vUrl)),
  grp('Colours and fonts',0,...[['primaryColor','Main colour'],['secondaryColor','Accent colour'],['backgroundColor','Page background']].map(([k,lb])=>field(lb,br[k],x=>br[k]=x,{type:'color'})),select('Font style',Object.fromEntries(Object.keys(FONTS).map(k=>[k,k])),br.fontFamily,v=>br.fontFamily=v)),
  grp('Layout style',0,select('Top banner layout',{split:'Picture beside text',center:'Centred text',full:'Full-width picture'},l.hero,v=>l.hero=v),select('Product list layout',{grid:'Cards',list:'List',menu:'Menu with prices'},l.cards,v=>l.cards=v),(()=>{const g=field('Rounded corners',l.radius,v=>l.radius=Math.min(32,Math.max(0,+v||0)),{type:'range'}),i=g.querySelector('input');i.min=0;i.max=32;return g})()),
  grp('Logo',0,imgField(br,'logo','Your logo (optional)')),
  btn('Start over with the original template',()=>ask('Reset all changes to the original template?',()=>{P=buildProject(tid);commit();sel=P.sections[0].id;all()}),'danger'))}
function right(){const r=$('right');r.replaceChildren();const t=el('div',{class:'tabs',role:'tablist'});[['sec','This section'],['site','Whole website']].forEach(([k,l])=>{const b=btn(l,()=>{tab=k;right()},tab===k?'on':'');b.setAttribute('role','tab');b.setAttribute('aria-selected',tab===k);t.append(b)});r.append(t);tab==='site'?siteTab(r):secTab(r);r.scrollTop=0}
const nid=t=>t+'-'+Math.random().toString(36).slice(2,6);
function move(i,d){const a=P.sections,j=i+d;[a[i],a[j]]=[a[j],a[i]];commit();all()}
function left(){const l=$('left');l.replaceChildren(el('h2',{text:'Your sections'}),el('p',{class:'help',text:'Click a section to edit it.'}));const ul=el('ul',{class:'slist'});
 P.sections.forEach((s,i)=>{const li=el('li',{class:(s.id===sel?'on ':'')+(s.visible?'':'off')}),m=el('button',{type:'button',class:'rowbtn'},el('strong',{text:TYPES[s.type]+(s.visible?'':' (hidden)')}),el('small',{text:s.content.title||''}));m.onclick=()=>{sel=s.id;tab='sec';all()};m.setAttribute('aria-current',s.id===sel);
  const a=el('div',{class:'acts'});[['Up','Move up',()=>move(i,-1),i===0],['Down','Move down',()=>move(i,1),i===P.sections.length-1],[s.visible?'Hide':'Show',(s.visible?'Hide':'Show')+' section',()=>{s.visible=!s.visible;commit();all()}],['Duplicate','Duplicate section',()=>{const c=clean({sections:[s]}).sections[0];c.id=nid(s.type);P.sections.splice(i+1,0,c);sel=c.id;commit();all()}],['Delete','Remove section',()=>ask('Delete this section?',()=>{P.sections.splice(i,1);if(sel===s.id)sel=P.sections[0]?P.sections[0].id:'';commit();all()})]].forEach(([t,lb,f,d])=>{const b=btn(t,f,'');b.className='mini';b.setAttribute('aria-label',lb);b.title=lb;b.disabled=!!d;a.append(b)});
  li.append(m,a);ul.append(li)});
 l.append(ul);if(!P.sections.length)l.append(el('p',{class:'empty',text:'No sections yet. Add one below.'}));
 const sl=el('select',{id:'addsel','aria-label':'Section type'});Object.entries(TYPES).forEach(([k,v])=>sl.append(el('option',{value:k,text:v})));
 l.append(el('h2',{text:'Add a new section'}),sl,el('div',{style:'margin-top:8px'},btn('Add section',()=>{if(P.sections.length>=40)return status('Maximum 40 sections.','err');const d=DEF[sl.value](),s=clean({sections:[{id:nid(d.type),type:d.type,visible:true,nav:d.nav||'',content:d.content}]}).sections[0];P.sections.push(s);sel=s.id;tab='sec';commit();all()},'pri')))}
$('bname').addEventListener('input',e=>{P.business.name=e.target.value.slice(0,60);live()});$('bname').addEventListener('change',()=>{commit()});
$('undo').onclick=()=>hi>0&&restore(hi-1);$('redo').onclick=()=>hi<hist.length-1&&restore(hi+1);
$('tipx').onclick=()=>$('tip').hidden=true;
document.querySelectorAll('[data-w]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-w]').forEach(x=>x.classList.toggle('on',x===b));$('fw').style.width=b.dataset.w});
$('pv').onclick=()=>{pv=!pv;document.body.classList.toggle('pv',pv);$('pv').textContent=pv?'Exit preview':'Preview';$('pv').classList.toggle('on',pv);send()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&pv)$('pv').click();if((e.ctrlKey||e.metaKey)&&!/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)){if(e.key==='z'){e.preventDefault();$('undo').click()}if(e.key==='y'){e.preventDefault();$('redo').click()}}});
addEventListener('message',e=>{if(e.source!==frame.contentWindow)return;const d=e.data;if(d&&d.type==='select'&&typeof d.id==='string'&&P.sections.some(s=>s.id===d.id)){sel=d.id;tab='sec';left();right();send()}});
frame.addEventListener('load',send);frame.src='preview.html?embed=1&edit=1&t='+tid;all();status('Ready. Changes are saved in this browser only (demo).');

const BUNDLE=typeof __qs!=='undefined';
$('co').onclick=()=>{if(!P.sections.some(s=>s.visible))return status('Show at least one section before checkout.','err');
 if(!/^PRJ-/.test(P.projectId))P.projectId='PRJ-'+Math.random().toString(36).slice(2,10).toUpperCase();commit();save();
 const ref='MD-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).slice(2,6).toUpperCase();
 const snap={ref,projectId:P.projectId,templateId:tid,approvedAt:new Date().toISOString(),project:JSON.parse(JSON.stringify(P))};
 try{store.set('molubi-approved-'+ref,JSON.stringify(snap));store.set('molubi-current',ref)}catch(x){return status('Could not save the approved version: browser storage is full. Remove large images and try again.','err')}
 BUNDLE?parent.postMessage({type:'nav',hash:'checkout-'+tid},'*'):(location.href='checkout.html')};
