let lines=[]
const methods=['Cash','UPI','Card','Bank transfer']
function sale(id='',kind='Invoice'){
 lines=[]
 editor('New sale',`<div class="bar"><label>Customer<select required name="customer" id="buyer" onchange="rxOptions()"><option value="">Select customer</option>${s.customers.map(c=>`<option value="${c.id}" ${c.id===id?'selected':''}>${esc(c.name)} · ${esc(c.phone)}</option>`).join('')}</select></label>${btn('+ New customer',`customer(null,key=>sale(key,'${kind}'))`)}${field('Type',kind,['Invoice','Order','Service'])}</div><br>
 <div class="grid"><label>Prescription<select id="rx" name="rx"></select></label>${field('Order type','',['Products','Frame & lenses','Lens only','Repair','Other'])+field('Expected delivery','','type="date"')}</div>
 <hr><div class="row"><input type="search" style="flex:1;min-width:155px" placeholder="Find SKU or product" oninput="options(this.value)"><select id="sku" style="flex:2;min-width:180px"></select>${btn('+ Add','addLine()','')}</div><div id="lines"></div>
 ${section('Frame, lens & fitting details',fields('Prescription source|Verification outcome|Previous complaints|Rim type|Material|Shape|Devices|Lens name|Lens brand|Index|Coating|Add-on|Photochromic|A size|B size|DBL|ED|Fit height|LPD|RPD|Vertex distance|Pantoscopic tilt|Reading distance|Temple length'))}
 ${section('Lab & consultant',fields('Lab|Salesperson|Instructions|Service description'))}
 <div class="grid">${field('Discount',0,number)+field('Tax',s.settings.Tax,['None','Local','Interstate'])+field('Paid',0,number)+field('Method','',methods)}</div>
 <div id="due"></div>${btn('Set paid in full','full()')} <small>Enter an advance or leave paid at zero for credit. Add lenses as separate items.</small>`,async v=>{
 const {customer,rx,Type,Discount,Tax,Paid,Method,...details}=v
 await save('sale',{customer,rx,kind:Type,lines,details,discount:+Discount,tax:Tax,paid:+Paid,method:Method})
 order(s.orders[0].id)
 },980,'Save sale')
 options(kind==='Service'?'Service':'');rxOptions();lineTable()
 $('edit').oninput=calc
}
function options(q){
 $('sku').innerHTML=s.products.filter(p=>(p.stock||p.category==='Service')&&[p.sku,p.name,p.category].join(' ').toLowerCase().includes(q.toLowerCase())).map(p=>`<option value="${p.id}">${esc(p.sku+' · '+p.name)} · ${money(p.price)}</option>`).join('')
}
function rxOptions(){
 $('rx').innerHTML='<option value="">No prescription</option>'+(lookup(s.customers,$('buyer').value)?.rx||[]).map(r=>`<option value="${r.id}">${esc(r.Test+' · '+r.Category)}</option>`).join('')
}
function addLine(){
 const id=$('sku').value;if(!id)return
 const l=lookup(lines,id)
 if(l)l.qty++;else lines.push({id,qty:1})
 lineTable()
}
const priced=()=>lines.map(l=>({...lookup(s.products,l.id),qty:l.qty}))
function lineTable(){
 $('lines').innerHTML=table('Item|Unit price|Qty|Rate %|',priced().map((l,i)=>[esc(l.name),money(l.price),`<input style="width:85px" type="number" min="1" max="999" required value="${l.qty}" oninput="lines[${i}].qty=+this.value">`,l.rate,btn('Remove',`lines.splice(${i},1);lineTable()`,'plain danger')]))
 calc()
}
function calc(){
 const f=$('edit').elements,a=totals(priced(),+f.Discount.value,f.Tax.value)
 $('due').innerHTML=`<div class="bar">${Object.entries(a).map(([k,v])=>'<span>'+k+'　<b>'+money(v)+'</b></span>').join('')}<b>Due　${money(a.Total-f.Paid.value)}</b></div>`
 return a.Total
}
function full(){$('edit').elements.Paid.value=calc();calc()}
async function change(action,id,extra={}){
 try{await save(action,{id,...extra});order(id)}catch(e){alert(e.message)}
}
function order(id){
 const o=lookup(s.orders,id),done=o.stage==='Delivered',cancel=o.stage==='Cancelled',next={Order:'Send to lab',Lab:'Move to QC',QC:'Mark ready',Ready:'Deliver & invoice'}[o.stage]
 popup(id+' · '+esc(o.name),`<div class="bar">${badge(o.stage)}<div class="row">${btn(done?'Invoice':'Customer copy',`copyOrder('${id}',false)`)+btn('Lab copy',`copyOrder('${id}',true)`)}</div></div>
 <p>${esc(o.phone)} · ${esc(o.kind)} · ${o.date}</p>${items(o)}<div id="due" class="bar"><b>Total ${money(o.amount.Total)}</b><span>Paid ${money(paid(o))}</span><b>${cancel?'Cancelled':'Balance '+money(balance(o))}</b></div>
 ${pairs(o.details)}
 ${o.payments.map(p=>`<p>${p.date} · ${esc(p.method)} · ${money(p.paid)}</p>`).join('')}
 ${!cancel&&balance(o)>0?`<form class="row panel" onsubmit="event.preventDefault();change('payment','${id}',{paid:+this.elements.Amount.value,method:this.elements.Method.value})">${field('Amount',balance(o),number+' max="'+balance(o)+'"',true)+field('Method','',methods)}<button>Record payment</button></form>`:''}
 <div class="row">${!cancel&&!done?(!paid(o)?btn('Cancel order',`if(confirm('Cancel order and restore stock?'))change('cancel','${id}')`,'plain danger'):'')+(o.stage==='Order'?btn('Ready without lab',`change('advance','${id}',{skip:true})`):'')+btn(next,`change('advance','${id}')`,''):''}</div>`,820)
}
function items(o,lab=false){
 return table('SKU|Item|Qty'+(lab?'':'|Rate|Tax %|Amount'),o.lines.map(l=>[esc(l.sku),esc(l.name+' '+(l.color||'')),l.qty,...(lab?[]:[money(l.price),o.tax==='None'?0:l.rate,money(l.price*l.qty)])]))
}
function copyOrder(id,lab){
 const o=lookup(s.orders,id),r=o.rx
 popup('Print preview',`<div class="bar noPrint">${btn('← Order',`order('${id}')`)+printButton}</div>
 <div class="printhead">${logo}<p>${[o.store.Branch,o.store.Address,o.store.Phone,o.store.GSTIN?'GSTIN '+o.store.GSTIN:''].filter(Boolean).map(esc).join(' · ')}</p>
 <div class="bar"><h2>${o.stage==='Cancelled'?'CANCELLED · ':''}${lab?'Lab order':o.stage==='Delivered'?'Invoice':'Customer order'} · ${o.id}</h2>${o.invoiceDate||o.date}</div></div>
 <h3>${esc(o.name)}</h3><p>${lab?'':[o.phone,o.company,o.address,o.gstin?'GSTIN '+o.gstin:''].filter(Boolean).map(esc).join(' · ')}</p>
 <p>${o.details['Expected delivery']?'Expected delivery '+esc(o.details['Expected delivery']):''}</p>
 ${items(o,lab)}
 ${lab?(r?'<h3>'+esc(r.Category)+'</h3>'+power(r)+pairs({'Right ADD':r['Right ADD'],'Left ADD':r['Left ADD'],'Total PD':r['Total PD'],Remarks:r.Remarks}):'<p>No prescription attached</p>')+pairs(o.details):`<br>${pairs({'Lens name':o.details['Lens name'],Coating:o.details.Coating,Service:o.details['Service description']})}<div style="max-width:350px;margin-left:auto">${Object.entries({...o.amount,Paid:paid(o),Balance:balance(o)}).map(([k,v])=>`<div class="bar"><span>${k}</span><b>${money(v)}</b></div>`).join('')}</div><hr><p>Thank you for choosing Optical Spot.</p>`}`,880)
}

