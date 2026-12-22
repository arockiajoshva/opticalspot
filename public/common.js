const $=id=>document.getElementById(id), esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'), money=n=>'₹'+n.toLocaleString('en-IN',{minimumFractionDigits:Number.isInteger(n)?0:2,maximumFractionDigits:2})
const logo='<span class="brand"><svg viewBox="0 0 60 32" fill="none" stroke="currentColor" stroke-width="4"><circle cx="15" cy="17" r="12"/><circle cx="45" cy="17" r="12"/><path d="M26 13Q30 8 34 13"/><circle cx="45" cy="17" r="3" fill="currentColor"/></svg>Optical Spot</span>'
const modal=$('modal')
function popup(title,content,width=610){
 modal.style.width='min(94vw,'+width+'px)'
 modal.innerHTML='<div class="bar noPrint"><h2>'+title+'</h2><button type="button" class="plain" aria-label="Close" onclick="modal.close()">✕</button></div>'+content
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
async function post(url,body,key=''){
 const r=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:key},body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error)
 return data
}
function art(p){
 if(p.photo)return '<img class="art" style="aspect-ratio:2;object-fit:contain" src="/photos/'+encodeURIComponent(p.sku)+'.jpg" alt="'+esc(p.name)+'">'
 const id='a'+Math.random().toString(36).slice(2),c=/^#[a-f0-9]{6}$/i.test(p.hex)?p.hex:'#19373d',sun=p.category==='Sunglasses'
 const d=p.shape==='Round'?'M54 117C47 22 219 27 216 113C212 233 62 242 54 117Z':p.shape==='Cat eye'?'M35 61Q106 43 204 83C237 101 201 193 135 193Q57 195 35 61Z':'M43 83Q44 62 124 63Q207 63 213 84Q222 107 200 170C191 199 82 201 65 173Q46 140 43 83Z'
 const pair=x=>x+'<g transform="translate(500 0) scale(-1 1)">'+x+'</g>'
 return `<svg class="art" viewBox="0 0 500 250" aria-label="${esc(p.name)}" role="img"><defs>
 <linearGradient id="${id}" x2=".25" y2="1"><stop stop-color="#111"/><stop offset=".14" stop-color="${c}"/><stop offset=".26" stop-color="white"/><stop offset=".285" stop-color="${c}"/><stop offset=".63" stop-color="#151612"/><stop offset=".9" stop-color="${c}"/><stop offset="1" stop-color="#222"/></linearGradient>
 <linearGradient id="${id}l" x2=".4" y2="1"><stop stop-color="${sun?'#121921':'#a8c4cd'}"/><stop offset=".55" stop-color="${sun?'#343632':'white'}"/><stop offset="1" stop-color="${sun?c:'#c0d9d8'}"/></linearGradient>
 <radialGradient id="${id}s"><stop stop-opacity=".23"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="250" cy="213" rx="221" ry="16" fill="url(#${id}s)"/>
 ${pair(`<path d="M41 94L346 111Q397 118 392 150" stroke="${c}" fill="none" stroke-linecap="round" stroke-width="11"/><path d="M41 91L346 108" stroke="#fff" opacity=".4" stroke-width="2"/>`)}
 <path d="M207 110Q250 77 293 110" stroke="url(#${id})" fill="none" stroke-width="14"/>
 ${pair(`<path d="${d}" fill="url(#${id}l)" fill-opacity="${sun?1:.4}" stroke="${c}" stroke-width="16"/><path d="${d}" fill="none" stroke="url(#${id})" stroke-width="12"/><path d="${d}" transform="translate(0 -4)" fill="none" stroke="white" opacity=".38" stroke-width="1.6"/><path d="M74 90L131 78L76 143Z" fill="white" opacity=".15"/><rect x="31" y="77" width="30" height="23" rx="6" fill="${c}"/><rect x="38" y="86" width="14" height="4" rx="2" fill="#e7d9b8"/>`)}
 </svg>`
}

