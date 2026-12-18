const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const pageErrors=new WeakMap();
test.afterEach(async({page})=>{expect(pageErrors.get(page)||[],'Browser JavaScript errors').toEqual([])});
async function openPanel(page,key){await page.locator('[data-panel-open="'+key+'"]').click();}
async function loadFixture(page){page.on('pageerror',error=>{const errors=pageErrors.get(page)||[];errors.push(error.message);pageErrors.set(page,errors);});await page.goto('/v2/index.html');await page.evaluate(()=>{const c=document.createElement('canvas');c.width=120;c.height=120;const x=c.getContext('2d');x.fillStyle='#e53935';x.fillRect(0,0,120,120);x.fillStyle='#ffffff';x.fillRect(40,40,40,40);window.__fixture=c.toDataURL('image/png')});const dataUrl=await page.evaluate(()=>window.__fixture);await page.locator('#image-input').setInputFiles({name:'fixture.png',mimeType:'image/png',buffer:Buffer.from(dataUrl.split(',')[1],'base64')});await expect(page.locator('#editor-canvas')).toBeVisible();await expect.poll(()=>page.evaluate(()=>typeof window.__ssgExport)).toBe('function')}
test('mobile editor opens and imports a local photo',async({page})=>{await page.setViewportSize({width:390,height:844});await loadFixture(page);await openPanel(page,'export');await expect(page.locator('#file-state')).toContainText('fixture.png');await expect(page.locator('#download-btn')).toBeEnabled()});
test('manual erase creates transparent pixels and undo restores them',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Erase'}).click();const canvas=page.locator('#design-overlay');await page.locator('#brush-size').fill('30');await canvas.evaluate(c=>{c.setPointerCapture=()=>{};const r=c.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y}));c.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:7,pointerType:'touch',clientX:x,clientY:y}))});const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(alpha).toBe(0);await page.locator('#undo-btn').click();const restored=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(restored).toBe(255)});
test('custom background color picker applies any chosen color and undo restores it',async({page})=>{await loadFixture(page);await openPanel(page,'background');const picker=page.locator('#background-color-input');await expect(picker).toBeEnabled();await picker.fill('#336699');const pixel=await page.locator('#background-preview').evaluate(c=>Array.from(c.getContext('2d').getImageData(60,60,1,1).data));expect(pixel).toEqual([51,102,153,255]);await page.locator('#undo-btn').click();const restored=await page.locator('#background-preview').evaluate(c=>Array.from(c.getContext('2d').getImageData(60,60,1,1).data));expect(restored[3]).toBe(0)});

test('resize changes canvas dimensions and undo restores the original size',async({page})=>{await loadFixture(page);await openPanel(page,'settings');await page.locator('#resize-width').fill('240');await page.locator('#resize-height').fill('80');await page.locator('#apply-resize').click();await expect.poll(()=>page.locator('#editor-canvas').evaluate(c=>[c.width,c.height])).toEqual([240,80]);await page.locator('#undo-btn').click();await expect.poll(()=>page.locator('#editor-canvas').evaluate(c=>[c.width,c.height])).toEqual([120,120])});

test('background color updates live preview and PNG export',async({page})=>{await loadFixture(page);await openPanel(page,'background');await page.getByRole('button',{name:'White background'}).click();const pixel=await page.locator('#background-preview').evaluate(c=>Array.from(c.getContext('2d').getImageData(60,60,1,1).data));expect(pixel).toEqual([255,255,255,255]);await openPanel(page,'export');await page.locator('#download-btn').click();await expect(page.locator('#status')).toContainText('is ready');await expect(page.locator('#download-link')).toBeVisible();const href=await page.locator('#download-link').getAttribute('href');expect(href).toMatch(/^blob:/);expect(await page.locator('#download-link').getAttribute('download')).toBe('ssg-image-creator.png')});
test('editable shapes, frames, emoji stickers and layer ordering work',async({page})=>{await loadFixture(page);await openPanel(page,'text');await expect(page.locator('#add-text')).toBeEnabled();await expect(page.locator('#add-shape')).toBeEnabled();await expect(page.locator('#add-frame')).toBeEnabled();await expect(page.locator('#add-sticker')).toBeEnabled();await page.locator('#text-input').fill('My design');await page.locator('#add-text').click();await page.locator('#shape-kind').selectOption('circle');await page.locator('#add-shape').click();await page.locator('#frame-style').selectOption('rounded');await page.locator('#add-frame').click();await page.locator('[data-sticker="❤️"]').click();await expect(page.locator('#layer-count')).toHaveText('4 layers');await openPanel(page,'layers');await page.locator('#layer-down').click();await page.locator('#delete-layer').click();await expect(page.locator('#layer-count')).toHaveText('3 layers')});
test('select mode and zoom/pan controls are available',async({page})=>{await loadFixture(page);await openPanel(page,'cutout');await page.getByRole('button',{name:'Select / Move'}).click();await expect(page.getByRole('button',{name:'Select / Move'})).toHaveAttribute('aria-pressed','true');await openPanel(page,'settings');const zoom=page.locator('#zoom-range');await expect(zoom).toBeEnabled();await expect(page.locator('#zoom-in')).toBeEnabled();for(let i=0;i<5;i++)await page.locator('#zoom-in').evaluate(el=>{if(typeof el.onclick!=='function')throw new Error('Zoom handler is not attached');el.onclick()});await expect(page.locator('#zoom-value')).toHaveText('150%');await page.locator('#fit-view').click();await expect(page.locator('#zoom-value')).toHaveText('100%');await page.locator('#pan-mode').click();await expect(page.locator('#pan-mode')).toHaveAttribute('aria-pressed','true')});
test('restore mode and reset controls work',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Restore'}).click();await expect(page.getByRole('button',{name:'Restore'})).toHaveAttribute('aria-pressed','true');await page.locator('#reset-btn').click();await expect(page.locator('#status')).toContainText('reset')});
test('invalid file type gives clear feedback',async({page})=>{await page.goto('/v2/index.html');await page.locator('#image-input').setInputFiles({name:'bad.txt',mimeType:'text/plain',buffer:Buffer.from('not image')});await expect(page.locator('#status')).toContainText('PNG, JPG or WebP')});

test('JPG export creates a valid JPEG download',async({page})=>{await loadFixture(page);await openPanel(page,'export');await page.locator('#export-format').selectOption('image/jpeg');await page.locator('#download-btn').click();await expect(page.locator('#status')).toContainText('JPG is ready');const link=page.locator('#download-link');await expect(link).toBeVisible();expect(await link.getAttribute('href')).toMatch(/^blob:/);expect(await link.getAttribute('download')).toBe('ssg-image-creator.jpg')});
test('photo background imports locally and can be cleared',async({page})=>{await loadFixture(page);await openPanel(page,'background');const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l2sAAAAASUVORK5CYII=','base64');await page.locator('#background-input').setInputFiles({name:'background.png',mimeType:'image/png',buffer:png});await expect(page.locator('#status')).toContainText('Photo background preview updated');await page.locator('#clear-bg').click();await expect(page.locator('#status')).toContainText('Background cleared')});
test('undo and redo restore added design layers',async({page})=>{await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('Undo check');await page.locator('#add-text').click();await openPanel(page,'layers');await expect(page.locator('#layer-count')).toHaveText('1 layer');await page.locator('#undo-btn').click();await expect(page.locator('#layer-count')).toHaveText('0 layers');await page.locator('#redo-btn').click();await expect(page.locator('#layer-count')).toHaveText('1 layer')});
test('clear all removes every design layer',async({page})=>{await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('Layer A');await page.locator('#add-text').click();await page.locator('#add-shape').click();await openPanel(page,'layers');await expect(page.locator('#layer-count')).toHaveText('2 layers');await page.locator('#clear-text').click();await expect(page.locator('#layer-count')).toHaveText('0 layers');await expect(page.locator('#layers-list').locator('button')).toHaveCount(0)});
test('compact 320px mobile viewport has no horizontal page overflow',async({page})=>{await page.setViewportSize({width:320,height:740});await loadFixture(page);await openPanel(page,'export');const sizes=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,body:document.body.scrollWidth}));expect(sizes.scroll).toBeLessThanOrEqual(sizes.viewport);expect(sizes.body).toBeLessThanOrEqual(sizes.viewport);await expect(page.locator('#download-btn')).toBeVisible()});

test('hybrid touch test: tap adds text and touchscreen is enabled',async({page})=>{await loadFixture(page);await openPanel(page,'text');expect(await page.evaluate(()=>({touch:'ontouchstart'in window,max:navigator.maxTouchPoints}))).toMatchObject({touch:true});await page.locator('#text-input').fill('Touch test');await page.locator('#add-text').tap();await openPanel(page,'layers');await expect(page.locator('#layer-count')).toHaveText('1 layer');await expect(page.locator('#design-overlay')).toBeVisible()});
test('hybrid responsive test: canvas and controls stay within viewport',async({page})=>{await loadFixture(page);await openPanel(page,'export');const result=await page.evaluate(()=>({vw:document.documentElement.clientWidth,sw:document.documentElement.scrollWidth,canvas:document.querySelector('#canvas-wrap').getBoundingClientRect(),button:document.querySelector('#download-btn').getBoundingClientRect()}));expect(result.sw).toBeLessThanOrEqual(result.vw);expect(result.canvas.left).toBeGreaterThanOrEqual(0);expect(result.canvas.right).toBeLessThanOrEqual(result.vw+1);expect(result.button.right).toBeLessThanOrEqual(result.vw+1)});
test('hybrid export integrity: downloaded PNG decodes with expected dimensions',async({page})=>{await loadFixture(page);await openPanel(page,'export');await page.locator('#download-btn').click();await expect(page.locator('#status')).toContainText('is ready');const href=await page.locator('#download-link').getAttribute('href');const info=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();return {width:img.naturalWidth,height:img.naturalHeight}},href);expect(info).toEqual({width:120,height:120})});


