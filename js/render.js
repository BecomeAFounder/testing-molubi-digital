/* Storage helper: localStorage when available, else shared in-memory fallback on the top window. Demo storage only. */
const store={get(k){try{const v=localStorage.getItem(k);if(v!==null)return v}catch(e){}try{const m=top.__mem;return m&&k in m?m[k]:null}catch(e){return null}},
 set(k,v){let ok=false;try{localStorage.setItem(k,v);ok=true}catch(e){if(e&&/quota/i.test(e.name+e.message))throw e}try{top.__mem=top.__mem||{};top.__mem[k]=v;ok=true}catch(e){}if(!ok)throw new Error('storage unavailable')}};
/* Safe renderer: builds DOM from validated project data using textContent only (no innerHTML, no eval). */
const SAFE_IMG=/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+\/=]+$/;
const safeImg=u=>typeof u==='string'&&u.length<2.2e6&&(SAFE_IMG.test(u)||/^assets\/[\w\-\/.]+\.(png|jpe?g|webp)$/.test(u))?u:'';
const safeUrl=u=>/^(https:\/\/|mailto:|tel:|#)/i.test(String(u||'').trim())?String(u).trim():'';
const str=(v,n=500)=>typeof v==='string'?v.slice(0,n):'';
const hex=(v,d)=>/^#[0-9a-f]{6}$/i.test(v)?v:d;
function el(t,a,...k){const e=document.createElement(t);for(const x in a||{}){if(x==='class')e.className=a[x];else if(x==='text')e.textContent=a[x];else e.setAttribute(x,a[x])}k.flat().forEach(c=>c!=null&&c!==false&&e.append(c));return e}
function clean(p){
 if(!p||typeof p!=='object')throw new Error('Invalid project');
 const b=p.business||{},br=p.branding||{},l=p.layout||{};
 const out={projectId:str(p.projectId,60),templateId:TEMPLATES.some(t=>t.id===p.templateId)?p.templateId:'',business:{},
  branding:{logo:safeImg(br.logo),primaryColor:hex(br.primaryColor,'#1D4ED8'),secondaryColor:hex(br.secondaryColor,'#2563EB'),backgroundColor:hex(br.backgroundColor,'#FFFFFF'),fontFamily:FONTS[br.fontFamily]?br.fontFamily:'Inter'},
  layout:{hero:['split','center','full'].includes(l.hero)?l.hero:'split',cards:['grid','list','menu'].includes(l.cards)?l.cards:'grid',radius:Math.min(32,Math.max(0,+l.radius||0))},sections:[]};
 ['name','description','email','phone','whatsapp','address','hours','instagram','facebook','announce','whatsappMessage'].forEach(k=>out.business[k]=str(b[k],300));
 const seen=new Set();
 (Array.isArray(p.sections)?p.sections:[]).slice(0,40).forEach((s,i)=>{
  if(!s||!TYPES[s.type])return;const c=s.content||{};
  const o={title:str(c.title,150),text:str(c.text,1500),eyebrow:str(c.eyebrow,80),cta:str(c.cta,40),img:safeImg(c.img),items:[]};
  (Array.isArray(c.items)?c.items:[]).slice(0,24).forEach(it=>o.items.push({name:str(it&&it.name,100),desc:str(it&&it.desc,400),price:str(it&&it.price,30),img:safeImg(it&&it.img)}));
  let id=/^[\w-]{1,30}$/.test(s.id)?s.id:s.type+'-'+i;while(seen.has(id))id+='x';seen.add(id);
  out.sections.push({id,type:s.type,visible:s.visible!==false,nav:str(s.nav,24),content:o})});
 return out}
function buildProject(id){const t=TEMPLATES.find(x=>x.id===id)||TEMPLATES[0];
 return clean({projectId:'demo-'+t.id,templateId:t.id,business:{name:t.biz,description:t.tag,email:'info@sample-business.example',phone:'+27 00 000 0000',whatsapp:t.wa?'27000000000':'',address:t.addr,hours:'Mon to Fri 08:00 to 17:00',announce:t.ann||''},
  branding:{primaryColor:t.p,secondaryColor:t.s,backgroundColor:t.bg,fontFamily:t.font},layout:{hero:t.hero,cards:t.cards,radius:t.r},
  sections:t.secs.map((s,i)=>({id:s.type+'-'+(i+1),type:s.type,visible:true,nav:s.nav||'',content:s.content}))})}
function art(seed,cls){const n=[...String(seed)].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7),r=i=>(n>>>(i*3))%100,ns='http://www.w3.org/2000/svg',v=document.createElementNS(ns,'svg');
 v.setAttribute('viewBox','0 0 100 70');v.setAttribute('preserveAspectRatio','xMidYMid slice');v.setAttribute('class','art '+(cls||''));v.setAttribute('role','img');v.setAttribute('aria-label','Placeholder artwork');
 const add=(t,a)=>{const e=document.createElementNS(ns,t);for(const k in a)e.setAttribute(k,a[k]);v.append(e)};
 add('rect',{width:100,height:70,style:'fill:var(--s);opacity:.35'});
 add('circle',{cx:15+r(1)*.7,cy:14+r(2)*.25,r:12+r(3)%14,style:'fill:var(--s)'});
 add('path',{d:`M0 ${46+r(4)%12} Q ${25+r(5)%20} ${30+r(6)%18} 55 ${48+r(7)%8} T 100 ${42+r(8)%14} V70 H0Z`,style:'fill:var(--p);opacity:.85'});
 add('rect',{x:10+r(9)%50,y:44+r(10)%8,width:26,height:30,rx:3,style:'fill:var(--p);opacity:.5'});
 return v}
