(() => {
  const $ = id => document.getElementById(id);
  const state = { color: localStorage.getItem('mbfr-color') || 'ungu', orientation: 'potret',
    facing: 'environment', stream: null, zoom: 1, image: null, resultBlob: null, resultUrl: null,
    deferredInstall: null, demo: new URLSearchParams(location.search).get('demo') === '1' };
  const video=$('cameraVideo'), canvas=$('liveCanvas'), ctx=canvas.getContext('2d');
  const frameCache = {};
  const geometry = {
    potret: {x:.07,y:.19,w:.86,h:.66},
    landskap: {x:.045,y:.17,w:.91,h:.70}
  };
  let animationId=null, countdownTimer=null;

  function framePath(){return `assets/frame_${state.color}_${state.orientation}.png`;}
  function loadFrame(){
    const path=framePath();
    if(frameCache[path]) return Promise.resolve(frameCache[path]);
    return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>{frameCache[path]=im;resolve(im)};im.onerror=reject;im.src=path;});
  }
  function setTheme(){
    document.body.dataset.theme=state.color;
    document.querySelectorAll('.color-choice').forEach(b=>b.classList.toggle('selected',b.dataset.color===state.color));
    document.querySelectorAll('.orientation-choice').forEach(b=>b.classList.toggle('selected',b.dataset.orientation===state.orientation));
    $('homeFramePreview').src=framePath();
    $('homeFramePreview').style.aspectRatio=state.orientation==='potret'?'2 / 3':'16 / 9';
    localStorage.setItem('mbfr-color',state.color);
  }
  function showScreen(id){document.querySelectorAll('.screen').forEach(s=>s.classList.remove('active'));$(id).classList.add('active');window.scrollTo(0,0);}
  function sourceSize(src){return {w:src.videoWidth||src.naturalWidth||src.width,h:src.videoHeight||src.naturalHeight||src.height};}
  function drawCover(source,x,y,w,h,scale=1,blur=false){
    const {w:sw,h:sh}=sourceSize(source);
    if(!sw||!sh)return;
    const base=Math.max(w/sw,h/sh);
    const dw=sw*base*scale, dh=sh*base*scale;
    if(blur){
      ctx.save();ctx.filter='blur(18px)';
      const bgScale=Math.max(w/sw,h/sh);
      const bw=sw*bgScale,bh=sh*bgScale;
      ctx.drawImage(source,x+(w-bw)/2,y+(h-bh)/2,bw,bh);
      ctx.restore();
      ctx.save();ctx.fillStyle='rgba(20,20,35,.18)';ctx.fillRect(x,y,w,h);ctx.restore();
    }
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    ctx.drawImage(source,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
    ctx.restore();
  }
  async function render(source, target=canvas){
    const frame=await loadFrame();
    const ratio=frame.naturalWidth/frame.naturalHeight;
    const maxWidth=frame.naturalWidth;
    const outW=Math.round(maxWidth),outH=Math.round(outW/ratio);
    if(target.width!==outW||target.height!==outH){target.width=outW;target.height=outH;}
    const c=target.getContext('2d');
    const g=geometry[state.orientation];
    const x=g.x*outW,y=g.y*outH,w=g.w*outW,h=g.h*outH;
    c.clearRect(0,0,outW,outH);
    // Draw into a temporary context so the camera preview and saved result use identical pixels.
    const tmp=document.createElement('canvas');tmp.width=outW;tmp.height=outH;
    const t=tmp.getContext('2d');
    t.save();t.beginPath();t.rect(x,y,w,h);t.clip();
    const {w:sw,h:sh}=sourceSize(source);
    if(sw&&sh){
      const base=Math.max(w/sw,h/sh);
      const dw=sw*base*state.zoom,dh=sh*base*state.zoom;
      // Blurred copy fills the window when the main photo is zoomed out.
      t.save();t.filter='blur(18px)';
      const bs=Math.max(w/sw,h/sh),bw=sw*bs,bh=sh*bs;
      t.drawImage(source,x+(w-bw)/2,y+(h-bh)/2,bw,bh);t.restore();
      t.fillStyle='rgba(20,20,35,.18)';t.fillRect(x,y,w,h);
      t.drawImage(source,x+(w-dw)/2,y+(h-dh)/2,dw,dh);
    }
    t.restore();
    c.drawImage(tmp,0,0);
    c.drawImage(frame,0,0,outW,outH);
  }
  function stopCamera(){
    if(animationId)cancelAnimationFrame(animationId);animationId=null;
    if(state.stream){state.stream.getTracks().forEach(t=>t.stop());state.stream=null;}
    video.srcObject=null;
  }
  async function startCamera(){
    if(state.demo){$('demoLabel').classList.remove('hidden');const im=new Image();im.src='assets/demo-camera.jpg';await im.decode();state.image=im;canvas.width=im.naturalWidth;await render(im);return;}
    try{
      stopCamera();
      const constraints={audio:false,video:{facingMode:{ideal:state.facing},width:{ideal:1280},height:{ideal:960},aspectRatio:{ideal:4/3}}};
      state.stream=await navigator.mediaDevices.getUserMedia(constraints);
      video.srcObject=state.stream;await video.play();
      $('demoLabel').classList.add('hidden');
      const tick=async()=>{if(video.readyState>=2){await render(video);}animationId=requestAnimationFrame(tick);};
      tick();
    }catch(err){alert('Kamera tidak dapat dibuka. Benarkan akses kamera pada pelayar atau gunakan butang Galeri.');console.error(err);}
  }
  function showZoom(){state.zoom=Number($('zoomSlider').value);$('zoomValue').textContent=state.zoom.toFixed(2)+'×';}
  async function takeSource(){
    if(state.demo)return state.image;
    if(video.readyState<2)throw new Error('Kamera belum bersedia');
    const snap=document.createElement('canvas');
    const sw=video.videoWidth||1280,sh=video.videoHeight||960;
    snap.width=sw;snap.height=sh;snap.getContext('2d').drawImage(video,0,0,sw,sh);
    const im=new Image();im.src=snap.toDataURL('image/jpeg',.94);await im.decode();return im;
  }
  async function capture(){
    $('captureButton').disabled=true;
    let n=3;$('countdown').textContent=n;$('countdown').classList.remove('hidden');
    countdownTimer=setInterval(()=>{n--;if(n>0)$('countdown').textContent=n;else{clearInterval(countdownTimer);$('countdown').classList.add('hidden');finishCapture();}},1000);
  }
  async function finishCapture(){
    try{
      const source=await takeSource();
      const out=document.createElement('canvas');await render(source,out);
      const blob=await new Promise(resolve=>out.toBlob(resolve,'image/jpeg',.94));
      state.resultBlob=blob;state.image=source;
      if(state.resultUrl)URL.revokeObjectURL(state.resultUrl);
      state.resultUrl=URL.createObjectURL(blob);
      $('resultImage').src=state.resultUrl;
      $('flash').classList.remove('active');void $('flash').offsetWidth;$('flash').classList.add('active');
      showScreen('resultScreen');$('saveStatus').textContent='Gambar siap • Menyimpan salinan...';
      saveLocalAndQueue(blob).then(()=>uploadPending());
      $('saveButton').textContent=isIOS()?'Simpan ke Foto':'Muat turun';
      $('iphoneSaveTip').classList.toggle('hidden',!isIOS());
    }catch(e){alert('Tidak berjaya mengambil gambar. Cuba sekali lagi.');console.error(e);}
    $('captureButton').disabled=false;
  }
  function isIOS(){return /iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);}
  function fileName(){
    const now=new Date(),pad=n=>String(n).padStart(2,'0');
    const date=now.getFullYear()+pad(now.getMonth()+1)+pad(now.getDate());
    const time=pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds());
    return `MAHKOTABIZFUNRUN2026_${state.color}_${state.orientation}_${date}_${time}.jpg`;
  }
  function openDb(){return new Promise((resolve,reject)=>{const req=indexedDB.open('mahkota-funrun',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos',{keyPath:'id',autoIncrement:true});req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
  async function saveLocalAndQueue(blob){
    const db=await openDb();
    await new Promise((resolve,reject)=>{const tx=db.transaction('photos','readwrite');tx.objectStore('photos').add({blob,name:fileName(),created:Date.now(),uploaded:false});tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);});
    $('saveStatus').textContent=navigator.onLine?'Simpanan peranti siap • Menunggu muat naik':'Menunggu internet • Gambar disimpan pada peranti';
  }
  async function uploadPending(){
    const url=window.APP_CONFIG?.uploadUrl||'';
    if(!url||url.includes('PASTE_URL')||!navigator.onLine){$('saveStatus').textContent='Menunggu internet / pautan Google Drive';return;}
    const db=await openDb(),items=await new Promise((resolve,reject)=>{const tx=db.transaction('photos','readonly');const r=tx.objectStore('photos').getAll();r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);});
    for(const item of items.filter(x=>!x.uploaded)){
      $('saveStatus').textContent='Sedang menyimpan ke Google Drive...';
      try{
        const data=await blobToBase64(item.blob);
        // no-cors is used because Apps Script does not provide browser CORS headers.
        await fetch(url,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fileName:item.name,mimeType:'image/jpeg',base64:data})});
        const tx=db.transaction('photos','readwrite');item.uploaded=true;tx.objectStore('photos').put(item);await new Promise(r=>tx.oncomplete=r);
        $('saveStatus').textContent='Dihantar ke Google Drive • Salinan disimpan pada peranti';
      }catch(e){$('saveStatus').textContent='Menunggu internet • Cuba muat naik semula kemudian';}
    }
  }
  function blobToBase64(blob){return new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result).split(',')[1]);r.onerror=reject;r.readAsDataURL(blob);});}
  async function saveResult(){
    if(!state.resultBlob)return;
    const name=fileName();
    if(isIOS()&&navigator.share){
      const file=new File([state.resultBlob],name,{type:'image/jpeg'});
      try{await navigator.share({files:[file],title:'Mahkota Biz Fun Run 2026'});}catch(e){}
    }else{
      const a=document.createElement('a');a.href=state.resultUrl;a.download=name;document.body.appendChild(a);a.click();a.remove();
    }
  }
  async function useGallery(file){
    if(!file)return;
    const im=new Image();im.src=URL.createObjectURL(file);await im.decode();
    state.image=im;
    const out=document.createElement('canvas');await render(im,out);
    const blob=await new Promise(r=>out.toBlob(r,'image/jpeg',.94));
    state.resultBlob=blob;
    if(state.resultUrl)URL.revokeObjectURL(state.resultUrl);
    state.resultUrl=URL.createObjectURL(blob);$('resultImage').src=state.resultUrl;
    $('saveButton').textContent=isIOS()?'Simpan ke Foto':'Muat turun';
    $('iphoneSaveTip').classList.toggle('hidden',!isIOS());
    showScreen('resultScreen');$('saveStatus').textContent='Gambar sedia disimpan';
    saveLocalAndQueue(blob).then(uploadPending);
  }

  document.querySelectorAll('.color-choice').forEach(b=>b.addEventListener('click',()=>{state.color=b.dataset.color;setTheme();}));
  document.querySelectorAll('.orientation-choice').forEach(b=>b.addEventListener('click',()=>{state.orientation=b.dataset.orientation;setTheme();}));
  $('startButton').addEventListener('click',async()=>{showScreen('cameraScreen');await startCamera();});
  $('backHome').addEventListener('click',()=>{stopCamera();showScreen('homeScreen');});
  $('backCamera').addEventListener('click',async()=>{showScreen('cameraScreen');if(!state.demo)await startCamera();});
  $('switchCamera').addEventListener('click',async()=>{state.facing=state.facing==='environment'?'user':'environment';await startCamera();});
  $('zoomSlider').addEventListener('input',()=>{showZoom();if(state.demo&&state.image)render(state.image);});
  $('captureButton').addEventListener('click',capture);
  $('galleryInput').addEventListener('change',e=>useGallery(e.target.files[0]));
  $('saveButton').addEventListener('click',saveResult);
  $('retakeButton').addEventListener('click',()=>{showScreen('cameraScreen');if(!state.demo)startCamera();});
  window.addEventListener('online',()=>{ $('netStatus').textContent='Dalam talian';uploadPending();});
  window.addEventListener('offline',()=>{$('netStatus').textContent='Luar talian';});
  if(navigator.onLine)$('netStatus').textContent='Dalam talian';else $('netStatus').textContent='Luar talian';
  if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(console.warn);
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();state.deferredInstall=e;$('installButton').classList.remove('hidden');});
  $('installButton').addEventListener('click',async()=>{if(!state.deferredInstall)return;state.deferredInstall.prompt();await state.deferredInstall.userChoice;state.deferredInstall=null;$('installButton').classList.add('hidden');});
  if(isIOS()&&!window.matchMedia('(display-mode: standalone)').matches)$('iosInstallTip').classList.remove('hidden');
  if(state.demo){$('demoLabel').classList.remove('hidden');$('startButton').textContent='Buka kamera demo';}
  setTheme();
})();
