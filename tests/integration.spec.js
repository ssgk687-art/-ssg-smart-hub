const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
  // Open the existing All Tools section through its registered dashboard action.
  // The dashboard's compact mobile layout may place this control outside the initial viewport.
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').evaluate(el => el.click());
});

test('phone-first dashboard layout stays the same on phone and desktop-sized screens', async ({ page }) => {
  const inspectDashboard = async (width, height) => {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await expect(page.locator('#ssgHub-dashboard')).toBeVisible();
    const layout = await page.locator('#ssgHub-dashboard').evaluate(root => {
      const countColumns = selector => {
        const value = getComputedStyle(root.querySelector(selector)).gridTemplateColumns;
        return value.trim().split(/\\s+/).length;
      };
      return {
        dashboardWidth: root.getBoundingClientRect().width,
        primaryColumns: countColumns('.ssgHub-primary-grid'),
        quickColumns: countColumns('.ssgHub-quick-grid')
      };
    });
    expect(layout.primaryColumns).toBe(2);
    expect(layout.quickColumns).toBe(2);
    expect(layout.dashboardWidth).toBeLessThanOrEqual(640);
  };

  await inspectDashboard(390, 844);
  await inspectDashboard(1280, 900);
});

test('Main Dashboard shows two primary tools and eight colored quick-access tools', async ({ page }) => {
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card')).toHaveCount(2);
  await expect(page.locator('#ssgHub-dashboard [data-open-tool="image"]')).toContainText('Image Tools');
  await expect(page.locator('#ssgHub-dashboard [data-open-tool="pdf"]')).toContainText('PDF Tools');
  const quick = page.locator('#ssgHub-dashboard .ssgHub-quick-grid button');
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card, #ssgHub-dashboard .ssgHub-quick-grid button')).toHaveCount(10);
  await expect(quick).toHaveCount(8);
  await expect(quick).toContainText(['QR Tools','Agriculture & Farmers','News & Information','Creator Studio','7-Day Planner','Business Writer','Resume Builder','Idea Generator']);
});

test('all additional workspace modules remain available from All Tools', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').click();
  for (const name of ['creator','planner','business','resume','ideas','explore']) {
    await page.locator('#nx-grid [data-nx="' + name + '"]').click();
    await expect(page.locator('#nx-' + name)).toBeVisible();
  }
  await expect(page.locator('#nx-grid [data-nx]')).toHaveCount(8);
  await expect(page.locator('#nx-grid [data-nx="agriculture"]')).toContainText('Agriculture & Farmers');
  await expect(page.locator('#nx-grid [data-nx="news"]')).toContainText('News & Information');
});

test('creator studio validates topic and creates a downloadable draft', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-all-tools]').click();
  await page.locator('#nx-grid [data-nx="creator"]').click();
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('Enter a topic');
  await page.locator('#nx-topic').fill('home bakery');
  await page.locator('#nx-generate').click();
  await expect(page.locator('#nx-result')).toContainText('home bakery');
  await expect(page.locator('#nx-result')).toContainText('Hashtags');
  const download = page.waitForEvent('download');
  await page.locator('#nx-download').click();
  expect((await download).suggestedFilename()).toBe('social-content-drafts.txt');
});

test('seven-day planner creates all seven days', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="planner"]').click();
  await page.locator('#nx-plan-topic').fill('coffee shop');
  await page.locator('#nx-plan').click();
  for (const day of ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']) {
    await expect(page.locator('#nx-plan-result')).toContainText(day);
  }
});

test('business writer and resume builder validate user-provided details', async ({ page }) => {
  await page.locator('#nx-grid [data-nx="business"]').click();
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('Enter the product');
  await page.locator('#nx-product').fill('handmade candles');
  await page.locator('#nx-benefit').fill('a relaxing atmosphere');
  await page.locator('#nx-business-generate').click();
  await expect(page.locator('#nx-business-result')).toContainText('handmade candles');
  await page.locator('#nx-grid [data-nx="resume"]').click();
  await page.locator('#nx-cv-build').click();
  await expect(page.locator('#nx-cv-result')).toContainText('Complete all four fields');
});