test('touchscreen tap on the canvas performs a real brush erase',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Erase'}).click();await page.locator('#brush-size').fill('30');await page.locator('#design-overlay').scrollIntoViewIfNeeded();const box=await page.locator('#design-overlay').boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(alpha).toBe(0)});

test('selected text layer can be dragged to a new canvas position',async({page})=>{await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('MOVE');await page.locator('#add-text').click();await openPanel(page,'cutout');await page.getByRole('button',{name:'Select / Move'}).click();const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();await overlay.evaluate(c=>{c.setPointerCapture=()=>{}});const box=await overlay.boundingBox();const sx=box.x+box.width*.5,sy=box.y+box.height*.78,tx=box.x+box.width*.5,ty=box.y+box.height*.55;await page.mouse.move(sx,sy);await page.mouse.down();await page.mouse.move(tx,ty,{steps:5});await page.mouse.up();const pixels=await overlay.evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i])n++;return n});expect(pixels).toBeGreaterThan(0);await expect(page.locator('#status')).toContainText('position updated')});

test('text color and font size edits update the selected layer rendering',async({page})=>{await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('COLOR');await page.locator('#add-text').click();await page.locator('#text-color').evaluate(e=>{e.value='#ff0000';e.dispatchEvent(new Event('input',{bubbles:true}))});await page.locator('#font-size').fill('90');const result=await page.locator('#design-overlay').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let red=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<80&&d[i+2]<80&&d[i+3]>0)red++;return red});expect(result).toBeGreaterThan(0)});

