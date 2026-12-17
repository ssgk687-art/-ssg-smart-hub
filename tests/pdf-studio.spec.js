const {test,expect}=require('@playwright/test');
test('PDF Studio opens from dashboard and creates a PDF from two photos',async({page})=>{
 await page.goto('/'); await page.locator('[data-tool-card="pdf"]').click(); await expect(page).toHaveURL(/pdf-studio\.html/);
 await expect(page.getByRole('heading',{name:'Images to PDF'})).toBeVisible();
 const imgs=await page.evaluate(()=>{const make=(c)=>{const x=document.createElement('canvas');x.width=40;x.height=30;x.getContext('2d').fillStyle=c;x.getContext('2d').fillRect(0,0,40,30);return x.toDataURL('image/png').split(',')[1]};return [make('#f00'),make('#00f')]});
 await page.locator('#imageFiles').setInputFiles(imgs.map((b,i)=>({name:'photo-'+i+'.png',mimeType:'image/png',buffer:Buffer.from(b,'base64')})));
 await expect(page.locator('#imageList .file-item')).toHaveCount(2);
 const dl=page.waitForEvent('download'); await page.locator('#makeImagePdf').click(); expect((await dl).suggestedFilename()).toBe('ssg-images-to-pdf.pdf'); await expect(page.locator('#status')).toContainText('2 image page');
});
test('PDF Studio validates empty image and merge selections',async({page})=>{
 await page.goto('/pdf-studio.html'); await page.locator('#makeImagePdf').click(); await expect(page.locator('#status')).toContainText('Choose at least one');
 await page.locator('[data-tab="merge"]').click(); await page.locator('#mergePdfs').click(); await expect(page.locator('#status')).toContainText('at least two');
});
test('PDF Studio creates text PDF and rejects invalid extraction ranges',async({page})=>{
 await page.goto('/pdf-studio.html'); await page.locator('[data-tab="text"]').click(); await page.locator('#docText').fill('A small test document created locally.');
 const dl=page.waitForEvent('download'); await page.locator('#makeTextPdf').click(); expect((await dl).suggestedFilename()).toBe('ssg-text-document.pdf');
 await page.locator('[data-tab="extract"]').click(); const bytes=await page.evaluate(async()=>Array.from(await (async()=>{const d=await PDFLib.PDFDocument.create();d.addPage();return d.save()})())); await page.locator('#extractFile').setInputFiles({name:'one.pdf',mimeType:'application/pdf',buffer:Buffer.from(bytes)}); await page.locator('#extractPages').fill('2'); await page.locator('#extractPdf').click(); await expect(page.locator('#status')).toContainText('between 1 and 1');
});