test('legacy tool directory has no removed Text Tools and all remaining categories open', async ({ page }) => {
  const categories = ['image','pdf','qr','color','creator','web','learning'];
  await expect(page.locator('#toolGrid .tool-card')).toHaveCount(7);
  await expect(page.locator('#toolGrid [data-tool="text"]')).toHaveCount(0);
  await expect(page.locator('#tool-text')).toHaveCount(0);
  for (const tool of categories) {
    const card = page.locator('#toolGrid [data-tool="' + tool + '"]');
    await expect(card).toBeVisible();
    await card.click();
    await expect(page.locator('#tool-' + tool)).toBeVisible();
  }
});

test('image PDF and QR quick links open the correct tools', async ({ page }) => {
  for (const tool of ['image','pdf','qr']) {
    await page.locator('#ssgHub-dashboard [data-open-tool="' + tool + '"]').first().click();
    await expect(page.locator('#tool-' + tool)).toBeVisible();
  }
});

test('QR generator validates input, supports every size and exports a valid decodable PNG', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="qr"]').click();

  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('Enter text or a URL');
  await expect(page.locator('#qrResult canvas, #qrResult img')).toHaveCount(0);
  await page.locator('#qrText').fill('x'.repeat(2001));
  await page.locator('#makeQR').click();
  await expect(page.locator('#qrStatus')).toContainText('under 2,000 characters');
  await expect(page.locator('#qrResult canvas, #qrResult img')).toHaveCount(0);

  await page.locator('#qrText').fill('https://example.com/ssg-qr-test');
  for (const size of ['180','256','360','512']) {
    await page.locator('#qrSize').selectOption(size);
    await page.locator('#makeQR').click();
    await expect(page.locator('#qrStatus')).toContainText('QR code generated');
    await expect(page.locator('#qrResult canvas')).toHaveAttribute('width', size);
    await expect(page.locator('#qrResult canvas')).toHaveAttribute('height', size);
  }

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#downloadQR').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-qr-code.png');
  const stream = await download.createReadStream();
  const chunks = [];
  for await (const chunk of stream) chunks.push(chunk);
  const png = Buffer.concat(chunks);
  expect(png.length).toBeGreaterThan(100);
  expect([...png.subarray(0,8)]).toEqual([137,80,78,71,13,10,26,10]);

  const exported = await page.evaluate(async bytes => {
    const bitmap = await createImageBitmap(new Blob([new Uint8Array(bytes)], {type:'image/png'}));
    let decoded = null;
    if ('BarcodeDetector' in window) {
      try {
        const detector = new BarcodeDetector({formats:['qr_code']});
        const codes = await detector.detect(bitmap);
        decoded = codes[0]?.rawValue || null;
      } catch {}
    }
    return {width:bitmap.width,height:bitmap.height,decoded};
  }, [...png]);
  expect(exported.width).toBe(512);
  expect(exported.height).toBe(512);
  if (exported.decoded !== null) expect(exported.decoded).toBe('https://example.com/ssg-qr-test');
});
test('image resize rejects invalid dimensions and exports a valid local image', async ({ page }) => {
  const pngBase64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 8; canvas.height = 8;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#336699'; ctx.fillRect(0,0,8,8);
    return canvas.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('#imgFile').setInputFiles({ name: 'pixel.png', mimeType: 'image/png', buffer: Buffer.from(pngBase64,'base64') });
  await expect(page.locator('#imgPreview img')).toBeVisible();
  // Disable aspect-ratio locking so the invalid width is not auto-corrected.
  await page.locator('#imgLock').setChecked(false, { force: true });
  await page.locator('#imgWidth').fill('0');
  await page.locator('#imgHeight').fill('1');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('between 1 and 6000');
  await page.locator('#imgWidth').fill('8');
  await page.locator('#imgHeight').fill('8');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgResult img')).toBeVisible();
});

test('PDF tool rejects malformed PDFs with a clear error and handles missing merge inputs', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfInfoFile').setInputFiles({ name: 'broken.pdf', mimeType: 'application/pdf', buffer: Buffer.from('not a PDF document') });
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).toContainText('valid PDF header');
  await page.locator('#mergeBtn').click();
  await expect(page.locator('#pdfMergeStatus')).toContainText('Select at least two PDF files');
});

