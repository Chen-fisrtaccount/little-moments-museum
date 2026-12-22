const standalone=matchMedia('(display-mode: standalone)')
let promptEvent, section, status='正在准备离线资源…', registration
function update(){
 if(!section?.isConnected)return
 const installed=standalone.matches||navigator.standalone
 const canInstall=!installed&&promptEvent&&isSecureContext
 const tip=installed?'已从主屏幕打开。':!isSecureContext?'当前是普通 HTTP 预览。请使用 HTTPS 地址安装离线版。':
 canInstall?'安装后可以从桌面打开。':/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1?
 '在 Safari 中轻点分享，选择「添加到主屏幕」，开启「作为网页 App 打开」。':'请在浏览器菜单中选择「安装应用」或「添加到主屏幕」。'
 section.innerHTML=`<h3>安装与离线使用</h3><strong role="status">${status}</strong><p>${tip}</p>${canInstall?'<button class="primary">安装收藏馆</button>':''}`
 if(canInstall)section.querySelector('button').onclick=async()=>{
  const event=promptEvent
  promptEvent=null
  try{await event.prompt()}finally{update()}
 }
}
export function showInstall(panel){
 section=document.createElement('section')
 panel.append(section)
 update()
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e;update()})
window.addEventListener('appinstalled',()=>{promptEvent=null;status='安装完成，请从桌面打开';update()})
standalone.addEventListener?.('change',update)
async function start(){
 if(!isSecureContext||!('serviceWorker' in navigator)){status='此环境无法启用离线模式';update();return}
 try{
  registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
  const check=async()=>{
   if(!registration.active){status='离线资源未就绪，请联网刷新重试';update();return}
   const channel=new MessageChannel()
   channel.port1.onmessage=({data})=>{
    status=data?'已准备好，可离线使用':'离线资源不完整，请联网刷新重试'
    channel.port1.close();update()
   }
   registration.active.postMessage('check',[channel.port2])
  }
  const worker=registration.installing
  worker?.addEventListener('statechange',()=>{if(worker.state==='redundant')check()})
  navigator.serviceWorker.addEventListener('controllerchange',check)
  if(registration.active)await check()
  else if(!worker&&!registration.waiting)await check()
  navigator.serviceWorker.ready.then(check)
 }catch{status='离线准备失败，请联网刷新重试';update()}
}
start()
