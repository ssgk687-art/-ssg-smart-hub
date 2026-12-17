(() => {
'use strict';

const $ = id => document.getElementById(id);
const canvas = $('editor-canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });
const overlay = $('design-overlay');
const octx = overlay.getContext('2d');
const canvasWrap = $('canvas-wrap');
const stack = $('canvas-stack');
const bgCanvas = $('background-preview');
const bctx = bgCanvas.getContext('2d');
const input = $('image-input');
const empty = $('empty-state');
const status = $('status');
const fileState = $('file-state');
const undoBtn = $('undo-btn');
const redoBtn = $('redo-btn');
const resetBtn = $('reset-btn');
const saveBtn = $('save-btn');
const downloadBtn = $('download-btn');
const brush = $('brush-size');
const brushValue = $('brush-size-value');
const textInput = $('text-input');

const MAX_IMAGE_EDGE = 1800;
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_HISTORY_BYTES = 48 * 1024 * 1024;
const MAX_HISTORY_STEPS = 16;
const BG_SCENE_IDS = ['studio','sunset','aurora','ocean','marble','geometric'];

let original = null;
let mode = 'select';
let brushSize = Number(brush.value) || 36;
let brushHardness = Number($('brush-hardness').value) || 70;
let brushOpacity = Number($('brush-opacity').value) || 100;
let cropMode = false;
let cropSelection = null;
let brushCursor = null;
let bgColor = 'transparent';
let bgImage = null;
let bgGradient = null;
let bgScene = null;
let paintColor = '#ff3b81';
let history = [];
let future = [];
let historyBytes = 0;
let layers = [];
let selected = -1;
let zoom = 1;
let pan = { x: 0, y: 0 };
let gesture = null;
let activePointerId = null;
let loadToken = 0;
let exportUrl = null;
let sampledBackgroundColor = null;

const say = message => { status.textContent = message; };
const cloneLayers = source => source.map(layer => ({ ...layer }));
const setEnabled = enabled => {
  const ids = [
    'undo-btn', 'redo-btn', 'reset-btn', 'save-btn', 'download-btn', 'save-project-btn', 'add-frame', 'circle-photo-crop',
    'brush-size', 'brush-hardness', 'brush-opacity', 'paint-color', 'free-crop-mode', 'apply-free-crop', 'cancel-free-crop', 'text-input', 'add-text', 'clear-text', 'clear-bg', 'add-photo-layer',
    'text-color', 'font-size', 'text-outline-color', 'text-outline-width', 'text-shadow', 'text-spacing', 'text-align', 'update-text', 'duplicate-layer', 'add-shape', 'add-sticker', 'sticker-choice',
    'export-format', 'delete-layer', 'layer-up', 'layer-down', 'clear-text', 'zoom-range', 'layer-image-input',
    'zoom-in', 'zoom-out', 'fit-view', 'pan-mode', 'background-input', 'background-color-input', 'auto-remove-bg', 'ai-remove-bg', 'bg-tolerance', 'filter-brightness', 'filter-contrast', 'filter-saturation', 'filter-warmth', 'filter-tint', 'apply-filter', 'layer-scale', 'layer-opacity', 'layer-rotation', 'layer-flip-h', 'layer-flip-v', 'font-family', 'rotate-left', 'rotate-right', 'crop-ratio', 'apply-crop', 'resize-width', 'resize-height', 'apply-resize'
  ];
  ids.forEach(id => { const element = $(id); if (element) element.disabled = !enabled; });
  document.querySelectorAll('[data-bg]').forEach(element => { element.disabled = !enabled; });
};

const snapshot = () => ({
  width: canvas.width,
  height: canvas.height,
  pixels: ctx.getImageData(0, 0, canvas.width, canvas.height),
  originalPixels: original ? original.getContext('2d').getImageData(0, 0, original.width, original.height) : null,
  layers: cloneLayers(layers),
  selected,
  bgColor,
  bgImage,
  bgGradient,
  bgScene
});
const snapshotBytes = item => (item?.pixels?.data?.byteLength || 0) + (item?.originalPixels?.data?.byteLength || 0);
const totalHistoryBytes = () => [...history, ...future].reduce((sum, item) => sum + snapshotBytes(item), 0);
const trimHistory = () => {
  while (history.length + future.length > MAX_HISTORY_STEPS || totalHistoryBytes() > MAX_HISTORY_BYTES) {
    if (history.length) history.shift();
    else if (future.length) future.shift();
    else break;
  }
  syncHistory();
};
const syncHistory = () => {
  undoBtn.disabled = !history.length;
  redoBtn.disabled = !future.length;
};
const remember = () => {
  if (!original) return;
  history.push(snapshot());
  future = [];
  trimHistory();
};
const restoreSnapshot = item => {
  if (item.width && item.height && (canvas.width !== item.width || canvas.height !== item.height)) {
    [canvas, overlay, bgCanvas, original].forEach(target => {
      if (target) { target.width = item.width; target.height = item.height; }
    });
  }
  ctx.putImageData(item.pixels, 0, 0);
  if (original && item.originalPixels) original.getContext('2d').putImageData(item.originalPixels, 0, 0);
  layers = cloneLayers(item.layers);
  selected = Math.min(item.selected ?? -1, layers.length - 1);
  bgColor = item.bgColor;
  bgImage = item.bgImage;
  bgGradient = item.bgGradient || null;
  bgScene = item.bgScene || null;
  drawLayers();
  syncBackground();
  renderLayersList();
  syncHistory();
};

const setZoom = () => {
  stack.style.transform = 'translate(' + pan.x + 'px,' + pan.y + 'px) scale(' + zoom + ')';
  $('zoom-value').textContent = Math.round(zoom * 100) + '%';
  const panelZoom = $('zoom-value-panel');
  if (panelZoom) panelZoom.textContent = Math.round(zoom * 100) + '%';
  $('zoom-range').value = String(Math.round(zoom * 100));
};

/*
 * Canvases are displayed with object-fit:contain inside a square viewport.
 * Convert screen coordinates through the actual fitted image rectangle, not
 * the full CSS canvas box. This keeps touch and selection accurate for
 * portrait, landscape, zoomed and panned images.
 */
const canvasPoint = (event, clampToImage = false) => {
  const rect = overlay.getBoundingClientRect();
  if (!rect.width || !rect.height || !canvas.width || !canvas.height) return null;
  const imageRatio = canvas.width / canvas.height;
  const boxRatio = rect.width / rect.height;
  let drawWidth = rect.width;
  let drawHeight = rect.height;
  if (imageRatio > boxRatio) drawHeight = rect.width / imageRatio;
  else drawWidth = rect.height * imageRatio;
  const left = rect.left + (rect.width - drawWidth) / 2;
  const top = rect.top + (rect.height - drawHeight) / 2;
  let x = (event.clientX - left) * canvas.width / drawWidth;
  let y = (event.clientY - top) * canvas.height / drawHeight;
  if (!clampToImage && (x < 0 || y < 0 || x > canvas.width || y > canvas.height)) return null;
  x = Math.max(0, Math.min(canvas.width, x));
  y = Math.max(0, Math.min(canvas.height, y));
  return { x, y };
};

const drawLayers = () => {
  octx.clearRect(0, 0, overlay.width, overlay.height);
  layers.forEach((layer, index) => {
    octx.save();
    if (index === selected) {
      const bounds = layerBounds(layer);
      octx.strokeStyle = '#66e6df';
      octx.lineWidth = Math.max(2, canvas.width / 450);
      octx.setLineDash([8, 6]);
      octx.strokeRect(bounds.left - 8, bounds.top - 8, bounds.right - bounds.left + 16, bounds.bottom - bounds.top + 16);
    }
    octx.setLineDash([]);
    octx.globalAlpha = Math.max(0.05, Math.min(1, Number(layer.opacity ?? 100) / 100));
    octx.translate(layer.x, layer.y);
    octx.rotate((Number(layer.rotation) || 0) * Math.PI / 180);
    octx.scale((layer.flipX ? -1 : 1) * (Number(layer.scale) || 1), (layer.flipY ? -1 : 1) * (Number(layer.scale) || 1));
    octx.fillStyle = layer.color;
    if (layer.type === 'image' && layer.image) {
      if (layer.cropShape === 'circle') { const d=Math.min(layer.width,layer.height),sw=layer.image.naturalWidth||layer.image.width,sh=layer.image.naturalHeight||layer.image.height,side=Math.min(sw,sh);octx.beginPath();octx.arc(0,0,d/2,0,Math.PI*2);octx.clip();octx.drawImage(layer.image,(sw-side)/2,(sh-side)/2,side,side,-d/2,-d/2,d,d); }
      else octx.drawImage(layer.image, -layer.width / 2, -layer.height / 2, layer.width, layer.height);
    } else if (layer.type === 'text') {
      octx.font = layer.font;
      octx.textAlign = layer.align || 'center';
      octx.textBaseline = 'middle';
      octx.letterSpacing = (Number(layer.spacing) || 0) + 'px';
      octx.shadowColor = layer.shadowBlur ? (layer.shadowColor || '#000000') : 'transparent';
      octx.shadowBlur = Number(layer.shadowBlur) || 0;
      if (Number(layer.strokeWidth) > 0) { octx.lineWidth = Number(layer.strokeWidth); octx.lineJoin = 'round'; octx.strokeStyle = layer.strokeColor || '#101827'; octx.strokeText(layer.text, 0, 0); }
      octx.fillText(layer.text, 0, 0);
    } else if (layer.type === 'shape') {
      const shapeWidth = Number(layer.width) || layer.size;
      const shapeHeight = Number(layer.height) || layer.size;
      const left = -shapeWidth / 2, top = -shapeHeight / 2;
      if (layer.shapeKind === 'circle') { octx.beginPath(); octx.ellipse(0, 0, shapeWidth / 2, shapeHeight / 2, 0, 0, Math.PI * 2); octx.fill(); }
      else if (layer.shapeKind === 'triangle') { octx.beginPath(); octx.moveTo(0, top); octx.lineTo(shapeWidth / 2, shapeHeight / 2); octx.lineTo(left, shapeHeight / 2); octx.closePath(); octx.fill(); }
      else if (layer.shapeKind === 'line') { octx.beginPath(); octx.moveTo(left, 0); octx.lineTo(shapeWidth / 2, 0); octx.strokeStyle = layer.color; octx.lineWidth = Math.max(3, Number(layer.borderWidth) || 8); octx.stroke(); }
      else if (layer.shapeKind === 'frame') { octx.strokeStyle = layer.color; octx.lineWidth = Math.max(3, Number(layer.borderWidth) || 14); if (layer.frameStyle === 'circle') { octx.beginPath(); octx.ellipse(0, 0, shapeWidth / 2, shapeHeight / 2, 0, 0, Math.PI * 2); octx.stroke(); } else if (layer.frameStyle === 'rounded' && octx.roundRect) { octx.beginPath(); octx.roundRect(left, top, shapeWidth, shapeHeight, Math.min(shapeWidth, shapeHeight) * .08); octx.stroke(); } else octx.strokeRect(left, top, shapeWidth, shapeHeight); }
      else if (layer.shapeKind === 'rounded' && octx.roundRect) { octx.beginPath(); octx.roundRect(left, top, shapeWidth, shapeHeight, Math.min(shapeWidth, shapeHeight) * .12); octx.fill(); }
      else octx.fillRect(left, top, shapeWidth, shapeHeight);
    } else if (layer.type === 'sticker') {
      octx.font = layer.size + 'px system-ui';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(layer.text, 0, 0);
    }
    octx.restore();
  });
  if (brushCursor && (mode === 'erase' || mode === 'restore' || mode === 'paint')) { octx.save(); octx.beginPath(); octx.arc(brushCursor.x,brushCursor.y,brushSize/2,0,Math.PI*2); octx.strokeStyle='#ffffff'; octx.lineWidth=Math.max(1,canvas.width/900); octx.setLineDash([5,4]); octx.stroke(); octx.restore(); }
  if (cropSelection) { octx.save(); octx.strokeStyle = '#ffffff'; octx.lineWidth = Math.max(2, canvas.width / 500); octx.setLineDash([12,7]); octx.fillStyle = '#68e6d8'; octx.globalAlpha = .13; octx.fillRect(cropSelection.left,cropSelection.top,cropSelection.width,cropSelection.height); octx.globalAlpha = 1; octx.strokeRect(cropSelection.left,cropSelection.top,cropSelection.width,cropSelection.height); octx.restore(); }
};

const layerBounds = layer => {
  let width = layer.size;
  let height = layer.size;
  if (layer.type === 'image') {
    width = layer.width || layer.size;
    height = layer.height || layer.size;
  } else if (layer.type === 'shape') {
    width = Number(layer.width) || layer.size;
    height = Number(layer.height) || layer.size;
  } else if (layer.type === 'text') {
    octx.save();
    octx.font = layer.font;
    width = Math.max(24, octx.measureText(layer.text).width + (Number(layer.spacing) || 0) * Math.max(0, String(layer.text).length - 1));
    height = Math.max(layer.size, 24) + (Number(layer.shadowBlur) || 0) * 2;
    octx.restore();
  } else if (layer.type === 'sticker') {
    octx.save();
    octx.font = layer.size + 'px system-ui';
    width = Math.max(layer.size, octx.measureText(layer.text).width);
    height = layer.size;
    octx.restore();
  }
  const scale = Number(layer.scale) || 1;
  width *= scale;
  height *= scale;
  const angle = (Number(layer.rotation) || 0) * Math.PI / 180;
  const rotatedWidth = Math.abs(width * Math.cos(angle)) + Math.abs(height * Math.sin(angle));
  const rotatedHeight = Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle));
  const alignmentOffset = layer.type === 'text' ? (layer.align === 'left' ? width / 2 : layer.align === 'right' ? -width / 2 : 0) * scale : 0;
  const centerX = layer.x + alignmentOffset;
  return {
    left: centerX - rotatedWidth / 2,
    right: centerX + rotatedWidth / 2,
    top: layer.y - rotatedHeight / 2,
    bottom: layer.y + rotatedHeight / 2
  };
};

const hitTestLayer = point => {
  for (let index = layers.length - 1; index >= 0; index--) {
    const bounds = layerBounds(layers[index]);
    const pad = Math.max(10, canvas.width * 0.012);
    if (point.x >= bounds.left - pad && point.x <= bounds.right + pad &&
        point.y >= bounds.top - pad && point.y <= bounds.bottom + pad) return index;
  }
  return -1;
};

const drawSceneBackground = scene => {
 const w=bgCanvas.width,h=bgCanvas.height,g=bctx.createLinearGradient(0,0,0,h);
 const stops=scene==='sunset'?['#38134f','#d34e75','#ffad70','#ffe0a4']:scene==='aurora'?['#06152d','#123b56','#123a45','#071426']:scene==='ocean'?['#092b52','#087e9c','#49c4c0','#e1f5d5']:scene==='marble'?['#f4eee7','#d9d0c7','#fffaf4']:scene==='geometric'?['#101a38','#32256d','#0f6b78']:['#08152d','#243b61','#0a1020'];
 stops.forEach((v,i)=>g.addColorStop(i/(stops.length-1),v));bctx.fillStyle=g;bctx.fillRect(0,0,w,h);
 if(scene==='studio'){const glow=bctx.createRadialGradient(w*.5,h*.34,2,w*.5,h*.34,w*.58);glow.addColorStop(0,'#ffffff66');glow.addColorStop(1,'#ffffff00');bctx.fillStyle=glow;bctx.fillRect(0,0,w,h);bctx.fillStyle='#070d18aa';bctx.fillRect(0,h*.78,w,h*.22);bctx.strokeStyle='#9bbcff66';bctx.lineWidth=w*.004;bctx.beginPath();bctx.ellipse(w*.5,h*.84,w*.42,h*.08,0,0,Math.PI*2);bctx.stroke();}
 else if(scene==='sunset'){bctx.fillStyle='#ffe7a4';bctx.beginPath();bctx.arc(w*.72,h*.32,w*.13,0,Math.PI*2);bctx.fill();for(let i=0;i<2;i++){bctx.fillStyle=i?'#301e50':'#592c62';bctx.beginPath();bctx.moveTo(0,h*(.68+i*.13));bctx.lineTo(w*.28,h*(.4+i*.16));bctx.lineTo(w*.52,h*(.72+i*.13));bctx.lineTo(w*.78,h*(.46+i*.17));bctx.lineTo(w,h*(.7+i*.12));bctx.lineTo(w,h);bctx.lineTo(0,h);bctx.fill();}}
 else if(scene==='aurora'){for(let i=0;i<5;i++){bctx.beginPath();bctx.moveTo(-w*.1,h*(.22+i*.1));bctx.bezierCurveTo(w*.2,h*(.02+i*.08),w*.55,h*(.48+i*.06),w*1.1,h*(.12+i*.1));bctx.strokeStyle=['#5ef2cf66','#7bdcff66','#a78bfa55','#57e7c666','#8af0ff44'][i];bctx.lineWidth=w*.075;bctx.stroke();}}
 else if(scene==='ocean'){for(let i=0;i<7;i++){const y=h*(.48+i*.09);bctx.beginPath();bctx.moveTo(0,y);for(let x=0;x<=w;x+=w/8)bctx.lineTo(x,y+Math.sin(x/w*Math.PI*2+i)*h*.035);bctx.strokeStyle=i%2?'#d7fff899':'#ffffff66';bctx.lineWidth=w*.008;bctx.stroke();}}
 else if(scene==='marble'){for(let i=0;i<10;i++){bctx.beginPath();bctx.moveTo(-w*.1,h*i/9);bctx.bezierCurveTo(w*.24,h*(i/9+.12),w*.62,h*(i/9-.12),w*1.1,h*(i/9+.08));bctx.strokeStyle=i%2?'#9b8e8a66':'#ffffffcc';bctx.lineWidth=w*.012;bctx.stroke();}}
 else if(scene==='geometric'){const colors=['#62e6d5','#8b7cff','#ffb86b','#f472b6'];for(let i=0;i<12;i++){const x=(i*173%997)/997*w,y=(i*293%991)/991*h,r=w*(.06+(i%4)*.025);bctx.save();bctx.translate(x,y);bctx.rotate(i*.43);bctx.fillStyle=colors[i%4]+'66';bctx.fillRect(-r,-r,r*2,r*2);bctx.restore();}}
};
const drawBackground = () => {
  bctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  if (bgImage) bctx.drawImage(bgImage, 0, 0, bgCanvas.width, bgCanvas.height);
  else if (bgScene) drawSceneBackground(bgScene);
  else if (bgGradient) {
    const g=bctx.createLinearGradient(0,0,bgCanvas.width,bgCanvas.height);
    bgGradient.colors.forEach((c,i)=>g.addColorStop(i/(bgGradient.colors.length-1),c));
    bctx.fillStyle=g;bctx.fillRect(0,0,bgCanvas.width,bgCanvas.height);
    if(bgGradient.pattern!=='plain'){bctx.save();bctx.globalAlpha=.15;bctx.fillStyle='#fff';const step=Math.max(20,bgCanvas.width/24);for(let y=0;y<bgCanvas.height;y+=step)for(let x=0;x<bgCanvas.width;x+=step){if(bgGradient.pattern==='dots'){bctx.beginPath();bctx.arc(x,y,2.5,0,Math.PI*2);bctx.fill();}else bctx.fillRect(x,y,1.5,bgCanvas.height);}bctx.restore();}
  }
  else if (bgColor !== 'transparent') {
    bctx.fillStyle = bgColor;
    bctx.fillRect(0, 0, bgCanvas.width, bgCanvas.height);
  }
};
const syncBackground = () => {
  document.querySelectorAll('[data-bg]').forEach(button => {
    const active = button.dataset.bg === bgColor;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const customColor = $('background-color-input');
  if (customColor && /^#[0-9a-f]{6}$/i.test(bgColor)) customColor.value = bgColor;
  document.querySelectorAll('[data-bg-frame]').forEach(b=>b.classList.toggle('active',b.dataset.bgFrame===(bgGradient?.id||'')));
  document.querySelectorAll('[data-bg-scene]').forEach(b=>b.classList.toggle('active',b.dataset.bgScene===(bgScene||'')));
  drawBackground();
};

const renderLayersList = () => {
  const list = $('layers-list');
  list.replaceChildren();
  layers.forEach((layer, index) => {
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'layer-row' + (index === selected ? ' selected' : '');
    row.textContent = (layer.type === 'image' ? '▧' : layer.type === 'text' ? 'T' : layer.type === 'sticker' ? '★' : '■') + ' ' + (layer.name || layer.text || (layer.type === 'image' ? 'Photo' : 'Shape')).slice(0, 22);
    row.setAttribute('aria-pressed', String(index === selected));
    row.addEventListener('click', () => {
      selected = index;
      if (layers[index].type === 'text') $('text-input').value = layers[index].text;
      drawLayers();
      renderLayersList();
    });
    list.append(row);
  });
  $('layer-count').textContent = layers.length + ' layer' + (layers.length === 1 ? '' : 's');
  $('clear-text').disabled = layers.length === 0;
  $('delete-layer').disabled = selected < 0;
  $('layer-up').disabled = selected < 0 || selected === layers.length - 1;
  $('layer-down').disabled = selected <= 0;
  const layer = layers[selected];
  const controls = ['layer-scale','layer-opacity','layer-rotation','layer-flip-h','layer-flip-v'];
  $('circle-photo-crop').disabled = !layer || layer.type !== 'image';
  $('circle-photo-crop').textContent = window.SSGImageI18N?.t('circleCrop') || 'Circle profile crop';
  $('circle-photo-crop').setAttribute('aria-pressed',String(layer?.type === 'image' && layer.cropShape === 'circle'));
  controls.forEach(id => { if ($(id)) $(id).disabled = !layer; });
  ['font-family','font-size','text-outline-color','text-outline-width','text-shadow','text-spacing','text-align','update-text'].forEach(id => { if ($(id)) $(id).disabled = !layer || layer.type !== 'text'; });
  ['text-color','duplicate-layer'].forEach(id => { if ($(id)) $(id).disabled = !layer; });
  document.querySelectorAll('[data-nudge]').forEach(button => { button.disabled = !layer; });
  if (layer) {
    if (layer.type === 'text') $('text-input').value = layer.text;
    $('layer-scale').value = String(Math.round((Number(layer.scale) || 1) * 100));
    $('layer-scale-value').textContent = $('layer-scale').value + '%';
    $('layer-opacity').value = String(layer.opacity ?? 100);
    $('layer-opacity-value').textContent = $('layer-opacity').value + '%';
    $('layer-rotation').value = String(layer.rotation || 0);
    $('layer-rotation-value').textContent = $('layer-rotation').value + '°';
    if (layer.type === 'text') { $('font-family').value=layer.family||'Arial';$('font-size').value=String(layer.size||48);$('text-color').value=layer.color||'#ffffff';$('text-outline-color').value=layer.strokeColor||'#101827';$('text-outline-width').value=String(layer.strokeWidth||0);$('text-shadow').value=String(layer.shadowBlur||0);$('text-spacing').value=String(layer.spacing||0);$('text-align').value=layer.align||'center'; }
  }
};

const revokeExportUrl = () => {
  if (exportUrl) URL.revokeObjectURL(exportUrl);
  exportUrl = null;
  const link = $('download-link');
  if (link) link.hidden = true;
};

const loadPhoto = file => {
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) {
    say('Please choose a PNG, JPG or WebP image.');
    return;
  }
  if (file.size > MAX_FILE_BYTES) {
    say('This image is larger than 25 MB. Choose a smaller photo for reliable mobile editing.');
    return;
  }
  const token = ++loadToken;
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    URL.revokeObjectURL(url);
    if (token !== loadToken) return;
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(image.naturalWidth, image.naturalHeight));
    const width = Math.max(1, Math.round(image.naturalWidth * scale));
    const height = Math.max(1, Math.round(image.naturalHeight * scale));
    [canvas, overlay, bgCanvas].forEach(target => { target.width = width; target.height = height; });
    original = document.createElement('canvas');
    original.width = width;
    original.height = height;
    original.getContext('2d').drawImage(image, 0, 0, width, height);
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(original, 0, 0);
    layers = [];
    selected = -1;
    bgColor = 'transparent';
    bgImage = null;
    bgGradient = null;
    bgScene = null;
    history = [];
    future = [];
    zoom = 1;
    pan = { x: 0, y: 0 };
    gesture = null;
    activePointerId = null;
    revokeExportUrl();
    setZoom();
    drawLayers();
    syncBackground();
    empty.hidden = true;
    canvas.hidden = false;
    overlay.hidden = false;
    bgCanvas.hidden = false;
    stack.hidden = false;
    fileState.textContent = file.name.slice(0, 24);
    setEnabled(true);
    syncHistory();
    renderLayersList();
    mode = 'select';
    document.querySelectorAll('[data-mode]').forEach(button => {
      const active = button.dataset.mode === 'select';
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    canvas.style.filter = 'none';
    selectedFilter = 'original';
    renderFilterThumbnails();
    document.querySelectorAll('[data-filter]').forEach(button => button.classList.toggle('active', button.dataset.filter === 'original'));
    updateFilterPreview();
    $('resize-width').value = String(width);
    $('resize-height').value = String(height);
    say('Photo ready. Select / Move is active. Choose Erase only when you want to remove pixels.');
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    if (token === loadToken) say('This image could not be opened. Try another file.');
  };
  image.src = url;
};

$('choose-image').addEventListener('click', () => input.click());
const chooseImageIcon = $('choose-image-icon');
if (chooseImageIcon) chooseImageIcon.addEventListener('click', () => input.click());
const fallbackChoose = $('choose-image-fallback');
if (fallbackChoose) fallbackChoose.addEventListener('click', () => input.click());
input.addEventListener('change', () => {
  loadPhoto(input.files?.[0]);
  input.value = '';
});

document.querySelectorAll('[data-mode]').forEach(button => {
  button.addEventListener('click', () => {
    mode = button.dataset.mode;
    document.querySelectorAll('[data-mode]').forEach(item => {
      const active = item === button;
      item.classList.toggle('selected', active);
      item.setAttribute('aria-pressed', String(active));
    });
    say(mode === 'erase' ? 'Erase mode: brush away pixels.' :
      mode === 'restore' ? 'Restore mode: bring original pixels back.' :
      mode === 'sample' ? 'Tap a background-only area on the photo to sample its color.' :
      'Select mode: tap a layer and drag it to position.');
  });
});

brush.addEventListener('input', () => {
  brushSize = Number(brush.value);
  brushValue.value = brushSize + ' px';
  brushValue.textContent = brushSize + ' px';
});
$('brush-hardness').addEventListener('input',()=>{brushHardness=Number($('brush-hardness').value);$('brush-hardness-value').textContent=brushHardness+'%';});
$('brush-opacity').addEventListener('input',()=>{brushOpacity=Number($('brush-opacity').value);$('brush-opacity-value').textContent=brushOpacity+'%';});
$('paint-color').addEventListener('input',()=>{paintColor=$('paint-color').value;});

const dab = point => {
  const radius=brushSize/2,left=Math.max(0,Math.floor(point.x-radius)),top=Math.max(0,Math.floor(point.y-radius)),right=Math.min(canvas.width,Math.ceil(point.x+radius)),bottom=Math.min(canvas.height,Math.ceil(point.y+radius));
  if(right<=left||bottom<=top)return;
  if(mode==='erase'){
    const gradient=ctx.createRadialGradient(point.x,point.y,radius*Math.min(.98,brushHardness/100),point.x,point.y,radius);
    gradient.addColorStop(0,'rgba(0,0,0,'+brushOpacity/100+')');gradient.addColorStop(1,'rgba(0,0,0,0)');
    ctx.save();ctx.globalCompositeOperation='destination-out';ctx.fillStyle=gradient;ctx.beginPath();ctx.arc(point.x,point.y,radius,0,Math.PI*2);ctx.fill();ctx.restore();
  }else if(mode==='paint'){
    const g=ctx.createRadialGradient(point.x,point.y,radius*Math.min(.98,brushHardness/100),point.x,point.y,radius);g.addColorStop(0,paintColor);g.addColorStop(1,paintColor+'00');ctx.save();ctx.globalAlpha=brushOpacity/100;ctx.fillStyle=g;ctx.beginPath();ctx.arc(point.x,point.y,radius,0,Math.PI*2);ctx.fill();ctx.restore();
  }else if(original){
    const width=right-left,height=bottom-top;
    const current=ctx.getImageData(left,top,width,height);
    const source=original.getContext('2d').getImageData(left,top,width,height);
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){const distance=Math.hypot(left+x+.5-point.x,top+y+.5-point.y);if(distance>radius)continue;const edge=Math.max(0,Math.min(1,(radius-distance)/Math.max(1,radius*(1-brushHardness/100)))),strength=(brushHardness>=100?1:edge*edge*(3-2*edge))*brushOpacity/100,i=(y*width+x)*4;for(let channel=0;channel<4;channel++)current.data[i+channel]=Math.round(current.data[i+channel]*(1-strength)+source.data[i+channel]*strength);}
    ctx.putImageData(current,left,top);
  }
};
const paintSegment = (from, to) => {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.ceil(distance / Math.max(2, brushSize / 4)));
  for (let step = 1; step <= steps; step++) {
    const ratio = step / steps;
    dab({ x: from.x + (to.x - from.x) * ratio, y: from.y + (to.y - from.y) * ratio });
  }
};

const finishGesture = pointerId => {
  if (!gesture || (pointerId !== undefined && gesture.pointerId !== pointerId)) return;
  const completed = gesture;
  gesture = null;
  activePointerId = null;
  if (completed.kind === 'brush') say(mode === 'erase' ? 'Soft-edge erase stroke applied.' : mode === 'paint' ? 'Paint stroke applied.' : 'Original pixels restored with brush strength.');
  if (completed.kind === 'crop') { cropSelection={left:Math.min(completed.start.x,completed.last.x),top:Math.min(completed.start.y,completed.last.y),width:Math.abs(completed.last.x-completed.start.x),height:Math.abs(completed.last.y-completed.start.y)};drawLayers();say('Crop area selected. Tap Apply selection.'); }
  if (completed.kind === 'layer') {
    renderLayersList();
    say('Layer position updated.');
  }
};

overlay.addEventListener('pointerdown', event => {
  if (pinchBase || !original || activePointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
  const point = canvasPoint(event);
  if (!point) return;
  event.preventDefault();
  activePointerId = event.pointerId;
  try { overlay.setPointerCapture(event.pointerId); } catch (_) { /* capture can be unavailable in synthetic events */ }

  if(cropMode){gesture={kind:'crop',pointerId:event.pointerId,start:point,last:point};cropSelection={left:point.x,top:point.y,width:0,height:0};drawLayers();return;}
  if ($('pan-mode').getAttribute('aria-pressed') === 'true') {
    gesture = { kind: 'pan', pointerId: event.pointerId, startX: event.clientX, startY: event.clientY, panX: pan.x, panY: pan.y };
    return;
  }
  if (mode === 'sample') {
    const pixel = ctx.getImageData(Math.floor(point.x), Math.floor(point.y), 1, 1).data;
    sampledBackgroundColor = [pixel[0], pixel[1], pixel[2]];
    const chip = $('sampled-bg-color');
    if (chip) { chip.hidden = false; chip.style.backgroundColor = 'rgb(' + sampledBackgroundColor.join(',') + ')'; }
    say('Background color sampled. Open Background and tap Remove background.');
    mode = 'select';
    document.querySelectorAll('[data-mode]').forEach(button => {
      const active = button.dataset.mode === 'select';
      button.classList.toggle('selected', active);
      button.setAttribute('aria-pressed', String(active));
    });
    return;
  }
  if (mode === 'erase' || mode === 'restore' || mode === 'paint') {
    remember();
    gesture = { kind: 'brush', pointerId: event.pointerId, last: point };
    brushCursor = point; drawLayers(); dab(point);
    return;
  }
  const hit = hitTestLayer(point);
  if (hit >= 0) {
    remember();
    selected = hit;
    gesture = { kind: 'layer', pointerId: event.pointerId, offsetX: point.x - layers[hit].x, offsetY: point.y - layers[hit].y };
    drawLayers();
    renderLayersList();
  } else {
    selected = -1;
    drawLayers();
    renderLayersList();
  }
});

overlay.addEventListener('pointermove', event => {
  if (pinchBase) return;
  if (!gesture) { if (mode === 'erase' || mode === 'restore' || mode === 'paint') { const point=canvasPoint(event,true); if(point){brushCursor=point;drawLayers();} } return; }
  if (gesture.pointerId !== event.pointerId) return;
  event.preventDefault();
  if (gesture.kind === 'brush') {
    const point = canvasPoint(event);
    if (!point) return;
    paintSegment(gesture.last, point);
    gesture.last = point; brushCursor = point; drawLayers();
  } else if (gesture.kind === 'layer') {
    const point = canvasPoint(event, true);
    const layer = layers[selected];
    if (!point || !layer) return;
    layer.x = Math.max(0, Math.min(canvas.width, point.x - gesture.offsetX));
    layer.y = Math.max(0, Math.min(canvas.height, point.y - gesture.offsetY));
    drawLayers();
  } else if(gesture.kind==='crop'){const point=canvasPoint(event,true);if(!point)return;gesture.last=point;cropSelection={left:Math.min(gesture.start.x,point.x),top:Math.min(gesture.start.y,point.y),width:Math.abs(point.x-gesture.start.x),height:Math.abs(point.y-gesture.start.y)};drawLayers();
  } else if (gesture.kind === 'pan') {
    pan.x = gesture.panX + event.clientX - gesture.startX;
    pan.y = gesture.panY + event.clientY - gesture.startY;
    setZoom();
  }
});
let pinchBase=null;const touchDistance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);overlay.addEventListener('touchstart',e=>{if(e.touches.length!==2)return;e.preventDefault();gesture=null;activePointerId=null;const distance=Math.max(1,touchDistance(e.touches));if(selected>=0&&layers[selected]){remember();pinchBase={kind:'layer',distance,scale:Number(layers[selected].scale)||1};say('Pinch with two fingers to resize the selected layer.');}else pinchBase={kind:'canvas',distance,zoom};},{passive:false});overlay.addEventListener('touchmove',e=>{if(!pinchBase||e.touches.length!==2)return;e.preventDefault();const factor=touchDistance(e.touches)/pinchBase.distance;if(pinchBase.kind==='layer'&&selected>=0&&layers[selected]){layers[selected].scale=Math.max(.15,Math.min(5,pinchBase.scale*factor));drawLayers();renderLayersList();}else{zoom=Math.max(.5,Math.min(2.5,pinchBase.zoom*factor));setZoom();}},{passive:false});const finishPinch=e=>{if(e.touches.length<2&&pinchBase){const kind=pinchBase.kind;pinchBase=null;if(kind==='layer'){renderLayersList();say('Selected layer resized with two fingers.');}else say('Canvas zoom: '+Math.round(zoom*100)+'%.');}};overlay.addEventListener('touchend',finishPinch,{passive:true});overlay.addEventListener('touchcancel',finishPinch,{passive:true});
overlay.addEventListener('pointerleave',()=>{if(brushCursor){brushCursor=null;drawLayers();}});
overlay.addEventListener('pointerup', event => finishGesture(event.pointerId));
overlay.addEventListener('pointercancel', event => finishGesture(event.pointerId));
overlay.addEventListener('lostpointercapture', event => finishGesture(event.pointerId));

undoBtn.addEventListener('click', () => {
  if (!history.length) return;
  future.push(snapshot());
  restoreSnapshot(history.pop());
  trimHistory();
  say('Last edit undone.');
});
redoBtn.addEventListener('click', () => {
  if (!future.length) return;
  history.push(snapshot());
  restoreSnapshot(future.pop());
  trimHistory();
  say('Edit restored.');
});
resetBtn.addEventListener('click', () => {
  if (!original) return;
  remember();
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(original, 0, 0);
  layers = [];
  selected = -1;
  bgColor = 'transparent';
  bgImage = null; bgGradient = null; bgScene = null;
  drawLayers();
  syncBackground();
  renderLayersList();
  say('Photo reset to original.');
});

document.querySelectorAll('[data-bg]').forEach(button => {
  button.addEventListener('click', () => {
    if (!original) return;
    remember();
    bgColor = button.dataset.bg;
    bgImage = null; bgGradient = null; bgScene = null;
    syncBackground();
    say('Background preview updated.');
  });
});
$('background-color-input').addEventListener('input', event => {
  if (!original) return;
  remember();
  bgColor = event.target.value;
  bgImage = null; bgGradient=null; bgScene=null;
  syncBackground();
  say('Custom background color applied.');
});

// 120 local gradient backgrounds with optional dot/grid texture.
const bgColors=[['#101c3a','#2563eb','#67e8f9'],['#3b0764','#db2777','#fb7185'],['#052e16','#16a34a','#a3e635'],['#431407','#ea580c','#facc15'],['#172554','#4f46e5','#c4b5fd'],['#4c0519','#be123c','#fda4af'],['#164e63','#0891b2','#99f6e4'],['#27272a','#71717a','#e4e4e7'],['#713f12','#ca8a04','#fef08a'],['#312e81','#7c3aed','#f0abfc'],['#134e4a','#0d9488','#99f6e4'],['#7f1d1d','#dc2626','#fed7aa']];
for(let i=0;i<120;i++){const hue=(i*17)%360;const colors=['hsl('+hue+',72%,22%)','hsl('+((hue+42)%360)+',82%,48%)','hsl('+((hue+86)%360)+',92%,78%)'];const id='bgframe'+String(i+1).padStart(3,'0');const b=document.createElement('button');b.type='button';b.className='background-frame-swatch';b.dataset.bgFrame=id;b.style.background='linear-gradient('+(i*29%360)+'deg,'+colors.join(',')+')';b.title='Background frame '+(i+1);b.setAttribute('aria-label',b.title);b.addEventListener('click',()=>{if(!original)return;remember();bgImage=null;bgColor='transparent';bgScene=null;bgGradient={id,colors,pattern:i%3===0?'dots':i%3===1?'grid':'plain'};syncBackground();say('Background frame '+(i+1)+' applied.');});$('background-frame-gallery').append(b);}
const sceneGallery=$('background-scene-gallery');const sceneLabels={studio:'sceneStudio',sunset:'sceneSunset',aurora:'sceneAurora',ocean:'sceneOcean',marble:'sceneMarble',geometric:'sceneGeometric'};BG_SCENE_IDS.forEach(id=>{const label=window.SSGImageI18N?.t(sceneLabels[id])||id;const b=document.createElement('button');b.type='button';b.className='background-scene-card';b.dataset.bgScene=id;b.dataset.i18n=sceneLabels[id];b.textContent=label;b.setAttribute('aria-label',label+' background scene');b.addEventListener('click',()=>{if(!original)return;remember();bgScene=id;bgImage=null;bgGradient=null;bgColor='transparent';syncBackground();say(label+' background applied.');});sceneGallery.append(b);});
$('background-input').addEventListener('change', event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > MAX_FILE_BYTES) {
    say('Choose a PNG, JPG or WebP background smaller than 25 MB.');
    return;
  }
  const url = URL.createObjectURL(file);
  const image = new Image();
  image.onload = () => {
    URL.revokeObjectURL(url);
    remember();
    bgImage = image;
    bgColor = 'transparent'; bgGradient = null; bgScene = null;
    syncBackground();
    say('Photo background preview updated.');
  };
  image.onerror = () => {
    URL.revokeObjectURL(url);
    say('Background image could not be opened.');
  };
  image.src = url;
});

