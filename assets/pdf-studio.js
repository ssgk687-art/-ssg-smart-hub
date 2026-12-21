(() => {
'use strict';
const $=id=>document.getElementById(id), status=$('status'), progress=$('progress');
const say=(msg,busy=false)=>{status.textContent=msg;progress.hidden=!busy;document.querySelectorAll('.primary').forEach(b=>{if(busy){b.dataset.wasDisabled=b.disabled?'1':'0';b.disabled=true}else if(b.dataset.wasDisabled!==undefined){b.disabled=b.dataset.wasDisabled==='1';delete b.dataset.wasDisabled}})};
const lib=()=>{if(!window.PDFLib)throw Error('PDF engine could not load. Connect to the internet and reload this page.');return window.PDFLib};
const bytes=async f=>new Uint8Array(await f.arrayBuffer());
const safeName=s=>(s||'document').replace(/[^\w.-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,70)||'document';
let imageQueue=[],mergeQueue=[];
function download(data,name,type='application/pdf'){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function pageIndices(input,max){if(!input.trim())return Array.from({length:max},(_,i)=>i);const set=new Set();for(const raw of input.split(',')){const p=raw.trim();if(!p)throw Error('Please enter page numbers like 1,3,5-7.');const m=p.match(/^(\d+)(?:\s*-\s*(\d+))?$/);if(!m)throw Error('Invalid page range. Use 1,3,5-7.');const a=+m[1],b=+(m[2]||m[1]);if(a<1||b<a||b>max)throw Error('Page numbers must be between 1 and '+max+'.');for(let n=a;n<=b;n++)set.add(n-1)}return [...set].sort((a,b)=>a-b)}
function isPdf(f){return f&&(f.type==='application/pdf'||/\.pdf$/i.test(f.name))}
const imagePreviewUrls=new Map();
function renderQueue(target,queue,kind){
 target.replaceChildren();
 if(!queue.length){
  const s=document.createElement('span');s.className='muted';s.textContent=kind==='image'?'No photos selected yet.':'No PDFs selected.';target.append(s);
 }
 queue.forEach((f,i)=>{
  const row=document.createElement('div');row.className=kind==='image'?'file-item image-file-item':'file-item';
  if(kind==='image'){
   let src=imagePreviewUrls.get(f);
   if(!src){src=URL.createObjectURL(f);imagePreviewUrls.set(f,src)}
   const thumb=document.createElement('div');thumb.className='image-thumb';
   const img=document.createElement('img');img.src=src;img.alt='Full image preview: '+f.name;img.loading='eager';thumb.append(img);
   const details=document.createElement('div');details.className='image-file-details';
   const name=document.createElement('strong');name.textContent=(i+1)+'. '+f.name;
   const meta=document.createElement('small');meta.textContent=Math.max(1,Math.ceil(f.size/1024))+' KB · Full image preview';
   details.append(name,meta);row.append(thumb,details);
  }else{
   const label=document.createElement('span');label.textContent=(i+1)+'. '+f.name+' · '+Math.max(1,Math.ceil(f.size/1024))+' KB';row.append(label);
  }
  const actions=document.createElement('div');actions.className='file-actions';
  [['↑',-1,'Move up'],['↓',1,'Move down'],['×',0,'Remove']].forEach(([symbol,delta,title])=>{
   const b=document.createElement('button');b.type='button';b.textContent=symbol;b.title=title;b.setAttribute('aria-label',title+' '+f.name);
   b.disabled=(delta===-1&&i===0)||(delta===1&&i===queue.length-1);
   b.addEventListener('click',()=>{if(delta===0)queue.splice(i,1);else{const j=i+delta;[queue[i],queue[j]]=[queue[j],queue[i]]}renderQueue(target,queue,kind)});
   actions.append(b)
  });
  row.append(actions);target.append(row)
 });
 if(kind==='image'){
  for(const [file,url] of imagePreviewUrls){if(!queue.includes(file)){URL.revokeObjectURL(url);imagePreviewUrls.delete(file)}}
 }
}
function appendFiles(input,queue,target,kind){const incoming=[...input.files];if(kind==='pdf'&&incoming.some(f=>!isPdf(f))){say('Only PDF files are supported.');input.value='';return}queue.push(...incoming);renderQueue(target,queue,kind);input.value=''}
async function convertWebp(data){
 const source=new Blob([data],{type:'image/webp'}),canvas=document.createElement('canvas');
 let width=0,height=0,draw=null;
 if(typeof createImageBitmap==='function'){
  try{const bitmap=await createImageBitmap(source);width=bitmap.width;height=bitmap.height;draw=ctx=>ctx.drawImage(bitmap,0,0);canvas.width=width;canvas.height=height;draw(canvas.getContext('2d'));bitmap.close?.();}
  catch(_){draw=null;}
 }
 if(!draw){
  const url=URL.createObjectURL(source);
  try{
   const image=new Image();
   await new Promise((resolve,reject)=>{image.onload=resolve;image.onerror=()=>reject(new Error('This browser could not decode the WebP image.'));image.src=url;});
   width=image.naturalWidth;height=image.naturalHeight;canvas.width=width;canvas.height=height;
   canvas.getContext('2d').drawImage(image,0,0);
  }finally{URL.revokeObjectURL(url);}
 }
 if(!canvas.width||!canvas.height)throw new Error('The WebP image could not be converted.');
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.95));
 if(!blob)throw new Error('This browser could not export the converted image.');
 return new Uint8Array(await blob.arrayBuffer());
}
async function loadPdf(file){if(!isPdf(file))throw Error('Choose a valid PDF file.');return lib().PDFDocument.load(await bytes(file))}
async function previewPdf(file,target,infoTarget){if(window.pdfjsLib)window.pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';target.replaceChildren();infoTarget.replaceChildren();if(!window.pdfjsLib){infoTarget.textContent='Preview engine is unavailable. You can still use PDF editing tools.';return}try{const raw=await bytes(file),task=window.pdfjsLib.getDocument({data:raw}),pdf=await task.promise;const meta=await pdf.getMetadata().catch(()=>({info:{}}));const info=meta.info||{};const lines=[['File',file.name],['File size',(file.size/1024).toFixed(1)+' KB'],['Pages',pdf.numPages],['Title',info.Title||'—'],['Author',info.Author||'—']];lines.forEach(([k,v])=>{const p=document.createElement('p');p.textContent=k+': '+v;infoTarget.append(p)});for(let n=1;n<=Math.min(pdf.numPages,20);n++){const page=await pdf.getPage(n),vp=page.getViewport({scale:.42}),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');canvas.width=vp.width;canvas.height=vp.height;await page.render({canvasContext:ctx,viewport:vp}).promise;const card=document.createElement('div');card.className='preview-card';const caption=document.createElement('span');caption.textContent='Page '+n;card.append(canvas,caption);target.append(card)}if(pdf.numPages>20){const p=document.createElement('p');p.className='muted';p.textContent='Showing first 20 of '+pdf.numPages+' pages.';target.append(p)}}catch(e){infoTarget.textContent='Preview unavailable: '+e.message}}
document.querySelectorAll('[data-tab]').forEach(btn=>btn.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('[data-panel]').forEach(p=>{p.hidden=p.dataset.panel!==btn.dataset.tab;p.classList.toggle('active',!p.hidden)});say('')}));
$('imageFiles').addEventListener('change',()=>{const fs=[...$('imageFiles').files];if(fs.some(f=>!/^image\/(jpeg|png|webp)$/.test(f.type))){say('Choose JPG, PNG or WebP images only.');return}imageQueue.push(...fs);renderQueue($('imageList'),imageQueue,'image')});
$('mergeFiles').addEventListener('change',()=>appendFiles($('mergeFiles'),mergeQueue,$('mergeList'),'pdf'));
$('makeImagePdf').addEventListener('click',async()=>{try{say('Preparing your photos…',true);const {PDFDocument}=lib(),files=imageQueue;if(!files.length)throw Error('Choose at least one JPG, PNG or WebP image.');const doc=await PDFDocument.create(),size=$('imagePageSize').value,fit=$('imageFit').value,orientation=$('imageOrientation').value,margin=+$('imageMargin').value;for(const f of files){const data=await bytes(f);let img;try{img=f.type==='image/png'?await doc.embedPng(data):await doc.embedJpg(f.type==='image/webp'?await convertWebp(data):data)}catch{throw Error('Could not read image '+f.name+'. Try JPG or PNG.')}const dims=img.scale(1);let ps=size==='letter'?[612,792]:size==='fit'?[Math.max(200,dims.width),Math.max(200,dims.height)]:[595.28,841.89];if(orientation==='landscape'||(orientation==='auto'&&dims.width>dims.height&&size!=='fit'))ps=[Math.max(...ps),Math.min(...ps)];if(orientation==='portrait')ps=[Math.min(...ps),Math.max(...ps)];const page=doc.addPage(ps),aw=ps[0]-margin*2,ah=ps[1]-margin*2,scale=fit==='cover'?Math.max(aw/dims.width,ah/dims.height):Math.min(aw/dims.width,ah/dims.height),w=dims.width*scale,h=dims.height*scale;page.drawImage(img,{x:(ps[0]-w)/2,y:(ps[1]-h)/2,width:w,height:h})}download(await doc.save(),'ssg-images-to-pdf.pdf');say('Success: created '+files.length+' image page(s).')}catch(e){say(e.message)}});
$('makeTextPdf').addEventListener('click',async()=>{try{say('Creating your document…',true);const {PDFDocument,StandardFonts,rgb}=lib(),text=$('docText').value.trim();if(!text)throw Error('Enter some text before creating the PDF.');const doc=await PDFDocument.create(),font=await doc.embedFont(StandardFonts.Helvetica),bold=await doc.embedFont(StandardFonts.HelveticaBold),size=$('textPageSize').value==='letter'?[612,792]:[595.28,841.89],fs=+$('fontSize').value,margin=48,line=fs*1.55;let page=doc.addPage(size),y=size[1]-margin;const title=$('docTitle').value.trim();if(title){page.drawText(title.slice(0,100),{x:margin,y,size:fs+5,font:bold,color:rgb(.08,.16,.25)});y-=line*2}const paragraphs=text.replace(/\r/g,'').split(/\n+/);for(const para of paragraphs){const words=para.split(/\s+/);let current='';for(const word of words){let next=current?current+' '+word:word;if(font.widthOfTextAtSize(next,fs)>size[0]-margin*2&&current){if(y<margin+line){page=doc.addPage(size);y=size[1]-margin}page.drawText(current,{x:margin,y,size:fs,font,color:rgb(.12,.16,.22)});y-=line;current=word}else current=next}if(current){if(y<margin+line){page=doc.addPage(size);y=size[1]-margin}page.drawText(current,{x:margin,y,size:fs,font,color:rgb(.12,.16,.22)});y-=line*1.3}}download(await doc.save(),safeName(title||'ssg-text-document')+'.pdf');say('Created a '+doc.getPageCount()+'-page text PDF.')}catch(e){say(e.message)}});
$('mergePdfs').addEventListener('click',async()=>{try{say('Combining PDF documents…',true);if(mergeQueue.length<2)throw Error('Choose at least two PDF files to merge.');const out=await lib().PDFDocument.create();for(const f of mergeQueue){const src=await loadPdf(f),pages=await out.copyPages(src,src.getPageIndices());pages.forEach(p=>out.addPage(p))}download(await out.save(),'ssg-merged.pdf');say('Merged '+mergeQueue.length+' PDFs into '+out.getPageCount()+' pages.')}catch(e){say('Merge failed: '+e.message)}});
$('splitFile').addEventListener('change',async()=>{const f=$('splitFile').files[0];$('splitPreview').replaceChildren();if(!f)return;try{const d=await loadPdf(f);$('splitPreview').textContent=d.getPageCount()+' pages ready to split.'}catch(e){say(e.message)}});
$('splitPdf').addEventListener('click',async()=>{try{say('Splitting pages and building ZIP…',true);const f=$('splitFile').files[0];if(!f)throw Error('Choose a PDF first.');if(!window.JSZip)throw Error('ZIP engine unavailable. Reload with an internet connection.');const src=await loadPdf(f),zip=new JSZip();for(let i=0;i<src.getPageCount();i++){const out=await lib().PDFDocument.create(),pages=await out.copyPages(src,[i]);out.addPage(pages[0]);zip.file('page-'+String(i+1).padStart(3,'0')+'.pdf',await out.save())}download(await zip.generateAsync({type:'uint8array'}),'ssg-split-pages.zip','application/zip');say('Split '+src.getPageCount()+' pages into a ZIP archive.')}catch(e){say('Split failed: '+e.message)}});
$('extractFile').addEventListener('change',async()=>{const f=$('extractFile').files[0];if(f)previewPdf(f,$('extractPreview'),document.createElement('div'))});
$('extractPdf').addEventListener('click',async()=>{try{say('Extracting selected pages…',true);const f=$('extractFile').files[0];if(!f)throw Error('Choose a PDF first.');const src=await loadPdf(f),indices=pageIndices($('extractPages').value,src.getPageCount()),out=await lib().PDFDocument.create(),pages=await out.copyPages(src,indices);pages.forEach(p=>out.addPage(p));download(await out.save(),'ssg-extracted-pages.pdf');say('Extracted '+pages.length+' page(s).')}catch(e){say('Extraction failed: '+e.message)}});
$('rotatePdf').addEventListener('click',async()=>{try{say('Rotating selected pages…',true);const f=$('rotateFile').files[0];if(!f)throw Error('Choose a PDF first.');const doc=await loadPdf(f),indices=$('rotateMode').value==='all'?doc.getPageIndices():pageIndices($('rotatePages').value,doc.getPageCount()),turn=+$('rotateDegrees').value;indices.forEach(i=>{const p=doc.getPage(i);p.setRotation(lib().degrees((p.getRotation().angle+turn)%360))});download(await doc.save(),'ssg-rotated.pdf');say('Rotated '+indices.length+' page(s).')}catch(e){say('Rotation failed: '+e.message)}});
$('watermarkPdf').addEventListener('click',async()=>{try{say('Applying watermark…',true);const f=$('watermarkFile').files[0],label=$('watermarkText').value.trim();if(!f)throw Error('Choose a PDF first.');if(!label)throw Error('Enter watermark text.');const {StandardFonts,rgb,degrees}=lib(),doc=await loadPdf(f),font=await doc.embedFont(StandardFonts.HelveticaBold),size=+$('watermarkSize').value,opacity=+$('watermarkOpacity').value;doc.getPages().forEach(p=>{const w=p.getWidth(),h=p.getHeight();p.drawText(label,{x:w*.12,y:h*.48,size,font,color:rgb(.45,.48,.52),opacity,rotate:degrees(35),maxWidth:w*.8})});download(await doc.save(),'ssg-watermarked.pdf');say('Watermark applied to '+doc.getPageCount()+' page(s).')}catch(e){say('Watermark failed: '+e.message)}});
$('optimizePdf').addEventListener('click',async()=>{try{say('Optimizing document structure…',true);const f=$('optimizeFile').files[0];if(!f)throw Error('Choose a PDF first.');const doc=await loadPdf(f),out=await doc.save({useObjectStreams:true,objectsPerTick:50}),before=f.size,after=out.length;download(out,'ssg-optimized.pdf');$('optimizeResult').textContent='Original: '+(before/1024).toFixed(1)+' KB · Optimized: '+(after/1024).toFixed(1)+' KB · '+(after<=before?'Size reduced or maintained.':'This file grew slightly; the original content limits compression.');say('Document re-saved. Actual size change depends on its contents.')}catch(e){say('Optimization failed: '+e.message)}});
$('infoFile').addEventListener('change',()=>{const f=$('infoFile').files[0];if(f)previewPdf(f,$('infoPreview'),$('infoResult'))});
const readInfoButton=$('readInfo');if(readInfoButton)readInfoButton.addEventListener('click',async()=>{const f=$('infoFile').files[0];if(f)previewPdf(f,$('infoPreview'),$('infoResult'));else say('Choose a PDF first.')});