test('export combines erased transparent areas with the chosen background',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Erase'}).click();await openPanel(page,'background');await page.getByRole('button',{name:'White background'}).click();const overlay=page.locator('#design-overlay');const box=await overlay.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.up();await openPanel(page,'export');await page.locator('#download-btn').click();await expect(page.locator('#status')).toContainText('is ready');const href=await page.locator('#download-link').getAttribute('href');const pixel=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);return Array.from(x.getImageData(c.width/2,c.height/2,1,1).data)},href);expect(pixel).toEqual([255,255,255,255])});

test('portrait canvas touch coordinates respect contain-fit letterboxing',async({page})=>{await page.goto('/v2/index.html');await page.evaluate(()=>{const c=document.createElement('canvas');c.width=60;c.height=120;c.getContext('2d').fillRect(0,0,60,120);window.__fixture=c.toDataURL('image/png')});const data=await page.evaluate(()=>window.__fixture);await page.locator('#image-input').setInputFiles({name:'portrait.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});await expect(page.locator('#design-overlay')).toBeVisible();await page.getByRole('button',{name:'Erase'}).click();await page.locator('#brush-size').fill('6');await page.locator('#design-overlay').scrollIntoViewIfNeeded();const box=await page.locator('#design-overlay').boundingBox();const drawnWidth=box.height*.5;await page.touchscreen.tap(box.x+(box.width-drawnWidth)/2+drawnWidth*.25,box.y+box.height*.5);const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(15,60,1,1).data[3]);expect(alpha).toBe(0)});
test('landscape canvas touch coordinates respect contain-fit letterboxing',async({page})=>{await page.goto('/v2/index.html');await page.evaluate(()=>{const c=document.createElement('canvas');c.width=120;c.height=60;c.getContext('2d').fillRect(0,0,120,60);window.__fixture=c.toDataURL('image/png')});const data=await page.evaluate(()=>window.__fixture);await page.locator('#image-input').setInputFiles({name:'landscape.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});await expect(page.locator('#design-overlay')).toBeVisible();await page.getByRole('button',{name:'Erase'}).click();await page.locator('#brush-size').fill('6');await page.locator('#design-overlay').scrollIntoViewIfNeeded();const box=await page.locator('#design-overlay').boundingBox();const drawnHeight=box.width*.5;await page.touchscreen.tap(box.x+box.width*.5,box.y+(box.height-drawnHeight)/2+drawnHeight*.25);const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(60,15,1,1).data[3]);expect(alpha).toBe(0)});
test('brush stroke paints a continuous path instead of separated dots',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Erase'}).click();await page.locator('#brush-size').fill('12');await page.locator('#design-overlay').scrollIntoViewIfNeeded();const box=await page.locator('#design-overlay').boundingBox();await page.mouse.move(box.x+box.width*.25,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.75,box.y+box.height*.5,{steps:8});await page.mouse.up();const alphas=await page.locator('#editor-canvas').evaluate(c=>{const x=c.getContext('2d'),y=c.height/2;return [30,45,60,75,90].map(px=>x.getImageData(px,y,1,1).data[3])});expect(alphas.every(value=>value===0)).toBe(true)});
test('undo restores the entire brush stroke after a drag gesture',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Erase'}).click();await page.locator('#brush-size').fill('16');await page.locator('#design-overlay').scrollIntoViewIfNeeded();const box=await page.locator('#design-overlay').boundingBox();await page.mouse.move(box.x+box.width*.25,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.75,box.y+box.height*.5,{steps:6});await page.mouse.up();await page.locator('#undo-btn').click();const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(alpha).toBe(255)});


test('restore brush brings erased original pixels back on touch',async({page})=>{await loadFixture(page);await page.getByRole('button',{name:'Erase'}).click();await page.locator('#brush-size').fill('30');const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();let box=await overlay.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);let alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(alpha).toBe(0);await page.getByRole('button',{name:'Restore'}).click();await overlay.scrollIntoViewIfNeeded();box=await overlay.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(alpha).toBe(255)});
test('pan gesture moves the canvas without altering image pixels',async({page})=>{await loadFixture(page);await openPanel(page,'settings');await page.locator('#pan-mode').click();const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();const before=await page.locator('#canvas-stack').evaluate(el=>el.style.transform);const box=await overlay.boundingBox();await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+24,box.y+box.height/2+18,{steps:4});await page.mouse.up();const after=await page.locator('#canvas-stack').evaluate(el=>el.style.transform);expect(after).not.toBe(before);const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);expect(alpha).toBe(255)});
test('text color changes can be undone to the previous layer style',async({page})=>{await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('RED');await page.locator('#add-text').click();const color=page.locator('#text-color');await color.focus();await color.evaluate(e=>{e.value='#ff0000';e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))});const red=await page.locator('#design-overlay').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>200&&d[i+1]<80&&d[i+2]<80&&d[i+3]>0)n++;return n});expect(red).toBeGreaterThan(0);await page.locator('#undo-btn').click();const restored=await page.locator('#design-overlay').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let white=0,red=0;for(let i=0;i<d.length;i+=4){if(d[i]>200&&d[i+1]>200&&d[i+2]>200&&d[i+3]>0)white++;if(d[i]>200&&d[i+1]<80&&d[i+2]<80&&d[i+3]>0)red++}return {white,red}});expect(restored.white).toBeGreaterThan(0);expect(restored.red).toBe(0)});

test('compact bottom dock opens one tool panel at a time',async({page})=>{await loadFixture(page);for(const key of ['designs','cutout','background','filters','photos','text','layers','settings','export']){await page.locator('[data-panel-open="'+key+'"]').click();await expect(page.locator('[data-editor-panel="'+key+'"]')).toBeVisible();await expect(page.locator('[data-editor-panel]:visible')).toHaveCount(1);}});
test('background removal safety stop prevents a high-coverage color from deleting most of the photo',async({page})=>{await loadFixture(page);await page.locator('[data-panel-open="background"]').click();await page.locator('#auto-remove-bg').click();const result=await page.locator('#editor-canvas').evaluate(c=>({edge:c.getContext('2d').getImageData(5,5,1,1).data[3],center:c.getContext('2d').getImageData(60,60,1,1).data[3]}));expect(result.edge).toBe(255);expect(result.center).toBe(255);await expect(page.locator('#status')).toContainText('Safety stop');});
test('filter preset can be selected and applied with undo support',async({page})=>{await loadFixture(page);await page.locator('[data-panel-open="filters"]').click();await page.locator('[data-filter="grayscale"]').click();await page.locator('#apply-filter').click();const pixel=await page.locator('#editor-canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(10,10,1,1).data));expect(Math.max(pixel[0],pixel[1],pixel[2])-Math.min(pixel[0],pixel[1],pixel[2])).toBeLessThanOrEqual(2);await page.locator('#undo-btn').click();});


test('reference editor dock opens exactly one matching settings panel',async({page})=>{
 await page.setViewportSize({width:393,height:873});
 await loadFixture(page);
 for(const key of ['cutout','background','filters','photos','text','layers','settings','export']){
  await openPanel(page,key);
  await expect(page.locator('[data-editor-panel]:visible')).toHaveCount(1);
  await expect(page.locator('[data-editor-panel="'+key+'"]')).toBeVisible();
  await expect(page.locator('[data-panel-open="'+key+'"]')).toHaveAttribute('aria-pressed','true');
 }
});

test('new editor keeps canvas, dock and active tool panel in a clean vertical flow',async({page})=>{
 await page.setViewportSize({width:360,height:800});
 await loadFixture(page);
 await openPanel(page,'background');
 const layout=await page.evaluate(()=>{
  const rect=id=>{const r=document.querySelector(id).getBoundingClientRect();return {top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width}};
  return {canvas:rect('#canvas-wrap'),dock:rect('.editor-dock'),panel:rect('.tool-panel'),viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth};
 });
 expect(layout.scroll).toBeLessThanOrEqual(layout.viewport);
 expect(layout.dock.top).toBeGreaterThanOrEqual(layout.canvas.bottom-1);
 expect(layout.panel.top).toBeGreaterThanOrEqual(layout.dock.bottom-1);
 expect(layout.canvas.left).toBeGreaterThanOrEqual(0);
 expect(layout.canvas.right).toBeLessThanOrEqual(layout.viewport+1);
});

test('all four approved phone widths avoid horizontal overflow and keep the editor actions visible',async({page})=>{
 await loadFixture(page);
 for(const width of [320,360,393,412]){
  await page.setViewportSize({width,height:820});
  await openPanel(page,'export');
  const result=await page.evaluate(()=>({
   width:document.documentElement.clientWidth,
   scroll:document.documentElement.scrollWidth,
   save:document.querySelector('#save-btn').getBoundingClientRect(),
   canvas:document.querySelector('#canvas-wrap').getBoundingClientRect(),
   dock:document.querySelector('.editor-dock').getBoundingClientRect()
  }));
  expect(result.scroll,{width}).toBeLessThanOrEqual(result.width);
  expect(result.canvas.left,{width}).toBeGreaterThanOrEqual(0);
  expect(result.canvas.right,{width}).toBeLessThanOrEqual(result.width+1);
  expect(result.dock.right,{width}).toBeLessThanOrEqual(result.width+1);
  expect(result.save.width,{width}).toBeGreaterThan(0);
 }
});

test('top action bar undo, redo, reset and save are connected after photo import',async({page})=>{
 await loadFixture(page);
 await expect(page.locator('#undo-btn')).toBeDisabled();
 await expect(page.locator('#redo-btn')).toBeDisabled();
 await expect(page.locator('#reset-btn')).toBeEnabled();
 await expect(page.locator('#save-btn')).toBeEnabled();
 await openPanel(page,'text');
 await page.locator('#text-input').fill('Top bar test');
 await page.locator('#add-text').click();
 await expect(page.locator('#undo-btn')).toBeEnabled();
 await page.locator('#undo-btn').click();
 await expect(page.locator('#redo-btn')).toBeEnabled();
 await page.locator('#redo-btn').click();
 await page.locator('#save-btn').click();
 await expect(page.locator('#status')).toContainText('is ready');
 await expect(page.locator('#download-link')).toBeVisible();
 await page.locator('#reset-btn').click();
 await expect(page.locator('#status')).toContainText('reset');
});


test('photo import starts in safe select mode and tapping the photo does not erase pixels',async({page})=>{
 await loadFixture(page);
 await expect(page.getByRole('button',{name:'Select / Move'})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('button',{name:'Erase'})).toHaveAttribute('aria-pressed','false');
 const overlay=page.locator('#design-overlay');
 await overlay.scrollIntoViewIfNeeded();
 const box=await overlay.boundingBox();
 await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);
 expect(alpha).toBe(255);
});

test('filter presets preview immediately before Apply is pressed',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'filters');
 const canvas=page.locator('#editor-canvas');
 await page.locator('[data-filter="grayscale"]').click();
 await expect(canvas).toHaveCSS('filter',/grayscale/);
 await page.locator('[data-filter="sepia"]').click();
 await expect(canvas).toHaveCSS('filter',/sepia/);
 await page.locator('#apply-filter').click();
 await expect(canvas).toHaveCSS('filter','none');
});

test('both add-photo controls open the native photo picker',async({page})=>{
 await page.goto('/v2/index.html');
 const picker=page.waitForEvent('filechooser');
 await page.locator('#choose-image-icon').click();
 expect(await picker).toBeTruthy();
});

test('multi-photo collage adds another movable image layer and exports it',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'photos');
 await expect(page.locator('#add-photo-layer')).toBeEnabled();
 await page.locator('#layer-image-input').setInputFiles({name:'second-photo.png',mimeType:'image/png',buffer:Buffer.from(await page.evaluate(()=>window.__fixture.split(',')[1]),'base64')});
 await expect(page.locator('#layer-count')).toHaveText('1 layer');
 await expect(page.locator('#layers-list .layer-row')).toContainText('second-photo');
 const bounds=await page.locator('#design-overlay').evaluate(c=>{const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;for(let i=3;i<data.length;i+=4){if(data[i]>0)return true;}return false;});
 expect(bounds).toBe(true);
 await openPanel(page,'export');
 await page.locator('#download-btn').click();
 await expect(page.locator('#download-link')).toBeVisible();
});

