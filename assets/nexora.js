(() => {
'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const download=(name,text)=>{const u=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),30000);};
const root=document.querySelector('#page-home .shell');
if(!root||$('nexora-expansion'))return;
const s=document.createElement('section');s.id='nexora-expansion';s.className='section';
s.innerHTML='<div class="section-head"><div><div class="eyebrow">CREATOR & BUSINESS STUDIO</div><h2>More ways to create, plan and grow</h2><div class="muted">Practical tools that work in your browser. No account required.</div></div></div>'+
'<div class="tool-grid" id="nx-grid">'+
'<div class="tool-card" role="button" tabindex="0" data-nx="creator"><div class="tool-icon">✦</div><h3>Social Creator Studio</h3><p>Captions, hashtags, hooks, bios and video ideas.</p></div>'+
'<div class="tool-card" role="button" tabindex="0" data-nx="planner"><div class="tool-icon">▦</div><h3>Content Planner</h3><p>Build a practical 7-day posting plan.</p></div>'+
'<div class="tool-card" role="button" tabindex="0" data-nx="business"><div class="tool-icon">▣</div><h3>Small Business Writer</h3><p>Product descriptions and promotional drafts.</p></div>'+
'<div class="tool-card" role="button" tabindex="0" data-nx="resume"><div class="tool-icon">▤</div><h3>Resume Draft Builder</h3><p>Create an editable first draft for job applications.</p></div>'+
'<div class="tool-card" role="button" tabindex="0" data-nx="ideas"><div class="tool-icon">✧</div><h3>Idea Generator</h3><p>Generate useful content angles and prompts.</p></div>'+
'<div class="tool-card" role="button" tabindex="0" data-nx="explore"><div class="tool-icon">⌕</div><h3>Explore Hub</h3><p>Shopping, learning, jobs, travel and useful resources.</p></div></div>'+
'<section class="tool-view" id="nx-creator"><div class="tool-title"><h2>Social Creator Studio</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panels"><div class="panel"><h3>Create content</h3><label class="field-label">Platform</label><select class="field" id="nx-platform"><option>Instagram</option><option>Facebook</option><option>TikTok</option><option>YouTube</option><option>WhatsApp</option><option>LinkedIn</option></select><label class="field-label">Tone</label><select class="field" id="nx-tone"><option>Friendly</option><option>Professional</option><option>Funny</option><option>Inspirational</option><option>Promotional</option></select><label class="field-label">Topic / product</label><input class="field" id="nx-topic" maxlength="180" placeholder="e.g. home bakery"><button class="btn small" id="nx-generate">Generate content</button><div class="result" id="nx-result" aria-live="polite">Template-based suggestions, not AI-generated facts.</div><button class="btn small" id="nx-copy">Copy</button> <button class="btn small" id="nx-download">Download</button></div><div class="panel"><h3>Profile bio ideas</h3><input class="field" id="nx-name" placeholder="Name or brand" maxlength="100"><input class="field" id="nx-niche" placeholder="What you do" maxlength="150"><button class="btn small" id="nx-bio">Create bio ideas</button><div class="result" id="nx-bio-result"></div></div></div></section>'+
'<section class="tool-view" id="nx-planner"><div class="tool-title"><h2>7-Day Content Planner</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-plan-topic" placeholder="Your topic or business"><button class="btn small" id="nx-plan">Build plan</button><div class="result" id="nx-plan-result"></div><button class="btn small" id="nx-plan-download">Download plan</button></div></section>'+
'<section class="tool-view" id="nx-business"><div class="tool-title"><h2>Small Business Writer</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-product" placeholder="Product or service"><input class="field" id="nx-benefit" placeholder="Main customer benefit"><select class="field" id="nx-business-type"><option>Product description</option><option>Promotional post</option><option>Customer thank-you</option><option>Polite delay response</option></select><button class="btn small" id="nx-business-generate">Create draft</button><div class="result" id="nx-business-result"></div><button class="btn small" id="nx-business-copy">Copy draft</button></div></section>'+
'<section class="tool-view" id="nx-resume"><div class="tool-title"><h2>Resume Draft Builder</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-cv-name" placeholder="Full name"><input class="field" id="nx-cv-role" placeholder="Target role"><input class="field" id="nx-cv-skills" placeholder="Skills (comma separated)"><textarea class="field" id="nx-cv-experience" rows="4" placeholder="Accurate experience and education details"></textarea><button class="btn small" id="nx-cv-build">Build resume draft</button><div class="result" id="nx-cv-result"></div><button class="btn small" id="nx-cv-download">Download draft</button><p class="notice">Review every detail. This tool does not invent qualifications or guarantee employment.</p></div></section>'+
'<section class="tool-view" id="nx-ideas"><div class="tool-title"><h2>Idea Generator</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-idea-topic" placeholder="Topic or audience"><button class="btn small" id="nx-ideas-generate">Generate ideas</button><div class="result" id="nx-ideas-result"></div></div></section>'+
'<section class="tool-view" id="nx-explore"><div class="tool-title"><h2>Explore Hub</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panels"><div class="panel"><h3>Shopping & deals</h3><p class="muted">Planned product discovery and clearly disclosed affiliate offers. No live prices or partner links are claimed yet.</p></div><div class="panel"><h3>Learning & jobs</h3><p class="muted">Planned verified learning and job-resource directory with source and update dates.</p></div><div class="panel"><h3>Travel & business</h3><p class="muted">Planned provider directory, added only when reliable current information is available.</p></div><div class="panel"><h3>Agriculture & discovery</h3><p class="muted">Planned regional guides based on reliable sources.</p></div></div></section>';
root.appendChild(s);
let output='';
const val=id=>$(id)?.value?.trim()||'';
const show=(id,v)=>{if($(id))$(id).textContent=v;};
function open(n){s.querySelectorAll('.tool-view').forEach(v=>v.classList.toggle('active',v.id==='nx-'+n));$('nx-'+n)?.scrollIntoView({behavior:'smooth',block:'start'});}
s.querySelectorAll('[data-nx]').forEach(c=>{const go=()=>open(c.dataset.nx);c.addEventListener('click',go);c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go();}});});
s.querySelectorAll('[data-nx-close]').forEach(b=>b.addEventListener('click',()=>b.closest('.tool-view')?.classList.remove('active')));
const templates={
Friendly:['A little inspiration for {x} ✨','Let’s make progress together with {x}.','Small steps, meaningful results: {x}.'],
Professional:['Discover a practical approach to {x}.','Focused on quality, clarity and value: {x}.','Here is what to know about {x}.'],
Funny:['We have a serious case of loving {x}. 😄','Plot twist: {x} makes the day better.','Warning: {x} may cause happy customers.'],
Inspirational:['Start where you are and grow with {x}.','Your next big idea can begin with {x}.','Keep learning, keep creating: {x}.'],
Promotional:['Looking for a better way to enjoy {x}? Explore what we offer.','A fresh choice for anyone interested in {x}. Message us to learn more.','Discover the value of {x}. Availability and terms may apply.']};
$('nx-generate').addEventListener('click',()=>{const x=val('nx-topic');if(!x){show('nx-result','Enter a topic first.');return;}const p=val('nx-platform'),a=templates[val('nx-tone')]||templates.Friendly;const words=x.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,'').trim().split(/\s+/).filter(Boolean);const tag=words.join('');output=p+' content ideas for '+x+'\n\n'+a.map(t=>t.replaceAll('{x}',x)).join('\n\n')+'\n\nHook: Have you ever wondered how '+x+' could make a difference?\n\nHashtags: #'+tag+' #'+tag+'Tips #'+tag+'Ideas #CreativeContent';show('nx-result',output);});
$('nx-copy').addEventListener('click',async()=>{if(output)try{await navigator.clipboard.writeText(output);show('nx-result',output+'\n\nCopied.');}catch{show('nx-result',output+'\n\nClipboard unavailable.');}});
$('nx-download').addEventListener('click',()=>{if(output)download('social-content-drafts.txt',output);});
$('nx-bio').addEventListener('click',()=>{const n=val('nx-name'),x=val('nx-niche');show('nx-bio-result',!n||!x?'Enter both fields.':n+' | '+x+'. Sharing useful ideas, updates and inspiration.\n\n'+n+' — helping people discover more about '+x+'.');});
$('nx-plan').addEventListener('click',()=>{const x=val('nx-plan-topic');if(!x){show('nx-plan-result','Enter a topic first.');return;}output=['Monday — Helpful tip','Tuesday — Behind the scenes','Wednesday — Answer a common question','Thursday — Product or service spotlight','Friday — Short video demonstration','Saturday — Community question','Sunday — Weekly recap'].map((d,i)=>d+'\nTopic: '+x+'\nFormat: '+['Carousel or text post','Photo or short clip','FAQ post','Product photo or demo','Short-form video','Question or testimonial with permission','Story or recap'][i]).join('\n\n');show('nx-plan-result',output);});
$('nx-plan-download').addEventListener('click',()=>{if(output)download('7-day-content-plan.txt',output);});
$('nx-business-generate').addEventListener('click',()=>{const p=val('nx-product'),b=val('nx-benefit'),t=val('nx-business-type');if(!p||!b){show('nx-business-result','Enter the product and its main benefit.');return;}output=t==='Product description'?p+'\n\nDesigned for people who want '+b+'. Contact us for details, availability and current pricing.':t==='Promotional post'?'Discover '+p+'.\n\nThe key benefit: '+b+'.\n\nMessage us to learn more. Availability and terms may apply.':t==='Customer thank-you'?'Thank you for choosing '+p+'. We appreciate your support.':'Thank you for your patience. We are checking the details and will share an update as soon as possible.';show('nx-business-result',output);});
$('nx-business-copy').addEventListener('click',async()=>{if(output)try{await navigator.clipboard.writeText(output);}catch{}});
$('nx-cv-build').addEventListener('click',()=>{const n=val('nx-cv-name'),r=val('nx-cv-role'),k=val('nx-cv-skills'),e=val('nx-cv-experience');if(!n||!r||!k||!e){show('nx-cv-result','Complete all fields using accurate information.');return;}output=n+'\nTarget role: '+r+'\n\nPROFESSIONAL SUMMARY\nApplicant seeking a '+r+' opportunity. Add a short summary based on your real experience.\n\nKEY SKILLS\n'+k+'\n\nEXPERIENCE / EDUCATION\n'+e+'\n\nREFERENCES\nAvailable upon request.';show('nx-cv-result',output);});
$('nx-cv-download').addEventListener('click',()=>{if(output)download('resume-draft.txt',output);});
$('nx-ideas-generate').addEventListener('click',()=>{const x=val('nx-idea-topic');if(!x){show('nx-ideas-result','Enter a topic first.');return;}output=['5 beginner mistakes about '+x+' and how to avoid them','A simple checklist for getting started with '+x,'Myth vs fact: what people misunderstand about '+x,'A step-by-step guide to '+x,'Three questions to ask before choosing '+x,'A personal story or lesson about '+x,'Compare two approaches to '+x,'Answer a frequently asked question about '+x].map((v,i)=>(i+1)+'. '+v).join('\n');show('nx-ideas-result',output);});

