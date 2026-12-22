$('logo').innerHTML=logo
let products=[],filter='All',cart=JSON.parse(localStorage.spotBag||'{}'),settings={}
const find=id=>products.find(p=>p.id===id)
async function load(){
 const d=await (await fetch('/catalog')).json()
 products=d.products;settings=d.settings
 const p=products.find(p=>p.stock)||products[0]
 $('feature').innerHTML=p?art(p):''
 $('caption').textContent=p?p.name+' · '+p.color+' ↗':''
 $('caption').onclick=()=>p&&detail(p.id)
 $('footer').innerHTML=logo+'<span>'+[settings.Branch,settings.Address,settings.Phone].filter(Boolean).map(esc).join(' · ')+'</span>'
 render()
}
function render(){
 $('filters').innerHTML=['All',...new Set(products.map(p=>p.category))].map(f=>`<button class="${filter===f?'':'light'}" onclick="filter=this.textContent;render()">${esc(f)}</button>`).join('')
 $('products').innerHTML=products.filter(p=>(filter==='All'||p.category===filter)&&[p.name,p.sku,p.color,p.shape,p.category].join(' ').toLowerCase().includes($('search').value.trim().toLowerCase())).map(p=>`<article><button class="photo" onclick="detail('${p.id}')">${art(p)}</button><div class="bar"><strong>${esc(p.name)}</strong><b>${money(p.price)}</b></div><div class="bar"><small>${esc(p.color)} · ${esc(p.shape)}</small><button class="plain" onclick="detail('${p.id}')">${p.stock?'View ↗':'Sold out'}</button></div></article>`).join('')||'<p>No matches. Try another search or category.</p>'
 $('count').textContent=Object.keys(cart).reduce((s,k)=>s+cart[k],0)
}
function detail(id){
 const p=find(id)
 popup(esc(p.name),`${art(p)}<h3>${money(p.price)}</h3><p>${esc([p.category,p.color,p.shape].join(' · '))}</p><p>${esc(p.description)}</p><p class="muted">Frames as listed. Prescription lenses are fitted and priced separately in store.</p><button onclick="add('${id}',1)" ${(cart[id]||0)>=p.stock?'disabled':''}>${p.stock?'Add to bag':'Sold out'}</button>`)
}
function add(id,n){
 cart[id]=(cart[id]||0)+n;if(cart[id]<=0)delete cart[id]
 localStorage.spotBag=JSON.stringify(cart);render();bag()
}
function bag(){
 const ids=Object.keys(cart),valid=ids.every(id=>find(id)?.stock>=cart[id])
 popup('Your bag',ids.length?ids.map(id=>{
 const p=find(id)
 return `<div class="bar panel"><div><b>${esc(p?.name||'Unavailable')}</b><br>${p?money(p.price*cart[id]):''}</div><div class="row"><button class="light" onclick="add('${id}',-1)">−</button>${cart[id]}<button class="light" onclick="add('${id}',1)" ${cart[id]>=p?.stock||!p?'disabled':''}>+</button></div></div>`
 }).join('')+`<h3>Total　${money(ids.reduce((a,id)=>a+(find(id)?.price||0)*cart[id],0))}</h3><p>Pay at pickup · ${esc(settings.Branch)} ${esc(settings.Address)}</p>${valid?'':'<p>Reduce quantities or remove unavailable items.</p>'}<form onsubmit="checkout(event)"><div class="grid"><label>Full name<input required name="buyer" maxlength="80"></label><label>Mobile<input required name="phone" inputmode="numeric" pattern="[0-9]{10}" placeholder="10 digits"></label></div><div class="row"><button type="button" class="plain" onclick="modal.close()">Keep shopping</button><button ${valid?'':'disabled'}>Place pickup order</button></div></form>`:'<p>Your bag is empty.</p><button onclick="modal.close()">Browse eyewear</button>')
}
async function checkout(e){
 e.preventDefault();e.submitter.disabled=true
 try{
 const form=new FormData(e.target)
 const r=await post('/checkout',{data:{name:form.get('buyer'),phone:form.get('phone'),lines:Object.keys(cart).map(id=>({id,qty:cart[id],price:find(id).price}))}})
 cart={};delete localStorage.spotBag
 popup('Order confirmed',`<h3>${r.id} · ${money(r.total)}</h3><p>Show this number at ${esc(settings.Branch)} when collecting your order. Payment is due at pickup.</p><button onclick="modal.close()">Done</button>`)
 }catch(err){alert(err.message);e.submitter.disabled=false}
 await load()
}
load()