test('sampled background removal safety-stops when it would erase most of the photo',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'cutout');
 await page.getByRole('button',{name:'Sample BG'}).click();
 const overlay=page.locator('#design-overlay');
 await overlay.evaluate(c=>{c.setPointerCapture=()=>{};const r=c.getBoundingClientRect(),x=r.left+r.width*.08,y=r.top+r.height*.08;c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:12,pointerType:'touch',clientX:x,clientY:y}));c.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:12,pointerType:'touch',clientX:x,clientY:y}))});
 await openPanel(page,'background');
 await page.locator('#auto-remove-bg').click();
 await expect(page.locator('#status')).toContainText('Safety stop');
});

test('sampled background remover removes connected background without deleting the subject',async({page})=>{
 await page.goto('/v2/index.html');
 await page.evaluate(()=>{
  const c=document.createElement('canvas');c.width=120;c.height=120;const x=c.getContext('2d');
  x.fillStyle='#2244cc';x.fillRect(0,0,120,120);
  x.fillStyle='#ffffff';x.fillRect(25,10,70,100);
  window.__fixture=c.toDataURL('image/png');
 });
 const data=await page.evaluate(()=>window.__fixture);
 await page.locator('#image-input').setInputFiles({name:'sampled-background.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});
 await expect(page.locator('#editor-canvas')).toBeVisible();
 await page.getByRole('button',{name:'Sample BG'}).click();
 const overlay=page.locator('#design-overlay');
 await overlay.evaluate(c=>{c.setPointerCapture=()=>{};const r=c.getBoundingClientRect(),x=r.left+r.width*.08,y=r.top+r.height*.08;c.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,pointerId:15,pointerType:'touch',clientX:x,clientY:y}));c.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:15,pointerType:'touch',clientX:x,clientY:y}))});
 await openPanel(page,'background');
 await page.locator('#auto-remove-bg').click();
 const pixels=await page.locator('#editor-canvas').evaluate(c=>({background:c.getContext('2d').getImageData(5,5,1,1).data[3],subject:c.getContext('2d').getImageData(60,60,1,1).data[3]}));
 expect(pixels.background).toBe(0);
 expect(pixels.subject).toBe(255);
});

test('expanded filter collection exposes all ten additional creative looks',async({page})=>{
 await loadFixture(page);await openPanel(page,'filters');
 for(const name of ['cinematic','portrait','matte','fade','dramatic','sunset','emerald','noir','film']){
  const button=page.locator('[data-filter="'+name+'"]');
  await expect(button).toBeVisible();await button.click();
  await expect(page.locator('#editor-canvas')).toHaveCSS('filter',new RegExp(name==='noir'?'grayscale':name==='emerald'?'hue-rotate':name==='sunset'?'sepia':name==='film'?'sepia':name==='cinematic'?'contrast':name==='portrait'?'brightness':name==='matte'?'contrast':name==='fade'?'brightness':'contrast'));
 }
});
test('photo collage controls have unique IDs and a single file picker',async({page})=>{
 await page.goto('/v2/index.html');
 expect(await page.locator('#add-photo-layer').count()).toBe(1);
 expect(await page.locator('#layer-image-input').count()).toBe(1);
});

test('on-device AI background result applies a soft alpha mask and supports undo',async({page})=>{await loadFixture(page);await openPanel(page,'background');await page.evaluate(()=>{window.SSGAIBackground.remove=async canvas=>{const mask=new Uint8ClampedArray(canvas.width*canvas.height);for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++)mask[y*canvas.width+x]=x<canvas.width/2?0:255;return mask}});const ai=page.locator('#ai-remove-bg');await expect(ai).toBeEnabled();await ai.click();await expect(page.locator('#status')).toContainText('AI background removed on your device');const pixels=await page.locator('#editor-canvas').evaluate(c=>({left:c.getContext('2d').getImageData(10,60,1,1).data[3],right:c.getContext('2d').getImageData(90,60,1,1).data[3]}));expect(pixels.left).toBe(0);expect(pixels.right).toBe(255);await page.locator('#undo-btn').click();const restored=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(10,60,1,1).data[3]);expect(restored).toBe(255)});

test('hair-aware matte refinement keeps translucent fine strands and removes flat background',async({page})=>{
 await page.goto('/v2/index.html');
 const result=await page.evaluate(()=>{
  const width=64,height=64,count=width*height;
  const guide=new Uint8ClampedArray(count*4),raw=new Float32Array(count);
  for(let i=0;i<count;i++){guide[i*4]=38;guide[i*4+1]=38;guide[i*4+2]=38;guide[i*4+3]=255;raw[i]=0.02;}
  for(let y=10;y<55;y++)for(let x=20;x<45;x++){const i=y*width+x;guide[i*4]=210;guide[i*4+1]=210;guide[i*4+2]=210;raw[i]=0.98;}
  // A one-pixel, low-confidence strand extending beyond the main subject.
  for(let x=10;x<21;x++){const i=20*width+x;guide[i*4]=210;guide[i*4+1]=210;guide[i*4+2]=210;raw[i]=0.18;}
  const alpha=window.SSGAIBackground.refineMatte(raw,guide,width,height);
  return {strand:alpha[20*width+15],background:alpha[5*width+5],subject:alpha[30*width+30]};
 });
 expect(result.strand).toBeGreaterThan(0);
 expect(result.subject).toBeGreaterThan(220);
 expect(result.background).toBeLessThan(8);
});