$('clear-bg').addEventListener('click', () => {
  if (!original) return;
  remember();
  bgColor = 'transparent';
  bgImage = null; bgGradient = null; bgScene = null;
  syncBackground();
  say('Background cleared.');
});

const photoLayerInput = $('layer-image-input');
$('add-photo-layer').addEventListener('click', () => photoLayerInput.click());
$('circle-photo-crop').addEventListener('click',()=>{if(selected<0||layers[selected]?.type!=='image')return;remember();const layer=layers[selected];if(layer.cropShape==='circle'){layer.cropShape=null;layer.width=layer.cropOriginalWidth||layer.width;layer.height=layer.cropOriginalHeight||layer.height;delete layer.cropOriginalWidth;delete layer.cropOriginalHeight;say('Photo returned to its original crop.');}else{layer.cropOriginalWidth=layer.width;layer.cropOriginalHeight=layer.height;const d=Math.min(layer.width,layer.height);layer.width=d;layer.height=d;layer.cropShape='circle';say('Round profile photo crop applied.');}drawLayers();renderLayersList();});
photoLayerInput.addEventListener('change', event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  if (!file) return;
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > MAX_FILE_BYTES) {
    say('Choose a PNG, JPG or WebP photo smaller than 25 MB.');
    return;
  }
  const url = URL.createObjectURL(file);
  const photo = new Image();
  photo.onload = () => {
    URL.revokeObjectURL(url);
    const maxWidth = canvas.width * .42;
    const scale = Math.min(maxWidth / photo.naturalWidth, (canvas.height * .55) / photo.naturalHeight, 1);
    remember();
    layers.push({type:'image',name:file.name.replace(/\.[^.]+$/,'').slice(0,24),image:photo,x:canvas.width/2,y:canvas.height/2,width:photo.naturalWidth*scale,height:photo.naturalHeight*scale});
    selected=layers.length-1;
    drawLayers();
    renderLayersList();
    say('Photo layer added. Drag it to position; add more photos to build a collage.');
  };
  photo.onerror = () => { URL.revokeObjectURL(url); say('This photo could not be opened.'); };
  photo.src = url;
});

