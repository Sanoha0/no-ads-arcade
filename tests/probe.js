/* Only in test builds: opens every game and every sound from inside the app, and says how it went. */
addEventListener('load',()=>setTimeout(async()=>{
 const err=[],out={};addEventListener('error',e=>err.push(at+': '+String(e.message).slice(0,160)+' '+(e.error?.stack||'').slice(0,300)));addEventListener('unhandledrejection',e=>err.push('promise '+String(e.reason).slice(0,160)));
 let at='start';const lost=[];addEventListener('webglcontextlost',e=>{lost.push(at+' '+Math.round(performance.now()-t0));say()},true);addEventListener('webglcontextrestored',e=>lost.push('back '+Math.round(performance.now()-t0)),true);
 const wait=ms=>new Promise(f=>setTimeout(f,ms)),t0=performance.now();
 const say=()=>{const t='PROBE '+JSON.stringify({...out,lost,err});console.log(t);try{webkit.messageHandlers.probe.postMessage(t)}catch(e){}};
 try{
  out.version=VERSION;await Files.all();out.games=Object.keys(PARTS).filter(k=>Files.has(k)).length;out.loadedIn=Math.round(performance.now()-t0);
  const L=[];const walk=o=>{for(const k in o){const v=o[k],d=typeof v=='string'?v:v&&v.d;if(d)L.push(d);else if(v&&typeof v=='object')walk(v)}};walk({SFX,FORGE_SFX,DINER_SFX,BAY_SFX,WILD_SFX,PASS_SFX});
  const ac=new(window.AudioContext||webkitAudioContext)(),bad=[];let ok=0;await Promise.all(L.map(d=>new Promise(r=>unpack(ac,d,()=>{ok++;r()},()=>{bad.push(d);r()}))));out.sounds=ok+' of '+L.length;out.bad=bad.slice(0,5);
  await document.fonts.ready;out.fonts=[...document.fonts].filter(f=>f.status=='loaded').length;out.cards=document.querySelectorAll('.card.in').length;say();
  {const c=document.createElement('canvas').getContext('webgl2'),x=c&&c.getExtension('WEBGL_debug_renderer_info');out.gpu=c?[c.getParameter(x?x.UNMASKED_RENDERER_WEBGL:c.RENDERER),c.getParameter(c.MAX_TEXTURE_SIZE)].join(' '):'none';c?.getExtension('WEBGL_lose_context')?.loseContext()}say();
  out.open=[];for(const k of['blast','stack','forge','diner','bay','farm','pass','wild']){at=k;say();App.go(k,1);{const T=performance.now();do await wait(2500);while(k=='pass'&&HighPass.t.job&&performance.now()-T<60000||k=='wild'&&Wild.dbg.mode=='load'&&performance.now()-T<60000);if(k=='pass'||k=='wild')await wait(6000);out[k]=[Math.round(performance.now()-T),k=='pass'?HighPass.t.mode+(HighPass.t.W?'':' no road'):k=='wild'?Wild.dbg.mode+(Wild.dbg.gfx?'':' no picture'):''].join(' ')}out.open.push(k+(document.querySelector('#'+k)&&getComputedStyle(document.querySelector('#'+k)).display!='none'?'':' ?'));if(k!='wild')App.home();await wait(300);say()}
  out.done=1}catch(e){err.push('stopped '+e)}say()},2500));
