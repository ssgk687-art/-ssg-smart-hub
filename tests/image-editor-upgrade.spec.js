const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('[data-image-tab="background"]').click();
});

test('manual photo editor exposes color controls and applies brightness and filters', async ({ page }) => {
  const source = await page.evaluate(() => {
    const c=document.createElement('canvas');c.width=64;c.height=64;
    const x=c.getContext('2d');x.fillStyle='#cc2200';x.fillRect(0,0,64,64);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#bgSourceFile').setInputFiles({name:'color-test.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')});
  await expect(page.locator('#bgBrightness')).toBeVisible();
  await expect(page.locator('#bgContrast')).toBeVisible();
  await expect(page.locator('#bgSaturation')).toBeVisible();
  const pixel = () => page.locator('#bgCanvas').evaluate(c => [...c.getContext('2d').getImageData(4,4,1,1).data]);
  const before = await pixel();
  await page.locator('#bgBrightness').evaluate(el => {el.value='150';el.dispatchEvent(new Event('input',{bubbles:true}));});
  const brighter = await pixel();
  expect(brighter[0]).toBeGreaterThan(before[0]);
  await page.locator('#bgFilter').selectOption('grayscale');
  const grey = await pixel();
  expect(Math.max(grey[0],grey[1],grey[2])-Math.min(grey[0],grey[1],grey[2])).toBeLessThanOrEqual(2);
  await page.locator('#bgResetColor').click();
  expect((await pixel())[0]).toBe(before[0]);
});

test('photo text overlay is styled, rendered and included in transparent PNG export', async ({ page }) => {
  const source = await page.evaluate(() => {
    const c=document.createElement('canvas');c.width=128;c.height=128;
    const x=c.getContext('2d');x.fillStyle='#cc2200';x.fillRect(0,0,128,128);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#bgSourceFile').setInputFiles({name:'text-test.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')});
  await page.locator('#bgText').fill('SSG TEST');
  await page.locator('#bgTextSize').evaluate(el => {el.value='20';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('#bgTextColor').fill('#00ff00');
  await page.locator('#bgTextX').evaluate(el => {el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('#bgTextY').evaluate(el => {el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}));});
  const greenPixels = () => page.locator('#bgCanvas').evaluate(c => {
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;
    for(let i=0;i<d.length;i+=4)if(d[i+1]>180&&d[i]<100&&d[i+2]<100&&d[i+3]>0)count++;
    return count;
  });
  expect(await greenPixels()).toBeGreaterThan(0);
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#downloadTransparent').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-transparent-background.png');
  const bytes=require('fs').readFileSync(await download.path());
  const exportedGreen=await page.evaluate(async base64=>{
    const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let count=0;
    for(let i=0;i<d.length;i+=4)if(d[i+1]>180&&d[i]<100&&d[i+2]<100&&d[i+3]>0)count++;
    return count;
  },bytes.toString('base64'));
  expect(exportedGreen).toBeGreaterThan(0);
  await page.locator('#bgClearText').click();
  expect(await greenPixels()).toBe(0);
});

test('professional photo editor controls fit the mobile viewport', async ({ page }) => {
  const sizes=await page.evaluate(()=>({width:document.documentElement.scrollWidth,viewport:window.innerWidth}));
  expect(sizes.width).toBeLessThanOrEqual(sizes.viewport);
});

test('photo captions support longer multiline Urdu and English text and export correctly', async ({ page }) => {
  const source = await page.evaluate(() => {
    const c=document.createElement('canvas');c.width=320;c.height=220;
    const x=c.getContext('2d');x.fillStyle='#ffffff';x.fillRect(0,0,320,220);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#bgSourceFile').setInputFiles({name:'caption-test.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')});
  const caption='A meaningful photo caption that automatically wraps across the image width\\nUrdu: سلام دنیا\\nA second line with emoji ✨ and a longer descriptive sentence for the viewer.';
  await expect(page.locator('#bgText')).toHaveAttribute('maxlength','500');
  await page.locator('#bgText').fill(caption);
  await page.locator('#bgTextColor').fill('#111111');
  await page.locator('#bgTextOutline').fill('#111111');
  await page.locator('#bgTextSize').evaluate(el => {el.value='18';el.dispatchEvent(new Event('input',{bubbles:true}));});
  const darkPixels = () => page.locator('#bgCanvas').evaluate(c => {
    const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let count=0;
    for(let i=0;i<d.length;i+=4)if(d[i]<100&&d[i+1]<100&&d[i+2]<100&&d[i+3]>0)count++;
    return count;
  });
  expect(await darkPixels()).toBeGreaterThan(20);
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#downloadTransparent').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-transparent-background.png');
  const bytes=require('fs').readFileSync(await download.path());
  expect(bytes.subarray(0,8).toString('hex')).toBe('89504e470d0a1a0a');
  const exportedDark=await page.evaluate(async base64=>{
    const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const x=c.getContext('2d');x.drawImage(img,0,0);const d=x.getImageData(0,0,c.width,c.height).data;let count=0;
    for(let i=0;i<d.length;i+=4)if(d[i]<100&&d[i+1]<100&&d[i+2]<100&&d[i+3]>0)count++;
    return count;
  },bytes.toString('base64'));
  expect(exportedDark).toBeGreaterThan(20);
});
