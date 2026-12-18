const {test,expect}=require('@playwright/test');
async function onePagePdf(page,count=1){return await page.evaluate(async(n)=>{const d=await PDFLib.PDFDocument.create();for(let i=0;i<n;i++)d.addPage();return Array.from(await d.save())},count)}
async function attachPdf(page,inputId,name='sample.pdf',count=1){const bytes=await onePagePdf(page,count);await page.locator(inputId).setInputFiles({name,mimeType:'application/pdf',buffer:Buffer.from(bytes)});}
test('Dashboard opens PDF Studio and converts two photos into a PDF',async({page})=>{
 await page.goto('/');await page.locator('[data-tool-card="pdf"]').click();await expect(page).toHaveURL(/pdf-studio\.html/);
 await expect(page.getByRole('heading',{name:'Images to PDF'})).toBeVisible();await page.waitForFunction(()=>document.body.dataset.pdfReady==='true');
 const imgs=await page.evaluate(()=>{const make=c=>{const x=document.createElement('canvas');x.width=40;x.height=30;x.getContext('2d').fillStyle=c;x.getContext('2d').fillRect(0,0,40,30);return x.toDataURL('image/png').split(',')[1]};return [make('#f00'),make('#00f')]});
 await page.locator('#imageFiles').setInputFiles(imgs.map((b,i)=>({name:'photo-'+i+'.png',mimeType:'image/png',buffer:Buffer.from(b,'base64')})));
 await expect(page.locator('#imageList .file-item')).toHaveCount(2);
 const dl=page.waitForEvent('download');await page.locator('#makeImagePdf').click();expect((await dl).suggestedFilename()).toBe('ssg-images-to-pdf.pdf');await expect(page.locator('#status')).toContainText('2 image page');
});
test('Image queue supports ordering and removing photos',async({page})=>{
 await page.goto('/pdf-studio.html');const imgs=await page.evaluate(()=>['a','b'].map((v,i)=>{const c=document.createElement('canvas');c.width=c.height=8;return c.toDataURL('image/png').split(',')[1]}));
 await page.locator('#imageFiles').setInputFiles(imgs.map((b,i)=>({name:'photo-'+i+'.png',mimeType:'image/png',buffer:Buffer.from(b,'base64')})));
 await page.locator('#imageList').getByRole('button',{name:/Move down/}).first().click();await expect(page.locator('#imageList .file-item').first()).toContainText('photo-1.png');
 await page.locator('#imageList').getByRole('button',{name:/Remove/}).first().click();await expect(page.locator('#imageList .file-item')).toHaveCount(1);
});
test('Text PDF creates a downloadable document and rejects empty text',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="text"]').click();await page.locator('#makeTextPdf').click();await expect(page.locator('#status')).toContainText('Enter some text');
 await page.locator('#docText').fill('A small test document created locally.');const dl=page.waitForEvent('download');await page.locator('#makeTextPdf').click();expect((await dl).suggestedFilename()).toBe('ssg-text-document.pdf');
});
test('Merge validates selection and merges two PDFs',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="merge"]').click();await page.locator('#mergePdfs').click();await expect(page.locator('#status')).toContainText('at least two');
 const a=await onePagePdf(page),b=await onePagePdf(page);await page.locator('#mergeFiles').setInputFiles([{name:'a.pdf',mimeType:'application/pdf',buffer:Buffer.from(a)},{name:'b.pdf',mimeType:'application/pdf',buffer:Buffer.from(b)}]);
 const dl=page.waitForEvent('download');await page.locator('#mergePdfs').click();expect((await dl).suggestedFilename()).toBe('ssg-merged.pdf');await expect(page.locator('#status')).toContainText('2 pages');
});
test('Split exports each PDF page inside a ZIP archive',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="split"]').click();await attachPdf(page,'#splitFile','two-pages.pdf',2);
 const dl=page.waitForEvent('download');await page.locator('#splitPdf').click();expect((await dl).suggestedFilename()).toBe('ssg-split-pages.zip');await expect(page.locator('#status')).toContainText('2 pages into a ZIP');
});
test('Extract accepts valid page ranges and rejects invalid ranges',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="extract"]').click();await attachPdf(page,'#extractFile','two-pages.pdf',2);
 await page.locator('#extractPages').fill('3');await page.locator('#extractPdf').click();await expect(page.locator('#status')).toContainText('between 1 and 2');
 await page.locator('#extractPages').fill('1-2');const dl=page.waitForEvent('download');await page.locator('#extractPdf').click();expect((await dl).suggestedFilename()).toBe('ssg-extracted-pages.pdf');await expect(page.locator('#status')).toContainText('Extracted 2 page');
});
test('Rotate applies the selected orientation to a PDF',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="rotate"]').click();await attachPdf(page,'#rotateFile');const dl=page.waitForEvent('download');await page.locator('#rotatePdf').click();expect((await dl).suggestedFilename()).toBe('ssg-rotated.pdf');await expect(page.locator('#status')).toContainText('Rotated 1 page');
});
test('Watermark applies text to every page',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="watermark"]').click();await attachPdf(page,'#watermarkFile','two-pages.pdf',2);await page.locator('#watermarkText').fill('CONFIDENTIAL');
 const dl=page.waitForEvent('download');await page.locator('#watermarkPdf').click();expect((await dl).suggestedFilename()).toBe('ssg-watermarked.pdf');await expect(page.locator('#status')).toContainText('2 page');
});
test('Optimize produces a valid downloadable PDF',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="optimize"]').click();await attachPdf(page,'#optimizeFile');const dl=page.waitForEvent('download');await page.locator('#optimizePdf').click();expect((await dl).suggestedFilename()).toBe('ssg-optimized.pdf');await expect(page.locator('#status')).toContainText('re-saved');
});
test('Preview and PDF information show document metadata and page thumbnails',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="preview"]').click();await attachPdf(page,'#infoFile','preview.pdf',2);await expect(page.locator('#infoResult')).toContainText('Pages: 2',{timeout:15000});await expect(page.locator('#infoPreview .preview-card')).toHaveCount(2,{timeout:15000});
});


