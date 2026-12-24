(() => {
'use strict';
const $ = id => document.getElementById(id);
const form = $('qr-form');
const canvas = $('qr-canvas');
const ctx = canvas.getContext('2d');
const status = $('qr-status');
const sizeInput = $('qr-size');
const colorInput = $('qr-color');
const bgInput = $('qr-bg');
const styleInput = $('qr-style');
let activeType = 'text';
let currentPayload = '';
let logoData = '';
let scanStream = null;
let scanFrame = 0;
let scanDetector = null;
let scanBusy = false;
let lastScanAt = 0;
const scanCanvas = document.createElement('canvas');
const scanContext = scanCanvas.getContext('2d', {willReadFrequently:true});

function decodeWithJsQR(source) {
  if (typeof window.jsQR !== 'function') return null;
  if (source.tagName === 'VIDEO' && source.readyState < 2) return null;
  const width = source.videoWidth || source.naturalWidth || source.width;
  const height = source.videoHeight || source.naturalHeight || source.height;
  if (!width || !height || !scanContext) return null;

  // Try the complete camera frame first, preserving detail for small QR codes.
  // If it fails, retry progressively tighter centre crops (common phone framing).
  const regions = [
    {x:0,y:0,w:width,h:height,max:1920},
    {x:width*.10,y:height*.10,w:width*.80,h:height*.80,max:1600},
    {x:width*.20,y:height*.20,w:width*.60,h:height*.60,max:1200}
  ];
  for (const region of regions) {
    const scale = Math.min(1, region.max / Math.max(region.w, region.h));
    scanCanvas.width = Math.max(1, Math.round(region.w * scale));
    scanCanvas.height = Math.max(1, Math.round(region.h * scale));
    scanContext.drawImage(source, region.x, region.y, region.w, region.h, 0, 0, scanCanvas.width, scanCanvas.height);
    const pixels = scanContext.getImageData(0, 0, scanCanvas.width, scanCanvas.height);
    const result = window.jsQR(pixels.data, pixels.width, pixels.height, {inversionAttempts:'attemptBoth'});
    if (result?.data) return result.data;
  }
  return null;
}

function loadImageFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
    image.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not open this image.')); };
    image.src = url;
  });
}

async function decodeQrFile(file) {
  if ('BarcodeDetector' in window) {
    try {
      const detector = new window.BarcodeDetector({formats:['qr_code']});
      if (typeof createImageBitmap === 'function') {
        const bitmap = await createImageBitmap(file);
        try {
          const codes = await detector.detect(bitmap);
          if (codes.length) return codes[0].rawValue;
        } finally { bitmap.close?.(); }
      } else {
        const image = await loadImageFile(file);
        const codes = await detector.detect(image);
        if (codes.length) return codes[0].rawValue;
      }
    } catch (_) {}
  }
  const image = await loadImageFile(file);
  return decodeWithJsQR(image);
}

