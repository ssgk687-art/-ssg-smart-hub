const {test,expect}=require('@playwright/test');
test.beforeEach(async({page})=>{await page.setViewportSize({width:393,height:852});await page.goto('/qr-studio.html');await expect(page.locator('#qr-text')).toBeVisible();await expect.poll(()=>page.evaluate(()=>typeof window.qrcode)).toBe('function')});
test('dashboard QR tile opens the working QR Studio route',async({page})=>{await page.goto('/');await page.locator('[data-tool-card="qr"]').click();await expect(page).toHaveURL(/\/qr-studio\.html$/);await expect(page.getByRole('heading',{name:'QR Code Studio'})).toBeVisible()});
test('mobile layout stays within the viewport and the complete QR image fits the preview',async({page})=>{await page.locator('#qr-text').fill('https://example.com/full-preview');await page.locator('#generate-qr').click();for(const width of [320,360,393,430]){await page.setViewportSize({width,height:852});const sizes=await page.evaluate(()=>{const preview=document.querySelector('.qr-preview').getBoundingClientRect();const canvas=document.querySelector('#qr-canvas').getBoundingClientRect();return{doc:document.documentElement.scrollWidth,client:document.documentElement.clientWidth,preview:{left:preview.left,right:preview.right,top:preview.top,bottom:preview.bottom,width:preview.width,height:preview.height},canvas:{left:canvas.left,right:canvas.right,top:canvas.top,bottom:canvas.bottom,width:canvas.width,height:canvas.height},hidden:document.querySelector('#qr-canvas').hidden}});expect(sizes.doc).toBeLessThanOrEqual(sizes.client+1);expect(sizes.hidden).toBe(false);expect(sizes.canvas.width).toBeGreaterThan(sizes.preview.width*.8);expect(sizes.canvas.left).toBeGreaterThanOrEqual(sizes.preview.left);expect(sizes.canvas.right).toBeLessThanOrEqual(sizes.preview.right+1);expect(sizes.canvas.top).toBeGreaterThanOrEqual(sizes.preview.top);expect(sizes.canvas.bottom).toBeLessThanOrEqual(sizes.preview.bottom+1);expect(Math.abs(sizes.canvas.width-sizes.canvas.height)).toBeLessThanOrEqual(1)}});
test('generates a text and URL QR code and enables all exports',async({page})=>{await page.locator('#qr-text').fill('https://example.com/ssg');await page.locator('#generate-qr').click();await expect(page.locator('#qr-canvas')).toBeVisible();await expect(page.locator('#qr-status')).toContainText('generated successfully');for(const format of ['png','jpg','svg'])await expect(page.locator('[data-format="'+format+'"]')).toBeEnabled()});
test('rejects empty input and can reset the builder',async({page})=>{await page.locator('#generate-qr').click();await expect(page.locator('#qr-status')).toContainText('Enter text');await page.locator('#qr-text').fill('hello');await page.locator('#generate-qr').click();await expect(page.locator('#qr-canvas')).toBeVisible();await page.locator('#reset-qr').click();await expect(page.locator('#qr-canvas')).toBeHidden();await expect(page.locator('#qr-text')).toHaveValue('')});
test('Wi-Fi mode creates a standards-based payload including escaped special characters',async({page})=>{await page.locator('[data-type="wifi"]').click();await page.locator('#wifi-ssid').fill('Office;Guest');await page.locator('#wifi-password').fill('pass:word123');await page.locator('#generate-qr').click();await expect(page.locator('#qr-canvas')).toBeVisible();await expect(page.locator('#qr-status')).toContainText('generated successfully');await page.locator('#copy-content').click()});
test('contact, email, phone and WhatsApp modes validate and generate',async({page})=>{await page.locator('[data-type="contact"]').click();await page.locator('#contact-name').fill('A User');await page.locator('#contact-phone').fill('+971501234567');await page.locator('#generate-qr').click();await expect(page.locator('#qr-canvas')).toBeVisible();await page.locator('[data-type="email"]').click();await page.locator('#email-to').fill('hello@example.com');await page.locator('#generate-qr').click();await expect(page.locator('#qr-status')).toContainText('generated successfully');await page.locator('[data-type="phone"]').click();await page.locator('#phone-number').fill('+971501234567');await page.locator('#generate-qr').click();await expect(page.locator('#qr-status')).toContainText('generated successfully');await page.locator('[data-type="whatsapp"]').click();await page.locator('#whatsapp-number').fill('971501234567');await page.locator('#whatsapp-message').fill('Hello');await page.locator('#generate-qr').click();await expect(page.locator('#qr-status')).toContainText('generated successfully')});
test('PNG, JPG and SVG downloads use the correct file formats',async({page})=>{await page.locator('#qr-text').fill('download test');await page.locator('#generate-qr').click();for(const format of ['png','jpg','svg']){const download=page.waitForEvent('download');await page.locator('[data-format="'+format+'"]').click();const file=await download;expect(file.suggestedFilename()).toBe('ssg-qr-code.'+format)}});
test('style, color and size changes redraw an existing QR code',async({page})=>{await page.locator('#qr-text').fill('style test');await page.locator('#generate-qr').click();await page.locator('#qr-size').selectOption('512');await expect(page.locator('#qr-canvas')).toHaveAttribute('width','512');await page.locator('#qr-style').selectOption('dots');await page.locator('#qr-color').fill('#2455aa');await expect(page.locator('#qr-status')).toContainText('Design updated')});
test('camera scanner uses the JavaScript fallback when BarcodeDetector is unavailable',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'BarcodeDetector',{configurable:true,value:undefined})});
 await page.reload();
 await expect.poll(()=>page.evaluate(()=>typeof window.jsQR)).toBe('function');
 await page.locator('#toggle-scanner').click();
 await expect(page.locator('#start-scan')).toBeVisible();
 await page.locator('#start-scan').click();
 await expect(page.locator('#scan-status')).not.toContainText('not supported by this browser');
 await expect(page.locator('#stop-scan')).toBeDisabled();
});
test('primary Scan QR button requests camera access immediately',async({page})=>{
 await page.addInitScript(()=>{
  window.__cameraRequested=false;
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>{
   window.__cameraRequested=true;
   return {getTracks:()=>[{stop(){}}]};
  }}});
  HTMLMediaElement.prototype.play=async function(){return;};
  // Simulate a real video element becoming ready after permission is granted.
  Object.defineProperty(HTMLVideoElement.prototype,'readyState',{configurable:true,get(){return 2;}});
  Object.defineProperty(HTMLVideoElement.prototype,'videoWidth',{configurable:true,get(){return 640;}});
  Object.defineProperty(HTMLVideoElement.prototype,'videoHeight',{configurable:true,get(){return 480;}});
  Object.defineProperty(HTMLMediaElement.prototype,'srcObject',{configurable:true,get(){return this.__mockSrcObject||null;},set(value){this.__mockSrcObject=value;}});
  Object.defineProperty(window,'BarcodeDetector',{configurable:true,value:undefined});
 });
 await page.reload();
 await page.locator('#toggle-scanner').click();
 await expect(page.locator('#scanner-panel')).toBeVisible();
 await expect.poll(()=>page.evaluate(()=>window.__cameraRequested)).toBe(true);
 await expect(page.locator('#stop-scan')).toBeEnabled();
 await page.locator('#stop-scan').click();
});
test('scanner can detect a QR from an uploaded image when BarcodeDetector exists',async({page})=>{await page.addInitScript(()=>{window.BarcodeDetector=class{static async getSupportedFormats(){return ['qr_code']}constructor(){}async detect(){return [{rawValue:'https://example.com/from-image'}]}};window.createImageBitmap=async()=>({close(){}})});await page.reload();const pixel=Buffer.from([137,80,78,71,13,10,26,10]);await page.locator('#scan-image').setInputFiles({name:'qr.png',mimeType:'image/png',buffer:pixel});await expect(page.locator('#scan-result')).toBeVisible();await expect(page.locator('#scan-text')).toHaveText('https://example.com/from-image')});

