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
 if(retry){
  const button=document.createElement('button')
  button.textContent='重新准备离线资源'
  button.onclick=start
  section.append(button)
 }
 if(canInstall)section.querySelector('button.primary').onclick=async()=>{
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
let retry=false,running=false
async function start(){
 if(running)return
 if(!isSecureContext||!('serviceWorker' in navigator)){status='此环境无法启用离线模式';update();return}
 running=true;retry=false;status='正在准备离线资源…';update()
 try{
  for(let i=0;i<3;i++){
   try{
    registration=await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'})
    break
   }catch(error){
    if(i===2||error.name==='SecurityError')throw error
    await new Promise(resolve=>setTimeout(resolve,1200))
   }
  }
  const worker=registration.installing||registration.waiting||registration.active
  if(!worker)throw Error('install')
  await new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('timeout')),45000)
   const check=()=>{
    if(worker.state==='redundant'){clearTimeout(timer);reject(Error('install'))}
    if(worker.state!=='activated')return
    worker.removeEventListener('statechange',check)
    const channel=new MessageChannel()
    channel.port1.onmessage=({data})=>{
     clearTimeout(timer);channel.port1.close()
     if(data)resolve()
     else reject(Error('install'))
    }
    worker.postMessage('check',[channel.port2])
   }
   worker.addEventListener('statechange',check)
   check()
  })
  status='已准备好，可离线使用'
 }catch(error){
  retry=true
  status=error.name==='SecurityError'?'浏览器阻止了离线存储，请用系统浏览器的普通窗口打开。':
   error.message==='install'?'资源下载或写入未完成，请检查网络和可用空间。':
   error.message==='timeout'?'准备超时，请联网重试。':'离线服务未能启动，请检查网络或换用系统浏览器。'
 }finally{running=false;update()}
}
window.addEventListener('online',()=>{if(retry)start()})
start()