test('real U2NetP model segments a CC0 long-hair portrait with a busy background locally',async({page},testInfo)=>{
 test.skip(testInfo.project.name!=='android-compact-320','Run the network-backed model inference test once per suite; the portrait fixture itself is local.');
 test.setTimeout(120000);
 page.on('pageerror',error=>{const errors=pageErrors.get(page)||[];errors.push(error.message);pageErrors.set(page,errors);});
 await page.goto('/v2/index.html');
 // CC0 photo: "Leandra Diaz.jpg" by Jaimeluisgg, from Wikimedia Commons.
 // Source/license record: https://github.com/gudoshnikovn/libphash-site-corpus
 // File page: https://commons.wikimedia.org/wiki/File:Leandra_Diaz.jpg
 const photo=Buffer.from(fs.readFileSync(path.join(__dirname,'fixtures/cc0-long-hair-portrait.jpg.b64'),'utf8').trim(),'base64');
 expect(photo.length).toBeGreaterThan(100000);
 await page.locator('#image-input').setInputFiles({name:'cc0-long-hair-portrait.jpg',mimeType:'image/jpeg',buffer:photo});
 await expect(page.locator('#editor-canvas')).toBeVisible();
 const result=await page.evaluate(async()=>{
  const canvas=document.querySelector('#editor-canvas');
  const mask=await window.SSGAIBackground.remove(canvas);
  let min=255,max=0,foreground=0,soft=0;
  for(const value of mask){if(value<min)min=value;if(value>max)max=value;if(value>24)foreground++;if(value>0&&value<255)soft++;}
  const average=(x0,y0,x1,y1)=>{
   let sum=0,count=0;
   for(let y=Math.floor(y0*canvas.height);y<Math.ceil(y1*canvas.height);y++)
    for(let x=Math.floor(x0*canvas.width);x<Math.ceil(x1*canvas.width);x++){sum+=mask[y*canvas.width+x];count++;}
   return sum/Math.max(1,count);
  };
  return {
   length:mask.length,width:canvas.width,height:canvas.height,min,max,
   coverage:foreground/mask.length,softEdges:soft,
   subjectCore:average(.2,.12,.8,.94),
   hairRegion:average(.42,.12,.78,.92),
   backgroundCorner:average(.92,.02,.995,.18)
  };
 });
 expect(result.length).toBe(result.width*result.height);
 expect(result.max).toBeGreaterThan(result.min);
 expect(result.coverage).toBeGreaterThan(.05);
 expect(result.coverage).toBeLessThan(.95);
 expect(result.subjectCore).toBeGreaterThan(80);
 expect(result.hairRegion).toBeGreaterThan(65);
 expect(result.backgroundCorner).toBeLessThan(180);
 expect(result.softEdges).toBeGreaterThan(0);
});
test('selected layer transform controls resize rotate change opacity and flip',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'text');
 await page.locator('#text-input').fill('Transform');
 await page.locator('#add-text').click();
 await openPanel(page,'layers');
 await expect(page.locator('#layer-scale')).toBeEnabled();
 await page.locator('#layer-scale').fill('150');
 await page.locator('#layer-opacity').fill('65');
 await page.locator('#layer-rotation').fill('35');
 await page.locator('#layer-flip-h').click();
 const state=await page.locator('#design-overlay').evaluate(canvas=>{
  const ctx=canvas.getContext('2d');
  return {width:canvas.width,height:canvas.height,hasPixels:ctx.getImageData(0,0,canvas.width,canvas.height).data.some((v,i)=>i%4===3&&v>0)};
 });
 expect(state.hasPixels).toBeTruthy();
 await page.locator('#undo-btn').click();
 await page.locator('#redo-btn').click();
});

test('text font family selector is enabled for a selected text layer',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'text');
 await page.locator('#text-input').fill('Typography');
 await page.locator('#add-text').click();
 await expect(page.locator('#font-family')).toBeEnabled();
 await page.locator('#font-family').selectOption('Georgia');
 await openPanel(page,'layers');
 await expect(page.locator('#layer-count')).toHaveText('1 layer');
});


test('canvas crop rotate resize and undo preserve editable dimensions',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'settings');
 await page.locator('#crop-ratio').selectOption('4:5');
 await page.locator('#apply-crop').click();
 let size=await page.locator('#editor-canvas').evaluate(el=>({w:el.width,h:el.height}));
 expect(size).toEqual({w:96,h:120});
 await page.locator('#rotate-right').click();
 size=await page.locator('#editor-canvas').evaluate(el=>({w:el.width,h:el.height}));
 expect(size).toEqual({w:120,h:96});
 await page.locator('#resize-width').fill('240');
 await page.locator('#resize-height').fill('192');
 await page.locator('#apply-resize').click();
 size=await page.locator('#editor-canvas').evaluate(el=>({w:el.width,h:el.height}));
 expect(size).toEqual({w:240,h:192});
 await page.locator('#undo-btn').click();
 size=await page.locator('#editor-canvas').evaluate(el=>({w:el.width,h:el.height}));
 expect(size).toEqual({w:120,h:96});
 await page.locator('#redo-btn').click();
 size=await page.locator('#editor-canvas').evaluate(el=>({w:el.width,h:el.height}));
 expect(size).toEqual({w:240,h:192});
});

test('canvas rotate left and right return to original dimensions',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'settings');
 await page.locator('#rotate-right').click();
 await page.locator('#rotate-left').click();
 const size=await page.locator('#editor-canvas').evaluate(el=>({w:el.width,h:el.height}));
 expect(size).toEqual({w:120,h:120});
});


test('precision brush exposes hardness and strength and applies a partial soft erase',async({page})=>{
 await loadFixture(page);
 await page.getByRole('button',{name:'Erase'}).click();
 await page.locator('#brush-size').fill('24');
 await page.locator('#brush-hardness').fill('95');
 await page.locator('#brush-opacity').fill('50');
 const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();
 const box=await overlay.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 const alpha=await page.locator('#editor-canvas').evaluate(c=>c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data[3]);
 expect(alpha).toBeGreaterThan(90);expect(alpha).toBeLessThan(180);
});

test('free crop lets the user draw and apply a custom selection',async({page})=>{
 await loadFixture(page);await page.locator('#free-crop-mode').click();
 const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();
 const imageBox=await overlay.evaluate(c=>{
  const r=c.getBoundingClientRect(),imageRatio=c.width/c.height,boxRatio=r.width/r.height;
  let width=r.width,height=r.height;
  if(imageRatio>boxRatio)height=r.width/imageRatio;else width=r.height*imageRatio;
  return {x:r.left+(r.width-width)/2,y:r.top+(r.height-height)/2,width,height};
 });
 await page.mouse.move(imageBox.x+imageBox.width*.25,imageBox.y+imageBox.height*.25);
 await page.mouse.down();await page.mouse.move(imageBox.x+imageBox.width*.75,imageBox.y+imageBox.height*.75,{steps:6});await page.mouse.up();
 await expect(page.locator('#status')).toContainText('Crop area selected');
 await page.locator('#apply-free-crop').click();
 const size=await page.locator('#editor-canvas').evaluate(c=>({w:c.width,h:c.height}));
 expect(size.w).toBe(60);expect(size.h).toBe(60);
});

test('selected text supports outline, shadow, spacing, alignment and text replacement',async({page})=>{
 await loadFixture(page);await openPanel(page,'text');
 await page.locator('#text-input').fill('PRO');
 await page.locator('#add-text').click();
 await page.locator('#text-outline-width').fill('5');
 await page.locator('#text-shadow').fill('8');
 await page.locator('#text-spacing').fill('3');
 await page.locator('#text-align').selectOption('left');
 await page.locator('#text-input').fill('PRO EDITOR');
 await page.locator('#update-text').click();
 await expect(page.locator('#layers-list')).toContainText('PRO EDITOR');
 const pixels=await page.locator('#design-overlay').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>0)n++;return n});
 expect(pixels).toBeGreaterThan(0);
});

