function totals(lines,discount=0,tax='None'){
 const amounts=lines.map(l=>Math.round(l.price*100)*l.qty)
 const gross=amounts.reduce((a,b)=>a+b,0),off=Math.round(discount*100),net=gross-off
 let allocated=0,sum=0
 const gst=tax==='None'?0:lines.reduce((s,l,i)=>{
 sum+=amounts[i]
 const part=Math.round(net*sum/(gross||1)), share=part-allocated
 allocated=part
 return s+Math.round(share*l.rate/(100+l.rate))
 },0)
 const half=Math.floor(gst/2)
 return {Subtotal:gross/100,Discount:off/100,'Base amount':(net-gst)/100,...(tax==='Local'?{CGST:half/100,SGST:(gst-half)/100}:tax==='Interstate'?{IGST:gst/100}:{}),Total:net/100}
}
if(typeof module!=='undefined') module.exports=totals
