(() => {
'use strict';
const $=id=>document.getElementById(id);
const STORE='ssg-smart-hub-owner-v1';
const CHECKS=[
'Choose and configure the final HTTPS custom domain',
'Protect /owner/* with Cloudflare Access for the owner identity',
'Verify the privacy policy matches actual hosting, analytics and advertising',
'Publish a real monitored support email address',
'Confirm About, Contact, Privacy, Terms, Disclaimer and Cookie Policy pages',
'Create and verify sitemap.xml and robots.txt',
'Add the final canonical URL and Open Graph URL',
'Connect Google Search Console and submit the sitemap',
'Enable Cloudflare Web Analytics (aggregate traffic only)',
'Run mobile, browser, accessibility and performance checks',
'Test every image, PDF, QR, text and download tool',
'Apply for AdSense only after the site and policies are ready',
'After approval, add the official AdSense code and update disclosures',
'Verify HTTPS, security headers, PWA and offline behavior'
];
let data={entries:[],tasks:[],checks:{}};
try{const saved=JSON.parse(localStorage.getItem(STORE)||'null');if(saved&&typeof saved==='object')data={...data,...saved};}catch{}
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(data));}catch{alert('Could not save in this browser. Storage may be full or disabled.');}};
const money=(n,c)=>new Intl.NumberFormat(undefined,{style:'currency',currency:c}).format(n);
const today=()=>new Date().toISOString().slice(0,10);
$('entryDate').value=today();$('taskDate').value=today();
function totals(){const currencies=[...new Set(data.entries.map(x=>x.currency))];let income=0,expense=0;for(const c of currencies){income+=data.entries.filter(x=>x.type==='income'&&x.currency===c).reduce((a,x)=>a+x.amount,0);expense+=data.entries.filter(x=>x.type==='expense'&&x.currency===c).reduce((a,x)=>a+x.amount,0);}return {income,expense,net:income-expense,currencies};}
function renderFinance(){const t=totals(),fmt=n=>t.currencies.length===1?money(n,t.currencies[0]):n.toFixed(2)+' (mixed currencies)';$('sumIncome').textContent=fmt(t.income);$('sumExpense').textContent=fmt(t.expense);$('sumNet').textContent=fmt(t.net);$('financeRows').innerHTML=data.entries.length?data.entries.slice().sort((a,b)=>b.date.localeCompare(a.date)).map(x=>'<tr><td>'+x.date+'</td><td>'+x.type+'</td><td>'+escapeHtml(x.category+' · '+(x.note||''))+'</td><td>'+money(x.amount,x.currency)+'</td><td><button data-delete-entry="'+x.id+'" aria-label="Delete record">Delete</button></td></tr>').join(''):'<tr><td colspan="5">No records yet.</td></tr>';}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function renderTasks(){const sorted=data.tasks.slice().sort((a,b)=>a.date.localeCompare(b.date));$('taskRows').innerHTML=sorted.length?sorted.map(t=>'<div class="check"><input type="checkbox" data-task-done="'+t.id+'" '+(t.done?'checked':'')+'><div style="flex:1"><strong>'+escapeHtml(t.title)+'</strong><div class="muted">'+t.date+' · '+t.priority+(t.done?' · Completed':'')+'</div></div><button class="btn" data-task-delete="'+t.id+'">Delete</button></div>').join(''):'<p class="muted">No tasks added.</p>';$('overviewTasks').innerHTML=sorted.slice(0,5).map(t=>'<div class="status">'+(t.done?'✓ ':'○ ')+escapeHtml(t.title)+' <small>('+t.date+')</small></div>').join('')||'<p class="muted">No upcoming tasks.</p>';}
function renderChecks(){$('launchChecks').innerHTML=CHECKS.map((x,i)=>'<label class="check"><input type="checkbox" data-check="'+i+'" '+(data.checks[i]?'checked':'')+'><span>'+escapeHtml(x)+'</span></label>').join('');}
$('financeForm').addEventListener('submit',e=>{e.preventDefault();const amount=Number($('entryAmount').value);if(!Number.isFinite(amount)||amount<=0)return;data.entries.push({id:crypto.randomUUID?crypto.randomUUID():String(Date.now()+Math.random()),type:$('entryType').value,category:$('entryCategory').value,amount,currency:$('entryCurrency').value,date:$('entryDate').value,note:$('entryNote').value.trim()});save();renderFinance();e.target.reset();$('entryDate').value=today();});
$('financeRows').addEventListener('click',e=>{const b=e.target.closest('[data-delete-entry]');if(b&&confirm('Delete this record?')){data.entries=data.entries.filter(x=>x.id!==b.dataset.deleteEntry);save();renderFinance();}});
$('taskForm').addEventListener('submit',e=>{e.preventDefault();data.tasks.push({id:String(Date.now()),title:$('taskTitle').value.trim(),date:$('taskDate').value,priority:$('taskPriority').value,done:false});save();renderTasks();e.target.reset();$('taskDate').value=today();});
$('taskRows').addEventListener('change',e=>{const id=e.target.dataset.taskDone;if(id){const t=data.tasks.find(x=>x.id===id);if(t)t.done=e.target.checked;save();renderTasks();}});
$('taskRows').addEventListener('click',e=>{const b=e.target.closest('[data-task-delete]');if(b){data.tasks=data.tasks.filter(t=>t.id!==b.dataset.taskDelete);save();renderTasks();}});
$('launchChecks').addEventListener('change',e=>{const i=e.target.dataset.check;if(i!==undefined){data.checks[i]=e.target.checked;save();}});
$('resetChecks').addEventListener('click',()=>{if(confirm('Reset all launch checklist items?')){data.checks={};save();renderChecks();}});
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('[data-tab]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('active',x.id===b.dataset.tab));}));
$('runHealth').addEventListener('click',async()=>{const paths=['/','/assets/app.js','/sw.js','/site.webmanifest'];$('fileHealth').textContent='Checking…';const results=await Promise.all(paths.map(async p=>{try{const r=await fetch(p,{method:'HEAD',cache:'no-store'});return {p,ok:r.ok,status:r.status};}catch{return {p,ok:false,status:'Network error'};}}));$('fileHealth').innerHTML=results.map(x=>'<div class="status">'+escapeHtml(x.p)+' — <strong class="'+(x.ok?'good':'bad')+'">'+(x.ok?'Available':'Check failed ('+x.status+')')+'</strong></div>').join('');});
function download(name,content,type){const a=document.createElement('a'),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);}
$('exportFinance').addEventListener('click',()=>{const rows=[['date','type','category','amount','currency','note'],...data.entries.map(x=>[x.date,x.type,x.category,x.amount,x.currency,x.note])];const csv=rows.map(r=>r.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(',')).join('\r\n');download('ssg-smart-hub-finance.csv',csv,'text/csv');});
$('backupData').addEventListener('click',()=>download('ssg-smart-hub-owner-backup.json',JSON.stringify(data,null,2),'application/json'));
$('restoreData').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{const v=JSON.parse(await f.text());if(!v||!Array.isArray(v.entries)||!Array.isArray(v.tasks)||typeof v.checks!=='object')throw Error();if(!confirm('Replace the current local dashboard data with this backup?'))return;data={entries:v.entries,tasks:v.tasks,checks:v.checks};save();renderFinance();renderTasks();renderChecks();}catch{alert('This backup file is not valid.');}e.target.value='';});
renderFinance();renderTasks();renderChecks();
})();