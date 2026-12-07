const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('[data-image-tab="background"]').click();
});

async function loadSolidRedImage(page) {
  const source = await page.evaluate(() => {
    const c=document.createElement('canvas');c.width=80;c.height=80;
    const x=c.getContext('2d');x.fillStyle='#cc2200';x.fillRect(0,0,80,80);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#bgSourceFile').setInputFiles({
    name:'recolor-test.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')
  });
}

async function paintCenter(page) {
  const rect=await page.locator('#bgCanvas').boundingBox();
  await page.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2);
}

async function centerPixel(page) {
  return page.locator('#bgCanvas').evaluate(c=>{
    const p=c.getContext('2d').getImageData(40,40,1,1).data;
    return {r:p[0],g:p[1],b:p[2],a:p[3]};
  });
}

test('manual color brush recolors a selected area while leaving the rest untouched', async ({page})=>{
  await loadSolidRedImage(page);
  const before=await centerPixel(page);
  await page.locator('#bgRecolorColor').fill('#0044ff');
  await page.locator('#bgRecolorOpacity').evaluate(el=>{el.value='100';el.dispatchEvent(new Event('input',{bubbles:true}));});
  await page.locator('#bgRecolor').click();
  await paintCenter(page);
  const after=await centerPixel(page);
  expect(after.b).toBeGreaterThan(after.r);
  expect(after.b).toBeGreaterThan(after.g);
  const untouched=await page.locator('#bgCanvas').evaluate(c=>{
    const p=c.getContext('2d').getImageData(2,2,1,1).data;
    return [p[0],p[1],p[2]];
  });
  expect(untouched).toEqual([before.r,before.g,before.b]);
});

test('manual color brush supports undo and redo', async ({page})=>{
  await loadSolidRedImage(page);
  await page.locator('#bgRecolorColor').fill('#0044ff');
  await page.locator('#bgRecolor').click();
  await paintCenter(page);
  expect((await centerPixel(page)).b).toBeGreaterThan((await centerPixel(page)).r);
  await page.locator('#bgUndo').click();
  const undone=await centerPixel(page);
  expect(undone.r).toBeGreaterThan(undone.b);
  await page.locator('#bgRedo').click();
  const redone=await centerPixel(page);
  expect(redone.b).toBeGreaterThan(redone.r);
});

test('recolored pixels are included in transparent PNG and JPG exports', async ({page})=>{
  await loadSolidRedImage(page);
  await page.locator('#bgRecolorColor').fill('#0044ff');
  await page.locator('#bgRecolor').click();
  await paintCenter(page);

  const pngWait=page.waitForEvent('download');
  await page.locator('#downloadTransparent').click();
  const png=await pngWait;
  expect(png.suggestedFilename()).toBe('ssg-transparent-background.png');
  const pngBytes=require('fs').readFileSync(await png.path());
  const pngPixel=await page.evaluate(async b64=>{
    const im=new Image();im.src='data:image/png;base64,'+b64;await im.decode();
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
    const x=c.getContext('2d');x.drawImage(im,0,0);
    const p=x.getImageData(40,40,1,1).data;return [p[0],p[1],p[2],p[3]];
  },pngBytes.toString('base64'));
  expect(pngPixel[2]).toBeGreaterThan(pngPixel[0]);
  expect(pngPixel[3]).toBeGreaterThan(0);

  const jpgWait=page.waitForEvent('download');
  await page.locator('#downloadJPG').click();
  const jpg=await jpgWait;
  expect(jpg.suggestedFilename()).toBe('ssg-background-edited.jpg');
  const jpgBytes=require('fs').readFileSync(await jpg.path());
  const jpgPixel=await page.evaluate(async b64=>{
    const blob=new Blob([Uint8Array.from(atob(b64),c=>c.charCodeAt(0))],{type:'image/jpeg'});
    const im=await createImageBitmap(blob);
    const c=document.createElement('canvas');c.width=im.width;c.height=im.height;
    const x=c.getContext('2d');x.drawImage(im,0,0);
    const p=x.getImageData(40,40,1,1).data;return [p[0],p[1],p[2]];
  },jpgBytes.toString('base64'));
  expect(jpgPixel[2]).toBeGreaterThan(jpgPixel[0]);
});
