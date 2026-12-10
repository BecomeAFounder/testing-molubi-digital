const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const nv=$('#nav'),bg=$('#burger');bg.onclick=()=>bg.setAttribute('aria-expanded',nv.classList.toggle('open'));
$$('#nav a').forEach(a=>a.addEventListener('click',()=>{nv.classList.remove('open');bg.setAttribute('aria-expanded','false')}));
const grid=$('#tgrid');
TEMPLATES.forEach(t=>grid.append(el('article',{class:'tcard','data-cat':t.cat},
 el('div',{},el('div',{class:'bar'},el('i'),el('i'),el('i'),el('span',{text:'sample-'+t.id+'.example'})),el('div',{class:'shot','data-w':1280,'data-h':800,style:'aspect-ratio:1280/800'},el('iframe',{src:'preview.html?t='+t.id+'&embed=1',title:t.name+' preview',tabindex:'-1',loading:'lazy'}))),
 el('div',{class:'tb2'},el('span',{class:'tag',text:CATS[t.cat]}),el('h3',{text:t.name}),el('p',{text:t.desc}),el('ul',{class:'niches'},t.niches.map(n=>el('li',{text:n}))),el('div',{class:'acts'},el('a',{class:'btn sm alt',href:'preview.html?t='+t.id,text:'Preview'}),el('a',{class:'btn sm',href:'editor.html?t='+t.id,text:'Customise'}))))));
$$('.filters button').forEach(b=>b.onclick=()=>{$$('.filters button').forEach(x=>x.setAttribute('aria-pressed',x===b));$$('.tcard').forEach(c=>c.hidden=!(b.dataset.f==='all'||c.dataset.cat===b.dataset.f))});
const fit=s=>{const f=$('iframe',s),w=+s.dataset.w;f.style.width=w+'px';f.style.height=s.dataset.h+'px';f.style.transform='scale('+(s.clientWidth/w)+')'};
const ro=new ResizeObserver(es=>es.forEach(e=>fit(e.target)));$$('.shot').forEach(s=>ro.observe(s));
const dp=buildProject('beauty-hair-wellness'),df=$('#d-frame'),send=()=>df.contentWindow&&df.contentWindow.postMessage({type:'project',project:dp},'*');
df.addEventListener('load',send);$('#d-name').value=dp.business.name;$('#d-title').value=dp.sections[0].content.title;
$('#d-name').oninput=e=>{dp.business.name=e.target.value.slice(0,60);send()};$('#d-title').oninput=e=>{dp.sections[0].content.title=e.target.value.slice(0,100);send()};
['#9D174D','#1D4ED8','#0F766E','#B45309','#18181B'].forEach((c,i)=>{const b=el('button',{type:'button','aria-label':'Brand colour '+c,'aria-pressed':i===0,style:'background:'+c});b.onclick=()=>{$$('#d-sw button').forEach(x=>x.setAttribute('aria-pressed',x===b));dp.branding.primaryColor=c;send()};$('#d-sw').append(b)});
$$('.seg button').forEach(b=>b.onclick=()=>{$$('.seg button').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#d-wrap').style.width=b.dataset.w});
const IC={a:'M3 4h18v14H3zM8 21h8',b:'M16 18l6-6-6-6M8 6l-6 6 6 6',c:'M7 2h10v20H7zM11 18h2',d:'M12 20h9M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z',e:'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z',f:'M4 14a8 8 0 0116 0M12 14l4-5M4 19h16'};
[['a','Professional Website Designs','Nine industry-specific designs that look like real, finished websites.'],['b','No Coding Required','Edit text, images, colours and sections with simple controls.'],['c','Mobile-First Websites','Every template adapts to phones, tablets and desktops.'],['d','Easy Website Management','Update products, services and business details whenever you need.'],['e','AI-Assisted Editing','Ask for changes in plain language.',1],['f','Hosting and Management','Hosting, SSL, domain and email setup, and ongoing management are included in every package.']].forEach(([i,t,d,s])=>{
 const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.setAttribute('viewBox','0 0 24 24');const p=document.createElementNS('http://www.w3.org/2000/svg','path');p.setAttribute('d',IC[i]);sv.append(p);
 $('#why').append(el('article',{class:'card'},el('div',{class:'badge'},sv),el('h3',{},t,s?el('span',{class:'soonb',text:'Coming soon'}):null),el('p',{text:d})))});

$('#signin').hidden=!AUTH_ENABLED;$('#adminlink').hidden=AUTH_ENABLED;
PACKAGES.forEach(p=>$('#plans').append(el('article',{class:'plan'+(p.popular?' pop':'')},p.popular?el('span',{class:'pophead',text:'Most popular'}):null,el('h3',{text:p.name}),el('div',{class:'pr'},fmt(p.monthly),el('small',{text:' / month'})),el('p',{class:'setup',text:fmt(p.setup)+' once-off setup'}),el('ul',{},p.features.map(f=>el('li',{text:f}))),el('a',{class:'btn'+(p.popular?'':' alt'),href:'#templates',text:'Choose a template'}))));