test('DIAGNOSTIC PDF runtime and CDN availability',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push('PAGEERROR '+e.message));page.on('console',m=>{if(m.type()==='error')errors.push('CONSOLE '+m.text())});
 const responses=[];page.on('response',r=>{if(r.url().includes('pdf-lib')||r.url().includes('pdf.min')||r.url().includes('jszip')||r.url().includes('pdf-studio.js'))responses.push(r.status()+' '+r.url())});
 await page.goto('/pdf-studio.html');await page.waitForTimeout(1200);
 console.log('PDF_RUNTIME',JSON.stringify({pdfLib:!!(await page.evaluate(()=>window.PDFLib)),pdfjs:!!(await page.evaluate(()=>window.pdfjsLib)),jszip:!!(await page.evaluate(()=>window.JSZip)),queueListener:await page.locator('#imageFiles').evaluate(el=>({type:el.type,disabled:el.disabled,html:el.outerHTML})),responses,errors}));
 await expect(page.locator('#imageFiles')).toBeVisible({timeout:1000}).catch(()=>{});
});

test('Smart PDF Assistant summarizes locally and finds relevant passages',async({page})=>{
 await page.goto('/pdf-studio.html');await page.locator('[data-tab="assistant"]').click();
 const pdf=await page.evaluate(async()=>{const d=await PDFLib.PDFDocument.create();const p=d.addPage();const font=await d.embedFont(PDFLib.StandardFonts.Helvetica);p.drawText('Payment terms require invoices to be paid within thirty days. Late payments may incur an additional service fee. Customers can contact support for billing questions.',{x:40,y:700,size:12,font});return Array.from(await d.save())});
 await page.locator('#assistantFile').setInputFiles({name:'terms.pdf',mimeType:'application/pdf',buffer:Buffer.from(pdf)});
 await expect(page.locator('#assistantFileInfo')).toContainText('extracted characters',{timeout:15000});
 await page.locator('#assistantSummarize').click();await expect(page.locator('#assistantOutput')).toContainText('Payment terms');
 await page.locator('#assistantQuestion').fill('What are the payment terms?');await page.locator('#assistantAsk').click();await expect(page.locator('#assistantOutput')).toContainText('thirty days');
});

test('Images to PDF queue shows compact full-fit previews for portrait and landscape photos',async({page})=>{
 await page.goto('/pdf-studio.html');
 const images=await page.evaluate(()=>[
  {name:'portrait.png',w:24,h:48,color:'#e33'},
  {name:'landscape.png',w:48,h:24,color:'#36c'}
 ].map(item=>{const c=document.createElement('canvas');c.width=item.w;c.height=item.h;const x=c.getContext('2d');x.fillStyle=item.color;x.fillRect(0,0,c.width,c.height);return{name:item.name,data:c.toDataURL('image/png').split(',')[1]}}));
 await page.locator('#imageFiles').setInputFiles(images.map(item=>({name:item.name,mimeType:'image/png',buffer:Buffer.from(item.data,'base64')})));
 await expect(page.locator('#imageList .image-file-item')).toHaveCount(2);
 const previews=await page.locator('#imageList .image-thumb').evaluateAll(boxes=>boxes.map(box=>{const img=box.querySelector('img');return{fit:getComputedStyle(img).objectFit,loaded:img.complete&&img.naturalWidth>0,naturalWidth:img.naturalWidth,naturalHeight:img.naturalHeight,box:box.getBoundingClientRect().toJSON(),imageBox:img.getBoundingClientRect().toJSON()}}));
 expect(previews).toHaveLength(2);
 for(const preview of previews){expect(preview.fit).toBe('contain');expect(preview.loaded).toBe(true);expect(preview.box.width).toBeLessThanOrEqual(64);expect(preview.box.height).toBeLessThanOrEqual(64);expect(preview.imageBox.width).toBeLessThanOrEqual(64);expect(preview.imageBox.height).toBeLessThanOrEqual(64)}
 expect(previews[0].naturalHeight).toBeGreaterThan(previews[0].naturalWidth);
 expect(previews[1].naturalWidth).toBeGreaterThan(previews[1].naturalHeight);
 await page.locator('#imageList').getByRole('button',{name:/Move down/}).first().click();
 await expect(page.locator('#imageList .image-file-details').first()).toContainText('landscape.png');
});