const addLayer = layer => {
  remember();
  layers.push(layer);
  selected = layers.length - 1;
  drawLayers();
  renderLayersList();
};
$('add-text').addEventListener('click', () => {
  const text = textInput.value.trim();
  if (!text) {
    say('Enter text before adding a layer.');
    textInput.focus();
    return;
  }
  const size = Number($('font-size').value);
  const family = $('font-family').value || 'Arial';
  addLayer({ type:'text',text,x:canvas.width/2,y:canvas.height*.78,color:$('text-color').value,size,family,font:'bold '+size+'px "'+family+'"',strokeColor:$('text-outline-color').value,strokeWidth:Number($('text-outline-width').value),shadowBlur:Number($('text-shadow').value),shadowColor:'#000000',spacing:Number($('text-spacing').value),align:$('text-align').value });
  say('Text added. Tap its layer and drag it on the canvas.');
});
$('add-shape').addEventListener('click', () => addLayer({
  type: 'shape', name: $('shape-kind').selectedOptions[0].textContent, shapeKind: $('shape-kind').value, text: '', x: canvas.width / 2, y: canvas.height / 2,
  size: Math.min(canvas.width, canvas.height) * 0.22, width: Math.min(canvas.width, canvas.height) * .34, height: Math.min(canvas.width, canvas.height) * .24, color: $('text-color').value
}));
$('add-frame').addEventListener('click', () => addLayer({
  type: 'shape', name: 'Photo frame', shapeKind: 'frame', frameStyle: $('frame-style').value, text: '', x: canvas.width / 2, y: canvas.height / 2,
  size: Math.min(canvas.width, canvas.height) * .34, width: Math.min(canvas.width, canvas.height) * .72, height: Math.min(canvas.width, canvas.height) * .54, borderWidth: Math.max(8, Math.min(canvas.width, canvas.height) * .012), color: $('text-color').value
}));
$('add-sticker').addEventListener('click', () => addLayer({
  type: 'sticker', name: 'Sticker ' + $('sticker-choice').value, text: $('sticker-choice').value, x: canvas.width / 2, y: canvas.height / 2,
  size: Math.max(48, canvas.width * 0.14), color: $('text-color').value
}));
document.querySelectorAll('[data-sticker]').forEach(button => button.addEventListener('click', () => { $('sticker-choice').value = button.dataset.sticker; $('add-sticker').click(); }));

