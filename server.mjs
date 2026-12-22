import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {randomBytes} from 'node:crypto'
import {readFileSync,existsSync} from 'node:fs'
import {execFile} from 'node:child_process'
import totals from './public/money.js'
const db=new DatabaseSync(process.env.SPOT_DB||'spot.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY, data TEXT)')
const read=()=>JSON.parse(db.prepare('SELECT data FROM records WHERE id=1').get()?.data||'null')
const save=s=>db.prepare('INSERT OR REPLACE INTO records VALUES (1,?)').run(JSON.stringify(s))
const uid=()=>randomBytes(12).toString('hex')
const key=uid()+uid(), host='127.0.0.1:'+(process.env.PORT||4876)
const date=()=>new Date(Date.now()+19800000).toISOString().slice(0,10)
if(!read())save({revision:0,settings:{Branch:'Main store'},customers:[],orders:[],products:[
['Atlas','Eyeglasses','Forest green','Square',2490,'#16433e'],
['Sola','Sunglasses','Honey amber','Round',2990,'#a65c22'],
['Muse','Eyeglasses','Rose crystal','Cat eye',1990,'#bc7770'],
['Reed','Readers','Graphite','Round',1290,'#222833'],
['Cove','Sunglasses','Midnight','Square',3290,'#1c2434'],
['Iris','Eyeglasses','Sea glass','Round',2190,'#548e93'],
['Nova','Readers','Bordeaux','Square',1590,'#772c41'],
['Luna','Sunglasses','Espresso','Cat eye',2790,'#60352c'],
['Single vision pair','Lenses','Clear','',1800,'#abcddd'],
['Frame adjustment','Service','','',250,'#aaaabb']
].map(([name,category,color,shape,price,hex],i)=>({id:uid(),sku:'OS-'+(101+i),name,category,color,shape,price,hex,stock:12,rate:0,online:i<8,description:i<8?'Medium fit · 52–18–140 mm':''}))})
function check(v,msg='Check the submitted values'){if(!v)throw Error(msg)}
function num(n,max=1000000){check(Number.isFinite(n)&&n>=0&&n<=max&&Math.abs(n*100-Math.round(n*100))<1e-6);return n}
function contact(c){check(typeof c.name==='string'&&typeof c.phone==='string'&&c.name.length<=160&&c.name.trim()&&/^\d{10}$/.test(c.phone),'Enter a name and 10-digit mobile number')}
function change(s,b,web){
 const x=b.data
 if(!web)check(b.revision===s.revision,'Records changed. Refresh the page before continuing.')
 const item=id=>s.products.find(p=>p.id===id)
 if(web||b.action==='sale'){
 const c=web?{name:x.name,phone:x.phone}:s.customers.find(c=>c.id===x.customer)
 contact(c)
 check(x.lines.length&&x.lines.length<=100)
 const lines=x.lines.map(l=>{
 const p=item(l.id)
 check(p&&(!web||p.online&&p.price===l.price),'Product changed. Refresh and check your bag.')
 check(Number.isInteger(l.qty)&&l.qty>0&&l.qty<=999)
 if(p.category!=='Service'){check(p.stock>=l.qty,'Insufficient stock for '+p.name);p.stock-=l.qty}
 return {...p,qty:l.qty}
 })
 const tax=web?(s.settings.Tax||'None'):x.tax,discount=web?0:num(x.discount)
 check(['None','Local','Interstate'].includes(tax))
 const amount=totals(lines,discount,tax)
 check(amount.Total>=0,'Discount exceeds subtotal')
 const paid=web?0:num(x.paid,amount.Total)
 const kind=web?'Website':x.kind
 const o={id:'OS-'+(1001+s.orders.length),date:date(),kind,customer:c.id,name:c.name,phone:c.phone,company:c.Company,gstin:c.GSTIN,address:c.Address,store:s.settings,lines,tax,amount,details:web?{}:x.details,rx:web?null:c.rx.find(r=>r.id===x.rx),stage:kind==='Invoice'?'Delivered':'Order',payments:paid?[{date:date(),paid,method:x.method}]:[]}
 s.orders.unshift(o)
 return {id:o.id,total:amount.Total}
 }
 if(b.action==='product'){
 num(x.price);num(x.rate,100);num(x.stock);check(Number.isInteger(x.stock)&&x.sku.trim()&&x.name.trim()&&!s.products.some(p=>p.id!==x.id&&p.sku===x.sku),'Check SKU, name and stock. SKU must be unique.')
 if(x.id)Object.assign(item(x.id),x)
 else s.products.push({...x,id:uid()})
 }else if(b.action==='customer'){
 contact(x)
 if(x.id)Object.assign(s.customers.find(c=>c.id===x.id),x)
 else s.customers.unshift({...x,id:uid(),rx:[],logs:[]})
 }else if(['rx','logs'].includes(b.action)){
 s.customers.find(c=>c.id===x.customer)[b.action].unshift({...x,id:uid(),date:date()})
 }else if(b.action==='settings')s.settings=x
 else{
 const o=s.orders.find(o=>o.id===x.id)
 check(o&&o.stage!=='Cancelled')
 if(b.action==='payment'){
 check(num(x.paid)>0&&Math.round((x.paid+o.payments.reduce((a,p)=>a+p.paid,0))*100)<=Math.round(o.amount.Total*100),'Check outstanding balance')
 o.payments.push({date:date(),paid:x.paid,method:x.method})
 }else if(b.action==='cancel'){
 check(!o.payments.length&&o.stage!=='Delivered')
 o.stage='Cancelled'
 for(const l of o.lines)if(l.category!=='Service')item(l.id).stock+=l.qty
 }else if(b.action==='advance'){
 const next={Order:'Lab',Lab:'QC',QC:'Ready',Ready:'Delivered'}[o.stage]
 check(next);o.stage=x.skip&&o.stage==='Order'?'Ready':next;if(o.stage==='Delivered')o.invoiceDate=date()
 }else check(false)
 }
}
createServer(async(req,res)=>{
 const send=(status,obj)=>{res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(obj))}
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Referrer-Policy','no-referrer')
 res.setHeader('X-Frame-Options','DENY')
 try{
 check(req.headers.host===host)
 const path=req.url.split('?')[0]
 if(req.method==='GET'){
 if(path==='/catalog'){const s=read();return send(200,{products:s.products.filter(p=>p.online).map(p=>({...p,photo:/^[a-z0-9_-]+$/i.test(p.sku)&&existsSync('photos/'+p.sku+'.jpg')})),settings:s.settings})}
 if(/^\/photos\/[a-z0-9_-]+\.jpg$/i.test(path)){
 res.setHeader('Content-Type','image/jpeg')
 res.setHeader('X-Content-Type-Options','nosniff')
 return res.end(readFileSync(path.slice(1)))
}
const file=path==='/'?'shop.html':path==='/staff'?'staff.html':path.slice(1)
 check(/^[a-z]+\.(html|js|css)$/.test(file))
 const data=readFileSync('public/'+file)
 res.setHeader('Content-Type','text/'+(file.endsWith('js')?'javascript':file.split('.')[1])+'; charset=utf-8')
 return res.end(data)
 }
 const web=path==='/checkout'
 check(req.method==='POST'&&req.headers['content-type']==='application/json'&&(web||req.headers.authorization===key),'Open the staff link from the launcher.')
 let body='';req.setEncoding('utf8')
 for await(const chunk of req){body+=chunk;check(body.length<200000)}
 const b=JSON.parse(body),s=read()
 if(!web&&b.action==='read')return send(200,s)
 const result=change(s,b,web)
 s.revision++;save(s);send(200,web?result:s)
 }catch(e){send(400,{error:e.message})}
}).listen(Number(host.split(':')[1]),'127.0.0.1',()=>{
 const url='http://'+host
 console.log('Optical Spot | Keep this window open. Ctrl+C stops the server.\nShop '+url+'\nPrivate staff link '+url+'/staff#'+key)
 if(!process.env.SPOT_DB)execFile('explorer.exe',[url+'/staff#'+key],()=>{})
})