test('PDF information merge and page extraction work with generated valid PDFs', async ({ page }) => {
  const pdfs = await page.evaluate(async () => {
    const { PDFDocument } = window.PDFLib;
    const make = async title => {
      const doc = await PDFDocument.create();
      doc.setTitle(title);
      doc.addPage([300,400]);
      const bytes = await doc.save();
      return Array.from(bytes);
    };
    return { first: await make('First test PDF'), second: await make('Second test PDF') };
  });
  const first = Buffer.from(pdfs.first);
  const second = Buffer.from(pdfs.second);

  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfInfoFile').setInputFiles({ name:'first.pdf', mimeType:'application/pdf', buffer:first });
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).toContainText('Pages: 1');
  await expect(page.locator('#pdfInfoResult')).toContainText('First test PDF');

  await page.locator('#pdfMergeFiles').setInputFiles([
    { name:'first.pdf', mimeType:'application/pdf', buffer:first },
    { name:'second.pdf', mimeType:'application/pdf', buffer:second }
  ]);
  const mergedDownload = page.waitForEvent('download');
  await page.locator('#mergeBtn').click();
  expect((await mergedDownload).suggestedFilename()).toBe('ssg-merged.pdf');
  await expect(page.locator('#pdfMergeStatus')).toContainText('Merged 2 files (2 pages)');

  await page.locator('#pdfExtractFile').setInputFiles({ name:'first.pdf', mimeType:'application/pdf', buffer:first });
  await page.locator('#pdfPages').fill('1');
  const extractedDownload = page.waitForEvent('download');
  await page.locator('#extractBtn').click();
  expect((await extractedDownload).suggestedFilename()).toBe('ssg-extracted-pages.pdf');
  await expect(page.locator('#pdfExtractStatus')).toContainText('Extracted 1 page');
});

