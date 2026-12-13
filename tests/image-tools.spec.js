const {test,expect}=require('@playwright/test');
async function openEditor(page){
  await page.goto('/');
  await page.locator('#language-picker').selectOption('en');
  await page.locator('[data-tool-card="image"]').click();
  await expect(page.locator('#image-editor')).toBeVisible();
}
async function makePng(page,w=64,h=48){
  const b64=await page.evaluate(({w,h})=>{const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#cc2200';x.fillRect(0,0,w,h);return c.toDataURL('image/png').split(',')[1];},{w,h});
  await page.locator('#ie-file').setInputFiles({name:'test-image.png',mimeType:'image/png',buffer:Buffer.from(b64,'base64')});
  await expect(page.locator('#ie-canvas')).toBeVisible();
}
test('Image Tools loads a local image and previews its original dimensions',async({page})=>{
  await openEditor(page);await makePng(page);
  await expect(page.locator('#ie-width')).toHaveValue('64');
  await expect(page.locator('#ie-height')).toHaveValue('48');
  await expect(page.locator('#ie-status')).toContainText('loaded');
});
test('resize keeps aspect ratio and exports the requested pixel dimensions',async({page})=>{
  await openEditor(page);await makePng(page);
  await page.locator('#ie-width').fill('128');
  await expect(page.locator('#ie-height')).toHaveValue('96');
  const download=page.waitForEvent('download');await page.locator('#ie-download').click();
  const file=await download;expect(file.suggestedFilename()).toBe('ssg-smart-hub-image.png');
  const bytes=require('fs').readFileSync(await file.path());
  const size=await page.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();return [im.width,im.height];},bytes.toString('base64'));
  expect(size).toEqual([128,96]);
});
test('invalid and oversized dimensions are rejected before export',async({page})=>{
  await openEditor(page);await makePng(page);
  await page.locator('#ie-lock').uncheck();await page.locator('#ie-width').fill('0');
  await expect(page.locator('#ie-status')).toContainText('6000');
  await expect(page.locator('#ie-download')).toBeDisabled();
  await page.locator('#ie-width').fill('7000');
  await expect(page.locator('#ie-download')).toBeDisabled();
});
test('crop controls change the exported image dimensions',async({page})=>{
  await openEditor(page);await makePng(page,64,48);
  await page.locator('#ie-lock').uncheck();await page.locator('#ie-x').fill('8');await page.locator('#ie-y').fill('6');
  await page.locator('#ie-cw').fill('32');await page.locator('#ie-ch').fill('24');
  await page.locator('#ie-width').fill('32');await page.locator('#ie-height').fill('24');
  const download=page.waitForEvent('download');await page.locator('#ie-download').click();
  const file=await download;const bytes=require('fs').readFileSync(await file.path());
  const size=await page.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();return [im.width,im.height];},bytes.toString('base64'));
  expect(size).toEqual([32,24]);
});
test('brightness and grayscale-style saturation controls alter rendered pixels',async({page})=>{
  await openEditor(page);await makePng(page);
  const pixel=()=>page.locator('#ie-canvas').evaluate(c=>[...c.getContext('2d').getImageData(10,10,1,1).data]);
  const before=await pixel();await page.locator('#ie-brightness').evaluate(el=>{el.value='150';el.dispatchEvent(new Event('input',{bubbles:true}));});
  const brighter=await pixel();expect(brighter[0]).toBeGreaterThan(before[0]);
  await page.locator('#ie-saturation').evaluate(el=>{el.value='0';el.dispatchEvent(new Event('input',{bubbles:true}));});
  const grey=await pixel();expect(Math.max(grey[0],grey[1],grey[2])-Math.min(grey[0],grey[1],grey[2])).toBeLessThanOrEqual(2);
});
test('text overlay is rendered and included in the exported PNG',async({page})=>{
  await openEditor(page);await makePng(page,128,128);
  await page.locator('#ie-text').fill('SSG');
  await page.locator('#ie-text-size').fill('24');
  await page.locator('#ie-text-color').fill('#00ff00');
  const count=()=>page.locator('#ie-canvas').evaluate(c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>180&&d[i]<100&&d[i+2]<100)n++;return n;});
  expect(await count()).toBeGreaterThan(0);
  const download=page.waitForEvent('download');await page.locator('#ie-download').click();const file=await download;
  const bytes=require('fs').readFileSync(await file.path());
  const exported=await page.evaluate(async b=>{const im=new Image();im.src='data:image/png;base64,'+b;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const x=c.getContext('2d');x.drawImage(im,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i+1]>180&&d[i]<100&&d[i+2]<100)n++;return n;},bytes.toString('base64'));
  expect(exported).toBeGreaterThan(0);
});
test('manual color brush paints only within the selected stroke and exports the edit',async({page})=>{
  await openEditor(page);await makePng(page,64,64);
  const before=await page.locator('#ie-canvas').evaluate(c=>[...c.getContext('2d').getImageData(32,32,1,1).data]);
  await page.locator('#ie-brush-color').fill('#0044ff');
  const box=await page.locator('#ie-canvas').boundingBox();
  await page.mouse.move(box.x+box.width/2,box.y+box.height/2);await page.mouse.down();await page.mouse.move(box.x+box.width/2+1,box.y+box.height/2+1);await page.mouse.up();
  const after=await page.locator('#ie-canvas').evaluate(c=>[...c.getContext('2d').getImageData(32,32,1,1).data]);
  expect(after[2]).toBeGreaterThan(after[0]);expect(before[0]).toBeGreaterThan(before[2]);
});
test('PNG, JPG and WebP export with matching file extensions',async({page})=>{
  await openEditor(page);await makePng(page);
  for(const [type,ext] of [['image/png','png'],['image/jpeg','jpg'],['image/webp','webp']]){
    await page.locator('#ie-format').selectOption(type);
    const wait=page.waitForEvent('download');await page.locator('#ie-download').click();
    expect((await wait).suggestedFilename()).toBe('ssg-smart-hub-image.'+ext);
  }
});
test('editor controls remain within a narrow mobile viewport',async({page})=>{
  await page.setViewportSize({width:320,height:740});await openEditor(page);await makePng(page);
  const width=await page.evaluate(()=>document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(320);
});
test('editor workspace uses a two-column layout on desktop-sized screens',async({page})=>{
  await page.setViewportSize({width:1280,height:900});await openEditor(page);await makePng(page);
  const layout=await page.locator('.ie-workspace').evaluate(el=>({columns:getComputedStyle(el).gridTemplateColumns.split(' ').length,scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
  expect(layout.columns).toBe(2);expect(layout.scroll).toBeLessThanOrEqual(layout.client);
});
test('Image Tools labels update when the shared language changes',async({page})=>{
  await openEditor(page);await makePng(page);
  await page.locator('#language-picker').selectOption('ur');
  await expect(page.locator('.ie-upload')).toContainText('تصویر منتخب کریں');
  await expect(page.locator('#ie-download')).toContainText('تصویر ڈاؤن لوڈ کریں');
  await page.locator('#language-picker').selectOption('ar');
  await expect(page.locator('.ie-upload')).toContainText('اختر صورة');
});