import {toneOf} from './model.js'
export const themes={tree:'圣诞树',sky:'夜空'}
// Coordinates in percent of image height, relative to horizontal center.
const points={
 tree:[[0,44],[-14,58],[12,68],[6,32],[-22,72],[16,52],[-6,25],[-4,77],[23,78],[-6,65],[-12,40],[2,56]],
 sky:[[0,36],[-21,53],[17,27],[-6,20],[25,56],[9,46],[-15,35],[0,59],[24,41],[-10,48],[6,21],[14,60]]
}
export const size=12
export function jewel(r,t){
 if(t==='sky')return starlight(r)
 const shape=r.shape
 const path={
 '星星':'<path d="M24 4 30 17 45 19 34 30 37 45 24 38 11 45 14 30 3 19 18 17Z"/><path fill="#fff7be" stroke="none" d="m24 6 1 20-12 15 4-12L6 20l14-1Z" opacity=".6"/>',
 '彩球':'<rect x="19" y="4" width="10" height="9" fill="#edb047"/><circle cx="24" cy="27" r="18"/><path fill="none" d="m7 26 6 5 6-5 6 5 6-5 5 5 5-5"/>',
 '礼物':'<path fill="none" stroke-width="4" d="M24 17Q1-7 10 15L24 17Q47-7 38 15Z"/><rect x="7" y="18" width="34" height="25" rx="3"/><rect x="4" y="15" width="40" height="8" rx="2"/><path stroke-width="6" d="M24 15V43"/>',
 '铃铛':'<circle cx="24" cy="39" r="5"/><path d="M21 10Q24 0 27 10Q37 12 37 27L42 37H6L11 27Q11 12 21 10Z"/><path d="M11 30H37"/>'
 }[shape]
 return `<svg aria-hidden="true" viewBox="0 0 48 48" fill="${r.color}" stroke="#fff7ce" stroke-linejoin="round" stroke-width="2.5">${path}<circle cx="18" cy="19" r="3" fill="white" stroke="none"/></svg>`
}
function starlight(r){
 const seed=Array.from(r.id).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0)
 const angle=seed%31-15
 const scale=.72+(seed%37)/100
 return `<svg class="starlight" aria-hidden="true" viewBox="-24 -24 48 48"
  style="color:${toneOf(r)};--delay:-${seed%49/10}s;--pulse:${3.2+seed%23/10}s">
  <g transform="rotate(${angle}) scale(${scale})" fill="currentColor">
   <path opacity=".65" transform="rotate(45) scale(.54)" d="M0-22 1 0 0 22-1 0M-22 0 0-1 22 0 0 1"/>
   <path d="M0-24C1-3 2-1 19 0 2 1 1 3 0 24-1 3-2 1-19 0-2-1-1-3 0-24"/>
   <circle r="4.2" fill="white"/>
   <path fill="white" d="M0-16 1 0 0 16-1 0M-12 0 0-1 12 0 0 1"/>
  </g></svg>`
}
export function scene(records,t,layer){
 return records.filter(r=>Math.floor(r.slot/size)===layer).map(r=>{
 const [x,y]=points[t][r.slot%size]
 return `<button class="item" data-id="${r.id}" aria-label="打开收藏 ${r.slot+1}" style="left:${50+x/2}%;top:${y}%;--light:${r.color}">${jewel(r,t)}</button>`
 }).join('')
}