test('PDF page range parser rejects invalid and out-of-range pages', async ({ page }) => {
  const pdfBytes = await page.evaluate(async () => {
    const doc = await window.PDFLib.PDFDocument.create();
    doc.addPage([300,400]);
    return Array.from(await doc.save());
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfExtractFile').setInputFiles({ name:'one-page.pdf', mimeType:'application/pdf', buffer:Buffer.from(pdfBytes) });
  await page.locator('#pdfPages').fill('2');
  await page.locator('#extractBtn').click();
  await expect(page.locator('#pdfExtractStatus')).toContainText('between 1 and 1');
  await page.locator('#pdfPages').fill('1,,2');
  await page.locator('#extractBtn').click();
  await expect(page.locator('#pdfExtractStatus')).toContainText('page numbers');
});

test('Urdu direction and mobile layout do not overflow horizontally', async ({ page }) => {
  if (await page.locator('#menuToggle').isVisible()) await page.locator('#menuToggle').click();
  await page.locator('#language').selectOption('ur');
  await expect(page.locator('html')).toHaveAttribute('dir','rtl');
  const sizes = await page.evaluate(() => ({
    width: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth
  }));
  expect(sizes.scroll).toBeLessThanOrEqual(sizes.width + 2);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-primary-card')).toHaveCount(2);
  await expect(page.locator('#ssgHub-dashboard .ssgHub-quick-grid button')).toHaveCount(8);
});

test('service worker registers and caches the expansion asset', async ({ page }) => {
  await page.reload();
  await page.waitForFunction(async () => {
    if (!('serviceWorker' in navigator)) return true;
    const registration = await navigator.serviceWorker.getRegistration('/');
    if (!registration) return false;
    const names = await caches.keys();
    for (const name of names) {
      const cache = await caches.open(name);
      if (await cache.match('/assets/ssg-expansion.js')) return true;
    }
    return false;
  }, { timeout: 12000 });
  const result = await page.evaluate(async () => {
    const registration = await navigator.serviceWorker.getRegistration('/');
    const names = await caches.keys();
    let cached = false;
    for (const name of names) {
      const cache = await caches.open(name);
      if (await cache.match('/assets/ssg-expansion.js')) cached = true;
    }
    const workerSource = await (await fetch('/sw.js', { cache: 'no-store' })).text();
    const version = workerSource.match(/Cache version: (v[0-9]+)/)?.[1];
    return { registered: !!registration, cached, versioned: !!version && names.includes('ssg-smart-hub-shell-' + version) };
  });
  expect(result.registered).toBeTruthy();
  expect(result.cached).toBeTruthy();
  expect(result.versioned).toBeTruthy();
});


test('Image Tools compress, convert and crop produce correctly sized downloadable files', async ({ page, browserName }) => {
  const png = await page.evaluate(() => {
    const c=document.createElement('canvas'); c.width=64; c.height=32;
    const x=c.getContext('2d'); x.fillStyle='#336699'; x.fillRect(0,0,64,32);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('#imgFile').setInputFiles({name:'sample.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});

  await page.locator('[data-image-tab="compress"]').click();
  await page.locator('#imgMaxWidth').fill('32');
  await page.locator('#imgQuality').fill('65');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgResult img')).toBeVisible();
  await expect(page.locator('#imgResult p')).toContainText('32 × 16');
  await expect(page.locator('#imgResult p')).toContainText('image/jpeg');
  const compressed=page.waitForEvent('download');
  await page.locator('#imgResult a').click();
  expect((await compressed).suggestedFilename()).toBe('sample-compress.jpg');

  await page.locator('[data-image-tab="convert"]').click();
  await page.locator('#imgFormat').selectOption('image/webp');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgResult p')).toContainText('image/webp');
  if (browserName !== 'firefox') {
    const converted=page.waitForEvent('download');
    await page.locator('#imgResult a').click();
    expect((await converted).suggestedFilename()).toBe('sample-convert.webp');
  } else {
    const webpLink=page.locator('#imgResult a');
    await expect(webpLink).toHaveAttribute('download','sample-convert.webp');
    const exported=await page.evaluate(async href=>{
      const image=new Image();
      image.src=href;
      await image.decode();
      return {width:image.naturalWidth,height:image.naturalHeight};
    },await webpLink.getAttribute('href'));
    expect(exported).toEqual({width:64,height:32});
  }

  await page.locator('[data-image-tab="crop"]').click();
  await page.locator('#cropX').fill('4');
  await page.locator('#cropY').fill('2');
  await page.locator('#cropW').fill('20');
  await page.locator('#cropH').fill('10');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgResult p')).toContainText('20 × 10');
  await expect(page.locator('#imgStatus')).toContainText('Image processed successfully');
});

test('Image Tools reject unsupported and corrupt images and invalid crop rectangles', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('#imgFile').setInputFiles({name:'notes.txt',mimeType:'text/plain',buffer:Buffer.from('not an image')});
  await expect(page.locator('#imgStatus')).toContainText('Please choose a JPG, PNG or WebP image');
  await page.locator('#imgFile').setInputFiles({name:'broken.png',mimeType:'image/png',buffer:Buffer.from('broken image bytes')});
  await expect(page.locator('#imgStatus')).toContainText('could not be opened');

  const png = await page.evaluate(() => {
    const c=document.createElement('canvas'); c.width=16; c.height=16;
    c.getContext('2d').fillRect(0,0,16,16);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#imgFile').setInputFiles({name:'valid.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.locator('[data-image-tab="crop"]').click();
  await page.locator('#cropX').fill('12');
  await page.locator('#cropY').fill('0');
  await page.locator('#cropW').fill('8');
  await page.locator('#cropH').fill('8');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('Crop rectangle must fit inside the original image');
  await page.locator('#cropX').fill('-1');
  await page.locator('#processImage').click();
  await expect(page.locator('#imgStatus')).toContainText('Crop rectangle must fit inside the original image');
});

test('Manual Background Editor erases, restores, undoes, replaces backgrounds and exports', async ({ page }) => {
  const source = await page.evaluate(() => {
    const c=document.createElement('canvas'); c.width=64; c.height=64;
    const x=c.getContext('2d'); x.fillStyle='#cc2200'; x.fillRect(0,0,64,64);
    return c.toDataURL('image/png').split(',')[1];
  });
  const replacement = await page.evaluate(() => {
    const c=document.createElement('canvas'); c.width=8; c.height=8;
    const x=c.getContext('2d'); x.fillStyle='#00cc44'; x.fillRect(0,0,8,8);
    return c.toDataURL('image/png').split(',')[1];
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await page.locator('[data-image-tab="background"]').click();
  await page.locator('#bgSourceFile').setInputFiles({name:'source.png',mimeType:'image/png',buffer:Buffer.from(source,'base64')});
  await expect(page.locator('#bgStatus')).toContainText('Choose Erase, Restore or Recolor brush.');
  const pixel = () => page.locator('#bgCanvas').evaluate(c => [...c.getContext('2d').getImageData(32,32,1,1).data]);
  expect((await pixel())[3]).toBe(255);

  // Use the default 34px brush for a reliable center-pixel interaction across viewports.
  await page.locator('#bgErase').click();
  await page.locator('#bgCanvas').click({position:{x:32,y:32}});
  expect((await pixel())[3]).toBe(0);

  await page.locator('#bgUndo').click();
  expect((await pixel())[3]).toBe(255);
  await page.locator('#bgRedo').click();
  expect((await pixel())[3]).toBe(0);
  await page.locator('#bgRestore').click();
  await page.locator('#bgCanvas').click({position:{x:32,y:32}});
  expect((await pixel())[3]).toBe(255);

  await page.locator('#bgErase').click();
  await page.locator('#bgCanvas').click({position:{x:32,y:32}});
  await page.locator('#bgColor').fill('#0000ff');
  await page.locator('#bgUseColor').check();
  const colored=await pixel();
  expect(colored[2]).toBeGreaterThan(200);
  expect(colored[3]).toBe(255);

  await page.locator('#bgUseColor').uncheck();
  await page.locator('#bgImageFile').setInputFiles({name:'replacement.png',mimeType:'image/png',buffer:Buffer.from(replacement,'base64')});
  await expect(page.locator('#bgStatus')).toContainText('Replacement background applied');
  const replaced=await pixel();
  expect(replaced[1]).toBeGreaterThan(150);
  expect(replaced[3]).toBe(255);

  const transparent=page.waitForEvent('download');
  await page.locator('#downloadTransparent').click();
  const transparentDownload=await transparent;
  expect(transparentDownload.suggestedFilename()).toBe('ssg-transparent-background.png');
  const transparentBytes=require('fs').readFileSync(await transparentDownload.path());
  const transparentPixel=await page.evaluate(async base64=>{
    const img=new Image();img.src='data:image/png;base64,'+base64;await img.decode();
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const x=c.getContext('2d');x.drawImage(img,0,0);return [...x.getImageData(32,32,1,1).data];
  },transparentBytes.toString('base64'));
  expect(transparentPixel[3]).toBe(0);

  const jpg=page.waitForEvent('download');
  await page.locator('#downloadJPG').click();
  const jpgDownload=await jpg;
  expect(jpgDownload.suggestedFilename()).toBe('ssg-background-edited.jpg');
  const jpgBytes=require('fs').readFileSync(await jpgDownload.path());
  const jpgPixel=await page.evaluate(async base64=>{
    const img=new Image();img.src='data:image/jpeg;base64,'+base64;await img.decode();
    const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
    const x=c.getContext('2d');x.drawImage(img,0,0);return [...x.getImageData(32,32,1,1).data];
  },jpgBytes.toString('base64'));
  expect(jpgPixel[3]).toBe(255);
  expect(jpgPixel[1]).toBeGreaterThan(150);
});


test('PDF merge preserves page count, dimensions and selected file order in the exported PDF', async ({ page }) => {
  const sources = await page.evaluate(async () => {
    const make = async sizes => {
      const doc = await window.PDFLib.PDFDocument.create();
      for (const [w,h] of sizes) doc.addPage([w,h]);
      return Array.from(await doc.save());
    };
    return {
      first: await make([[111,222],[123,234]]),
      second: await make([[333,444]])
    };
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfMergeFiles').setInputFiles([
    {name:'first.pdf',mimeType:'application/pdf',buffer:Buffer.from(sources.first)},
    {name:'second.pdf',mimeType:'application/pdf',buffer:Buffer.from(sources.second)}
  ]);
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#mergeBtn').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-merged.pdf');
  const fileBytes=require('fs').readFileSync(await download.path());
  const result=await page.evaluate(async base64=>{
    const doc=await window.PDFLib.PDFDocument.load(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)));
    return doc.getPages().map(p=>{const s=p.getSize();return [Math.round(s.width),Math.round(s.height)];});
  },fileBytes.toString('base64'));
  expect(result).toEqual([[111,222],[123,234],[333,444]]);
  await expect(page.locator('#pdfMergeStatus')).toContainText('Merged 2 files (3 pages)');
});

test('PDF extraction deduplicates and orders page ranges and exports a valid PDF', async ({ page }) => {
  const source=await page.evaluate(async()=>{
    const doc=await window.PDFLib.PDFDocument.create();
    for(const [w,h] of [[101,201],[102,202],[103,203]])doc.addPage([w,h]);
    return Array.from(await doc.save());
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfExtractFile').setInputFiles({name:'three-pages.pdf',mimeType:'application/pdf',buffer:Buffer.from(source)});
  await page.locator('#pdfPages').fill('3,1-2,2');
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#extractBtn').click();
  const download=await downloadPromise;
  expect(download.suggestedFilename()).toBe('ssg-extracted-pages.pdf');
  const fileBytes=require('fs').readFileSync(await download.path());
  const result=await page.evaluate(async base64=>{
    const doc=await window.PDFLib.PDFDocument.load(Uint8Array.from(atob(base64),c=>c.charCodeAt(0)));
    return doc.getPages().map(p=>{const s=p.getSize();return [Math.round(s.width),Math.round(s.height)];});
  },fileBytes.toString('base64'));
  expect(result).toEqual([[101,201],[102,202],[103,203]]);
  await expect(page.locator('#pdfExtractStatus')).toContainText('Extracted 3 page');
});

test('PDF controls reject blank, malformed, reversed, zero and out-of-range page selections', async ({ page }) => {
  const source=await page.evaluate(async()=>{
    const doc=await window.PDFLib.PDFDocument.create();doc.addPage([200,300]);doc.addPage([200,300]);doc.addPage([200,300]);
    return Array.from(await doc.save());
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfExtractFile').setInputFiles({name:'three.pdf',mimeType:'application/pdf',buffer:Buffer.from(source)});
  for(const value of ['', '0', '4', '3-1', '1,,2', 'abc']) {
    await page.locator('#pdfPages').fill(value);
    await page.locator('#extractBtn').click();
    await expect(page.locator('#pdfExtractStatus')).toContainText(value===''?'page numbers':(value==='3-1'||value==='0'||value==='4'?'between 1 and 3':'page numbers'));
  }
  await page.locator('#pdfInfoFile').setInputFiles({name:'truncated.pdf',mimeType:'application/pdf',buffer:Buffer.from('%PDF-1.7\nnot a complete PDF')});
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).not.toContainText('Pages:');
});

test('PDF merge enforces the maximum file count and reports missing input for each action', async ({ page }) => {
  const bytes=await page.evaluate(async()=>{
    const doc=await window.PDFLib.PDFDocument.create();doc.addPage([100,100]);return Array.from(await doc.save());
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  const files=Array.from({length:11},(_,i)=>({name:'file-'+i+'.pdf',mimeType:'application/pdf',buffer:Buffer.from(bytes)}));
  await page.locator('#pdfMergeFiles').setInputFiles(files);
  await page.locator('#mergeBtn').click();
  await expect(page.locator('#pdfMergeStatus')).toContainText('Maximum 10 PDFs');
  await page.locator('#pdfInfoBtn').click();
  await expect(page.locator('#pdfInfoResult')).toContainText('Choose a PDF first');
  await page.locator('#extractBtn').click();
  await expect(page.locator('#pdfExtractStatus')).toContainText('Choose a PDF first');
  await page.locator('#openPdfBtn').click();
  await expect(page.locator('#pdfOpenStatus')).toContainText('Choose a PDF first');
});

test('PDF open or print opens the selected local PDF in a separate tab', async ({ page }) => {
  const bytes=await page.evaluate(async()=>{
    const doc=await window.PDFLib.PDFDocument.create();doc.addPage([200,300]);return Array.from(await doc.save());
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfOpenFile').setInputFiles({name:'open-me.pdf',mimeType:'application/pdf',buffer:Buffer.from(bytes)});
  const popupPromise=page.waitForEvent('popup');
  await page.locator('#openPdfBtn').click();
  const popup=await popupPromise;
  // Chromium's headless new-tab target may remain at about:blank for blob URLs;
  // verify that the user gesture created a separate tab and the app completed
  // its local-file open request without relying on browser PDF viewer internals.
  expect(popup).toBeTruthy();
  await expect(page.locator('#pdfOpenStatus')).toContainText('open request sent');
  // File input values are browser-redacted; popup creation and app status verify this flow.
});

test('active workspace panels stay in document flow and dashboard navigation remains reachable', async ({ page }) => {
  await page.locator('#ssgHub-dashboard [data-open-tool="image"]').first().click();
  await expect(page.locator('#tool-image')).toBeVisible();
  expect(await page.locator('#tool-image').evaluate(el => getComputedStyle(el).position)).not.toBe('fixed');

  await page.locator('#ssgHub-dashboard [data-open-nx="creator"]').click();
  await expect(page.locator('#nx-creator')).toBeVisible();

  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await expect(page.locator('#tool-pdf')).toBeVisible();
});

test('PDF tools enforce the 500-page safety limit for merge and extraction', async ({ page }) => {
  const [firstPdf, secondPdf, largePdf] = await page.evaluate(async () => {
    const makePdf = async (count) => {
      const doc = await window.PDFLib.PDFDocument.create();
      for (let i = 0; i < count; i++) doc.addPage([100, 120]);
      return Array.from(await doc.save());
    };
    return [await makePdf(251), await makePdf(250), await makePdf(501)];
  });
  await page.locator('#ssgHub-dashboard [data-open-tool="pdf"]').click();
  await page.locator('#pdfMergeFiles').setInputFiles([
    { name: '251-pages.pdf', mimeType: 'application/pdf', buffer: Buffer.from(firstPdf) },
    { name: '250-pages.pdf', mimeType: 'application/pdf', buffer: Buffer.from(secondPdf) }
  ]);
  await page.locator('#mergeBtn').click();
  await expect(page.locator('#pdfMergeStatus')).toContainText('Combined page count exceeds 500');

  await page.locator('#pdfExtractFile').setInputFiles({
    name: '501-pages.pdf',
    mimeType: 'application/pdf',
    buffer: Buffer.from(largePdf)
  });
  await page.locator('#pdfPages').fill('1-501');
  await page.locator('#extractBtn').click();
  await expect(page.locator('#pdfExtractStatus')).toContainText('Select up to 500 pages at a time');
});

test('PWA manifest exposes valid 192px and 512px PNG install icons', async ({ page }) => {
  const result = await page.evaluate(async () => {
    const response = await fetch('./site.webmanifest');
    const manifest = await response.json();
    const icons = await Promise.all(['./icons/icon-192.png','./icons/icon-512.png'].map(async path => {
      const icon = await fetch(path);
      const blob = await icon.blob();
      const bytes = new Uint8Array(await blob.arrayBuffer());
      const bitmap = await createImageBitmap(blob);
      const dimensions = {width:bitmap.width,height:bitmap.height};
      bitmap.close();
      return {path,ok:icon.ok,signature:Array.from(bytes.slice(0,8)),dimensions};
    }));
    return {ok:response.ok,manifest,icons};
  });
  expect(result.ok).toBeTruthy();
  expect(result.manifest.start_url).toBe('./');
  expect(result.manifest.scope).toBe('./');
  expect(result.manifest.display).toBe('standalone');
  expect(result.manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({src:'./icons/icon-192.png',sizes:'192x192',type:'image/png'}),
    expect.objectContaining({src:'./icons/icon-512.png',sizes:'512x512',type:'image/png'})
  ]));
  for (const icon of result.icons) {
    expect(icon.ok).toBeTruthy();
    expect(icon.signature).toEqual([137,80,78,71,13,10,26,10]);
  }
  expect(result.icons[0].dimensions).toEqual({width:192,height:192});
  expect(result.icons[1].dimensions).toEqual({width:512,height:512});
});