const assistantState={file:null,pages:[],text:''};
function assistantRender(message,items=[]){const out=$('assistantOutput');out.replaceChildren();const heading=document.createElement('p');heading.className='assistant-message';heading.textContent=message;out.append(heading);items.forEach(item=>{const card=document.createElement('article');card.className='assistant-result';const tag=document.createElement('small');tag.textContent=item.label;const p=document.createElement('p');p.textContent=item.text;card.append(tag,p);out.append(card)})}
async function assistantExtract(file){if(!window.pdfjsLib)throw Error('PDF text engine is unavailable. Connect to the internet and reload.');const task=window.pdfjsLib.getDocument({data:await bytes(file)}),pdf=await task.promise,pages=[];for(let n=1;n<=pdf.numPages;n++){const page=await pdf.getPage(n),content=await page.getTextContent(),text=content.items.map(x=>x.str||'').join(' ').replace(/\s+/g,' ').trim();pages.push({page:n,text})}return pages}
function assistantSentences(pages){const all=[];pages.forEach(p=>p.text.split(/(?<=[.!?؟])\s+/).map(s=>s.trim()).filter(s=>s.length>35).forEach(text=>all.push({page:p.page,text})));return all}
function assistantTokens(text){return (text.toLowerCase().match(/[\p{L}\p{N}]{3,}/gu)||[]).filter(w=>!['the','and','for','that','with','this','from','are','was','were','you','your','have','has','had','not','but','can','will','shall','into','their','they','them','then','than','which','what','when','where','who','how','why'].includes(w))}
function assistantRank(sentences,query){const q=[...new Set(assistantTokens(query))];return sentences.map(s=>{const words=assistantTokens(s.text),set=new Set(words);return {...s,score:q.reduce((n,w)=>n+(set.has(w)?1:0),0)+Math.min(words.length/80,.4)}}).filter(s=>s.score>0).sort((a,b)=>b.score-a.score)}
$('assistantFile').addEventListener('change',async()=>{const file=$('assistantFile').files[0];assistantState.file=file||null;assistantState.pages=[];assistantState.text='';$('assistantSummarize').disabled=true;$('assistantAsk').disabled=true;if(!file){$('assistantFileInfo').textContent='Choose a PDF to begin.';return}try{$('assistantFileInfo').textContent='Reading PDF text locally…';assistantState.pages=await assistantExtract(file);assistantState.text=assistantState.pages.map(p=>p.text).join('\n');const chars=assistantState.text.length;$('assistantFileInfo').textContent=file.name+' · '+assistantState.pages.length+' pages · '+chars.toLocaleString()+' extracted characters';$('assistantSummarize').disabled=chars===0;$('assistantAsk').disabled=chars===0;assistantRender(chars?'Document ready. Choose summarize or ask a question.':'No selectable text was found. This may be a scanned PDF; OCR is not available in this version.')}catch(e){$('assistantFileInfo').textContent='Could not read PDF: '+e.message}});
$('assistantSummarize').addEventListener('click',()=>{try{const sentences=assistantSentences(assistantState.pages);if(!sentences.length)throw Error('There is not enough selectable text to summarize.');const ranked=assistantRank(sentences,assistantState.text.slice(0,1200)),chosen=(ranked.length?ranked:sentences).slice(0,6).sort((a,b)=>a.page-b.page);assistantRender('Key passages from your document (extractive summary):',chosen.map(s=>({label:'Page '+s.page,text:s.text})));}catch(e){assistantRender(e.message)}});
$('assistantAsk').addEventListener('click',()=>{const question=$('assistantQuestion').value.trim();if(!question){assistantRender('Type a question first.');return}const hits=assistantRank(assistantSentences(assistantState.pages),question).slice(0,6);if(!hits.length){assistantRender('I could not find a close text match. Try using the same important words that appear in the PDF.');return}assistantRender('Most relevant passages found in your PDF. These are source excerpts, not generated claims:',hits.map(s=>({label:'Page '+s.page,text:s.text})))});
document.body.dataset.pdfReady='true';
})();