async function copyTextCompat(text) {
  if (navigator.clipboard?.writeText) {
    try { await navigator.clipboard.writeText(text); return; } catch (_) {}
  }
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.top = '0';
  field.style.left = '0';
  field.style.opacity = '0.01';
  field.style.fontSize = '16px';
  document.body.appendChild(field);
  field.focus();
  field.select();
  field.setSelectionRange(0, field.value.length);
  const copied = document.execCommand('copy');
  field.remove();
  if (!copied) throw new Error('Clipboard access is unavailable in this browser.');
}
const escapeWifi = value => String(value).replace(/([\\;,:"])/g, '\\$1');
const value = id => $(id).value.trim();
const setStatus = message => { status.textContent = message; };
const setScanStatus = message => { $('scan-status').textContent = message; };
function invalidateGeneratedQR(message='Content changed. Generate a new QR code before downloading or copying.') {
  if(!currentPayload)return;
  currentPayload='';
  canvas.hidden=true;$('qr-empty').hidden=false;
  document.querySelectorAll('[data-format]').forEach(button=>button.disabled=true);
  $('copy-content').disabled=true;
  setStatus(message);
}
const phoneDigits = input => input.replace(/[^+\d]/g, '');
function payloadFor(type) {
  if (type === 'text') {
    const text = value('qr-text');
    if (!text) throw new Error('Enter text or a website URL first.');
    return text;
  }
  if (type === 'wifi') {
    const ssid = value('wifi-ssid');
    const security = value('wifi-security');
    if (!ssid) throw new Error('Enter your Wi-Fi network name.');
    if (security !== 'nopass' && !value('wifi-password')) throw new Error('Enter the Wi-Fi password or choose No password.');
    return 'WIFI:T:' + security + ';S:' + escapeWifi(ssid) + ';P:' + (security === 'nopass' ? '' : escapeWifi(value('wifi-password'))) + ';H:' + $('wifi-hidden').checked + ';;';
  }
  if (type === 'contact') {
    const name = value('contact-name');
    if (!name) throw new Error('Enter a contact name.');
    const lines = ['BEGIN:VCARD','VERSION:3.0','FN:' + name];
    if (value('contact-phone')) lines.push('TEL;TYPE=CELL:' + phoneDigits(value('contact-phone')));
    if (value('contact-email')) lines.push('EMAIL:' + value('contact-email'));
    if (value('contact-org')) lines.push('ORG:' + value('contact-org'));
    if (value('contact-url')) lines.push('URL:' + value('contact-url'));
    lines.push('END:VCARD');
    return lines.join('\r\n');
  }
  if (type === 'email') {
    const to = value('email-to');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) throw new Error('Enter a valid email address.');
    const params = new URLSearchParams();
    if (value('email-subject')) params.set('subject', value('email-subject'));
    if (value('email-body')) params.set('body', value('email-body'));
    return 'mailto:' + to + (params.toString() ? '?' + params.toString() : '');
  }
  if (type === 'phone') {
    const phone = phoneDigits(value('phone-number'));
    if (!/^\+?[\d]{5,20}$/.test(phone)) throw new Error('Enter a valid phone number.');
    return 'tel:' + phone;
  }
  if (type === 'whatsapp') {
    const number = value('whatsapp-number').replace(/\D/g, '');
    if (!/^\d{7,15}$/.test(number)) throw new Error('Enter a WhatsApp number with country code.');
    const message = value('whatsapp-message');
    return 'https://wa.me/' + number + (message ? '?text=' + encodeURIComponent(message) : '');
  }
  throw new Error('Choose a QR content type.');
}
function roundRect(context,x,y,w,h,r) {
  const radius = Math.min(r,w/2,h/2);
  context.beginPath();context.moveTo(x+radius,y);context.arcTo(x+w,y,x+w,y+h,radius);context.arcTo(x+w,y+h,x,y+h,radius);context.arcTo(x,y+h,x,y,radius);context.arcTo(x,y,x+w,y,radius);context.closePath();
}
function drawMatrix(qr, size, foreground, background, style) {
  const count = qr.getModuleCount();
  const quiet = Math.max(4, Math.ceil(count * .08));
  const unit = size / (count + quiet * 2);
  ctx.clearRect(0,0,size,size);
  ctx.fillStyle = background;ctx.fillRect(0,0,size,size);
  ctx.fillStyle = foreground;
  for(let row=0;row<count;row++) for(let col=0;col<count;col++) {
    if(!qr.isDark(row,col)) continue;
    const x=(col+quiet)*unit,y=(row+quiet)*unit;
    if(style==='dots') {ctx.beginPath();ctx.arc(x+unit/2,y+unit/2,unit*.39,0,Math.PI*2);ctx.fill();}
    else if(style==='rounded') {roundRect(ctx,x+.25,y+.25,Math.max(1,unit-.5),Math.max(1,unit-.5),unit*.25);ctx.fill();}
    else ctx.fillRect(x,y,Math.ceil(unit),Math.ceil(unit));
  }
}
function drawLogo(data) {
  if(!data) return Promise.resolve();
  return new Promise(resolve=>{
    const img=new Image();
    img.onload=()=>{const size=canvas.width,box=size*.22,x=(size-box)/2,y=(size-box)/2;ctx.fillStyle=bgInput.value;roundRect(ctx,x-5,y-5,box+10,box+10,10);ctx.fill();ctx.drawImage(img,x,y,box,box);resolve();};
    img.onerror=resolve;img.src=data;
  });
}
async function generate() {
  try {
    if(typeof window.qrcode!=='function') throw new Error('QR library could not load. Check your internet connection and reload this page.');
    const payload=payloadFor(activeType);
    if(payload.length>2900) throw new Error('This content is too long for a reliable QR code. Please shorten it.');
    const qr=window.qrcode(0,'H');
    qr.addData(payload,'Byte');qr.make();
    const size=Number(sizeInput.value);
    canvas.width=size;canvas.height=size;
    drawMatrix(qr,size,colorInput.value,bgInput.value,styleInput.value);
    await drawLogo(logoData);
    canvas.hidden=false;$('qr-empty').hidden=true;
    currentPayload=payload;
    document.querySelectorAll('[data-format]').forEach(button=>button.disabled=false);
    $('copy-content').disabled=false;
    setStatus('QR code generated successfully. Your content stays on this device.');
    return true;
  } catch(error) {setStatus(error.message||'Could not generate this QR code.');return false;}
}
function svgFor(qr,size,foreground,background,style,logo) {
  const count=qr.getModuleCount(),quiet=Math.max(4,Math.ceil(count*.08)),unit=size/(count+quiet*2);
  let shapes='';
  for(let r=0;r<count;r++) for(let c=0;c<count;c++) if(qr.isDark(r,c)) {
    const x=((c+quiet)*unit).toFixed(3),y=((r+quiet)*unit).toFixed(3),u=unit.toFixed(3);
    if(style==='dots') shapes += '<circle cx="'+(Number(x)+unit/2).toFixed(3)+'" cy="'+(Number(y)+unit/2).toFixed(3)+'" r="'+(unit*.39).toFixed(3)+'"/>';
    else if(style==='rounded') shapes += '<rect x="'+x+'" y="'+y+'" width="'+u+'" height="'+u+'" rx="'+(unit*.25).toFixed(3)+'"/>';
    else shapes += '<rect x="'+x+'" y="'+y+'" width="'+u+'" height="'+u+'"/>';
  }
  const logoMarkup=logo?'<rect x="'+(size*.39)+'" y="'+(size*.39)+'" width="'+(size*.22)+'" height="'+(size*.22)+'" rx="12" fill="'+background+'"/><image href="'+logo+'" x="'+(size*.40)+'" y="'+(size*.40)+'" width="'+(size*.20)+'" height="'+(size*.20)+'" preserveAspectRatio="xMidYMid meet"/>':'';
  return '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'"><rect width="100%" height="100%" fill="'+background+'"/><g fill="'+foreground+'">'+shapes+'</g>'+logoMarkup+'</svg>';
}
function downloadBlob(blob,name) {
  const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
}
function download(format) {
  if(!currentPayload) return;
  if(format==='svg') {
    const qr=window.qrcode(0,'H');qr.addData(currentPayload,'Byte');qr.make();
    const svg=svgFor(qr,canvas.width,colorInput.value,bgInput.value,styleInput.value,logoData);
    downloadBlob(new Blob([svg],{type:'image/svg+xml'}),'ssg-qr-code.svg');return;
  }
  const mime=format==='jpg'?'image/jpeg':'image/png';
  canvas.toBlob(blob=>{if(blob)downloadBlob(blob,'ssg-qr-code.'+format);},mime,.94);
}
document.querySelectorAll('[data-type]').forEach(button=>button.addEventListener('click',()=>{
  const hadGeneratedQR=Boolean(currentPayload);
  invalidateGeneratedQR('Content type changed. Enter details and generate a new QR code.');
  activeType=button.dataset.type;
  document.querySelectorAll('[data-type]').forEach(item=>item.classList.toggle('active',item===button));
  document.querySelectorAll('[data-fields]').forEach(panel=>{const show=panel.dataset.fields===activeType;panel.hidden=!show;panel.classList.toggle('active',show);});
  // Preserve the invalidation warning when switching away from a generated code.
  if(!hadGeneratedQR)setStatus('Enter the details, then generate your QR code.');
}));
form.addEventListener('submit',async event=>{event.preventDefault();await generate();});
form.addEventListener('input',event=>{
  if(event.target.matches('#qr-size,#qr-color,#qr-bg,#qr-style'))return;
  invalidateGeneratedQR();
});
['qr-size','qr-color','qr-bg','qr-style'].forEach(id=>$(id).addEventListener('change',()=>{if(currentPayload)generateFromPayload();}));
async function generateFromPayload(){
  try{
    const qr=window.qrcode(0,'H');qr.addData(currentPayload,'Byte');qr.make();
    const size=Number(sizeInput.value);canvas.width=size;canvas.height=size;drawMatrix(qr,size,colorInput.value,bgInput.value,styleInput.value);await drawLogo(logoData);
    if(!canvas.hidden)setStatus('Design updated.');
  }catch(_){}
}
$('qr-logo').addEventListener('change',()=>{
  const file=$('qr-logo').files[0];logoData='';
  if(!file){$('logo-name').textContent='Choose a small PNG, JPG or WebP logo';if(currentPayload)generateFromPayload();return;}
  if(!/^image\/(png|jpeg|webp)$/.test(file.type)){setStatus('Please choose a PNG, JPG or WebP image.');return;}
  if(file.size>2*1024*1024){setStatus('Logo must be smaller than 2 MB.');$('qr-logo').value='';return;}
  const reader=new FileReader();reader.onload=()=>{logoData=String(reader.result);$('logo-name').textContent=file.name;if(currentPayload)generateFromPayload();};reader.readAsDataURL(file);
});
document.querySelectorAll('[data-format]').forEach(button=>button.addEventListener('click',()=>download(button.dataset.format)));
$('copy-content').addEventListener('click',async()=>{try{await copyTextCompat(currentPayload);setStatus('QR content copied.');}catch(error){setStatus(error.message||'Clipboard access is unavailable in this browser.');}});
$('reset-qr').addEventListener('click',()=>{
  form.reset();activeType='text';currentPayload='';logoData='';$('qr-logo').value='';$('logo-name').textContent='Choose a small PNG, JPG or WebP logo';
  document.querySelectorAll('[data-type]').forEach(button=>button.classList.toggle('active',button.dataset.type==='text'));
  document.querySelectorAll('[data-fields]').forEach(panel=>{panel.hidden=panel.dataset.fields!=='text';panel.classList.toggle('active',panel.dataset.fields==='text');});
  canvas.hidden=true;$('qr-empty').hidden=false;document.querySelectorAll('[data-format]').forEach(button=>button.disabled=true);$('copy-content').disabled=true;setStatus('Enter your content to create a QR code.');
});
function showScannerPanel(){
  $('scanner-panel').hidden=false;
  document.querySelector('.workspace').hidden=true;
  document.querySelector('.preview-panel').hidden=true;
  $('toggle-scanner').setAttribute('aria-expanded','true');
  $('toggle-scanner').textContent='← Generator';
}
function hideScannerPanel(){
  stopCamera();
  $('scanner-panel').hidden=true;
  document.querySelector('.workspace').hidden=false;
  document.querySelector('.preview-panel').hidden=false;
  $('toggle-scanner').setAttribute('aria-expanded','false');
  $('toggle-scanner').textContent='▣ Scan QR';
}
$('toggle-scanner').addEventListener('click',()=>{
  if($('scanner-panel').hidden) startCamera();
  else hideScannerPanel();
});
$('close-scanner').addEventListener('click',hideScannerPanel);
function showScanResult(text){
  if(!text)return;
  $('scan-text').textContent=text;$('scan-result').hidden=false;setScanStatus('QR code detected successfully.');
}
$('copy-scan').addEventListener('click',async()=>{try{await copyTextCompat($('scan-text').textContent);setScanStatus('Scanned content copied.');}catch(error){setScanStatus(error.message||'Clipboard access is unavailable.');}});
async function detectVideoFrame(){
  if(!scanStream||scanBusy)return;
  // Avoid hammering the camera/decoder at display refresh rate on mobile.
  const now=performance.now();
  if(now-lastScanAt<160){scanFrame=requestAnimationFrame(detectVideoFrame);return;}
  lastScanAt=now;
  scanBusy=true;
  try{
    const video=$('scanner-video');
    if(video.readyState>=2 && video.videoWidth>0 && video.videoHeight>0){
      let result='';
      if(scanDetector){
        try{const codes=await scanDetector.detect(video);if(codes.length)result=codes[0].rawValue;}catch(_){}
      }
      if(!result) result=decodeWithJsQR(video)||'';
      if(result){showScanResult(result);stopCamera();}
    }
  }catch(_){}
  scanBusy=false;
  if(scanStream)scanFrame=requestAnimationFrame(detectVideoFrame);
}
function stopCamera(){
  cameraRequestId++;
  if(scanFrame)cancelAnimationFrame(scanFrame);scanFrame=0;
  if(scanStream)scanStream.getTracks().forEach(track=>track.stop());scanStream=null;
  const video=$('scanner-video');video.pause?.();video.srcObject=null;video.hidden=true;
  $('start-scan').hidden=false;$('start-scan').disabled=false;
  $('stop-scan').disabled=true;$('stop-scan').hidden=true;
}
let cameraStarting=false;
let cameraRequestId=0;
async function waitForVideoFrame(video){
  if(video.readyState>=2 && video.videoWidth>0 && video.videoHeight>0)return;
  await new Promise((resolve,reject)=>{
    let settled=false;
    const finish=(error)=>{
      if(settled)return;settled=true;clearTimeout(timer);
      ['loadedmetadata','loadeddata','canplay'].forEach(name=>video.removeEventListener(name,onReady));
      error?reject(error):resolve();
    };
    const onReady=()=>{if(video.readyState>=2&&video.videoWidth>0&&video.videoHeight>0)finish();};
    const timer=setTimeout(()=>finish(new Error('Camera opened but no video frame arrived. Check camera permission and try again.')),8000);
    ['loadedmetadata','loadeddata','canplay'].forEach(name=>video.addEventListener(name,onReady));
    // Recheck after listeners are attached to avoid missing a fast loadeddata event.
    onReady();
  });
}
async function startCamera(){
  showScannerPanel();
  if(scanStream||cameraStarting)return;
  $('scan-result').hidden=true;$('scan-text').textContent='';
  if(!navigator.mediaDevices?.getUserMedia){setScanStatus('Camera access requires HTTPS and browser camera permission. Open this page securely and allow camera access.');return;}
  cameraStarting=true;
  const requestId=++cameraRequestId;
  $('start-scan').disabled=true;
  setScanStatus('Requesting camera permission…');
  try{
    if(!('BarcodeDetector' in window)&&typeof window.jsQR!=='function')throw new Error('QR scanning engine could not load. Check your internet connection and reload.');
    const video=$('scanner-video');
    // Start getUserMedia synchronously inside the real button gesture, before any await.
    const cameraRequest=navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false}).catch(cameraError=>{
      // Some phones expose a camera but reject ideal facing/size constraints.
      if(!['OverconstrainedError','ConstraintNotSatisfiedError'].includes(cameraError.name))throw cameraError;
      return navigator.mediaDevices.getUserMedia({video:true,audio:false});
    });
    scanDetector=null;
    if('BarcodeDetector' in window){
      try{
        const supported=await window.BarcodeDetector.getSupportedFormats();
        if(supported.includes('qr_code'))scanDetector=new window.BarcodeDetector({formats:['qr_code']});
      }catch(_){}
    }
    scanStream=await cameraRequest;
    if(requestId!==cameraRequestId){scanStream.getTracks().forEach(track=>track.stop());scanStream=null;return;}
    video.srcObject=scanStream;video.hidden=false;video.playsInline=true;video.muted=true;video.autoplay=true;
    await video.play();
    await waitForVideoFrame(video);
    $('start-scan').hidden=true;
    $('stop-scan').disabled=false;$('stop-scan').hidden=false;
    lastScanAt=0;
    setScanStatus('Camera is active. Hold the QR code steady inside the camera view; it will scan automatically.');
    detectVideoFrame();
  }catch(error){
    stopCamera();
    $('start-scan').hidden=false;
    $('start-scan').disabled=false;
    const message=error.name==='NotAllowedError'
      ?'Camera permission was denied. Allow camera access for this site in your browser settings, then try again.'
      :error.name==='NotFoundError'
        ?'No camera was found on this device.'
        :error.message||'Could not start the camera. Please try again.';
    setScanStatus(message);
  }finally{cameraStarting=false;}
}
$('start-scan').addEventListener('click',startCamera);
$('stop-scan').addEventListener('click',()=>{stopCamera();setScanStatus('Camera stopped.');});
$('scan-image').addEventListener('change',async()=>{
  const file=$('scan-image').files[0];if(!file)return;
  if(file.size>12*1024*1024){setScanStatus('Please choose an image smaller than 12 MB.');$('scan-image').value='';return;}
  stopCamera();
  $('scan-result').hidden=true;$('scan-text').textContent='';
  showScannerPanel();
  setScanStatus('Reading the selected image…');
  try{
    const result=await decodeQrFile(file);
    if(result)showScanResult(result);
    else setScanStatus('No QR code was found in this image.');
  }catch(error){setScanStatus(error.message||'Could not scan this image in the current browser.');}
});
window.addEventListener('pagehide',stopCamera);
})();