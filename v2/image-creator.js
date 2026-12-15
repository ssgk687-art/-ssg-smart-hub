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

let original = null;
let mode = 'select';
let brushSize = Number(brush.value) || 36;
let bgColor = 'transparent';
let bgImage = null;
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
    'undo-btn', 'redo-btn', 'reset-btn', 'save-btn', 'download-btn',
    'brush-size', 'text-input', 'add-text', 'clear-text', 'clear-bg', 'add-photo-layer',
    'text-color', 'font-size', 'add-shape', 'add-sticker', 'sticker-choice',
    'export-format', 'delete-layer', 'layer-up', 'layer-down', 'clear-text', 'zoom-range', 'layer-image-input',
    'zoom-in', 'zoom-out', 'fit-view', 'pan-mode', 'background-input', 'auto-remove-bg', 'ai-remove-bg', 'bg-tolerance', 'filter-brightness', 'filter-contrast', 'apply-filter', 'layer-scale', 'layer-opacity', 'layer-rotation', 'layer-flip-h', 'layer-flip-v', 'font-family', 'rotate-left', 'rotate-right', 'crop-ratio', 'apply-crop', 'resize-width', 'resize-height', 'apply-resize'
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
  bgImage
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
      octx.drawImage(layer.image, -layer.width / 2, -layer.height / 2, layer.width, layer.height);
    } else if (layer.type === 'text') {
      octx.font = layer.font;
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(layer.text, 0, 0);
    } else if (layer.type === 'shape') {
      octx.fillRect(-layer.size / 2, -layer.size / 2, layer.size, layer.size);
    } else if (layer.type === 'sticker') {
      octx.font = layer.size + 'px system-ui';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(layer.text, 0, 0);
    }
    octx.restore();
  });
};