/* NEXORA expansion visual system — scoped to this module. */
if(!document.getElementById('nexora-design-system')){
 const style=document.createElement('style');
 style.id='nexora-design-system';
 style.textContent=`
 #nexora-expansion{margin:clamp(28px,5vw,64px) auto;padding:clamp(18px,3vw,30px);border:1px solid rgba(105,154,205,.22);border-radius:24px;background:linear-gradient(135deg,rgba(16,38,68,.96),rgba(22,25,57,.94));box-shadow:0 22px 70px rgba(0,0,0,.2)}
 #nexora-expansion .section-head{margin-bottom:22px}
 #nexora-expansion .eyebrow{color:#70e4ee;letter-spacing:.16em;font-weight:800}
 #nexora-expansion h2{letter-spacing:-.025em}
 #nexora-expansion #nx-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr));gap:14px}
 #nexora-expansion .tool-card{position:relative;min-height:158px;padding:20px;border:1px solid rgba(130,175,220,.2);border-radius:18px;background:linear-gradient(145deg,rgba(35,61,96,.8),rgba(17,31,57,.95));transition:transform .18s ease,border-color .18s ease,box-shadow .18s ease;cursor:pointer}
 #nexora-expansion .tool-card:hover,#nexora-expansion .tool-card:focus-visible{transform:translateY(-3px);border-color:#59dce9;box-shadow:0 12px 30px rgba(0,0,0,.22);outline:2px solid transparent}
 #nexora-expansion .tool-icon{display:grid;place-items:center;width:42px;height:42px;margin-bottom:13px;border-radius:13px;background:rgba(88,218,230,.13);color:#79edf2;font-size:24px}
 #nexora-expansion .tool-card h3{margin:0 0 7px;font-size:1.05rem}
 #nexora-expansion .tool-card p{margin:0;color:#b8c8dc;font-size:.9rem;line-height:1.55}
 #nexora-expansion .tool-view{display:none;margin-top:20px;padding:clamp(14px,2.5vw,22px);border:1px solid rgba(130,175,220,.2);border-radius:18px;background:rgba(6,17,34,.58)}
 #nexora-expansion .tool-view.active{display:block}
 #nexora-expansion .tool-title{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:16px}
 #nexora-expansion .tool-title h2{margin:0}
 #nexora-expansion .panels{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:14px}
 #nexora-expansion .panel{min-width:0;padding:17px;border:1px solid rgba(130,175,220,.18);border-radius:15px;background:rgba(20,39,66,.72)}
 #nexora-expansion .field{width:100%;max-width:100%;margin:7px 0 12px}
 #nexora-expansion .result{overflow-wrap:anywhere;white-space:pre-wrap;min-height:54px}
 #nexora-expansion .notice{color:#b8c8dc;font-size:.86rem}
 #nexora-expansion .close{border:1px solid rgba(130,175,220,.3);border-radius:999px;padding:8px 13px;background:rgba(255,255,255,.06);color:inherit;cursor:pointer}
 @media(max-width:560px){#nexora-expansion{border-radius:17px;padding:15px}#nexora-expansion .tool-card{min-height:132px;padding:16px}}
 @media(prefers-reduced-motion:reduce){#nexora-expansion *{scroll-behavior:auto!important;transition:none!important}}
 `;
 document.head.appendChild(style);
}

console.info('NEXORA browser-side expansion loaded.');
})();