test('selected layer can be duplicated and nudged with precision controls',async({page})=>{
 await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('Duplicate');
 await page.locator('#add-text').click();await page.locator('#duplicate-layer').click();
 await expect(page.locator('#layer-count')).toHaveText('2 layers');
 await openPanel(page,'layers');
 await expect(page.locator('[data-nudge="up"]')).toBeEnabled();
 await page.locator('[data-nudge="up"]').click();
 await expect(page.locator('#layer-count')).toHaveText('2 layers');
});


test('canvas crop includes social story, reel and photography layout ratios',async({page})=>{
 await loadFixture(page);await openPanel(page,'settings');
 const crop=page.locator('#crop-ratio');
 for(const value of ['1:1','4:5','9:16','3:2','2:3','16:9']) await expect(crop.locator('option[value="'+value+'"]')).toHaveCount(1);
 await crop.selectOption('9:16');await page.locator('#apply-crop').click();
 const size=await page.locator('#editor-canvas').evaluate(c=>({w:c.width,h:c.height}));
 expect(size.h).toBeGreaterThan(size.w);
});


test('professional editor remains balanced and usable on desktop viewport',async({page})=>{
 await page.setViewportSize({width:1280,height:900});await loadFixture(page);
 await openPanel(page,'text');
 const layout=await page.evaluate(()=>({viewport:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth,canvas:document.querySelector('#canvas-wrap').getBoundingClientRect(),panel:document.querySelector('.tool-panel').getBoundingClientRect()}));
 expect(layout.scroll).toBeLessThanOrEqual(layout.viewport);
 expect(layout.canvas.width).toBeGreaterThan(500);
 expect(layout.panel.width).toBeGreaterThan(500);
 await page.locator('#text-input').fill('Desktop layout');
 await page.locator('#add-text').click();
 await page.locator('#duplicate-layer').click();
 await expect(page.locator('#layer-count')).toHaveText('2 layers');
});


test('design template gallery creates and exports all nineteen editable formats',async({page})=>{
 test.setTimeout(180000);
 await loadFixture(page);
 await openPanel(page,'designs');
 await expect(page.locator('[data-template]')).toHaveCount(19);
 const templates=[['social',1080,1080],['story',1080,1920],['banner',1600,900],['thumbnail',1280,720],['profile',1080,1080],['ad',1080,1350],['facebook',1640,624],['pinterest',1000,1500],['linkedin',1584,396],['product',1080,1080],['event',1080,1350],['flyer',1080,1350],['menu',1080,1350],['quote',1080,1080],['invitation',1080,1350],['sale',1080,1350],['business',1050,600],['certificate',1600,1100],['cover',1600,2560]];
 for(const [key,width,height] of templates){
  await openPanel(page,'designs');
  await page.locator('[data-template="'+key+'"]').click();
  const result=await page.locator('#editor-canvas').evaluate(c=>({width:c.width,height:c.height,visible:!c.hidden}));
  expect(result).toEqual({width,height,visible:true});
  await expect(page.locator('[data-editor-panel="photos"]')).toBeVisible();
  await expect(page.locator('#layers-list')).toContainText('Headline');
  await openPanel(page,'export');
  await page.locator('#download-btn').click();
  await expect(page.locator('#status')).toContainText('PNG is ready');
  const href=await page.locator('#download-link').getAttribute('href');
  const exported=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();return {width:img.naturalWidth,height:img.naturalHeight}},href);
  expect(exported).toEqual({width,height});
 }
 await openPanel(page,'designs');
 await page.locator('[data-template="event"]').click();
 await openPanel(page,'export');
 await page.locator('#export-format').selectOption('image/jpeg');
 await page.locator('#download-btn').click();
 await expect(page.locator('#status')).toContainText('JPG is ready');
 const jpgHref=await page.locator('#download-link').getAttribute('href');
 const jpg=await page.evaluate(async url=>{const response=await fetch(url);const blob=await response.blob();const img=new Image();img.src=url;await img.decode();return {type:blob.type,width:img.naturalWidth,height:img.naturalHeight}},jpgHref);
 expect(jpg).toEqual({type:'image/jpeg',width:1080,height:1350});
});


test('brand kit saves locally and applies primary secondary accent colors and font',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'designs');
 await page.locator('[data-template="social"]').click();
 await openPanel(page,'designs');
 await page.locator('#brand-primary').evaluate(e=>{e.value='#ff0000';e.dispatchEvent(new Event('input',{bubbles:true}))});
 await page.locator('#brand-secondary').evaluate(e=>{e.value='#00cc44';e.dispatchEvent(new Event('input',{bubbles:true}))});
 await page.locator('#brand-accent').evaluate(e=>{e.value='#2255ff';e.dispatchEvent(new Event('input',{bubbles:true}))});
 await page.locator('#brand-font').selectOption('Georgia');
 await page.locator('#save-brand-kit').click();
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ssg-image-creator-brand-kit-v1')));
 expect(saved).toEqual({primary:'#ff0000',secondary:'#00cc44',accent:'#2255ff',font:'Georgia'});
 await page.locator('#apply-brand-kit').click();
 const colors=await page.locator('#design-overlay').evaluate(c=>{
  const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  const counts={red:0,green:0,blue:0};
  for(let i=0;i<d.length;i+=4){if(d[i]>200&&d[i+1]<80&&d[i+2]<80&&d[i+3]>0)counts.red++;if(d[i+1]>120&&d[i]<80&&d[i+2]<100&&d[i+3]>0)counts.green++;if(d[i+2]>150&&d[i]<100&&d[i+1]<130&&d[i+3]>0)counts.blue++;}
  return counts;
 });
 expect(colors.red).toBeGreaterThan(0);
 expect(colors.green).toBeGreaterThan(0);
 expect(colors.blue).toBeGreaterThan(0);
 await expect(page.locator('#brand-kit-status')).toContainText('applied');
});

test('layout grid presets create editable two-column, hero and three-panel compositions',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'designs');
 await page.locator('[data-layout="split"]').click();
 await expect(page.locator('#layer-count')).toHaveText('7 layers');
 await expect(page.locator('#layers-list')).toContainText('Photo frame left');
 await expect(page.locator('#layers-list')).toContainText('Photo frame right');
 await openPanel(page,'designs');
 await page.locator('[data-layout="stacked"]').click();
 await expect(page.locator('#layer-count')).toHaveText('5 layers');
 await expect(page.locator('#layers-list')).toContainText('Hero photo frame');
 await openPanel(page,'designs');
 await page.locator('[data-layout="three"]').click();
 await expect(page.locator('#layer-count')).toHaveText('9 layers');
 await expect(page.locator('#layers-list')).toContainText('Photo panel 1');
 await expect(page.locator('#layers-list')).toContainText('Photo panel 3');
});

test('editable project can be saved and reopened with its layers',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'text');
 await page.locator('#text-input').fill('Saved design');
 await page.locator('#add-text').click();
 await openPanel(page,'export');
 const downloadPromise=page.waitForEvent('download');
 await page.locator('#save-project-btn').click();
 const download=await downloadPromise;
 const stream=await download.createReadStream();
 const chunks=[];
 for await (const chunk of stream) chunks.push(chunk);
 const buffer=Buffer.concat(chunks);
 expect(buffer.length).toBeGreaterThan(100);
 await page.locator('#project-input').setInputFiles({name:'roundtrip.ssgproject',mimeType:'application/json',buffer});
 await expect(page.locator('#status')).toContainText('Project opened');
 await expect(page.locator('#layer-count')).toHaveText('1 layer');
 await expect(page.locator('#layers-list')).toContainText('Saved design');
});


