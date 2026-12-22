export const key='little-museum-v1'
export const month=(d=new Date())=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')
export const colors=['#f56056','#ffbc39','#54cebb','#a791fa','#fb8ab8','#64bafa']
export const shapes=['彩球','星星','礼物','铃铛']
export const tones=['#ffce87','#ffe7ac','#fff7e6','#c9edff','#e1d7ff','#ffd6c3']
export const toneOf=r=>r.tone??tones[colors.indexOf(r.color)]
export function changeTheme(data,m,theme){
 const months={...data.months,[m]:theme}
 if(theme!=='tree'||data.months[m]!=='sky')return {...data,months}
 const pick=list=>list[Math.floor(Math.random()*list.length)]
 const records=data.records.map(r=>{
  if(r.month!==m||r.fixedTree)return r
  let color,shape
  do {color=pick(colors);shape=pick(shapes)} while(color===r.color&&shape===r.shape)
  return {...r,tone:toneOf(r),color,shape}
 })
 return {...data,months,records}
}
export function validate(data){
 const validMonth=m=>typeof m==='string'&&/^\d{4}-(0[1-9]|1[012])$/.test(m)
 const date=s=>typeof s==='string'&&new Date(s).toISOString()===s
 const seen=new Set()
 function unique(k){if(seen.has(k))return false;seen.add(k);return true}
 if(data?.version!==1||!data.months||typeof data.months!=='object'||Array.isArray(data.months)||
 !Object.entries(data.months).every(([m,t])=>validMonth(m)&&['tree','sky'].includes(t))||
 !Array.isArray(data.records)||!data.records.every(r=>r&&typeof r.id==='string'&&/^[\w-]{1,100}$/.test(r.id)&&unique(r.id)
 &&typeof r.text==='string'&&r.text.trim()&&validMonth(r.month)&&Object.hasOwn(data.months,r.month)
 &&date(r.created)&&date(r.updated)&&Math.abs(Date.parse(r.created)-Date.parse(r.month+'-15'))<19*86400000
 &&(r.tone===undefined||tones.includes(r.tone))&&(r.fixedTree===undefined||typeof r.fixedTree==='boolean')
 &&colors.includes(r.color)&&shapes.includes(r.shape)&&Number.isSafeInteger(r.slot)&&r.slot>=0&&unique(r.month+':'+r.slot)))throw Error('invalid')
 return data
}
export function create(records,text,color,shape){
 const now=new Date(),m=month(now)
 const taken=new Set(records.filter(r=>r.month===m).map(r=>r.slot))
 let slot=0
 while(taken.has(slot))slot++
 // LAN HTTP pages may lack randomUUID, but still expose getRandomValues.
 const id=crypto.randomUUID?.()??Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
 return {id,month:m,text,color,shape,slot,created:now.toISOString(),updated:now.toISOString()}
}