const media=(src,seed,cls)=>{const u=safeImg(src);return u?el('img',{src:u,alt:'',class:'art '+(cls||'')}):art(seed,cls)};
const sect=(s,cls,...k)=>el('section',{class:'sec s-'+s.type+' '+(cls||''),id:s.id,'data-sid':s.id},el('div',{class:'tin'},...k));
const SEC={
 hero:(s,p)=>{const c=s.content,t=(p.sections.find(x=>x.type==='contact'&&x.visible)||p.sections.find(x=>x.visible&&x.type!=='hero')||{}).id;
  return el('section',{class:'sec hero h-'+p.layout.hero,id:s.id,'data-sid':s.id},el('div',{class:'hm'},media(c.img,s.id)),el('div',{class:'tin'},el('div',{class:'hc'},c.eyebrow?el('p',{class:'eb',text:c.eyebrow}):null,el('h1',{text:c.title}),c.text?el('p',{text:c.text}):null,c.cta&&t?el('a',{class:'tb',href:'#'+t,text:c.cta}):null,waLink(p.business)?el('a',{class:'tb wa',href:waLink(p.business),rel:'noopener',target:'_blank',text:'Chat on WhatsApp'}):null)))},
 cards:(s,p)=>sect(s,'',el('h2',{text:s.content.title}),el('div',{class:'cards c-'+p.layout.cards},s.content.items.map((it,i)=>el('article',{class:'card'},p.layout.cards==='menu'?null:media(it.img,s.id+i),el('div',{class:'cb'},el('h3',{text:it.name}),it.desc?el('p',{text:it.desc}):null,it.price?el('strong',{class:'pr',text:it.price}):null))))),
 about:s=>sect(s,'',el('div',{},el('h2',{text:s.content.title}),el('p',{text:s.content.text})),media(s.content.img,s.id)),
 steps:s=>sect(s,'',el('h2',{text:s.content.title}),el('ol',{class:'steps'},s.content.items.map(it=>el('li',{},el('h3',{text:it.name}),it.desc?el('p',{text:it.desc}):null)))),
 gallery:s=>sect(s,'',el('h2',{text:s.content.title}),el('div',{class:'gal'},s.content.items.map((it,i)=>media(it.img,s.id+'g'+i)))),
 testimonials:s=>sect(s,'',el('h2',{text:s.content.title}),el('div',{class:'quotes'},s.content.items.map(it=>el('blockquote',{},el('p',{text:'\u201C'+it.desc+'\u201D'}),el('cite',{text:it.name}))))),
 contact:(s,p)=>{const b=p.business,c=s.content,ul=el('ul',{class:'info'});
  [['Email',b.email,'mailto:'+b.email],['Phone',b.phone,'tel:'+b.phone.replace(/[^\d+]/g,'')],['Address',b.address],['Hours',b.hours],['Instagram',b.instagram,b.instagram],['Facebook',b.facebook,b.facebook]].forEach(([k,v,h])=>{if(!v)return;const u=h?safeUrl(h):'';ul.append(el('li',{},el('b',{text:k+': '}),u?el('a',{href:u,rel:'noopener',text:v}):v))});
  const wa=waLink(b),note=el('p',{class:'note',role:'status'}),f=el('form',{class:'enq'},el('label',{},'Name',el('input',{name:'n',required:'',maxlength:'80'})),el('label',{},'Email or phone',el('input',{name:'c',required:'',maxlength:'80'})),el('label',{},'Message',el('textarea',{name:'m',rows:'4',maxlength:'500'})),el('button',{class:'tb',type:'submit',text:'Send enquiry'}),note);
  f.onsubmit=e=>{e.preventDefault();note.textContent='Demonstration only: this form does not send enquiries yet.'};
  return sect(s,'',el('div',{},el('h2',{text:c.title}),c.text?el('p',{text:c.text}):null,ul,wa?el('a',{class:'tb wa',href:wa,rel:'noopener',target:'_blank',text:'Chat on WhatsApp'}):null),f)}};
