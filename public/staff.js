if(location.hash){sessionStorage.staff=location.hash.slice(1);history.replaceState(null,'','/staff')}
let s,page='Overview',timer
const pages={'Overview':'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','Customers':'M15 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M3 21q0-7 8-7t8 7','Orders':'M4 6h16v15H4zM8 9V6a4 4 0 0 1 8 0v3','Invoices':'M5 3h14v18l-4-2-3 2-3-2-4 2zM9 8h6M9 13h4','Services':'M14 4a6 6 0 0 0-6 8L2 18l4 4 6-6a6 6 0 0 0 8-7l-4 4-5-5z','Inventory':'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10','Reports':'M4 20V10M11 20V3M18 20v-7','Settings':'M3 7h7m4 0h7M3 17h13m4 0h1M10 4h4v6h-4zM16 14h4v6h-4z'}
const icon=d=>`<svg fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" viewBox="0 0 24 24"><path d="${d}"/></svg>`
$('logo').innerHTML=logo
const today=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
const btn=(name,fn,cls='light')=>`<button type="button" class="${cls}" onclick="${fn}">${name}</button>`
const table=(heads,rows)=>`<div class="scroll"><table><thead><tr>${heads.split('|').map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${rows.map(r=>'<tr>'+r.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')||'<tr><td colspan="20">No records yet.</td></tr>'}</tbody></table></div>`
const field=(k,v='',opt='',req=false)=>`<label>${esc(k)}${req?' *':''}${Array.isArray(opt)?`<select name="${esc(k)}">${opt.map(o=>`<option ${v===o?'selected':''}>${esc(o)}</option>`).join('')}</select>`:`<input name="${esc(k)}" value="${esc(v)}" ${opt} ${req?'required':''}>`}</label>`
const fields=(names,x={})=>'<div class="grid">'+names.split('|').map(k=>field(k,x[k])).join('')+'</div>'
const section=(title,body,open=false)=>`<details ${open?'open':''}><summary>${title}</summary>${body}</details>`
const form=(html,fn,label='Save')=>`<form id="edit">${html}<div class="row">${btn('Cancel','modal.close()')}<button>${label}</button></div></form>`
function editor(title,html,fn,width=850,label){
 popup(title,form(html,fn,label),width)
 $('edit').onsubmit=async e=>{
 e.preventDefault();e.submitter.disabled=true
 try{await fn(Object.fromEntries(new FormData(e.target)))}catch(err){alert(err.message)}finally{e.submitter.disabled=false}
 }
}
async function api(action,data){s=await post('/staff',{action,data,revision:s?.revision},sessionStorage.staff||'')}
async function save(action,data){
 await api(action,data);modal.close();draw();$('msg').textContent='Saved';clearTimeout(timer);timer=setTimeout(()=>$('msg').textContent='',2000)
}
async function go(p=page){
 try{await api('read');page=p;draw()}catch(e){$('main').textContent=e.message}
}
const paid=o=>o.payments.reduce((a,p)=>a+p.paid,0),balance=o=>Math.round((o.amount.Total-paid(o))*100)/100
const metric=(k,v)=>`<div class="metric"><small>${k}</small><strong>${v}</strong></div>`
const badge=v=>'<span class="badge">'+esc(v)+'</span>'
const lookup=(list,id)=>list.find(x=>x.id===id)
const orderRows=list=>table('Number|Date|Customer|Type|Status|Total|Due|',list.map(o=>[o.id,page==='Invoices'?(o.invoiceDate||o.date):o.date,esc(o.name),esc(o.kind),badge(o.stage),money(o.amount.Total),o.stage==='Cancelled'?'—':money(balance(o)),btn('Open',`order('${o.id}')`)]))
const search='<input id="query" type="search" placeholder="Search…" oninput="listing()">'
function draw(){
 $('nav').innerHTML=Object.entries(pages).map(([p,d])=>btn(icon(d)+p,`go('${p}')`,p===page?'active':'')).join('')+`<hr><a class="btn" target="_blank" rel="noopener" href="/">${icon('M4 20L20 4M6 4h14v14')}Open shop</a>`
 const live=s.orders.filter(o=>o.stage!=='Cancelled'),now=live.filter(o=>o.date===today()),low=s.products.filter(p=>p.category!=='Service'&&p.stock<=3)
 let html=`<div class="bar"><div><small>${esc(s.settings.Branch)}　/　${today()}</small><h1 style="margin:6px 0">${page}</h1></div><div class="row">${btn('Refresh','go()')}${btn('+ New sale','sale()','')}</div></div>`
 if(page==='Overview'){
 html+=`<div class="grid">${metric('Orders & sales today',money(now.reduce((a,o)=>a+o.amount.Total,0)))}${metric('Open orders',live.filter(o=>o.stage!=='Delivered').length)}${metric('Total outstanding',money(live.reduce((a,o)=>a+balance(o),0)))}${metric('Low stock',low.length)}</div>
 <div class="panel"><div class="bar"><h3>Quick actions</h3><div class="row">${btn('+ Customer','customer()')+btn('New lab order',"sale('','Order')")+btn('Book service',"sale('','Service')")+btn('Add product','product()')}</div></div></div>
 <div class="panel"><div class="bar"><h3>Recent activity</h3>${btn('All orders →',"go('Orders')",'link')}</div>${orderRows(s.orders.slice(0,8))}</div>`
 if(low.length)html+='<h3>Reorder soon</h3>'+low.map(p=>btn(esc(p.name)+' · '+p.stock,`product('${p.id}')`)).join(' ')
 }else if(page==='Settings'){
 html+=`<div class="panel"><h3>Store & invoice information</h3><form id="settings">${fields('Branch|Address|Phone|GSTIN|Email',s.settings)}<br>${field('Tax',s.settings.Tax,['None','Local','Interstate'])}<p>Prices include any configured tax. Set rates for each SKU in Inventory. Local splits tax into CGST and SGST. Interstate uses IGST.</p><button>Save settings</button></form></div>`
 }else if(page==='Reports'){
 html+=`<div class="bar">${field('From',today(),'type="date" onchange="report()"')+field('To',today(),'type="date" onchange="report()"')}${btn('Print report','printReport()')}</div><div id="report"></div>`
 }else{
 html+=`<div class="panel"><div class="bar">${search}${page==='Inventory'?btn('+ Product','product()'):page==='Customers'?btn('+ Customer','customer()'):`<select id="stage" onchange="listing()">${['All stages','Order','Lab','QC','Ready','Delivered','Cancelled','Website','Unpaid'].map(v=>'<option>'+v+'</option>').join('')}</select>`}</div><div id="list"></div></div>`
 }
 $('main').innerHTML=html
 if($('list'))listing()
 if($('report'))report()
 if($('settings'))$('settings').onsubmit=e=>{e.preventDefault();save('settings',Object.fromEntries(new FormData(e.target))).catch(e=>alert(e.message))}
}
function listing(){
 const has=(...a)=>a.join(' ').toLowerCase().includes($('query').value.toLowerCase())
 const t=$('stage')?.value
 $('list').innerHTML=page==='Customers'?table('Name|Mobile|Branch|Prescriptions|',s.customers.filter(c=>has(c.name,c.phone,c.Branch)).map(c=>[esc(c.name),esc(c.phone),esc(c.Branch),c.rx.length,btn('Profile',`profile('${c.id}')`)])):
 page==='Inventory'?table('SKU|Product|Category|Price|Tax %|Available|Shop|',s.products.filter(p=>has(p.sku,p.name,p.category,p.color)).map(p=>[esc(p.sku),esc(p.name),esc(p.category),money(p.price),p.rate,p.category==='Service'?'—':p.stock,p.online?'Listed':'Hidden',btn('Edit',`product('${p.id}')`)])):
 orderRows(s.orders.filter(o=>(page==='Orders'||(page==='Invoices'?o.stage==='Delivered':o.kind==='Service'))&&has(o.id,o.name,o.phone,o.kind,o.date)&&(t==='All stages'||o.stage===t||o.kind===t||t==='Unpaid'&&o.stage!=='Cancelled'&&balance(o)>0)))
}
function report(){
 const [a,b]=Array.from(document.querySelectorAll('main input'),i=>i.value)
 const within=d=>d>=a&&d<=b,live=s.orders.filter(o=>o.stage!=='Cancelled'),list=live.filter(o=>within(o.date))
 $('report').innerHTML=`<h3>Optical Spot · ${a} to ${b}</h3><div class="grid">${metric('Booked',money(list.reduce((v,o)=>v+o.amount.Total,0)))+metric('Payments received',money(live.flatMap(o=>o.payments).filter(p=>within(p.date)).reduce((v,p)=>v+p.paid,0)))+metric('Services',list.filter(o=>o.kind==='Service').length)}</div><div class="panel">${orderRows(list)}</div><h3>Stock today & units ordered in period</h3>`+table('SKU|Name|Ordered|Available',s.products.map(p=>[esc(p.sku),esc(p.name),list.flatMap(o=>o.lines).filter(l=>l.id===p.id).reduce((v,l)=>v+l.qty,0),p.category==='Service'?'—':p.stock]))
}
function printReport(){popup('Report',$('report').innerHTML,980);modal.querySelectorAll('td button').forEach(b=>b.remove());print()}
const number='type="number" min="0" step=".01"'
function product(id){
 const p=lookup(s.products,id)||{}
 editor(id?'Edit product':'New product',`<div class="grid">${field('Name',p.name,'',true)+field('SKU',p.sku,'',true)+field('Category',p.category,['Eyeglasses','Sunglasses','Readers','Lenses','Contact lenses','Accessories','Service'])+field('Price',p.price,number,true)+field('Stock',p.stock,'type="number" min="0"',true)+field('Tax %',p.rate||0,number+' max="100"',true)+field('Colour',p.color)+field('Shape',p.shape,['Square','Round','Cat eye',''])+field('Tint',p.hex||'#144039','type="color" style="height:45px"')+field('Shop',p.online?'Listed':'Hidden',['Hidden','Listed'])}</div><br>${field('Description',p.description)}<p>Shop illustrations depict frames. List eyewear only. For product photos put a JPG named after the SKU in the photos folder.</p>`,v=>save('product',{id,name:v.Name,sku:v.SKU,category:v.Category,price:+v.Price,stock:+v.Stock,rate:+v['Tax %'],color:v.Colour,shape:v.Shape,hex:v.Tint,online:v.Shop==='Listed'&&['Eyeglasses','Sunglasses','Readers'].includes(v.Category),description:v.Description}))
}
function customer(id,after){
 const c=lookup(s.customers,id)||{Branch:s.settings.Branch}
 editor(id?'Edit customer':'Add customer',`<div class="grid">${field('Full name',c.name,'',true)+field('Mobile',c.phone,'pattern="[0-9]{10}" placeholder="10 digits"',true)+field('Date of birth',c['Date of birth'],'type="date"')+field('Email',c.Email,'type="email"')+field('Gender',c.Gender)+field('Branch',c.Branch)}</div>`+section('Address & billing',fields('Address|City|State|PIN code|Country|GST location|GST type|GSTIN|Company',c))+section('Lifestyle & vision needs',fields('Daily wear hours|Occupation|Health history|Lifestyle needs|Devices',c)+'<hr><div class="grid">'+['Near','Intermediate','Distance'].map(k=>field(k,c[k],['','Low','Moderate','High','Critical'])).join('')+'</div>'),async v=>{
 const {'Full name':name,Mobile:phone,...rest}=v
 await save('customer',{id,name,phone,...rest});const key=id||s.customers[0].id
 after?after(key):profile(key)
 })
}
const pairs=(obj,omit=[])=>'<div class="grid">'+Object.entries(obj).filter(([k,v])=>v&&typeof v!=='object'&&!['id','customer',...omit].includes(k)).map(([k,v])=>`<div><small>${esc(k)}</small><div style="overflow-wrap:anywhere">${esc(v)}</div></div>`).join('')+'</div>'
function profile(id){
 const c=lookup(s.customers,id)
 popup(esc(c.name),`<div class="bar"><b>${esc(c.phone)}</b><div class="row">${btn('Edit',`customer('${id}')`)+btn('+ Visit log',`visit('${id}')`)+btn('+ Prescription',`consult('${id}')`)+btn('New sale',`sale('${id}')`,'')}</div></div>${section('Profile & lifestyle',pairs(c,['name','phone']))}<h3>Prescription records</h3>${table('Exam|Category|Optometrist|',c.rx.map(r=>[esc(r.Test),esc(r.Category),esc(r.Optometrist),btn('Slip',`slip('${id}','${r.id}')`)]))}<br><h3>Orders & invoices</h3>${orderRows(s.orders.filter(o=>o.customer===id))}<br><h3>Visit logs</h3>${c.logs.map(l=>section(l.date+' · '+esc(l.Purpose),pairs(l))).join('')||'No visits recorded.'}`,940)
}
function visit(id){
 editor('Visit log','<div class="grid">'+field('Consultant','','',true)+field('Source','',['Walk-in','Friends / family','Instagram','Google','YouTube','Nearby','Other'])+field('Purpose','',['Order','Enquiry','Eye test','Service'])+field('Category','',['Frames','Sunglasses','Contact lenses','Kids','Readers','Other'])+field('Conversion','',['Yes','No'])+field('Reason / remarks')+'</div>',async v=>{
 await save('logs',{customer:id,...v})
 if(v.Conversion==='Yes')sale(id,v.Purpose==='Service'?'Service':'Order');else profile(id)
 })
}
const powers=['SPH','CYL','AXIS','PD','VA']
function power(r,prefix=''){
 return '<div class="tight">'+table('Eye|Vision|'+powers.join('|'),['Right OD','Left OS'].flatMap(eye=>['DV','NV'].map(v=>[eye,v,...powers.map(k=>{
 const key=prefix+eye+' '+v+' '+k
 return r?esc(r[key]||'—'):`<input aria-label="${key}" name="${key}" maxlength="16">`
 })])))+'</div>'
}
function consult(id){
 editor('Consultation & clinical examination',`<div class="grid">${field('Optometrist','','',true)+field('Test',today(),'type="date"',true)+field('Location','',['In house','External'])+field('Type','',['Spectacle','Sunglasses','Contact lens'])+field('Category','',['Single vision','Progressive','Bifocal','Office','Other'])}</div>`+section('1 · History & clinical tests',fields('Previous lens|Period of use|Allergies|Chief complaints|Patient history|Torch test|Swinging flashlight|Distance VA R / L|Near VA R / L|Pinhole R / L|Ocular motility|Cover test|Convergence|Fogging|Duo-chrome|Working distance|Clinical notes'))+section('Old prescription',power(null,'Old ')+fields('Old right ADD|Old left ADD|Old remarks'))+section('2 · Final prescription',power()+'<br>'+fields('Right ADD|Left ADD|Total PD|Remarks'),true)+section('3 · Sign-off',fields('Recommended lens|Reviewed by|Registration number')),async v=>{
 await save('rx',{customer:id,...v});slip(id,lookup(s.customers,id).rx[0].id)
 },960,'Save & review slip')
}
const printButton=btn('Print / Save PDF','window.print()','noPrint')
function slip(id,rid){
 const c=lookup(s.customers,id),r=lookup(c.rx,rid)
 popup('Consultation slip',`<div class="bar noPrint">${btn('← Customer',`profile('${id}')`)+printButton}</div><div class="printhead">${logo}<p>${esc(s.settings.Address)}</p><h3>Consultation · ${esc(c.name)} · ${esc(r.Test)}</h3></div>${pairs(r,Object.keys(r).filter(k=>/ OD | OS /.test(k)))}<hr>${power(r)}${Object.keys(r).some(k=>k.startsWith('Old ')&&r[k])?'<h3>Previous prescription</h3>'+power(r,'Old '):''}<p>Optometrist signature ____________________</p>`,920)
}
window.addEventListener('DOMContentLoaded',()=>go())