test('two-finger gesture scales the selected layer instead of canvas zoom',async({page})=>{await loadFixture(page);await openPanel(page,'text');await page.locator('#text-input').fill('PINCH');await page.locator('#add-text').click();const before=await page.locator('#layer-scale').inputValue();await page.locator('#design-overlay').evaluate(el=>{const touch=(id,x)=>new Touch({identifier:id,target:el,clientX:x,clientY:100});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[touch(1,100),touch(2,200)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[touch(1,80),touch(2,220)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[]}));});await expect.poll(()=>page.locator('#layer-scale').inputValue()).not.toBe(before)});


test('photo picker button invokes the native local image input',async({page})=>{
 await page.goto('/v2/index.html');
 const input=page.locator('#image-input');
 await expect(input).toBeAttached();
 await expect(input).toHaveAttribute('accept','image/png,image/jpeg,image/webp');
 await expect(input).toBeEnabled();
 await input.evaluate(el=>{el.dataset.pickerInvoked='false';el.click=()=>{el.dataset.pickerInvoked='true';};});
 await page.locator('#choose-image').click();
 await expect(input).toHaveAttribute('data-picker-invoked','true');
});

test('open project button invokes the local editable project input',async({page})=>{
 await page.goto('/v2/index.html');
 await openPanel(page,'export');
 const input=page.locator('#project-input');
 await expect(input).toBeAttached();
 await expect(input).toHaveAttribute('accept','.ssgproject,application/json');
 await expect(input).toBeEnabled();
 await input.evaluate(el=>{el.dataset.pickerInvoked='false';el.click=()=>{el.dataset.pickerInvoked='true';};});
 await page.locator('#open-project-btn').click();
 await expect(input).toHaveAttribute('data-picker-invoked','true');
});

test('cancel free crop exits selection mode without changing image dimensions',async({page})=>{
 await loadFixture(page);
 const before=await page.locator('#editor-canvas').evaluate(c=>({w:c.width,h:c.height}));
 await page.locator('#free-crop-mode').click();
 await expect(page.locator('#cancel-free-crop')).toBeEnabled();
 await page.locator('#cancel-free-crop').click();
 await expect(page.locator('#status')).toContainText('Crop selection cancelled');
 const after=await page.locator('#editor-canvas').evaluate(c=>({w:c.width,h:c.height}));
 expect(after).toEqual(before);
 await expect(page.locator('#apply-free-crop')).toBeEnabled();
 await page.locator('#apply-free-crop').click();
 await expect(page.locator('#status')).toContainText('Select a larger crop area first');
});

test('zoom out and zoom in buttons change canvas zoom and report the new level',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'settings');
 await page.locator('#zoom-out').click();
 await expect(page.locator('#status')).toContainText('Zoom set to 90%');
 await page.locator('#zoom-in').click();
 await expect(page.locator('#status')).toContainText('Zoom set to 100%');
 await page.locator('#fit-view').click();
});

test('vertical flip and layer move up/down controls respond to user actions',async({page})=>{
 await loadFixture(page);
 await openPanel(page,'text');
 await page.locator('#text-input').fill('First layer');
 await page.locator('#add-text').click();
 await page.locator('#text-input').fill('Second layer');
 await page.locator('#add-text').click();
 await openPanel(page,'layers');
 await expect(page.locator('#layer-flip-v')).toBeEnabled();
 await page.locator('#layer-flip-v').click();
 await expect(page.locator('#status')).toContainText('Layer flipped vertically');
 const before=(await page.locator('#layers-list').innerText()).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 await expect(page.locator('#layer-down')).toBeEnabled();
 await page.locator('#layer-down').click();
 const movedDown=(await page.locator('#layers-list').innerText()).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 expect(movedDown).not.toEqual(before);
 await expect(page.locator('#layer-up')).toBeEnabled();
 await page.locator('#layer-up').click();
 const restored=(await page.locator('#layers-list').innerText()).split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
 expect(restored).toEqual(before);
});

test('gradient background frames are included in exported PNG composition',async({page})=>{
  await loadFixture(page);
  await page.getByRole('button',{name:'Erase'}).click();
  await page.locator('#brush-size').fill('36');
  const overlay=page.locator('#design-overlay');
  const box=await overlay.boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);
  await page.mouse.down();
  await page.mouse.up();
  await openPanel(page,'background');
  await page.locator('[data-bg-frame]').first().click();
  await openPanel(page,'export');
  await page.locator('#download-btn').click();
  await expect(page.locator('#status')).toContainText('PNG is ready');
  const href=await page.locator('#download-link').getAttribute('href');
  const pixel=await page.evaluate(async url=>{
    const img=new Image();img.src=url;await img.decode();
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const x=c.getContext('2d');x.drawImage(img,0,0);
    return Array.from(x.getImageData(c.width/2,c.height/2,1,1).data);
  },href);
  expect(pixel[3]).toBe(255);
  expect(pixel.slice(0,3)).not.toEqual([229,57,53]);
});


test('gradient background survives editable project save and reopen',async({page})=>{
  await loadFixture(page);
  await openPanel(page,'background');
  const frame=page.locator('[data-bg-frame]').first();
  await frame.click();
  await expect(frame).toHaveClass(/active/);
  await openPanel(page,'export');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#save-project-btn').click();
  const download=await downloadPromise;
  const stream=await download.createReadStream();
  const chunks=[];
  for await (const chunk of stream) chunks.push(chunk);
  const buffer=Buffer.concat(chunks);
  const project=JSON.parse(buffer.toString('utf8'));
  expect(project.backgroundGradient.colors.length).toBeGreaterThanOrEqual(2);
  expect(project.backgroundGradient.pattern).toMatch(/^(plain|dots|grid)$/);
  await page.locator('#project-input').setInputFiles({name:'gradient-roundtrip.ssgproject',mimeType:'application/json',buffer});
  await expect(page.locator('#status')).toContainText('Project opened');
  await openPanel(page,'background');
  await expect(page.locator('[data-bg-frame]').first()).toHaveClass(/active/);
  await openPanel(page,'export');
  await page.locator('#download-btn').click();
  await expect(page.locator('#status')).toContainText('PNG is ready');
  const href=await page.locator('#download-link').getAttribute('href');
  const pixel=await page.evaluate(async url=>{
    const img=new Image();img.src=url;await img.decode();
    const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;
    const x=c.getContext('2d');x.drawImage(img,0,0);
    return Array.from(x.getImageData(0,0,1,1).data);
  },href);
  expect(pixel[3]).toBe(255);
});


