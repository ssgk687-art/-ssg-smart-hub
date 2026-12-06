import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.txt':'text/plain'};
const server = http.createServer((req,res)=>{
  const pathname = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);
  const target = path.resolve(root, '.' + pathname);
  if (pathname !== '/' && !target.startsWith(root + path.sep)) { res.writeHead(403); return res.end('Forbidden'); }
  const file = pathname === '/' || pathname.endsWith('/') ? path.join(target,'index.html') : target;
  fs.readFile(file,(err,data)=>{ if(err){res.writeHead(404);return res.end('Not found');} res.writeHead(200,{'content-type':mime[path.extname(file)]||'application/octet-stream','cache-control':'no-store'});res.end(data);});
});
const checks=[];
let pdfBuffer;
const check=(name,ok,detail='')=>{checks.push({name,ok:!!ok,detail});console.log((ok?'PASS':'FAIL')+' '+name+(detail?' — '+detail:''));};
let browser;
try {
  await new Promise(resolve=>server.listen(4173,'127.0.0.1',resolve));
  browser=await chromium.launch({headless:true,args:['--no-sandbox']});
  const page=await browser.newPage({viewport:{width:1365,height:900},acceptDownloads:true});
  const runtimeErrors=[];
  page.on('pageerror',e=>runtimeErrors.push(e.message));
  await page.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.querySelector('#toolGrid .tool-card')!==null);
  check('Home page loads and title is set',(await page.title()).includes('SSG SMART HUB'));
  check('All eight tool categories are rendered',await page.locator('#toolGrid .tool-card').count()>=8);
  for (const name of ['image','pdf','text','qr','color','creator','web','learning']) {
    await page.locator('#toolGrid [data-tool="'+name+'"]').first().click();
    check('Category opens: '+name,await page.locator('#tool-'+name).evaluate(el=>el.classList.contains('active')));
  }

  await page.locator('#toolGrid [data-tool="text"]').first().click();
  await page.locator('#textInput').fill('hello world. this is ssg.');
  await page.locator('[data-case="upper"]').click();
  check('Text uppercase transformation',await page.locator('#textInput').inputValue()==='HELLO WORLD. THIS IS SSG.');
  await page.locator('#cleanText').click();
  check('Text statistics update',/Words: 5/.test(await page.locator('#textStats').innerText()));
  await page.locator('#clearText').click();
  check('Text clear action',await page.locator('#textInput').inputValue()==='');

  await page.locator('#toolGrid [data-tool="color"]').first().click();
  await page.locator('#hexColor').fill('#ff0000');
  await page.locator('#hexColor').dispatchEvent('input');
  check('Color conversion produces RGB and HSL',/RGB: 255, 0, 0/.test(await page.locator('#colorValues').innerText()) && /HSL: 0°, 100%, 50%/.test(await page.locator('#colorValues').innerText()));

  await page.locator('#toolGrid [data-tool="creator"]').first().click();
  await page.locator('#captionTopic').fill('SSG tools');
  await page.locator('#makeCaption').click();
  check('Caption generator returns topic-based ideas',(await page.locator('#captionResult').innerText()).includes('SSG tools'));
  await page.locator('#hashTopic').fill('travel tips');
  await page.locator('#makeHashtags').click();
  check('Hashtag generator returns hashtags',(await page.locator('#hashResult').innerText()).includes('#traveltips'));

  await page.locator('#toolGrid [data-tool="web"]').first().click();
  await page.locator('#unitValue').fill('1');
  await page.locator('#unitFrom').selectOption('km');
  await page.locator('#unitTo').selectOption('mi');
  await page.locator('#convertUnit').click();
  check('Unit converter numerical result',/0\.621371/.test(await page.locator('#unitResult').innerText()));
  await page.locator('[data-web-tab="date"]').click();
  await page.locator('#dateStart').fill('2026-01-01');
  await page.locator('#dateEnd').fill('2026-01-11');
  await page.locator('#dateDiff').click();
  check('Date difference calculation',/10 day/.test(await page.locator('#dateResult').innerText()));
  await page.locator('#addDate').fill('2026-01-01');
  await page.locator('#addDays').fill('30');
  await page.locator('#addDateBtn').click();
  check('Add-days calculation', (await page.locator('#addDateResult').innerText()).includes('2026-01-31'));
  await page.locator('[data-web-tab="case"]').click();
  await page.locator('#utilityText').fill('one\ntwo\none');
  await page.locator('#removeDuplicates').click();
  check('Text duplicate-line removal',(await page.locator('#utilityResult').innerText())==='one\ntwo');

  await page.locator('#toolGrid [data-tool="image"]').first().click();
  const png='iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/XioAAAAASUVORK5CYII=';
  await page.locator('#imgFile').setInputFiles({name:'pixel.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>document.querySelector('#imgPreview img')!==null,{timeout:10000}).catch(()=>{});
  check('Image upload and preview',await page.locator('#imgPreview img').count()===1,await page.locator('#imgStatus').innerText());
  await page.locator('#processImage').click();
  await page.waitForFunction(()=>document.querySelector('#imgResult img')!==null,{timeout:10000}).catch(()=>{});
  check('Image resize/export processing',await page.locator('#imgResult img').count()===1,await page.locator('#imgStatus').innerText());
  await page.locator('[data-image-tab="background"]').click();
  await page.locator('#bgSourceFile').setInputFiles({name:'pixel.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>document.querySelector('#bgCanvas').width>1,{timeout:10000}).catch(()=>{});
  check('Manual background editor loads image',await page.locator('#bgCanvas').evaluate(el=>el.width===1&&el.height===1),await page.locator('#bgStatus').innerText());

  await page.locator('#toolGrid [data-tool="qr"]').first().click();
  await page.waitForFunction(()=>!!window.QRCode,{timeout:20000}).catch(()=>{});
  const qrLib=await page.evaluate(()=>!!window.QRCode);
  check('QR CDN library available',qrLib);
  if(qrLib){
    await page.locator('#qrText').fill('https://example.com');
    await page.locator('#makeQR').click();
    await page.waitForFunction(()=>document.querySelector('#qrResult canvas, #qrResult img')!==null,{timeout:10000}).catch(()=>{});
    check('QR generation creates an image',await page.locator('#qrResult canvas, #qrResult img').count()>0,await page.locator('#qrStatus').innerText());
  }

  await page.locator('#toolGrid [data-tool="pdf"]').first().click();
  await page.waitForFunction(()=>!!window.PDFLib,{timeout:20000}).catch(()=>{});
  const pdfLib=await page.evaluate(()=>!!window.PDFLib);
  check('PDF-Lib CDN library available',pdfLib);
  if(pdfLib){
    const pdfBase64=await page.evaluate(async()=>{
      const doc=await PDFLib.PDFDocument.create();doc.addPage([300,400]);doc.setTitle('SSG QA Sample');
      const bytes=await doc.save();let binary='';for(const b of bytes)binary+=String.fromCharCode(b);return btoa(binary);
    });
    pdfBuffer=Buffer.from(pdfBase64,'base64');
    await page.locator('#pdfInfoFile').setInputFiles({name:'sample.pdf',mimeType:'application/pdf',buffer:pdfBuffer});
    await page.locator('#pdfInfoBtn').click();
    await page.waitForFunction(()=>document.querySelector('#pdfInfoResult').innerText.includes('Pages: 1'),{timeout:15000}).catch(()=>{});
    check('PDF information reads generated PDF',/Pages: 1/.test(await page.locator('#pdfInfoResult').innerText()),await page.locator('#pdfInfoResult').innerText());
    await page.locator('#pdfExtractFile').setInputFiles({name:'sample.pdf',mimeType:'application/pdf',buffer:pdfBuffer});
    await page.locator('#pdfPages').fill('1');
    const [extractDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#extractBtn').click()]);
    check('PDF page extraction creates download',extractDownload.suggestedFilename().includes('extracted'));
    await page.locator('#pdfMergeFiles').setInputFiles([
      {name:'one.pdf',mimeType:'application/pdf',buffer:pdfBuffer},
      {name:'two.pdf',mimeType:'application/pdf',buffer:pdfBuffer}
    ]);
    const [mergeDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#mergeBtn').click()]);
    check('PDF merge creates download',mergeDownload.suggestedFilename().includes('merged'));
  }


  // Close the PDF tool view before returning to the image category.
  await page.locator('#tool-pdf [data-close]').click();
  await page.locator('#toolGrid [data-tool="image"]').first().click();

  // Extended image processing: compression, format conversion, crop bounds and downloads.
  await page.locator('[data-image-tab="compress"]').click();
  await page.locator('#imgMaxWidth').fill('1');
  await page.locator('#processImage').click();
  await page.waitForFunction(()=>document.querySelector('#imgResult a')?.getAttribute('download')?.endsWith('-compress.jpg'));
  const [compressDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#imgResult a').click()]);
  check('Image compression creates downloadable JPEG',compressDownload.suggestedFilename().endsWith('.jpg'));
  await page.locator('[data-image-tab="convert"]').click();
  await page.locator('#imgFormat').selectOption('image/webp');
  await page.locator('#processImage').click();
  await page.waitForFunction(()=>document.querySelector('#imgResult a')?.getAttribute('download')?.endsWith('-convert.webp'));
  const [convertDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#imgResult a').click()]);
  check('Image conversion creates downloadable WebP',convertDownload.suggestedFilename().endsWith('.webp'));
  await page.locator('[data-image-tab="crop"]').click();
  await page.locator('#cropX').fill('0'); await page.locator('#cropY').fill('0');
  await page.locator('#cropW').fill('1'); await page.locator('#cropH').fill('1');
  await page.locator('#processImage').click();
  await page.waitForFunction(()=>document.querySelector('#imgResult a')?.getAttribute('download')?.endsWith('-crop.png'));
  const [cropDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#imgResult a').click()]);
  check('Image crop creates a valid output download',cropDownload.suggestedFilename().endsWith('.png'));
  await page.locator('#cropW').fill('9');
  await page.locator('#processImage').click();
  check('Image crop rejects out-of-bounds rectangle',/Crop rectangle/.test(await page.locator('#imgStatus').innerText()));

  // Exercise actual background brush pixels, undo/redo and export.
  await page.locator('[data-image-tab="background"]').click();
  await page.locator('#bgSourceFile').setInputFiles({name:'pixel.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
  await page.waitForFunction(()=>document.querySelector('#bgCanvas').width===1);
  const alphaBefore=await page.locator('#bgCanvas').evaluate(el=>el.getContext('2d').getImageData(0,0,1,1).data[3]);
  await page.locator('#bgErase').click();
  await page.locator('#bgCanvas').click({position:{x:0,y:0}});
  const alphaErased=await page.locator('#bgCanvas').evaluate(el=>el.getContext('2d').getImageData(0,0,1,1).data[3]);
  check('Background erase brush changes canvas pixels',alphaErased<alphaBefore);
  await page.locator('#bgUndo').click();
  const alphaUndo=await page.locator('#bgCanvas').evaluate(el=>el.getContext('2d').getImageData(0,0,1,1).data[3]);
  check('Background editor undo restores erased pixels',alphaUndo===alphaBefore);
  await page.locator('#bgRedo').click();
  const alphaRedo=await page.locator('#bgCanvas').evaluate(el=>el.getContext('2d').getImageData(0,0,1,1).data[3]);
  check('Background editor redo reapplies erase',alphaRedo===alphaErased);
  await page.locator('#bgRestore').click();
  await page.locator('#bgCanvas').click({position:{x:0,y:0}});
  const alphaRestored=await page.locator('#bgCanvas').evaluate(el=>el.getContext('2d').getImageData(0,0,1,1).data[3]);
  check('Background restore brush restores canvas pixels',alphaRestored===255);
  const [transparentDownload]=await Promise.all([page.waitForEvent('download'),page.locator('#downloadTransparent').click()]);
  check('Background editor exports transparent PNG',transparentDownload.suggestedFilename().endsWith('.png'));
  const [backgroundJpg]=await Promise.all([page.waitForEvent('download'),page.locator('#downloadJPG').click()]);
  check('Background editor exports JPG',backgroundJpg.suggestedFilename().endsWith('.jpg'));

  // PDF malformed inputs and page range validation.
  await page.locator('#toolGrid [data-tool="pdf"]').first().click();
  await page.locator('#pdfInfoFile').setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF file')});
  await page.locator('#pdfInfoBtn').click();
  await page.waitForFunction(()=>document.querySelector('#pdfInfoResult').innerText.includes('valid PDF header'));
  check('PDF info rejects invalid PDF header',/valid PDF header/.test(await page.locator('#pdfInfoResult').innerText()));
  await page.locator('#pdfExtractFile').setInputFiles({name:'sample.pdf',mimeType:'application/pdf',buffer:pdfBuffer});
  await page.locator('#pdfPages').fill('2');
  await page.locator('#extractBtn').click();
  await page.waitForFunction(()=>document.querySelector('#pdfExtractStatus').innerText.includes('Page range'));
  check('PDF extraction rejects page outside document',/Page range/.test(await page.locator('#pdfExtractStatus').innerText()));
  await page.locator('#pdfMergeFiles').setInputFiles([{name:'one.pdf',mimeType:'application/pdf',buffer:pdfBuffer}]);
  await page.locator('#mergeBtn').click();
  check('PDF merge requires at least two files',/at least two/.test(await page.locator('#pdfMergeStatus').innerText()));
  await page.locator('#pdfOpenFile').setInputFiles({name:'bad.pdf',mimeType:'application/pdf',buffer:Buffer.from('not a PDF file')});
  await page.locator('#openPdfBtn').click();
  await page.waitForFunction(()=>document.querySelector('#pdfOpenStatus').innerText.includes('valid PDF header'));
  check('Open PDF rejects malformed file',/valid PDF header/.test(await page.locator('#pdfOpenStatus').innerText()));

  // QR empty and over-limit inputs must fail safely without producing output.
  await page.locator('#toolGrid [data-tool="qr"]').first().click();
  await page.locator('#qrText').fill('');
  await page.locator('#makeQR').click();
  check('QR generator rejects empty input',/Enter text/.test(await page.locator('#qrStatus').innerText()));
  await page.locator('#qrText').fill('x'.repeat(2001));
  await page.locator('#makeQR').click();
  check('QR generator enforces 2,000-character limit',/2,000 characters/.test(await page.locator('#qrStatus').innerText()));

  // CDN failure should be reported to users instead of throwing.
  const offlineCdn=await browser.newPage();
  await offlineCdn.route('https://cdnjs.cloudflare.com/**',route=>route.abort());
  await offlineCdn.goto('http://127.0.0.1:4173/',{waitUntil:'domcontentloaded'});
  await offlineCdn.locator('#toolGrid [data-tool="qr"]').first().click();
  await offlineCdn.locator('#qrText').fill('test');
  await offlineCdn.locator('#makeQR').click();
  check('QR tool reports blocked CDN library gracefully',/QR library did not load/.test(await offlineCdn.locator('#qrStatus').innerText()));
  await offlineCdn.close();

  await page.locator('#language').selectOption('ur');
  check('Urdu language switches document direction',await page.locator('html').getAttribute('dir')==='rtl');
  await page.locator('#language').selectOption('hi');
  check('Hindi language switches document language',await page.locator('html').getAttribute('lang')==='hi');
  await page.locator('#language').selectOption('en');
  await page.locator('#toolGrid [data-tool="learning"]').first().click();
  check('Learning Center renders guidance',await page.locator('#tool-learning').innerText().then(t=>t.includes('Compress an image')));

  await page.setViewportSize({width:390,height:844});
  await page.locator('#menuToggle').click();
  check('Mobile navigation opens',await page.locator('#navlinks').evaluate(el=>el.classList.contains('open')));
  check('Mobile layout has no horizontal page overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+2));

  // Owner dashboard is tested locally; deployment must still be protected by Cloudflare Access.
  const ownerPage=await browser.newPage({viewport:{width:390,height:844},acceptDownloads:true});
  await ownerPage.goto('http://127.0.0.1:4173/owner/',{waitUntil:'domcontentloaded'});
  check('Owner dashboard loads with noindex protection',await ownerPage.locator('meta[name="robots"]').getAttribute('content')==='noindex,nofollow,noarchive');
  check('Owner dashboard shows correct support email',await ownerPage.locator('#ownerEmail').getAttribute('href')==='mailto:Muhammadfaizan22@gmail.com');
  await ownerPage.locator('[data-tab="finance"]').click();
  await ownerPage.locator('#entryAmount').fill('12.50');
  await ownerPage.locator('#entryNote').fill('QA income');
  await ownerPage.locator('#financeForm button[type="submit"]').click();
  check('Owner finance register saves a valid entry locally',await ownerPage.locator('#financeRows').innerText().then(t=>t.includes('QA income')));
  await ownerPage.locator('[data-tab="calendar"]').click();
  await ownerPage.locator('#taskTitle').fill('QA dashboard task');
  await ownerPage.locator('#taskForm button[type="submit"]').click();
  check('Owner calendar creates a task',await ownerPage.locator('#taskRows').innerText().then(t=>t.includes('QA dashboard task')));
  await ownerPage.locator('[data-tab="adsense"]').click();
  check('Owner launch checklist renders 22 checks',await ownerPage.locator('#launchChecks [data-check]').count()===22);
  await ownerPage.locator('[data-tab="finance"]').click();
  const [ownerBackup]=await Promise.all([ownerPage.waitForEvent('download'),ownerPage.locator('#backupData').click()]);
  check('Owner dashboard exports JSON backup',ownerBackup.suggestedFilename().endsWith('.json'));
  check('Owner dashboard fits mobile viewport',await ownerPage.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
  await ownerPage.close();

  check('No uncaught browser runtime exceptions',runtimeErrors.length===0,runtimeErrors.join(' | '));
} catch (error) {
  check('Browser test execution completed',false,error.stack||error.message);
} finally {
  if(browser) await browser.close();
  await new Promise(resolve=>server.close(resolve));
}
const passed=checks.filter(x=>x.ok).length,failed=checks.length-passed;
console.log('SSG SMART HUB BROWSER QA: '+passed+' PASS / '+failed+' FAIL / '+checks.length+' TOTAL');
if(failed)process.exitCode=1;