const layerBounds = layer => {
  let width = layer.size;
  let height = layer.size;
  if (layer.type === 'image') {
    width = layer.width || layer.size;
    height = layer.height || layer.size;
  } else if (layer.type === 'text') {
    octx.save();
    octx.font = layer.font;
    width = Math.max(24, octx.measureText(layer.text).width);
    height = Math.max(layer.size, 24);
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
  return {
    left: layer.x - rotatedWidth / 2,
    right: layer.x + rotatedWidth / 2,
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

const drawBackground = () => {
  bctx.clearRect(0, 0, bgCanvas.width, bgCanvas.height);
  if (bgImage) bctx.drawImage(bgImage, 0, 0, bgCanvas.width, bgCanvas.height);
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
  controls.forEach(id => { if ($(id)) $(id).disabled = !layer; });
  if ($('font-family')) $('font-family').disabled = !layer || layer.type !== 'text';
  if (layer) {
    $('layer-scale').value = String(Math.round((Number(layer.scale) || 1) * 100));
    $('layer-scale-value').textContent = $('layer-scale').value + '%';
    $('layer-opacity').value = String(layer.opacity ?? 100);
    $('layer-opacity-value').textContent = $('layer-opacity').value + '%';
    $('layer-rotation').value = String(layer.rotation || 0);
    $('layer-rotation-value').textContent = $('layer-rotation').value + '°';
    if (layer.type === 'text') $('font-family').value = layer.family || 'Arial';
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

const dab = point => {
  const radius = brushSize / 2;
  ctx.save();
  ctx.beginPath();
  ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
  ctx.clip();
  if (mode === 'erase') ctx.clearRect(point.x - radius, point.y - radius, brushSize, brushSize);
  else if (original) ctx.drawImage(original, 0, 0);
  ctx.restore();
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
  if (completed.kind === 'brush') say(mode === 'erase' ? 'Cutout updated.' : 'Original pixels restored.');
  if (completed.kind === 'layer') {
    renderLayersList();
    say('Layer position updated.');
  }
};

overlay.addEventListener('pointerdown', event => {
  if (!original || activePointerId !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
  const point = canvasPoint(event);
  if (!point) return;
  event.preventDefault();
  activePointerId = event.pointerId;
  try { overlay.setPointerCapture(event.pointerId); } catch (_) { /* capture can be unavailable in synthetic events */ }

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
  if (mode === 'erase' || mode === 'restore') {
    remember();
    gesture = { kind: 'brush', pointerId: event.pointerId, last: point };
    dab(point);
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
  if (!gesture || gesture.pointerId !== event.pointerId) return;
  event.preventDefault();
  if (gesture.kind === 'brush') {
    const point = canvasPoint(event);
    if (!point) return;
    paintSegment(gesture.last, point);
    gesture.last = point;
  } else if (gesture.kind === 'layer') {
    const point = canvasPoint(event, true);
    const layer = layers[selected];
    if (!point || !layer) return;
    layer.x = Math.max(0, Math.min(canvas.width, point.x - gesture.offsetX));
    layer.y = Math.max(0, Math.min(canvas.height, point.y - gesture.offsetY));
    drawLayers();
  } else if (gesture.kind === 'pan') {
    pan.x = gesture.panX + event.clientX - gesture.startX;
    pan.y = gesture.panY + event.clientY - gesture.startY;
    setZoom();
  }
});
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
  bgImage = null;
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
    bgImage = null;
    syncBackground();
    say('Background preview updated.');
  });
});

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
    bgColor = 'transparent';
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
  bgImage = null;
  syncBackground();
  say('Background cleared.');
});

const photoLayerInput = $('layer-image-input');
$('add-photo-layer').addEventListener('click', () => photoLayerInput.click());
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
  addLayer({ type: 'text', text, x: canvas.width / 2, y: canvas.height * 0.78, color: $('text-color').value, size, family, font: 'bold ' + size + 'px "' + family + '"' });
  say('Text added. Tap its layer and drag it on the canvas.');
});
$('add-shape').addEventListener('click', () => addLayer({
  type: 'shape', text: '', x: canvas.width / 2, y: canvas.height / 2,
  size: Math.min(canvas.width, canvas.height) * 0.22, color: $('text-color').value
}));
$('add-sticker').addEventListener('click', () => addLayer({
  type: 'sticker', text: $('sticker-choice').value, x: canvas.width / 2, y: canvas.height / 2,
  size: Math.max(48, canvas.width * 0.14), color: $('text-color').value
}));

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
  else if (bgColor !== 'transparent') {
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
window.__ssgExport = exportFile;
saveBtn.addEventListener('click', () => { openEditorPanel('export'); exportFile(); });
downloadBtn.addEventListener('click', exportFile);


/* Compact dock: show one short control panel at a time. */
const editorPanels = [...document.querySelectorAll('[data-editor-panel]')];
const openEditorPanel = key => {
  editorPanels.forEach(panel => { panel.hidden = panel.dataset.editorPanel !== key; });
  const panelTitle = $('panel-title');
  const panelNames = {cutout:'tools',background:'background',filters:'edit',photos:window.SSGImageI18N?.t('photos') || 'Photos',text:'design',layers:'layers',settings:'zoom',export:'export'};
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
  film: 'sepia(.16) contrast(.92) saturate(.82) brightness(1.03)'
};
let selectedFilter = 'original';
const updateFilterPreview = () => {
  const brightness = Number($('filter-brightness').value || 100);
  const contrast = Number($('filter-contrast').value || 100);
  const preset = filterNames[selectedFilter] || 'none';
  canvas.style.filter = [preset, 'brightness(' + brightness + '%)', 'contrast(' + contrast + '%)'].filter(value => value !== 'none').join(' ');
};
document.querySelectorAll('[data-filter]').forEach(button => {
  button.addEventListener('click', () => {
    selectedFilter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(item => item.classList.toggle('active', item === button));
    updateFilterPreview();
    say(button.textContent.trim() + ' preview selected. Apply to keep it in your design.');
  });
});
['filter-brightness', 'filter-contrast'].forEach(id => $(id).addEventListener('input', updateFilterPreview));
$('apply-filter').addEventListener('click', () => {
  if (!original) { say('Choose a photo before applying a filter.'); return; }
  remember();
  const temporary = document.createElement('canvas');
  temporary.width = canvas.width; temporary.height = canvas.height;
  const tempContext = temporary.getContext('2d');
  tempContext.filter = filterNames[selectedFilter] || 'none';
  tempContext.drawImage(canvas, 0, 0);
  const brightness = Number($('filter-brightness').value || 100);
  const contrast = Number($('filter-contrast').value || 100);
  if (brightness !== 100 || contrast !== 100) {
    const adjusted = document.createElement('canvas');
    adjusted.width = canvas.width; adjusted.height = canvas.height;
    const adjustedContext = adjusted.getContext('2d');
    adjustedContext.filter = 'brightness(' + brightness + '%) contrast(' + contrast + '%)';
    adjustedContext.drawImage(temporary, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(adjusted, 0, 0);
  } else {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(temporary, 0, 0);
  }
  canvas.style.filter = 'none';
  say('Filter applied. Use Undo to compare or reverse.');
});

setEnabled(false);
renderLayersList();
})();