const beginLayerStyleEdit = event => {
  if (selected < 0 || !layers[selected] || (event.target.id === 'font-size' && layers[selected].type !== 'text')) return;
  if (event.type === 'focus' || event.type === 'pointerdown' || event.type === 'keydown') {
    if (event.target.dataset.historyOpen !== 'true') {
      remember();
      event.target.dataset.historyOpen = 'true';
    }
  }
};
['text-color', 'font-size'].forEach(id => {
  const control = $(id);
  control.addEventListener('focus', beginLayerStyleEdit);
  control.addEventListener('pointerdown', beginLayerStyleEdit);
  control.addEventListener('keydown', beginLayerStyleEdit);
  control.addEventListener('change', () => { delete control.dataset.historyOpen; });
  control.addEventListener('blur', () => { delete control.dataset.historyOpen; });
});
$('text-color').addEventListener('input', () => {
  if (selected < 0) return;
  layers[selected].color = $('text-color').value;
  drawLayers();
});
$('font-size').addEventListener('input', () => {
  if (selected < 0 || layers[selected].type !== 'text') return;
  const layer = layers[selected];
  layer.size = Number($('font-size').value);
  layer.font = 'bold ' + layer.size + 'px "' + (layer.family || 'Arial') + '"';
  drawLayers();
});
$('font-family').addEventListener('change', () => {
  if (selected < 0 || layers[selected].type !== 'text') return;
  remember();
  const layer = layers[selected];
  layer.family = $('font-family').value;
  layer.font = 'bold ' + layer.size + 'px "' + layer.family + '"';
  drawLayers();
});
const updateSelectedTextStyle=()=>{if(selected<0||layers[selected].type!=='text')return;const l=layers[selected];l.color=$('text-color').value;l.strokeColor=$('text-outline-color').value;l.strokeWidth=Number($('text-outline-width').value);l.shadowBlur=Number($('text-shadow').value);l.spacing=Number($('text-spacing').value);l.align=$('text-align').value;l.size=Number($('font-size').value);l.family=$('font-family').value||'Arial';l.font='bold '+l.size+'px "'+l.family+'"';drawLayers();};
['text-outline-color','text-outline-width','text-shadow','text-spacing','text-align'].forEach(id=>{const c=$(id);c.addEventListener('pointerdown',beginLayerStyleEdit);c.addEventListener('focus',beginLayerStyleEdit);c.addEventListener('input',updateSelectedTextStyle);c.addEventListener('change',()=>delete c.dataset.historyOpen);c.addEventListener('blur',()=>delete c.dataset.historyOpen);});
$('update-text').addEventListener('click',()=>{if(selected<0||layers[selected].type!=='text')return;const value=textInput.value.trim();if(!value){say('Type the new wording first.');return;}remember();layers[selected].text=value;updateSelectedTextStyle();renderLayersList();say('Selected text updated.');});
$('duplicate-layer').addEventListener('click',()=>{if(selected<0)return;remember();const c={...layers[selected],x:Math.min(canvas.width,layers[selected].x+24),y:Math.min(canvas.height,layers[selected].y+24)};layers.push(c);selected=layers.length-1;drawLayers();renderLayersList();say('Layer duplicated.');});
document.querySelectorAll('[data-nudge]').forEach(button=>button.addEventListener('click',()=>{if(selected<0)return;remember();const amount=1/Math.max(.5,zoom),d=button.dataset.nudge;if(d==='up')layers[selected].y-=amount;if(d==='down')layers[selected].y+=amount;if(d==='left')layers[selected].x-=amount;if(d==='right')layers[selected].x+=amount;drawLayers();renderLayersList();}));
const beginTransformEdit = event => {
  if (selected < 0) return;
  if (event.type === 'pointerdown' || event.type === 'focus' || event.type === 'keydown') {
    if (event.currentTarget.dataset.historyOpen !== 'true') {
      remember();
      event.currentTarget.dataset.historyOpen = 'true';
    }
  }
};
['layer-scale','layer-opacity','layer-rotation'].forEach(id => {
  const control = $(id);
  control.addEventListener('pointerdown', beginTransformEdit);
  control.addEventListener('focus', beginTransformEdit);
  control.addEventListener('keydown', beginTransformEdit);
  control.addEventListener('change', () => { delete control.dataset.historyOpen; renderLayersList(); });
  control.addEventListener('blur', () => { delete control.dataset.historyOpen; });
});
$('layer-scale').addEventListener('input', () => {
  if (selected < 0) return;
  layers[selected].scale = Number($('layer-scale').value) / 100;
  $('layer-scale-value').textContent = $('layer-scale').value + '%';
  drawLayers();
});
$('layer-opacity').addEventListener('input', () => {
  if (selected < 0) return;
  layers[selected].opacity = Number($('layer-opacity').value);
  $('layer-opacity-value').textContent = $('layer-opacity').value + '%';
  drawLayers();
});
$('layer-rotation').addEventListener('input', () => {
  if (selected < 0) return;
  layers[selected].rotation = Number($('layer-rotation').value);
  $('layer-rotation-value').textContent = $('layer-rotation').value + '°';
  drawLayers();
});
['layer-flip-h','layer-flip-v'].forEach((id,index) => $(id).addEventListener('click', () => {
  if (selected < 0) return;
  remember();
  const key = index === 0 ? 'flipX' : 'flipY';
  layers[selected][key] = !layers[selected][key];
  drawLayers();
  say(index === 0 ? 'Layer flipped horizontally.' : 'Layer flipped vertically.');
}));