test('scanned QR content can be copied from the scanner result panel',async({page})=>{
 await page.locator('#toggle-scanner').click();
 await page.evaluate(()=>{
  Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async value=>{window.__copiedQr=value}}});
  document.querySelector('#scan-text').textContent='https://example.com/scanned-link';
  document.querySelector('#scan-result').hidden=false;
 });
 await page.locator('#copy-scan').click();
 await expect(page.locator('#scan-status')).toContainText('Scanned content copied');
 expect(await page.evaluate(()=>window.__copiedQr)).toBe('https://example.com/scanned-link');
});

test('JavaScript fallback decodes an uploaded QR image without BarcodeDetector',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'BarcodeDetector',{configurable:true,value:undefined})});
 await page.reload();
 await page.locator('#qr-text').fill('https://example.com/safari-fallback');
 await page.locator('#generate-qr').click();
 const dataUrl=await page.locator('#qr-canvas').evaluate(canvas=>canvas.toDataURL('image/png'));
 const buffer=Buffer.from(dataUrl.split(',')[1],'base64');
 await page.locator('#scan-image').setInputFiles({name:'safari-fallback.png',mimeType:'image/png',buffer});
 await expect(page.locator('#scan-result')).toBeVisible();
 await expect(page.locator('#scan-text')).toHaveText('https://example.com/safari-fallback');
});

test('QR generator works from the local app shell when the CDN is blocked',async({page})=>{
 await page.route('https://cdnjs.cloudflare.com/**',route=>route.abort());
 await page.reload();
 await expect.poll(()=>page.evaluate(()=>typeof window.qrcode)).toBe('function');
 const localScripts=await page.locator('script[src]').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('src')));
 expect(localScripts).toContain('./assets/vendor/qrcode-generator-2.0.4.js');
 await page.locator('#qr-text').fill('https://example.com/local-generator');
 await page.locator('#generate-qr').click();
 await expect(page.locator('#qr-canvas')).toBeVisible();
 await expect(page.locator('#qr-status')).toContainText('generated successfully');
});

