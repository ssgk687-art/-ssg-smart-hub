(() => {
'use strict';
const $=id=>document.getElementById(id);
const STORE='ssg-smart-hub-owner-v1';
const CHECKS=[
'Complete source review and keep the existing project/repository intact',
'Keep GitHub Actions quality checks passing on the release branch',
'Run a fresh browser test suite against the current code revision',
'Test all eight public tool categories and their primary actions',
'Verify image resize, compression, crop, conversion and background export',
'Verify PDF metadata, merge, extraction, print and output downloads',
'Generate QR codes, download PNG files and scan them with another device',
'Verify text tools, creator templates, color conversion and web utilities',
'Test English, Urdu RTL and Hindi LTR on desktop and mobile',
'Check keyboard access, form labels, focus visibility, contrast and zoom',
'Check responsive layouts on Android Chrome, iOS Safari and desktop browsers',
'Review page speed, image limits, CDN dependencies and offline behavior',
'Choose and configure the final HTTPS custom domain',
'Add canonical URL, Open Graph URL and domain-specific sitemap.xml',
'Verify robots.txt, HTTPS, CSP, security headers and cache behavior live',
'Protect /owner/* with Cloudflare Access for the owner verified identity',
'Confirm unauthenticated/incognito visitors are blocked from /owner/*',
'Publish and verify a real monitored support email address',
'Review Privacy, Terms, Disclaimer and Cookie Policy for the actual services',
'Connect Google Search Console and submit the verified sitemap',
'Enable Cloudflare Web Analytics only after reviewing privacy disclosures',
'Apply for AdSense only after launch readiness; add code only after approval'
];
let data={entries:[],tasks:[],checks:{}};
const validDate=s=>{if(typeof s!=='string'||!/^(\d{4})-(\d{2})-(\d{2})$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===s;};
const currencies=['AED','USD','EUR','GBP','INR','PKR'];
const validEntry=x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=100&&['income','expense'].includes(x.type)&&typeof x.category==='string'&&x.category.length<=60&&Number.isFinite(x.amount)&&x.amount>0&&x.amount<=1000000000000&&currencies.includes(x.currency)&&validDate(x.date)&&typeof (x.note??'')==='string'&&(x.note??'').length<=120;
const validTask=x=>x&&typeof x.id==='string'&&x.id.length>0&&x.id.length<=100&&typeof x.title==='string'&&x.title.trim().length>0&&x.title.length<=100&&validDate(x.date)&&typeof x.done==='boolean'&&['Normal','High','Urgent'].includes(x.priority);
try{
 const saved=JSON.parse(localStorage.getItem(STORE)||'null');
 if(saved&&typeof saved==='object'&&!Array.isArray(saved)){
  if(Array.isArray(saved.entries))data.entries=saved.entries.filter(validEntry).slice(0,5000);
  if(Array.isArray(saved.tasks))data.tasks=saved.tasks.filter(validTask).slice(0,5000);
  if(saved.checks&&typeof saved.checks==='object'&&!Array.isArray(saved.checks)){
   data.checks=Object.fromEntries(Object.entries(saved.checks).filter(([k,v])=>/^(0|[1-9]|1[0-9]|2[01])$/.test(k)&&typeof v==='boolean'));
  }
 }
}catch{}
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(data));return true;}catch{alert('Could not save in this browser. Storage may be full or disabled.');return false;}};
const money=(n,c)=>{try{return new Intl.NumberFormat(undefined,{style:'currency',currency:c}).format(n);}catch{return n.toFixed(2)+' '+c;}};
const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const uid=()=>globalThis.crypto?.randomUUID?.()||('id-'+Date.now()+'-'+Math.random().toString(36).slice(2));
$('entryDate').value=today();$('taskDate').value=today();
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function totals(){const currencies=[...new Set(data.entries.map(x=>x.currency))];return currencies.map(c=>({currency:c,income:data.entries.filter(x=>x.type==='income'&&x.currency===c).reduce((a,x)=>a+x.amount,0),expense:data.entries.filter(x=>x.type==='expense'&&x.currency===c).reduce((a,x)=>a+x.amount,0)}));}
function renderFinance(){
 const t=totals(),fmt=key=>t.length?t.map(x=>money(x[key],x.currency)).join(' · '):'0.00';
 $('sumIncome').textContent=fmt('income');$('sumExpense').textContent=fmt('expense');
 $('sumNet').textContent=t.length?t.map(x=>money(x.income-x.expense,x.currency)).join(' · '):'0.00';
 const rows=data.entries.slice().sort((a,b)=>b.date.localeCompare(a.date));
 $('financeRows').innerHTML=rows.length?rows.map(x=>'<tr><td>'+escapeHtml(x.date)+'</td><td>'+escapeHtml(x.type)+'</td><td>'+escapeHtml(x.category)+(x.note?' / '+escapeHtml(x.note):'')+'</td><td>'+escapeHtml(money(x.amount,x.currency))+'</td><td><button type="button" data-delete-entry="'+escapeHtml(x.id)+'" aria-label="Delete record">Delete</button></td></tr>').join(''):'<tr><td colspan="5">No records yet.</td></tr>';
}
function renderTasks(){const sorted=data.tasks.slice().sort((a,b)=>a.date.localeCompare(b.date));$('taskRows').innerHTML=sorted.length?sorted.map(t=>'<div class="check"><input type="checkbox" data-task-done="'+escapeHtml(t.id)+'" aria-label="Mark task done: '+escapeHtml(t.title)+'" '+(t.done?'checked':'')+'><div style="flex:1"><strong>'+escapeHtml(t.title)+'</strong><div class="muted">'+escapeHtml(t.date)+' · '+escapeHtml(t.priority)+(t.done?' · Completed':'')+'</div></div><button class="btn" data-task-delete="'+escapeHtml(t.id)+'" aria-label="Delete task: '+escapeHtml(t.title)+'">Delete</button></div>').join(''):'<p class="muted">No tasks added.</p>';$('overviewTasks').innerHTML=sorted.slice(0,5).map(t=>'<div class="status">'+(t.done?'✓ ':'○ ')+escapeHtml(t.title)+' <small>('+escapeHtml(t.date)+')</small></div>').join('')||'<p class="muted">No tasks added.</p>';}
function renderChecks(){
 $('launchChecks').innerHTML=CHECKS.map((x,i)=>'<label class="check"><input type="checkbox" data-check="'+i+'" '+(data.checks[i]?'checked':'')+'><span>'+escapeHtml(x)+'</span></label>').join('');
 const complete=CHECKS.filter((_,i)=>data.checks[i]===true).length,percent=Math.round(complete/CHECKS.length*100);
 $('launchProgress').textContent=percent+'%';$('launchProgressBar').value=percent;$('launchProgressDetail').textContent=complete+' of '+CHECKS.length+' checks verified';
}
$('financeForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('entryAmount').value),date=$('entryDate').value,note=$('entryNote').value.trim();if(!Number.isFinite(amount)||amount<=0||amount>1000000000000||!validDate(date)||note.length>120){alert('Enter a valid amount, date and note.');return;}if(data.entries.length>=5000){alert('The local finance register is limited to 5,000 records. Export a backup before adding more.');return;}data.entries.push({id:uid(),type:$('entryType').value,category:$('entryCategory').value,amount,currency:$('entryCurrency').value,date,note});if(!save()){data.entries.pop();return;}renderFinance();e.target.reset();$('entryDate').value=today();});
$('financeRows').addEventListener('click',e=>{const b=e.target.closest('[data-delete-entry]');if(b&&confirm('Delete this record?')){const previous=data.entries;data.entries=data.entries.filter(x=>x.id!==b.dataset.deleteEntry);if(save())renderFinance();else data.entries=previous;}});
$('taskForm').addEventListener('submit',e=>{e.preventDefault();const title=$('taskTitle').value.trim(),date=$('taskDate').value;if(!title||title.length>100||!validDate(date)){alert('Enter a valid task title and date.');return;}if(data.tasks.length>=5000){alert('The local task list is limited to 5,000 items.');return;}data.tasks.push({id:uid(),title,date,priority:$('taskPriority').value,done:false});if(!save()){data.tasks.pop();return;}renderTasks();e.target.reset();$('taskDate').value=today();});
$('taskRows').addEventListener('change',e=>{const id=e.target.dataset.taskDone;if(id){const t=data.tasks.find(x=>x.id===id);if(t){const previous=t.done;t.done=e.target.checked;if(save())renderTasks();else{t.done=previous;e.target.checked=previous;}}}});
$('taskRows').addEventListener('click',e=>{const b=e.target.closest('[data-task-delete]');if(b){const previous=data.tasks;data.tasks=data.tasks.filter(t=>t.id!==b.dataset.taskDelete);if(save())renderTasks();else data.tasks=previous;}});
$('launchChecks').addEventListener('change',e=>{const i=e.target.dataset.check;if(i!==undefined){const previous=data.checks[i];data.checks[i]=e.target.checked;if(save())renderChecks();else{if(previous===undefined)delete data.checks[i];else data.checks[i]=previous;renderChecks();}}});
$('resetChecks').addEventListener('click',()=>{if(confirm('Reset all launch checklist items?')){const previous=data.checks;data.checks={};if(save())renderChecks();else{data.checks=previous;renderChecks();}}});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));}));
$('runHealth').addEventListener('click',async()=>{const paths=['/','/assets/app.js','/sw.js','/site.webmanifest'];$('fileHealth').textContent='Checking…';const results=await Promise.all(paths.map(async p=>{try{const r=await fetch(p,{method:'HEAD',cache:'no-store'});return {p,ok:r.ok,status:r.status};}catch{return {p,ok:false,status:'Network error'};}}));$('fileHealth').innerHTML=results.map(x=>'<div class="status">'+escapeHtml(x.p)+' — <strong class="'+(x.ok?'good':'bad')+'">'+(x.ok?'Available':'Check failed ('+escapeHtml(x.status)+')')+'</strong></div>').join('');});
function download(name,content,type){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),30000);}
$('exportFinance').addEventListener('click',()=>{const rows=[['date','type','category','amount','currency','note'],...data.entries.map(x=>[x.date,x.type,x.category,x.amount,x.currency,x.note])];const cell=v=>{let s=String(v??'');if(/^[\s\u0000-\u001f]*[=+@-]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';};const csv=rows.map(r=>r.map(cell).join(',')).join('\r\n');download('ssg-smart-hub-finance.csv',csv,'text/csv');});
$('backupData').addEventListener('click',()=>download('ssg-smart-hub-owner-backup.json',JSON.stringify(data,null,2),'application/json'));
$('restoreData').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>5*1024*1024)throw Error();const v=JSON.parse(await f.text());if(!v||!Array.isArray(v.entries)||!Array.isArray(v.tasks)||!v.checks||typeof v.checks!=='object'||Array.isArray(v.checks)||v.entries.length>5000||v.tasks.length>5000)throw Error();const validDate=s=>{if(typeof s!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(s))return false;const d=new Date(s+'T00:00:00Z');return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===s;};const currencies=['AED','USD','EUR','GBP','INR','PKR'];const validEntries=v.entries.every(x=>x&&typeof x.id==='string'&&x.id.length<=100&&['income','expense'].includes(x.type)&&typeof x.category==='string'&&x.category.length<=60&&Number.isFinite(x.amount)&&x.amount>0&&x.amount<=1000000000000&&currencies.includes(x.currency)&&validDate(x.date)&&typeof (x.note??'')==='string'&&(x.note??'').length<=120);const validTasks=v.tasks.every(x=>x&&typeof x.id==='string'&&x.id.length<=100&&typeof x.title==='string'&&x.title.trim().length>0&&x.title.length<=100&&validDate(x.date)&&typeof x.done==='boolean'&&['Normal','High','Urgent'].includes(x.priority));const validChecks=Object.entries(v.checks).every(([k,val])=>/^(0|[1-9]|1[0-9]|2[01])$/.test(k)&&typeof val==='boolean');if(!validEntries||!validTasks||!validChecks)throw Error();if(!confirm('Replace the current local dashboard data with this backup?'))return;const previous=data;data={entries:v.entries,tasks:v.tasks,checks:v.checks};if(save()){renderFinance();renderTasks();renderChecks();}else{data=previous;renderFinance();renderTasks();renderChecks();}}catch{alert('This backup file is not valid or contains unsupported records.');}e.target.value='';});
renderFinance();renderTasks();renderChecks();
})();