$('delete-layer').addEventListener('click', () => {
  if (selected < 0) return;
  remember();
  layers.splice(selected, 1);
  selected = Math.min(selected, layers.length - 1);
  drawLayers();
  renderLayersList();
});
$('layer-up').addEventListener('click', () => {
  if (selected < 0 || selected === layers.length - 1) return;
  remember();
  [layers[selected], layers[selected + 1]] = [layers[selected + 1], layers[selected]];
  selected++;
  drawLayers();
  renderLayersList();
});
$('layer-down').addEventListener('click', () => {
  if (selected <= 0) return;
  remember();
  [layers[selected], layers[selected - 1]] = [layers[selected - 1], layers[selected]];
  selected--;
  drawLayers();
  renderLayersList();
});
$('clear-text').addEventListener('click', () => {
  if (!layers.length) return;
  remember();
  layers = [];
  selected = -1;
  drawLayers();
  renderLayersList();
  say('All design layers removed.');
});

const makeCanvas = (width, height, source, draw) => {
  const output = document.createElement('canvas');
  output.width = width; output.height = height;
  const context = output.getContext('2d');
  if (draw) draw(context, source);
  else context.drawImage(source, 0, 0, width, height);
  return output;
};
const updateCanvasDimensions = (width, height, nextImage, nextOriginal, nextBackground) => {
  canvas.width = width; canvas.height = height;
  ctx.drawImage(nextImage, 0, 0);
  original.width = width; original.height = height;
  original.getContext('2d').drawImage(nextOriginal, 0, 0);
  overlay.width = width; overlay.height = height;
  bgCanvas.width = width; bgCanvas.height = height;
  if (nextBackground) bgImage = nextBackground;
  $('resize-width').value = String(width);
  $('resize-height').value = String(height);
  drawLayers(); syncBackground(); setZoom();
};
const rotateCanvas = direction => {
  if (!original) return;
  remember();
  const width = canvas.width, height = canvas.height;
  const rotate = source => {
    const normalized = makeCanvas(width, height, source);
    return makeCanvas(height, width, normalized, (context, image) => {
      if (direction > 0) { context.translate(height, 0); context.rotate(Math.PI / 2); }
      else { context.translate(0, width); context.rotate(-Math.PI / 2); }
      context.drawImage(image, 0, 0);
    });
  };
  const nextImage = rotate(canvas), nextOriginal = rotate(original);
  const nextBackground = bgImage ? rotate(bgImage) : null;
  layers.forEach(layer => {
    const x = layer.x;
    layer.x = direction > 0 ? height - layer.y : layer.y;
    layer.y = direction > 0 ? x : width - x;
    layer.rotation = (Number(layer.rotation) || 0) + direction * 90;
  });
  updateCanvasDimensions(height, width, nextImage, nextOriginal, nextBackground);
  renderLayersList();
  say(direction > 0 ? 'Canvas rotated 90° clockwise.' : 'Canvas rotated 90° counter-clockwise.');
};
$('rotate-left').addEventListener('click', () => rotateCanvas(-1));
$('rotate-right').addEventListener('click', () => rotateCanvas(1));
$('free-crop-mode').addEventListener('click',()=>{cropMode=!cropMode;cropSelection=null;drawLayers();$('free-crop-mode').classList.toggle('selected',cropMode);$('free-crop-mode').setAttribute('aria-pressed',String(cropMode));say(cropMode?'Free crop active. Drag a rectangle over the photo.':'Free crop mode closed.');});
$('cancel-free-crop').addEventListener('click',()=>{cropMode=false;cropSelection=null;$('free-crop-mode').classList.remove('selected');$('free-crop-mode').setAttribute('aria-pressed','false');drawLayers();say('Crop selection cancelled.');});
$('apply-free-crop').addEventListener('click',()=>{if(!original||!cropSelection||cropSelection.width<4||cropSelection.height<4){say('Select a larger crop area first.');return;}remember();const left=Math.max(0,Math.floor(cropSelection.left)),top=Math.max(0,Math.floor(cropSelection.top)),width=Math.min(canvas.width-left,Math.round(cropSelection.width)),height=Math.min(canvas.height-top,Math.round(cropSelection.height));const crop=source=>makeCanvas(width,height,source,(context,image)=>context.drawImage(image,left,top,width,height,0,0,width,height));const ni=crop(canvas),no=crop(original),nb=bgImage?crop(bgImage):null;layers.forEach(l=>{l.x-=left;l.y-=top;});cropMode=false;cropSelection=null;$('free-crop-mode').classList.remove('selected');$('free-crop-mode').setAttribute('aria-pressed','false');updateCanvasDimensions(width,height,ni,no,nb);renderLayersList();say('Free crop applied to the complete composition.');});
$('apply-crop').addEventListener('click', () => {
  if (!original) return;
  const ratioValue = $('crop-ratio').value;
  let targetRatio = canvas.width / canvas.height;
  if (ratioValue !== 'free') {
    const parts = ratioValue.split(':').map(Number);
    targetRatio = parts[0] / parts[1];
  }
  let cropWidth = canvas.width, cropHeight = canvas.height;
  if (canvas.width / canvas.height > targetRatio) cropWidth = Math.round(canvas.height * targetRatio);
  else cropHeight = Math.round(canvas.width / targetRatio);
  if (cropWidth === canvas.width && cropHeight === canvas.height) {
    say('This crop ratio already matches the canvas.'); return;
  }
  remember();
  const left = Math.floor((canvas.width - cropWidth) / 2);
  const top = Math.floor((canvas.height - cropHeight) / 2);
  const crop = source => {
    const normalized = makeCanvas(canvas.width, canvas.height, source);
    return makeCanvas(cropWidth, cropHeight, normalized, (context, image) => {
      context.drawImage(image, left, top, cropWidth, cropHeight, 0, 0, cropWidth, cropHeight);
    });
  };
  const nextImage = crop(canvas), nextOriginal = crop(original);
  const nextBackground = bgImage ? crop(bgImage) : null;
  layers.forEach(layer => {
    layer.x -= left; layer.y -= top;
  });
  updateCanvasDimensions(cropWidth, cropHeight, nextImage, nextOriginal, nextBackground);
  renderLayersList();
  say('Centered crop applied to the complete design. Use Undo to restore.');
});
$('apply-resize').addEventListener('click', () => {
  if (!original) return;
  const width = Math.round(Number($('resize-width').value));
  const height = Math.round(Number($('resize-height').value));
  if (!Number.isFinite(width) || !Number.isFinite(height) || width < 64 || height < 64 || width > 2400 || height > 2400) {
    say('Enter width and height between 64 and 2400 pixels.'); return;
  }
  if (width === canvas.width && height === canvas.height) { say('Canvas already has those dimensions.'); return; }
  remember();
  const sx = width / canvas.width, sy = height / canvas.height;
  const nextImage = makeCanvas(width, height, canvas);
  const nextOriginal = makeCanvas(width, height, original);
  const nextBackground = bgImage ? makeCanvas(width, height, bgImage) : null;
  layers.forEach(layer => {
    layer.x *= sx; layer.y *= sy;
    if (layer.type === 'image') { layer.width *= sx; layer.height *= sy; }
    else if (layer.type === 'text') {
      const factor = Math.min(sx, sy);
      layer.size *= factor;
      layer.font = layer.font.replace(/(\\d+(?:\\.\\d+)?)px/, (match, value) => (Number(value) * factor) + 'px');
    } else if (layer.type === 'sticker' || layer.type === 'shape') layer.size *= Math.min(sx, sy);
  });
  updateCanvasDimensions(width, height, nextImage, nextOriginal, nextBackground);
  renderLayersList();
  say('Canvas resized to ' + width + ' × ' + height + ' pixels. Use Undo to restore.');
});

const updateZoom = () => {
  zoom = Math.max(0.5, Math.min(2.5, Number($('zoom-range').value) / 100));
  setZoom();
  say('Zoom set to ' + Math.round(zoom * 100) + '%.');
};
$('zoom-range').addEventListener('input', updateZoom);
$('zoom-range').addEventListener('change', updateZoom);
const stepZoom = delta => {
  zoom = Math.max(0.5, Math.min(2.5, Math.round((zoom + delta) * 100) / 100));
  setZoom();
  say('Zoom set to ' + Math.round(zoom * 100) + '%.');
};
window.__ssgZoomIn = () => stepZoom(0.1);
window.__ssgZoomOut = () => stepZoom(-0.1);
$('zoom-in').onclick = window.__ssgZoomIn;
$('zoom-out').onclick = window.__ssgZoomOut;
$('fit-view').addEventListener('click', () => {
  zoom = 1;
  pan = { x: 0, y: 0 };
  pinchBase = null;
  setZoom();
});
$('pan-mode').addEventListener('click', event => {
  const button = event.currentTarget;
  const active = button.getAttribute('aria-pressed') !== 'true';
  button.setAttribute('aria-pressed', String(active));
  button.classList.toggle('selected', active);
  say(active ? 'Pan mode: drag the canvas to move around.' : 'Pan mode off.');
});