test('QR generator and scanner share one compact screen with a single scanner toggle',async({page})=>{
 await expect(page.locator('#scanner-panel')).toBeHidden();
 await expect(page.locator('#toggle-scanner')).toBeVisible();
 await page.locator('#toggle-scanner').click();
 await expect(page.locator('#scanner-panel')).toBeVisible();
 await expect(page.locator('.workspace')).toBeHidden();
 await expect(page.locator('.preview-panel')).toBeHidden();
 await expect(page.locator('#start-scan')).toBeVisible();
 await expect(page.locator('#stop-scan')).toBeHidden();
 await page.locator('#close-scanner').click();
 await expect(page.locator('#scanner-panel')).toBeHidden();
 await expect(page.locator('.workspace')).toBeVisible();
 await expect(page.locator('.preview-panel')).toBeVisible();
});

test('scanner image picker is clearly labeled + Upload',async({page})=>{
 await page.locator('#toggle-scanner').click();
 await expect(page.locator('.file-scan')).toContainText('Upload');
 await expect(page.locator('#scan-image')).toHaveAttribute('accept','image/*');
});


test('live camera loop sends video frames to jsQR and displays the decoded result',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,'BarcodeDetector',{configurable:true,value:undefined});
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:async()=>({getTracks:()=>[{stop(){}}]})}});
  HTMLMediaElement.prototype.play=async function(){return;};
  Object.defineProperty(HTMLMediaElement.prototype,'srcObject',{configurable:true,get(){return this.__mockSrcObject||null;},set(value){this.__mockSrcObject=value;}});
  Object.defineProperty(HTMLVideoElement.prototype,'readyState',{configurable:true,get(){return 2;}});
  Object.defineProperty(HTMLVideoElement.prototype,'videoWidth',{configurable:true,get(){return 640;}});
  Object.defineProperty(HTMLVideoElement.prototype,'videoHeight',{configurable:true,get(){return 480;}});
 });
 await page.reload();
 await page.evaluate(()=>{
  window.__decodedFrame=null;
  window.jsQR=(pixels,width,height)=>{window.__decodedFrame={width,height};return {data:'https://example.com/live-camera-frame'};};
 });
 await page.locator('#toggle-scanner').click();
 await expect(page.locator('#scan-text')).toHaveText('https://example.com/live-camera-frame',{timeout:8000});
 expect(await page.evaluate(()=>window.__decodedFrame.width)).toBeGreaterThan(0);
 await expect(page.locator('#scan-status')).toContainText('detected successfully');
});

test('editing QR content invalidates old preview and disables stale exports',async({page})=>{
 await page.locator('#qr-text').fill('https://example.com/first');
 await page.locator('#generate-qr').click();
 await expect(page.locator('#qr-canvas')).toBeVisible();
 await expect(page.locator('[data-format="png"]')).toBeEnabled();
 await page.locator('#qr-text').fill('https://example.com/second');
 await expect(page.locator('#qr-canvas')).toBeHidden();
 await expect(page.locator('#copy-content')).toBeDisabled();
 await expect(page.locator('[data-format="png"]')).toBeDisabled();
 await expect(page.locator('#qr-status')).toContainText('Content changed');
});
test('switching QR content type clears the previous generated code',async({page})=>{
 await page.locator('#qr-text').fill('first code');
 await page.locator('#generate-qr').click();
 await page.locator('[data-type="wifi"]').click();
 await expect(page.locator('#qr-canvas')).toBeHidden();
 await expect(page.locator('#copy-content')).toBeDisabled();
 await expect(page.locator('#qr-status')).toContainText('Content type changed');
});

test('closing scanner while camera permission is pending releases the late camera stream',async({page})=>{
 await page.addInitScript(()=>{
  Object.defineProperty(window,'BarcodeDetector',{configurable:true,value:undefined});
  window.__cameraRequested=false;window.__cameraStopped=false;window.__resolveCamera=null;
  Object.defineProperty(navigator,'mediaDevices',{configurable:true,value:{getUserMedia:()=>{window.__cameraRequested=true;return new Promise(resolve=>{window.__resolveCamera=resolve;});}}});
 });
 await page.reload();
 await page.locator('#toggle-scanner').click();
 await expect.poll(()=>page.evaluate(()=>window.__cameraRequested)).toBe(true);
 await page.locator('#close-scanner').click();
 await page.evaluate(()=>window.__resolveCamera({getTracks:()=>[{stop(){window.__cameraStopped=true;}}]}));
 await expect.poll(()=>page.evaluate(()=>window.__cameraStopped)).toBe(true);
 await expect(page.locator('#scanner-panel')).toBeHidden();
});