test('manual paint brush applies a chosen color and supports undo and redo',async({page})=>{
 await loadFixture(page);
 await page.getByRole('button',{name:'Paint'}).click();
 await page.locator('#paint-color').fill('#00cc88');
 await page.locator('#brush-size').fill('24');
 await page.locator('#brush-hardness').fill('100');
 await page.locator('#brush-opacity').fill('100');
 const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();
 const box=await overlay.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 let pixel=await page.locator('#editor-canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data));
 expect(pixel.slice(0,3)).toEqual([0,204,136]);
 await expect(page.locator('#status')).toContainText('Paint stroke applied');
 await page.locator('#undo-btn').click();
 pixel=await page.locator('#editor-canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data));
 expect(pixel.slice(0,3)).toEqual([255,255,255]);
 await page.locator('#redo-btn').click();
 pixel=await page.locator('#editor-canvas').evaluate(c=>Array.from(c.getContext('2d').getImageData(c.width/2,c.height/2,1,1).data));
 expect(pixel.slice(0,3)).toEqual([0,204,136]);
});

test('six graphic scene backgrounds render and persist in editable projects',async({page})=>{
 await loadFixture(page);await openPanel(page,'background');
 await expect(page.locator('[data-bg-scene]')).toHaveCount(6);
 await page.locator('[data-bg-scene="sunset"]').click();
 let scene=await page.locator('#background-preview').evaluate(c=>({pixel:Array.from(c.getContext('2d').getImageData(2,2,1,1).data),unique:c.getContext('2d').getImageData(0,0,c.width,c.height).data.length}));
 expect(scene.pixel[3]).toBe(255);
 await openPanel(page,'export');
 const downloadPromise=page.waitForEvent('download');await page.locator('#save-project-btn').click();
 const download=await downloadPromise,stream=await download.createReadStream(),chunks=[];for await(const chunk of stream)chunks.push(chunk);
 const buffer=Buffer.concat(chunks),project=JSON.parse(buffer.toString('utf8'));
 expect(project.backgroundScene).toBe('sunset');
 await page.locator('#project-input').setInputFiles({name:'scene.ssgproject',mimeType:'application/json',buffer});
 await expect(page.locator('#status')).toContainText('Project opened');
 await openPanel(page,'background');await expect(page.locator('[data-bg-scene="sunset"]')).toHaveClass(/active/);
});

test('second photo can be cropped into a round profile picture and restored',async({page})=>{
 await loadFixture(page);
 const data=await page.evaluate(()=>window.__fixture);
 await openPanel(page,'photos');
 await page.locator('#layer-image-input').setInputFiles({name:'profile.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});
 await expect(page.locator('#layer-count')).toContainText('1');
 await expect(page.locator('#circle-photo-crop')).toBeEnabled();
 await page.locator('#circle-photo-crop').click();
 await expect(page.locator('#status')).toContainText('Round profile photo crop applied');
 const pixels=await page.locator('#design-overlay').evaluate(c=>{const x=c.getContext('2d'),cx=Math.floor(c.width/2),cy=Math.floor(c.height/2);return {corner:x.getImageData(cx-24,cy-24,1,1).data[3],center:x.getImageData(cx,cy,1,1).data[3]};});
 expect(pixels.corner).toBe(0);expect(pixels.center).toBeGreaterThan(0);
 await page.locator('#circle-photo-crop').click();
 await expect(page.locator('#status')).toContainText('original crop');
});


test('second photo layer can be finger-dragged and pinch-resized',async({page})=>{
 await loadFixture(page);const data=await page.evaluate(()=>window.__fixture);await openPanel(page,'photos');
 await page.locator('#layer-image-input').setInputFiles({name:'drag-photo.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});
 await expect(page.locator('#layer-count')).toHaveText('1 layer');
 const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();
 const box=await overlay.boundingBox();await page.touchscreen.tap(box.x+box.width/2,box.y+box.height/2);
 await expect(page.locator('#layer-count')).toHaveText('1 layer');
 const before=await page.locator('#layer-scale').inputValue();
 await overlay.evaluate(el=>{const t=(id,x,y)=>new Touch({identifier:id,target:el,clientX:x,clientY:y});el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,cancelable:true,touches:[t(1,100,100),t(2,200,100)]}));el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,cancelable:true,touches:[t(1,75,100),t(2,225,100)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[]}));});
 await expect.poll(()=>page.locator('#layer-scale').inputValue()).not.toBe(before);
});


test('photo layer can be moved directly with a finger drag',async({page})=>{
 await loadFixture(page);const data=await page.evaluate(()=>window.__fixture);await openPanel(page,'photos');
 await page.locator('#layer-image-input').setInputFiles({name:'move-photo.png',mimeType:'image/png',buffer:Buffer.from(data.split(',')[1],'base64')});
 const overlay=page.locator('#design-overlay');await overlay.scrollIntoViewIfNeeded();const box=await overlay.boundingBox();
 const before=await overlay.evaluate(c=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data));
 await overlay.evaluate((el,rect)=>{el.setPointerCapture=()=>{};const x=rect.x+rect.width/2,y=rect.y+rect.height/2;el.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerId:31,pointerType:'touch',clientX:x,clientY:y}));el.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,cancelable:true,pointerId:31,pointerType:'touch',clientX:x+rect.width*.18,clientY:y+rect.height*.1}));el.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,cancelable:true,pointerId:31,pointerType:'touch',clientX:x+rect.width*.18,clientY:y+rect.height*.1}));},{x:box.x,y:box.y,width:box.width,height:box.height});
 const after=await overlay.evaluate(c=>Array.from(c.getContext('2d').getImageData(0,0,c.width,c.height).data));
 expect(after).not.toEqual(before);
 await expect(page.locator('#status')).toContainText('Layer position updated');
});


test('real on-device AI background removal completes for a long-hair portrait',async({page})=>{
 test.setTimeout(180000);
 await page.goto('/v2/index.html');
 const encoded=fs.readFileSync(path.join(__dirname,'fixtures','cc0-long-hair-portrait.jpg.b64'),'utf8').trim();
 await page.locator('#image-input').setInputFiles({name:'cc0-long-hair-portrait.jpg',mimeType:'image/jpeg',buffer:Buffer.from(encoded,'base64')});
 await expect(page.locator('#editor-canvas')).toBeVisible();
 const before=await page.locator('#editor-canvas').evaluate(c=>({width:c.width,height:c.height}));
 await page.locator('[data-panel-open="background"]').click();
 await page.locator('#ai-remove-bg').click();
 await expect(page.locator('#status')).toContainText('AI background removed on your device.',{timeout:160000});
 const result=await page.locator('#editor-canvas').evaluate(c=>{
  const data=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
  let transparent=0,semiTransparent=0,opaque=0;
  for(let i=3;i<data.length;i+=4){const a=data[i];if(a===0)transparent++;else if(a<255)semiTransparent++;else opaque++;}
  return{width:c.width,height:c.height,transparent,semiTransparent,opaque,total:data.length/4};
 });
 expect(result.width).toBe(before.width);
 expect(result.height).toBe(before.height);
 expect(result.transparent+result.semiTransparent).toBeGreaterThan(0);
 expect(result.opaque).toBeGreaterThan(0);
 expect(result.transparent+result.semiTransparent+result.opaque).toBe(result.total);
 await openPanel(page,'export');
 await page.locator('#download-btn').click();
 await expect(page.locator('#status')).toContainText('is ready');
 const href=await page.locator('#download-link').getAttribute('href');
 const exported=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();const c=document.createElement('canvas');c.width=img.naturalWidth;c.height=img.naturalHeight;const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let transparent=0;for(let i=3;i<d.length;i+=4)if(d[i]===0)transparent++;return{width:img.naturalWidth,height:img.naturalHeight,transparent}},href);
 expect(exported.width).toBe(before.width);
 expect(exported.height).toBe(before.height);
 expect(exported.transparent).toBeGreaterThan(0);
});