const compose = () => {
  const output = document.createElement('canvas');
  output.width = canvas.width;
  output.height = canvas.height;
  const context = output.getContext('2d');
  if (bgImage) context.drawImage(bgImage, 0, 0, output.width, output.height);
  else if (bgGradient && Array.isArray(bgGradient.colors) && bgGradient.colors.length >= 2) {
    const gradient = context.createLinearGradient(0, 0, output.width, output.height);
    bgGradient.colors.forEach((color, index) => {
      gradient.addColorStop(index / (bgGradient.colors.length - 1), color);
    });
    context.fillStyle = gradient;
    context.fillRect(0, 0, output.width, output.height);
    if (bgGradient.pattern === 'dots' || bgGradient.pattern === 'grid') {
      context.save();
      context.globalAlpha = 0.15;
      context.fillStyle = '#ffffff';
      const step = Math.max(20, output.width / 24);
      for (let y = 0; y < output.height; y += step) {
        for (let x = 0; x < output.width; x += step) {
          if (bgGradient.pattern === 'dots') {
            context.beginPath();
            context.arc(x, y, 2.5, 0, Math.PI * 2);
            context.fill();
          } else {
            context.fillRect(x, y, 1.5, output.height);
          }
        }
      }
      context.restore();
    }
  } else if (bgColor !== 'transparent') {
    context.fillStyle = bgColor;
    context.fillRect(0, 0, output.width, output.height);
  }
  context.drawImage(canvas, 0, 0);
  context.drawImage(overlay, 0, 0);
  return output;
};
const exportFile = async () => {
  if (!original) {
    say('Choose a photo before exporting.');
    return;
  }
  downloadBtn.disabled = true;
  say('Preparing your image…');
  try {
    const type = $('export-format').value;
    const extension = type === 'image/jpeg' ? 'jpg' : 'png';
    const output = compose();
    if (type === 'image/jpeg') {
      const context = output.getContext('2d');
      context.globalCompositeOperation = 'destination-over';
      context.fillStyle = '#fff';
      context.fillRect(0, 0, output.width, output.height);
      context.globalCompositeOperation = 'source-over';
    }
    const blob = await new Promise((resolve, reject) => {
      output.toBlob(result => result ? resolve(result) : reject(new Error('The browser could not encode this image.')), type, 0.92);
    });
    revokeExportUrl();
    exportUrl = URL.createObjectURL(blob);
    let link = $('download-link');
    if (!link) {
      link = document.createElement('a');
      link.id = 'download-link';
      link.className = 'primary-btn full';
      link.textContent = 'Save file to device';
      downloadBtn.after(link);
    }
    link.href = exportUrl;
    link.download = 'ssg-image-creator.' + extension;
    link.hidden = false;
    say(extension.toUpperCase() + ' is ready. Tap “Save file to device” to save it.');
  } catch (error) {
    say('Export failed: ' + error.message);
  } finally {
    downloadBtn.disabled = false;
  }
};


const designTemplates = {
  social: { name:'Social Post', width:1080, height:1080, colors:['#171b38','#6044a8'], accent:'#f5c86a', title:'YOUR STORY', subtitle:'CREATE • SHARE • INSPIRE', titleY:.47, subtitleY:.59, titleSize:.105 },
  story: { name:'Story Design', width:1080, height:1920, colors:['#101d36','#137b80'], accent:'#f5d17c', title:'MAKE IT HAPPEN', subtitle:'YOUR MOMENT STARTS HERE', titleY:.48, subtitleY:.56, titleSize:.09 },
  banner: { name:'Web Banner', width:1600, height:900, colors:['#102d35','#167b78'], accent:'#f6c85f', title:'BIG IDEAS.', subtitle:'MAKE AN IMPACT', titleY:.48, subtitleY:.61, titleSize:.12 },
  thumbnail: { name:'Video Thumbnail', width:1280, height:720, colors:['#25133f','#a42c62'], accent:'#ffe36d', title:'WATCH NOW!', subtitle:'NEW VIDEO • NEW IDEAS', titleY:.48, subtitleY:.62, titleSize:.12 },
  profile: { name:'Profile / Logo', width:1080, height:1080, colors:['#101b34','#247e89'], accent:'#f6d27b', title:'SS', subtitle:'YOUR BRAND', titleY:.47, subtitleY:.63, titleSize:.24 },
  ad: { name:'Ad Creative', width:1080, height:1350, colors:['#3b1837','#bd5c53'], accent:'#ffe0a1', title:'NEW COLLECTION', subtitle:'DISCOVER MORE', titleY:.48, subtitleY:.59, titleSize:.095 },
  facebook: { name:'Facebook Cover', width:1640, height:624, colors:['#18385f','#3476a8'], accent:'#d9edff', title:'YOUR COMMUNITY', subtitle:'CONNECT WITH US', titleY:.47, subtitleY:.66, titleSize:.095 },
  pinterest: { name:'Pinterest Pin', width:1000, height:1500, colors:['#55202d','#c24d55'], accent:'#ffe3df', title:'PIN YOUR IDEAS', subtitle:'SAVE FOR LATER', titleY:.47, subtitleY:.57, titleSize:.105 },
  linkedin: { name:'LinkedIn Banner', width:1584, height:396, colors:['#12334c','#246c83'], accent:'#c8efff', title:'BUILD YOUR BRAND', subtitle:'PROFESSIONAL PROFILE', titleY:.46, subtitleY:.70, titleSize:.105 },
  product: { name:'Product Card', width:1080, height:1080, colors:['#283c32','#8a9c63'], accent:'#f4e7bd', title:'MADE FOR YOU', subtitle:'FEATURED PRODUCT', titleY:.48, subtitleY:.61, titleSize:.105 },
  event: { name:'Event Poster', width:1080, height:1350, colors:['#39234f','#9b5a8b'], accent:'#f4d6ff', title:'SAVE THE DATE', subtitle:"YOU'RE INVITED", titleY:.48, subtitleY:.61, titleSize:.105 },
  flyer: { name:'Business Flyer', width:1080, height:1350, colors:['#182d49','#3975a2'], accent:'#f5c86a', title:'YOUR BIG OFFER', subtitle:'QUALITY • VALUE • SERVICE', titleY:.40, subtitleY:.53, titleSize:.105 },
  menu: { name:'Food Menu', width:1080, height:1350, colors:['#392a22','#98704c'], accent:'#f4d7a1', title:'TODAY’S MENU', subtitle:'FRESH • LOCAL • DELICIOUS', titleY:.22, subtitleY:.31, titleSize:.095 },
  quote: { name:'Quote Card', width:1080, height:1080, colors:['#25304b','#596c91'], accent:'#f5d17c', title:'DREAM BIG.', subtitle:'MAKE IT HAPPEN', titleY:.46, subtitleY:.61, titleSize:.13 },
  invitation: { name:'Invitation', width:1080, height:1350, colors:['#4a2b47','#a66d8c'], accent:'#f7dfc8', title:'YOU’RE INVITED', subtitle:'A SPECIAL DAY TO REMEMBER', titleY:.42, subtitleY:.55, titleSize:.09 },
  sale: { name:'Sale Poster', width:1080, height:1350, colors:['#5a1f2d','#c84d52'], accent:'#ffe17c', title:'MEGA SALE', subtitle:'LIMITED TIME • SHOP NOW', titleY:.45, subtitleY:.59, titleSize:.15 },
  business: { name:'Business Card', width:1050, height:600, colors:['#17283a','#356273'], accent:'#9be7dc', title:'YOUR BRAND', subtitle:'NAME • ROLE • CONTACT', titleY:.44, subtitleY:.64, titleSize:.12 },
  certificate: { name:'Certificate', width:1600, height:1100, colors:['#24374b','#647b8d'], accent:'#f2d58a', title:'CERTIFICATE', subtitle:'OF ACHIEVEMENT • PRESENTED TO', titleY:.34, subtitleY:.47, titleSize:.11 },
  cover: { name:'Book Cover', width:1600, height:2560, colors:['#24233f','#6c477d'], accent:'#f5d17c', title:'YOUR NEXT CHAPTER', subtitle:'A STORY WORTH SHARING', titleY:.45, subtitleY:.57, titleSize:.095 }
};
const createDesignTemplate = key => {
  const spec = designTemplates[key];
  if (!spec) return;
  [canvas, overlay, bgCanvas].forEach(target => { target.width = spec.width; target.height = spec.height; });
  original = document.createElement('canvas');
  original.width = spec.width; original.height = spec.height;
  const bg = original.getContext('2d');
  const gradient = bg.createLinearGradient(0, 0, spec.width, spec.height);
  gradient.addColorStop(0, spec.colors[0]);
  gradient.addColorStop(1, spec.colors[1]);
  bg.fillStyle = gradient; bg.fillRect(0, 0, spec.width, spec.height);
  bg.save();
  bg.globalAlpha = .16; bg.fillStyle = spec.accent;
  bg.beginPath(); bg.arc(spec.width*.82, spec.height*.18, Math.min(spec.width,spec.height)*.23, 0, Math.PI*2); bg.fill();
  bg.globalAlpha = .10; bg.fillRect(spec.width*.08, spec.height*.13, spec.width*.012, spec.height*.72);
  bg.restore();
  ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(original,0,0);
  layers = [
    {type:'text',name:'Headline',text:spec.title,x:spec.width/2,y:spec.height*spec.titleY,color:'#ffffff',size:Math.round(Math.min(spec.width,spec.height)*spec.titleSize),family:'Arial',font:'900 '+Math.round(Math.min(spec.width,spec.height)*spec.titleSize)+'px "Arial"',strokeColor:'#111827',strokeWidth:0,shadowBlur:12,shadowColor:'#101020',spacing:0,align:'center'},
    {type:'text',name:'Subtitle',text:spec.subtitle,x:spec.width/2,y:spec.height*spec.subtitleY,color:spec.accent,size:Math.round(Math.min(spec.width,spec.height)*.032),family:'Arial',font:'bold '+Math.round(Math.min(spec.width,spec.height)*.032)+'px "Arial"',strokeColor:'#101827',strokeWidth:0,shadowBlur:0,spacing:2,align:'center'},
    {type:'shape',name:'Accent bar',text:'',x:spec.width/2,y:spec.height*(spec.titleY+.075),size:Math.round(Math.min(spec.width,spec.height)*.006),color:spec.accent,opacity:100}
  ];
  selected = -1; bgColor='transparent'; bgImage=null; history=[]; future=[];
  zoom=1; pan={x:0,y:0}; gesture=null; activePointerId=null; mode='select';
  revokeExportUrl(); setZoom(); drawLayers(); syncBackground(); renderLayersList(); setEnabled(true); syncHistory();
  empty.hidden=true; canvas.hidden=false; overlay.hidden=false; bgCanvas.hidden=false; stack.hidden=false;
  fileState.textContent=spec.name+' · '+spec.width+' × '+spec.height;
  $('resize-width').value=String(spec.width); $('resize-height').value=String(spec.height);
  $('canvas-hint').textContent='Template ready · Add photos, edit text and customize layers';
  document.querySelectorAll('[data-mode]').forEach(button=>button.classList.toggle('active',button.dataset.mode==='select'));
  openEditorPanel('photos');
  say(spec.name+' template created. Add your photos and customize every layer.');
};
document.querySelectorAll('[data-template]').forEach(button => button.addEventListener('click', () => createDesignTemplate(button.dataset.template)));

