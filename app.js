import {showInstall} from './install.js'
import {key,month,colors,shapes,validate,create,tones,toneOf,changeTheme} from './model.js'
import {themes,jewel,scene,size} from './scene.js'
const $=s=>document.querySelector(s),main=$('main'),dialog=$('dialog')
const paths={
 expand:'M9 4H4V9 M15 4H20V9 M4 15V20H9 M20 15V20H15',
 home:'M3 11 12 3 21 11V21H15V14H9V21H3Z',
 book:'M12 6Q7 3 2 5V20Q7 18 12 21Q17 18 22 20V5Q17 3 12 6V21',
 settings:'M5 5 9 4 11 2H13L15 4 19 5 20 9 22 11V13L20 15 19 19 15 20 13 22H11L9 20 5 19 4 15 2 13V11L4 9Z M16 12A4 4 0 1 1 8 12A4 4 0 1 1 16 12',
 gift:'M3 9H21V13H3Z M5 13V21H19V13 M12 9V21 M12 9C-5 7 9-5 12 9C29 7 15-5 12 9',
 calendar:'M3 5H21V21H3Z M7 3V7 M17 3V7 M3 10H21',
 tree:'M12 2 5 11H8L3 19H21L16 11H19Z M12 19V22',
 sky:'M20 16A9 9 0 0 1 8 4A9 9 0 1 0 20 16Z',
 down:'M6 9 12 15 18 9',plus:'M4 12H20 M12 4V20'
}
const icon=k=>`<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
const esc=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const label=m=>m.slice(0,4)+'年'+Number(m.slice(5))+'月'
const stamp=r=>new Date(r.created).toLocaleString('zh-CN',{dateStyle:'long',timeStyle:'short'})
const pick=a=>a[Math.floor(Math.random()*a.length)]
const backdrop=t=>document.querySelector('#art')?.content.querySelector('.'+t)?.outerHTML||`<img src="${t}.webp" alt="">`
let data={version:1,months:{},records:[]},raw,locked=false
try{raw=localStorage.getItem(key);if(raw!==null)data=validate(JSON.parse(raw))}
catch{locked=true}
let current=month(),m=current,page='home',layer=0,filter='',query=''
function commit(next,restore=false){
 try{
 if(locked&&!restore)throw Error()
 if(localStorage.getItem(key)!==raw) return alert('收藏已在其他窗口更新，请刷新页面后再操作。')
 const json=JSON.stringify(validate(next))
 localStorage.setItem(key,json)
 raw=json;data=next;locked=false
 return true
 }catch{alert('未能保存。请检查浏览器存储权限与可用空间，原数据未覆盖。');return false}
}
function ensure(){
 if(!locked&&!data.months[current])commit({...data,months:{...data.months,[current]:'tree'}})
}
function open(title,body){
 dialog.innerHTML=`<button type="button" class="close" aria-label="关闭"></button><h2 id="title">${title}</h2>${body}`
 $('.close').onclick=()=>dialog.close()
 if(!dialog.open)dialog.showModal()
 ;(dialog.querySelector('textarea')||$('.close')).focus()
}
dialog.onclick=e=>{
 const rect=dialog.getBoundingClientRect()
 if(e.target===dialog&&(e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom))dialog.close()
}
function go(p,when=current){
 page=p;m=when;layer=0;filter=query='';dialog.close();render();window.scrollTo(0,0)
}
function render(){
 const nav={home:'我的小世界',book:'时光收藏',settings:'设置'}
 $('nav').innerHTML=Object.keys(nav).map(k=>`<button data-page="${k}" class="${page===k?'active':''}">${icon(k)}${nav[k]}</button>`).join('')
 if(page==='book')return historyPage()
 if(page==='settings')return settings()
 const t=data.months[m]||'tree',rows=data.records.filter(r=>r.month===m)
 const layers=[...new Set(rows.map(r=>Math.floor(r.slot/size)))].sort((a,b)=>a-b)
 if(!layers.includes(layer))layer=layers[0]||0
 main.innerHTML=`<section class="world ${t}">
 <div class="picture">${backdrop(t)}${scene(rows,t,layer)}</div>
 <button class="date">${icon('calendar')}${label(m)}${icon('down')}</button>
 <button class="theme">${icon(t)}${themes[t]}${icon('down')}</button>
 ${!rows.length?`<span class="hint">✦　${m!==current?'这个月还没有收藏':t==='tree'?'收藏一个瞬间，为小树挂上第一份美好':'收藏一个瞬间，点亮第一颗星星'}　✦</span>`:layers.length>1?`<div class="layers"><button id="prev" aria-label="上一层">‹</button>${layers.indexOf(layer)+1} / ${layers.length}<button id="next" aria-label="下一层">›</button></div>`:''}</section>
 <div class="actions"><button class="primary" id="add">${icon('plus')}${m===current?'收藏一个瞬间':'回到本月'}</button>
 <button id="random" ${data.records.length?'':'disabled'}>${icon('gift')}随机拆一份礼物</button>
 <button id="wallpaper" title="全屏展示当前层，轻点画面退出">${icon('expand')}作为背景图片</button></div>`
 $('#wallpaper').onclick=showWallpaper
 $('.date').onclick=()=>go('book')
 $('.theme').onclick=()=>open('选择'+label(m)+'的主题',choices(m))
 $('#add').onclick=()=>m===current?edit():go('home')
 $('#random').onclick=()=>detail(pick(data.records))
 if($('#prev'))for(const [id,d] of [['prev',-1],['next',1]])$('#'+id).onclick=()=>{
 layer=layers[(layers.indexOf(layer)+d+layers.length)%layers.length];render()
 }
}
function showWallpaper(){
 const view=document.createElement('div')
 view.className='world wallpaper '+data.months[m]
 view.tabIndex=0
 view.setAttribute('role','button')
 view.setAttribute('aria-label','轻点画面或按 Esc 退出全屏')
 const picture=$('.picture').cloneNode(true)
 picture.inert=true
 view.append(picture)
 document.body.append(view)
 document.documentElement.classList.add('viewing')
 view.focus({preventScroll:true})
 function close(){
  document.removeEventListener('fullscreenchange',sync)
  if(document.fullscreenElement===view)document.exitFullscreen().catch(()=>{})
  view.remove()
  document.documentElement.classList.remove('viewing')
  $('#wallpaper')?.focus({preventScroll:true})
 }
 function sync(){if(document.fullscreenElement!==view)close()}
 view.onclick=close
 view.onkeydown=e=>{
  if(['Escape','Enter',' '].includes(e.key)){e.preventDefault();close()}
 }
 // The fixed viewport remains usable when native fullscreen is unavailable.
 if(document.fullscreenEnabled&&view.requestFullscreen){
  document.addEventListener('fullscreenchange',sync)
  view.requestFullscreen().catch(()=>document.removeEventListener('fullscreenchange',sync))
 }
}
function detail(r){
 open('收藏的瞬间',`<div class="token">${jewel(r,data.months[r.month])}</div><small>${stamp(r)}</small><article>${esc(r.text)}</article><div class="row"><button id="remove" class="danger">删除</button><button id="edit" class="primary">编辑</button></div>`)
 $('#edit').onclick=()=>edit(r)
 $('#remove').onclick=()=>{
 if(confirm('确定删除这个瞬间吗？删除后无法撤销。')&&commit({...data,records:data.records.filter(x=>x!==r)})){dialog.close();render()}
 }
}
function edit(r){
 let color=r?.color||pick(colors),shape=r?.shape||pick(shapes)
 const sky=data.months[r?.month||month()]==='sky'
 let tone=r?toneOf(r):pick(tones),fixedTree=r?.fixedTree??false
 const palette=sky?tones:colors
 const names=sky?['琥珀金','月光金','星白','冰蓝','雾紫','暖杏']:['珊瑚红','金黄','薄荷绿','丁香紫','樱粉','湖蓝']
 open(r?'编辑瞬间':'收藏一个瞬间',`<form><textarea aria-label="瞬间描述" required rows="5" placeholder="有什么想记住的小事？"></textarea>
 <div class="options">${palette.map((c,i)=>`<button type="button" class="${sky?'tone':''}" style="background:${c}" aria-label="${names[i]}"></button>`).join('')}</div>
 ${sky?'':'<div class="shapes options"></div>'}
 <button class="primary save">保存</button></form>`)
 const area=$('textarea')
 area.value=r?.text||''
 function refresh(){
 dialog.querySelectorAll('button[style]').forEach((b,i)=>{
 b.setAttribute('aria-pressed',(sky?tone:color)===palette[i])
 b.onclick=()=>{
  if(sky)tone=tones[i]
  else{color=colors[i];fixedTree=true}
  refresh()
 }
 })
 if(!sky){
 $('.shapes').innerHTML=shapes.map(s=>`<button type="button" aria-label="${s}" aria-pressed="${shape===s}">${jewel({shape:s,color},'tree')}<span>${s}</span></button>`).join('')
 $('.shapes').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{shape=shapes[i];fixedTree=true;refresh();$('.shapes').children[i].focus()})
 }
 }
 refresh()
 area.oninput=()=>area.setCustomValidity('')
 $('form').onsubmit=e=>{
 e.preventDefault()
 const text=area.value.trim()
 if(!text){area.setCustomValidity('写下一句话吧');area.reportValidity();return}
 const entry=r?{...r,text,color,shape,updated:new Date().toISOString()}:create(data.records,text,color,shape)
 Object.assign(entry,{tone,fixedTree})
 const months={...data.months};months[entry.month]??='tree'
 if(commit({...data,months,records:r?data.records.map(x=>x===r?entry:x):[entry,...data.records]})){
 dialog.close()
 if(!r){current=m=entry.month;layer=Math.floor(entry.slot/size)}
 render()
 document.querySelector(`[data-id="${entry.id}"]`)?.classList.add('appear')
 }
 }
}
const months=()=>Object.keys(data.months).sort().reverse()
function historyPage(){
 let year=''
 main.innerHTML=`<section class="panel"><h1>时光收藏</h1>${months().map(k=>{
 const y=k.slice(0,4),heading=y!==year?`<h3>${y}年</h3>`:''
 year=y
 return heading+`<button class="card" data-month="${k}">${backdrop(data.months[k])}${Number(k.slice(5))}月 · ${themes[data.months[k]]}</button>`
 }).join('')}
 <h2>所有瞬间</h2><div class="row"><input type="search" aria-label="搜索描述" placeholder="搜索描述"><select aria-label="月份"><option value="">全部月份</option>${months().map(k=>`<option value="${k}">${label(k)}</option>`).join('')}</select></div><div id="list"></div></section>`
 $('input').value=query;$('select').value=filter
 function list(){
 query=$('input').value;filter=$('select').value
 $('#list').innerHTML=data.records.filter(r=>(!filter||filter===r.month)&&r.text.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>b.created.localeCompare(a.created)).map(r=>`<button class="entry" data-id="${r.id}">${jewel(r,data.months[r.month])}<span><small>${stamp(r)}</small>${esc(r.text)}</span></button>`).join('')||'<p>这里还没有找到瞬间。</p>'
 }
 $('input').oninput=$('select').onchange=list;list()
}
function choices(k){
 return `<div class="row">${Object.entries(themes).map(([t,name])=>`<button class="card" data-theme="${t}" aria-pressed="${data.months[k]===t}">${backdrop(t)}${name}</button>`).join('')}</div><p>切换主题会保留这个月的所有瞬间。</p>`
}
function settings(){
 main.innerHTML=`<section class="panel"><h1>设置</h1><h3>本月主题</h3>${choices(current)}<h3>备份与恢复</h3><p>收藏只保存在当前浏览器，不会上传或跨设备同步。清除网站数据前，请先导出备份。</p><div class="row"><button id="export">导出 JSON</button><button id="restore">恢复备份</button></div><input hidden type="file" accept=".json,application/json"></section>`
 showInstall($('.panel'))
 $('#export').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([locked?raw:JSON.stringify(data,null,2)],{type:'application/json'}))
 a.download='小小成就收藏馆-'+current+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
 }
 $('#restore').onclick=()=>$('input').click()
 $('input').onchange=async e=>{
 const file=e.target.files[0];if(!file)return
 e.target.value=''
 try{
 const next=validate(JSON.parse(await file.text()))
 if(confirm(`备份包含 ${next.records.length} 条记录，将覆盖当前全部记录和月度主题。确定恢复吗？`)&&commit(next,true)){ensure();go('home')}
 }catch{alert('备份格式无效，现有收藏已保留。')}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return
 const {page:p,id,month:k,theme}=b.dataset
 if(p)go(p)
 if(k)go('home',k)
 if(id)detail(data.records.find(r=>r.id===id))
 if(theme&&commit(changeTheme(data,m,theme))){dialog.close();render()}
})
function rollover(){
 if(!dialog.open&&current!==month()){
 const follow=m===current
 current=month();ensure()
 if(follow){m=current;layer=0}
 render()
 }
}
setInterval(rollover,15000)
window.addEventListener('focus',rollover)
dialog.onclose=rollover
ensure();render()
if(locked)alert('本地收藏读取失败，已暂停写入。请检查浏览器权限或从设置恢复备份。')