const waLink=b=>{const d=String(b.whatsapp||'').replace(/\D/g,'');return d.length>=8&&d.length<=15?'https://wa.me/'+d+'?text='+encodeURIComponent((b.whatsappMessage||('Hello '+b.name+', I found your website and would like to know more.')).slice(0,300)):''};
function waIcon(){const ns='http://www.w3.org/2000/svg',v=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');v.setAttribute('viewBox','0 0 24 24');v.setAttribute('aria-hidden','true');p.setAttribute('d','M12 2a10 10 0 00-8.6 15L2 22l5.2-1.4A10 10 0 1012 2zm4.6 13.4c-.2.6-1.2 1.1-1.7 1.2-.4 0-1 .1-3.200-.8-2.700-1.100-4.400-3.800-4.500-4-.1-.2-1.100-1.400-1.100-2.700s.7-1.900.9-2.200c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.8 2c.1.200.1.300 0 .5l-.3.400-.4.500c-.1.100-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.200 1.300 2.500 1.500.3.100.5.100.7-.1l1-1.200c.2-.3.400-.2.700-.1l1.900.9c.3.100.5.200.5.300.1.100.1.700-.1 1.300z');v.append(p);return v}
function footer(p,vis){const b=p.business,w=waLink(b),links=el('ul'),info=el('ul'),li=(k,v,h)=>{if(!v)return;const u=h?safeUrl(h):'';info.append(el('li',{},el('b',{text:k+': '}),u?el('a',{href:u,rel:'noopener',text:v}):v))};
 vis.filter(s=>s.nav).forEach(s=>links.append(el('li',{},el('a',{href:'#'+s.id,text:s.nav}))));
 li('Email',b.email,'mailto:'+b.email);li('Phone',b.phone,'tel:'+b.phone.replace(/[^\d+]/g,''));li('Address',b.address);li('Hours',b.hours);li('Instagram',b.instagram,b.instagram);li('Facebook',b.facebook,b.facebook);
 if(w)info.append(el('li',{},el('b',{text:'WhatsApp: '}),el('a',{href:w,rel:'noopener',target:'_blank',text:'Send us a message'})));
 return el('footer',{class:'tfoot',id:'footer'},el('div',{class:'tin'},el('div',{class:'fgrid'},el('div',{},el('strong',{class:'fbrand',text:b.name}),el('p',{text:b.description})),links.children.length?el('div',{},el('h3',{text:'Quick links'}),links):null,el('div',{},el('h3',{text:'Contact us'}),info)),el('p',{class:'fcopy',text:'\u00A9 '+new Date().getFullYear()+' '+b.name+'. All rights reserved.'}),el('p',{class:'dim',text:'Sample content. Replace these details with your own before publishing.'})))}
function renderSite(p,root){
 root.replaceChildren();root.className='site';const b=p.business,br=p.branding,st=root.style;
 st.setProperty('--p',br.primaryColor);st.setProperty('--s',br.secondaryColor);st.setProperty('--bg',br.backgroundColor);st.setProperty('--font',FONTS[br.fontFamily]);st.setProperty('--r',p.layout.radius+'px');
 const vis=p.sections.filter(s=>s.visible),nav=el('nav',{class:'tnav','aria-label':'Site'});
 vis.filter(s=>s.nav).forEach(s=>nav.append(el('a',{href:'#'+s.id,text:s.nav})));
 const bt=el('button',{class:'tburger',type:'button','aria-label':'Menu','aria-expanded':'false',text:'\u2630'});bt.onclick=()=>bt.setAttribute('aria-expanded',nav.classList.toggle('open'));
 if(b.announce)root.append(el('div',{class:'ann',text:b.announce}));
 root.append(el('header',{class:'thead',id:'top'},el('div',{class:'tin'},el('a',{class:'tbrand',href:'#top'},br.logo?el('img',{src:br.logo,alt:''}):null,b.name),nav,bt)));
 const main=el('main');vis.forEach(s=>main.append(SEC[s.type](s,p)));
 if(!vis.length)main.append(el('p',{class:'empty',text:'All sections are hidden. Show a section to see your website.'}));
 root.append(main,footer(p,vis));const w=waLink(b);if(w)root.append(el('a',{class:'wafloat',href:w,rel:'noopener',target:'_blank','aria-label':'Chat on WhatsApp'},waIcon(),el('span',{text:'WhatsApp'})))}