const BRAND_KIT_STORAGE_KEY = 'ssg-image-creator-brand-kit-v1';
const readBrandKit = () => ({
  primary: $('brand-primary').value,
  secondary: $('brand-secondary').value,
  accent: $('brand-accent').value,
  font: $('brand-font').value
});
const loadBrandKit = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(BRAND_KIT_STORAGE_KEY) || 'null');
    if (!saved) return;
    if (/^#[0-9a-f]{6}$/i.test(saved.primary || '')) $('brand-primary').value = saved.primary;
    if (/^#[0-9a-f]{6}$/i.test(saved.secondary || '')) $('brand-secondary').value = saved.secondary;
    if (/^#[0-9a-f]{6}$/i.test(saved.accent || '')) $('brand-accent').value = saved.accent;
    if (['Arial','Georgia','Impact','Trebuchet MS','Verdana'].includes(saved.font)) $('brand-font').value = saved.font;
    $('brand-kit-status').textContent = 'Brand kit loaded from this device.';
  } catch { $('brand-kit-status').textContent = 'Local brand kit is unavailable in this browser session.'; }
};
const saveBrandKit = () => {
  try {
    localStorage.setItem(BRAND_KIT_STORAGE_KEY, JSON.stringify(readBrandKit()));
    $('brand-kit-status').textContent = 'Brand kit saved on this device.';
    say('Brand kit saved on this device.');
  } catch {
    $('brand-kit-status').textContent = 'Could not save the brand kit in this browser session.';
    say('Brand kit could not be saved. Check browser storage settings.');
  }
};
const applyBrandKit = () => {
  if (!original) createDesignTemplate('social');
  remember();
  const kit = readBrandKit();
  layers = layers.map(layer => {
    if (layer.type === 'text') {
      const size = Math.max(18, Number(layer.size) || 48);
      const headline = /headline/i.test(layer.name || '');
      return {
        ...layer,
        color: headline ? kit.primary : kit.secondary,
        family: kit.font,
        font: (headline ? '900 ' : 'bold ') + size + 'px "' + kit.font + '"'
      };
    }
    if (layer.type === 'shape') return { ...layer, color: kit.accent };
    return layer;
  });
  drawLayers(); renderLayersList(); syncHistory();
  $('brand-kit-status').textContent = 'Brand kit applied to editable text and shape layers.';
  say('Brand kit applied to your design.');
  openEditorPanel('designs');
};
const createLayoutPreset = key => {
  if (!original) createDesignTemplate('social');
  remember();
  const w = canvas.width, h = canvas.height, kit = readBrandKit();
  const shape = (name,x,y,width,height,color,opacity=34) => ({
    type:'shape',name,x,y,width,height,size:Math.max(width,height),color,opacity
  });
  const text = (name,value,x,y,size,color=kit.primary) => ({
    type:'text',name,text:value,x,y,size,color,family:kit.font,
    font:'900 '+size+'px "'+kit.font+'"',strokeColor:'#101827',
    strokeWidth:0,shadowBlur:0,spacing:0,align:'center'
  });
  const panelLabel = (name,value,x,y,size=Math.round(Math.min(w,h)*.035)) => ({
    ...text(name,value,x,y,size,kit.secondary),font:'bold '+size+'px "'+kit.font+'"' 
  });
  const layersForLayout = [shape('Layout accent',w/2,h*.92,w*.72,Math.max(8,h*.009),kit.accent,100)];
  if (key === 'split') {
    layersForLayout.unshift(
      shape('Photo frame left',w*.27,h*.52,w*.42,h*.64,kit.primary,28),
      shape('Photo frame right',w*.73,h*.52,w*.42,h*.64,kit.accent,34),
      text('Headline','YOUR STORY',w/2,h*.13,Math.round(Math.min(w,h)*.075)),
      panelLabel('Left photo label','PHOTO 1',w*.27,h*.52),
      panelLabel('Right photo label','PHOTO 2',w*.73,h*.52),
      panelLabel('Subtitle','ADD YOUR PHOTOS',w/2,h*.84)
    );
  } else if (key === 'stacked') {
    layersForLayout.unshift(
      shape('Hero photo frame',w/2,h*.36,w*.86,h*.56,kit.primary,30),
      text('Headline','MAKE IT HAPPEN',w/2,h*.72,Math.round(Math.min(w,h)*.075)),
      panelLabel('Hero photo label','ADD HERO PHOTO',w/2,h*.36),
      panelLabel('Subtitle','YOUR MESSAGE GOES HERE',w/2,h*.82)
    );
  } else if (key === 'three') {
    const panelWidth=w*.27, gap=w*.035, start=w/2-(panelWidth+gap);
    for(let i=0;i<3;i++){
      const x=start+i*(panelWidth+gap);
      layersForLayout.unshift(shape('Photo panel '+(i+1),x,h*.5,panelWidth,h*.62,[kit.primary,kit.secondary,kit.accent][i],30));
      layersForLayout.unshift(panelLabel('Photo label '+(i+1),'PHOTO '+(i+1),x,h*.5,Math.round(Math.min(w,h)*.03)));
    }
    layersForLayout.unshift(text('Headline','THREE MOMENTS',w/2,h*.13,Math.round(Math.min(w,h)*.07)));
    layersForLayout.unshift(panelLabel('Subtitle','TELL YOUR STORY',w/2,h*.88));
  } else return;
  layers = layersForLayout;
  selected = -1;
  drawLayers(); renderLayersList(); setEnabled(true); syncHistory();
  say('Editable layout grid added. Add photos and move them into each frame.');
  openEditorPanel('layers');
};
loadBrandKit();
$('save-brand-kit').addEventListener('click', saveBrandKit);
$('apply-brand-kit').addEventListener('click', applyBrandKit);
document.querySelectorAll('[data-layout]').forEach(button => button.addEventListener('click', () => createLayoutPreset(button.dataset.layout)));

const imageToProjectData = image => {
  const source = document.createElement('canvas');
  source.width = image.naturalWidth || image.width;
  source.height = image.naturalHeight || image.height;
  source.getContext('2d').drawImage(image, 0, 0);
  return source.toDataURL('image/png');
};
const loadProjectImage = src => new Promise((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error('A project image could not be restored.'));
  image.src = src;
});
const saveProjectFile = async () => {
  if (!original) { say('Choose a photo before saving a project.'); return; }
  const button = $('save-project-btn');
  button.disabled = true;
  say('Preparing editable project file on this device…');
  try {
    const projectLayers = await Promise.all(layers.map(async layer => {
      const { image, ...properties } = layer;
      return { ...properties, imageData: image ? imageToProjectData(image) : null };
    }));
    const project = {
      format: 'SSG-SMART-HUB-PROJECT',
      version: 1,
      savedAt: new Date().toISOString(),
      width: canvas.width,
      height: canvas.height,
      canvas: canvas.toDataURL('image/png'),
      original: original.toDataURL('image/png'),
      backgroundColor: bgColor,
      backgroundImage: bgImage ? imageToProjectData(bgImage) : null,
      backgroundGradient: bgGradient ? { id: bgGradient.id, colors: [...bgGradient.colors], pattern: bgGradient.pattern } : null,
      backgroundScene: bgScene,
      layers: projectLayers,
      selected
    };
    const blob = new Blob([JSON.stringify(project)], { type: 'application/vnd.ssg-smart-hub.project+json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'ssg-smart-hub-project.ssgproject';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    say('Editable project saved to your device. Reopen the .ssgproject file any time.');
  } catch (error) {
    say('Project save failed: ' + error.message);
  } finally {
    button.disabled = false;
  }
};
const openProjectFile = async file => {
  if (!file) return;
  if (file.size > 60 * 1024 * 1024) { say('This project file is larger than 60 MB.'); return; }
  say('Opening editable project…');
  try {
    const parsed = JSON.parse(await file.text());
    if (parsed.format !== 'SSG-SMART-HUB-PROJECT' || parsed.version !== 1 || !parsed.canvas || !parsed.original || !Number.isInteger(parsed.width) || !Number.isInteger(parsed.height) || parsed.width < 1 || parsed.height < 1 || parsed.width > 2400 || parsed.height > 2400) {
      throw new Error('This is not a supported SSG project file.');
    }
    const [canvasImage, originalImage, backgroundImage, restoredLayers] = await Promise.all([
      loadProjectImage(parsed.canvas),
      loadProjectImage(parsed.original),
      parsed.backgroundImage ? loadProjectImage(parsed.backgroundImage) : Promise.resolve(null),
      Promise.all((Array.isArray(parsed.layers) ? parsed.layers.slice(0, 100) : []).map(async layer => {
        const { imageData, ...properties } = layer;
        return { ...properties, image: imageData ? await loadProjectImage(imageData) : null };
      }))
    ]);
    [canvas, overlay, bgCanvas].forEach(target => { target.width = parsed.width; target.height = parsed.height; });
    original = document.createElement('canvas');
    original.width = parsed.width;
    original.height = parsed.height;
    original.getContext('2d').drawImage(originalImage, 0, 0, parsed.width, parsed.height);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(canvasImage, 0, 0, canvas.width, canvas.height);
    layers = restoredLayers;
    selected = Math.max(-1, Math.min(Number(parsed.selected) || -1, layers.length - 1));
    bgColor = typeof parsed.backgroundColor === 'string' ? parsed.backgroundColor : 'transparent';
    bgImage = backgroundImage;
    const savedGradient = parsed.backgroundGradient;
    if (savedGradient != null) {
      if (!Array.isArray(savedGradient.colors) || savedGradient.colors.length < 2 || savedGradient.colors.length > 5 || !savedGradient.colors.every(color => typeof color === 'string' && color.length <= 64 && CSS.supports('color', color)) || !['plain', 'dots', 'grid'].includes(savedGradient.pattern)) {
        throw new Error('This project contains an invalid background gradient.');
      }
      bgGradient = { id: String(savedGradient.id || 'restored-gradient').slice(0, 40), colors: [...savedGradient.colors], pattern: savedGradient.pattern };
      bgImage = null;
      bgColor = 'transparent';
    } else bgGradient = null;
    const savedScene = parsed.backgroundScene;
    if (savedScene != null && !BG_SCENE_IDS.includes(savedScene)) throw new Error('This project contains an unsupported background scene.');
    bgScene = savedScene || null;
    if (bgScene) { bgImage = null; bgGradient = null; bgColor = 'transparent'; }
    history = [];
    future = [];
    zoom = 1;
    pan = { x: 0, y: 0 };
    gesture = null;
    activePointerId = null;
    revokeExportUrl();
    setZoom();
    drawLayers();
    syncBackground();
    renderLayersList();
    empty.hidden = true;
    canvas.hidden = false;
    overlay.hidden = false;
    bgCanvas.hidden = false;
    stack.hidden = false;
    fileState.textContent = file.name.replace(/\.ssgproject$/i, '').slice(0, 24);
    setEnabled(true);
    syncHistory();
    selectedFilter = 'original';
    canvas.style.filter = 'none';
    renderFilterThumbnails();
    document.querySelectorAll('[data-filter]').forEach(button => button.classList.toggle('active', button.dataset.filter === 'original'));
    updateFilterPreview();
    $('resize-width').value = String(canvas.width);
    $('resize-height').value = String(canvas.height);
    say('Project opened. Layers, background and canvas are editable again.');
  } catch (error) {
    say('Could not open project: ' + error.message);
  }
};
$('save-project-btn').addEventListener('click', saveProjectFile);
$('open-project-btn').addEventListener('click', () => $('project-input').click());
$('project-input').addEventListener('change', event => {
  const file = event.target.files?.[0];
  event.target.value = '';
  openProjectFile(file);
});

window.__ssgExport = exportFile;
saveBtn.addEventListener('click', () => { openEditorPanel('export'); exportFile(); });
downloadBtn.addEventListener('click', exportFile);


/* Compact dock: show one short control panel at a time. */
const editorPanels = [...document.querySelectorAll('[data-editor-panel]')];
const openEditorPanel = key => {
  editorPanels.forEach(panel => { panel.hidden = panel.dataset.editorPanel !== key; });
  const panelTitle = $('panel-title');
  const panelNames = {designs:'designs',cutout:'tools',background:'background',filters:'edit',photos:window.SSGImageI18N?.t('photos') || 'Photos',text:'design',layers:'layers',settings:'zoom',export:'export'};
  if (panelTitle) panelTitle.textContent = window.SSGImageI18N?.t(panelNames[key]) || key;
  document.querySelectorAll('[data-panel-open]').forEach(button => {
    const active = button.dataset.panelOpen === key;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
};
document.querySelectorAll('[data-panel-open]').forEach(button => {
  button.addEventListener('click', () => openEditorPanel(button.dataset.panelOpen));
});
openEditorPanel('cutout');

/* Offline, non-AI background removal: flood-fill similar edge-connected colors.
   This deliberately does not claim semantic person/object detection. */
const autoRemoveWithAI = async () => {
  const button = $('ai-remove-bg');
  if (!original) { say('Choose a photo before using AI background removal.'); return; }
  if (!window.SSGAIBackground?.remove) { say('The on-device AI engine is not ready. Refresh the editor and retry.'); return; }
  button.disabled = true;
  const oldLabel = button.textContent;
  button.textContent = 'Loading AI model…';
  say('Preparing the free AI model. The first download is about 4.6 MB; your photo stays on this device.');
  try {
    const mask = await window.SSGAIBackground.remove(canvas);
    if (!mask || mask.length !== canvas.width * canvas.height) throw new Error('The AI model returned an invalid mask. Your photo was not changed.');
    let visible = 0;
    for (let i = 0; i < mask.length; i++) if (mask[i] > 24) visible++;
    const coverage = visible / Math.max(1, mask.length);
    if (coverage < 0.015 || coverage > 0.985) {
      say('AI result was uncertain for this photo, so no pixels were changed. Try the color tool or manual brush instead.');
      return;
    }
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    for (let i = 0; i < mask.length; i++) image.data[i * 4 + 3] = Math.round(image.data[i * 4 + 3] * mask[i] / 255);
    remember();
    ctx.putImageData(image, 0, 0);
    say('AI background removed on your device. Use Restore to bring back details or Undo to reverse.');
  } catch (error) {
    say(error?.message || 'AI background removal could not run. Your photo was not changed.');
  } finally {
    button.disabled = !original;
    button.textContent = oldLabel;
  }
};

const autoRemoveBackground = () => {
  if (!original) { say('Choose a photo before removing its background.'); return; }
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = image.data, width = canvas.width, height = canvas.height;
  const count = width * height;
  const seen = new Uint8Array(count);
  const queue = new Int32Array(count);
  let head = 0, tail = 0, removed = 0;
  let reference = sampledBackgroundColor;
  if (!reference) {
    const edge = [];
    for (let x=0; x<width; x+=Math.max(1,Math.floor(width/32))) {
      for (const y of [0,height-1]) { const i=(y*width+x)*4; edge.push([data[i],data[i+1],data[i+2]]); }
    }
    for (let y=0; y<height; y+=Math.max(1,Math.floor(height/32))) {
      for (const x of [0,width-1]) { const i=(y*width+x)*4; edge.push([data[i],data[i+1],data[i+2]]); }
    }
    reference=[0,1,2].map(c=>{const v=edge.map(p=>p[c]).sort((a,b)=>a-b);return v[Math.floor(v.length/2)]||0;});
  }
  const tolerance = Number($('bg-tolerance').value || 36) * 1.7;
  const enqueue = index => { if(index>=0&&index<count&&!seen[index]){seen[index]=1;queue[tail++]=index;} };
  for(let x=0;x<width;x++){enqueue(x);enqueue((height-1)*width+x);}
  for(let y=0;y<height;y++){enqueue(y*width);enqueue(y*width+width-1);}
  while(head<tail){
    const index=queue[head++],offset=index*4;
    const distance=Math.hypot(data[offset]-reference[0],data[offset+1]-reference[1],data[offset+2]-reference[2]);
    if(distance>tolerance)continue;
    data[offset+3]=0;removed++;
    const x=index%width,y=Math.floor(index/width);
    if(x)enqueue(index-1);if(x<width-1)enqueue(index+1);if(y)enqueue(index-width);if(y<height-1)enqueue(index+width);
  }
  if(removed/count>.82){
    say('Safety stop: this color would remove most of the photo. Tap Sample BG and choose a background-only area, then try again with lower strength.');
    return;
  }
  remember();
  ctx.putImageData(image,0,0);
  sampledBackgroundColor=null;
  const chip=$('sampled-bg-color');if(chip)chip.hidden=true;
  say('Background removed from connected matching areas. Refine edges with Erase and Restore.');
};

$('auto-remove-bg').addEventListener('click', autoRemoveBackground);
$('ai-remove-bg').addEventListener('click', autoRemoveWithAI);
$('bg-tolerance').addEventListener('input', () => {
  $('bg-tolerance-value').textContent = $('bg-tolerance').value;
});
const filterNames = {
  original: 'none', grayscale: 'grayscale(1)', sepia: 'sepia(1)',
  warm: 'sepia(.3) saturate(1.25)', cool: 'hue-rotate(16deg) saturate(.9)',
  vivid: 'saturate(1.65) contrast(1.08)',
  cinematic: 'contrast(1.22) saturate(.82) sepia(.12)',
  portrait: 'brightness(1.04) saturate(.88) contrast(.96)',
  matte: 'contrast(.88) brightness(1.06) saturate(.78)',
  fade: 'brightness(1.08) contrast(.82) saturate(.72)',
  dramatic: 'contrast(1.38) saturate(1.12)',
  sunset: 'sepia(.28) saturate(1.48) hue-rotate(-8deg)',
  emerald: 'hue-rotate(78deg) saturate(1.22) contrast(1.04)',
  noir: 'grayscale(1) contrast(1.42) brightness(.92)',
  film: 'sepia(.16) contrast(.92) saturate(.82) brightness(1.03)',
  soft: 'brightness(1.06) contrast(.9) saturate(.88)',
  golden: 'sepia(.22) saturate(1.28) brightness(1.04)',
  arctic: 'hue-rotate(178deg) saturate(.72) brightness(1.04)',
  rose: 'sepia(.12) hue-rotate(322deg) saturate(1.18)',
  teal: 'hue-rotate(145deg) saturate(1.12) contrast(1.05)',
  pastel: 'saturate(.72) brightness(1.08) contrast(.9)',
  highkey: 'brightness(1.18) contrast(.86) saturate(.9)',
  lowkey: 'brightness(.82) contrast(1.22) saturate(.92)',
  vividwarm: 'sepia(.12) saturate(1.55) contrast(1.12)'
};
// Add 120 extra named color treatments; every preset maps to an actual filter string.
const extraFilterNames=["Amber Glow","Apricot Film","Aqua Dream","Autumn Leaf","Berry Pop","Blue Hour","Blush Light","Bronze","Candy","Cedar","Cherry","Citrus","Cloud","Cobalt","Copper","Coral","Cosmic","Cream","Crimson","Dawn","Deep Ocean","Desert","Dew","Digital","Dusk","Electric","Evergreen","Faded Rose","Flamingo","Forest","Frost","Grape","Graphite","Honey","Ice","Indigo","Iris","Jade","Lagoon","Lavender","Lemon","Lilac","Lime","Mango","Marigold","Merlot","Midnight","Mocha","Moss","Mulberry","Neon","Ocean","Olive","Orchid","Papaya","Peacock","Pearl","Periwinkle","Pine","Plum","Poolside","Powder Blue","Prism","Pumpkin","Rain","Raspberry","Retro","Ruby","Sage","Sakura","Sapphire","Scarlet","Sea Glass","Shadow","Silver","Sky","Slate","Smoke","Solar","Spring","Steel","Strawberry","Summer","Tangerine","Tropical","Twilight","Ultraviolet","Vanilla","Velvet","Vintage","Watermelon","Wheat","Wildflower","Winter","Yellow Pop","Zenith","Soft Cyan","Soft Magenta","Soft Gold","Soft Mint","Rose Gold","Blue Steel","Warm Paper","Cool Paper","Golden Hour","Pink Haze","Green Tea","Red Velvet","Violet Sky","Turquoise","Muted Earth","Bright Studio","Clean Portrait","Classic Print","Editorial Warm","Editorial Cool","Mono Contrast","Pastel Peach","Pastel Lilac","Pastel Mint"];
extraFilterNames.forEach((name,i)=>{const key='mix'+String(i+1).padStart(3,'0');const hue=(i*37+13)%360;const sat=.72+(i%9)*.14;const contrast=.88+(i%7)*.06;const bright=.94+(i%5)*.035;filterNames[key]='hue-rotate('+hue+'deg) saturate('+sat.toFixed(2)+') contrast('+contrast.toFixed(2)+') brightness('+bright.toFixed(2)+')';const b=document.createElement('button');b.type='button';b.dataset.filter=key;b.textContent=name;$('filter-presets').append(b);});
const renderFilterThumbnails = () => {
  document.querySelectorAll('[data-filter]').forEach(button => {
    let preview = button.querySelector('canvas');
    if (!preview) {
      preview = document.createElement('canvas');
      preview.width = 96;
      preview.height = 64;
      preview.className = 'filter-thumb';
      preview.setAttribute('aria-hidden', 'true');
      button.prepend(preview);
    }
    const previewContext = preview.getContext('2d');
    previewContext.clearRect(0, 0, preview.width, preview.height);
    previewContext.fillStyle = '#26354a';
    previewContext.fillRect(0, 0, preview.width, preview.height);
    if (original) {
      previewContext.save();
      previewContext.filter = filterNames[button.dataset.filter] || 'none';
      const scale = Math.max(preview.width / original.width, preview.height / original.height);
      const w = original.width * scale, h = original.height * scale;
      previewContext.drawImage(original, (preview.width - w) / 2, (preview.height - h) / 2, w, h);
      previewContext.restore();
    } else {
      const gradient = previewContext.createLinearGradient(0, 0, preview.width, preview.height);
      gradient.addColorStop(0, '#f6c56f');
      gradient.addColorStop(.5, '#c66a83');
      gradient.addColorStop(1, '#436b9a');
      previewContext.fillStyle = gradient;
      previewContext.fillRect(0, 0, preview.width, preview.height);
    }
  });
};
let selectedFilter = 'original';
const filterAdjustments = () => {
  const brightness = Number($('filter-brightness').value || 100);
  const contrast = Number($('filter-contrast').value || 100);
  const saturation = Number($('filter-saturation').value || 100);
  const warmth = Number($('filter-warmth').value || 0);
  const tint = Number($('filter-tint').value || 0);
  return [filterNames[selectedFilter] || 'none', 'brightness(' + brightness + '%)', 'contrast(' + contrast + '%)', 'saturate(' + saturation + '%)', 'sepia(' + warmth + '%)', 'hue-rotate(' + tint + 'deg)'].filter(value => value !== 'none').join(' ');
};
const updateFilterReadouts = () => {
  $('filter-brightness-value').textContent = $('filter-brightness').value + '%';
  $('filter-contrast-value').textContent = $('filter-contrast').value + '%';
  $('filter-saturation-value').textContent = $('filter-saturation').value + '%';
  $('filter-warmth-value').textContent = $('filter-warmth').value + '%';
  $('filter-tint-value').textContent = $('filter-tint').value + '°';
};
const updateFilterPreview = () => {
  canvas.style.filter = filterAdjustments();
  updateFilterReadouts();
};
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    selectedFilter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item === button));
    updateFilterPreview();
    say(button.textContent.trim() + ' preview selected. Apply to keep it in your design.');
  });
});
['filter-brightness', 'filter-contrast', 'filter-saturation', 'filter-warmth', 'filter-tint'].forEach(id => $(id).addEventListener('input', updateFilterPreview));
$('apply-filter').addEventListener('click', () => {
  if (!original) { say('Choose a photo before applying a filter.'); return; }
  remember();
  const temporary = document.createElement('canvas');
  temporary.width = canvas.width; temporary.height = canvas.height;
  const tempContext = temporary.getContext('2d', { willReadFrequently: true });
  tempContext.imageSmoothingEnabled = true;
  tempContext.imageSmoothingQuality = 'high';
  tempContext.filter = filterAdjustments();
  // Draw the source pixels once at native resolution. CSS preview effects are
  // intentionally not part of drawImage(), so apply the exact same filter here.
  tempContext.drawImage(canvas, 0, 0, canvas.width, canvas.height);
  const filteredPixels = tempContext.getImageData(0, 0, canvas.width, canvas.height);
  ctx.putImageData(filteredPixels, 0, 0);
  // Keep Restore aligned with the newly filtered image rather than restoring
  // unfiltered pixels over the user's chosen look.
  if (original) original.getContext('2d').putImageData(filteredPixels, 0, 0);
  canvas.style.filter = 'none';
  selectedFilter = 'original';
  // The adjustment values are now baked into the pixels; reset controls to
  // neutral so the preview does not apply the same effect a second time.
  $('filter-brightness').value = '100';
  $('filter-contrast').value = '100';
  $('filter-saturation').value = '100';
  $('filter-warmth').value = '0';
  $('filter-tint').value = '0';
  canvas.style.filter = 'none';
  updateFilterReadouts();
  document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item.dataset.filter === 'original'));
  say('Filter applied at full canvas resolution. Undo restores the previous image.');
});

setEnabled(false);
renderLayersList();
})();