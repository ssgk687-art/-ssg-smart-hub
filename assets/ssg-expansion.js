(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const download = (name, value) => {
  const url = URL.createObjectURL(new Blob([value], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href=url; link.download=name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
const home = document.querySelector('#page-home .shell');
const hero = home?.querySelector('.hero');
if (!home || !hero || $('ssgHub-dashboard')) return;

const dashboard = document.createElement('section');
dashboard.id = 'ssgHub-dashboard';
dashboard.className = 'ssgHub-dashboard';
dashboard.innerHTML = `
  <div class="ssgHub-intro"><div><span class="ssgHub-kicker">SSG SMART HUB · GLOBAL PLATFORM</span><h2>Everything useful, in one place.</h2><p>Create, work, learn, explore and get everyday tasks done — wherever you are.</p></div><span class="ssgHub-free">FREE TO USE</span></div>
  <div class="ssgHub-feature-grid" aria-label="Main sections">
    <button class="ssgHub-feature creator" data-open-nx="creator"><span class="ssgHub-icon">✦</span><span class="ssgHub-label">CREATE & SHARE</span><strong>Create content with ease</strong><small>Useful creator tools and content support</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature business" data-open-nx="business"><span class="ssgHub-icon">▥</span><span class="ssgHub-label">WORK & BUSINESS</span><strong>Build your next step</strong><small>Practical small-business and work resources</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature learn" data-open-tool="learning"><span class="ssgHub-icon">▣</span><span class="ssgHub-label">LEARN & GROW</span><strong>Build useful skills</strong><small>Learning resources, CV and interview guidance</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature explore" data-open-nx="explore"><span class="ssgHub-icon">⌖</span><span class="ssgHub-label">WORLD & EVERYDAY LIFE</span><strong>Discover more of the world</strong><small>Country, travel, food, agriculture and daily knowledge</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature smart" data-open-tools="true"><span class="ssgHub-icon">▧</span><span class="ssgHub-label">ESSENTIAL TOOLS</span><strong>Get everyday tasks done</strong><small>Image, PDF, QR, text, color and web utilities</small><span class="ssgHub-arrow">Browse tools ↓</span></button>
  </div>
  <div class="ssgHub-channels" id="ssgHub-channels"><div><span class="ssgHub-kicker">FOLLOW SSG SMART HUB</span><h3>Our Channels</h3><p>Official social links will appear here after each channel is verified.</p></div><span class="ssgHub-channel-note">Official links coming soon</span></div>
`;
hero.insertAdjacentElement('afterend', dashboard);

const categorySection = home.querySelector('#toolGrid')?.closest('.section');
if (categorySection) {
  const toolsLibrary = document.createElement('details');
  toolsLibrary.className = 'ssgHub-tools-details';
  toolsLibrary.id = 'ssgHub-tools-library';
  toolsLibrary.innerHTML = '<summary>Open the full Essential Tools library</summary>';
  dashboard.insertAdjacentElement('afterend', toolsLibrary);
  toolsLibrary.appendChild(categorySection);
}
if (categorySection) {
  const heading = categorySection.querySelector('.section-head h2');
  if (heading) heading.textContent = 'All smart tools';
  const eyebrow = categorySection.querySelector('.eyebrow');
  if (eyebrow) eyebrow.textContent = 'TOOLS LIBRARY';
  const description = categorySection.querySelector('.muted');
  if (description) description.textContent = 'Browse all eight practical tool categories.';
}

const oldExpansion = document.createElement('section');
oldExpansion.id = 'ssgHub-workspace';
oldExpansion.className = 'section ssgHub-workspace';
oldExpansion.innerHTML = `
  <div class="section-head"><div><div class="ssgHub-kicker">CREATE · PLAN · GROW</div><h2>Creator & business workspace</h2><div class="muted">Useful browser-based helpers. No account required.</div></div></div>
  <div class="tool-grid" id="nx-grid">
    <div class="tool-card" role="button" tabindex="0" data-nx="creator"><div class="tool-icon">✦</div><h3>Social Creator Studio</h3><p>Captions, hashtags, hooks and platform ideas.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="planner"><div class="tool-icon">▦</div><h3>7-Day Content Planner</h3><p>Build a practical weekly posting plan.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="business"><div class="tool-icon">▣</div><h3>Small Business Writer</h3><p>Product descriptions and promotional drafts.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="resume"><div class="tool-icon">▤</div><h3>Resume Draft Builder</h3><p>Create an editable first draft from your details.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="ideas"><div class="tool-icon">✧</div><h3>Idea Generator</h3><p>Generate useful content angles and prompts.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="explore"><div class="tool-icon">⌕</div><h3>Explore & Resources</h3><p>Shopping, learning, jobs, travel and useful guides.</p></div>
  </div>
  <section class="tool-view" id="nx-creator"><div class="tool-title"><h2>Social Creator Studio</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panels"><div class="panel"><h3>Create content</h3><label class="field-label">Platform</label><select class="field" id="nx-platform"><option>Instagram</option><option>Facebook</option><option>TikTok</option><option>YouTube</option><option>WhatsApp</option><option>LinkedIn</option></select><label class="field-label">Tone</label><select class="field" id="nx-tone"><option>Friendly</option><option>Professional</option><option>Funny</option><option>Inspirational</option><option>Promotional</option></select><label class="field-label">Topic / product</label><input class="field" id="nx-topic" maxlength="180" placeholder="e.g. home bakery"><button class="btn small" id="nx-generate">Generate content</button><div class="result" id="nx-result" aria-live="polite">Template-based suggestions, not AI-generated facts.</div><button class="btn small" id="nx-copy">Copy</button> <button class="btn small" id="nx-download">Download</button></div><div class="panel"><h3>Profile bio ideas</h3><input class="field" id="nx-name" placeholder="Name or brand" maxlength="100"><input class="field" id="nx-niche" placeholder="What you do" maxlength="150"><button class="btn small" id="nx-bio">Create bio ideas</button><div class="result" id="nx-bio-result"></div></div></div></section>
  <section class="tool-view" id="nx-planner"><div class="tool-title"><h2>7-Day Content Planner</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-plan-topic" placeholder="Your topic or business"><button class="btn small" id="nx-plan">Build plan</button><div class="result" id="nx-plan-result"></div><button class="btn small" id="nx-plan-download">Download plan</button></div></section>
  <section class="tool-view" id="nx-business"><div class="tool-title"><h2>Small Business Writer</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-product" placeholder="Product or service"><input class="field" id="nx-benefit" placeholder="Main customer benefit"><select class="field" id="nx-business-type"><option>Product description</option><option>Promotional post</option><option>Customer thank-you</option><option>Polite delay response</option></select><button class="btn small" id="nx-business-generate">Create draft</button><div class="result" id="nx-business-result"></div><button class="btn small" id="nx-business-copy">Copy draft</button></div></section>
  <section class="tool-view" id="nx-resume"><div class="tool-title"><h2>Resume Draft Builder</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-cv-name" placeholder="Full name"><input class="field" id="nx-cv-role" placeholder="Target role"><input class="field" id="nx-cv-skills" placeholder="Skills (comma separated)"><textarea class="field" id="nx-cv-experience" rows="4" placeholder="Accurate experience and education details"></textarea><button class="btn small" id="nx-cv-build">Build resume draft</button><div class="result" id="nx-cv-result"></div><button class="btn small" id="nx-cv-download">Download draft</button><p class="notice">Review every detail. This tool does not invent qualifications or guarantee employment.</p></div></section>
  <section class="tool-view" id="nx-ideas"><div class="tool-title"><h2>Idea Generator</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-idea-topic" placeholder="Topic or audience"><button class="btn small" id="nx-ideas-generate">Generate ideas</button><div class="result" id="nx-ideas-result"></div></div></section>
  <section class="tool-view" id="nx-explore"><div class="tool-title"><h2>Explore & Resources</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panels"><div class="panel"><h3>Shopping & deals</h3><p class="muted">Partner offers will be added only after verification and clear affiliate disclosure. No live prices are shown.</p></div><div class="panel"><h3>Learning & jobs</h3><p class="muted">Curated resources are planned. Job availability will not be claimed without a current source.</p></div><div class="panel"><h3>Travel & food</h3><p class="muted">Guides and partner information will be published only when checked and dated.</p></div><div class="panel"><h3>Agriculture & discovery</h3><p class="muted">Regional information requires trusted sources and regular review.</p></div></div></section>`;
(dashboard.nextElementSibling?.id === 'ssgHub-tools-library' ? dashboard.nextElementSibling : dashboard).insertAdjacentElement('afterend', oldExpansion);

let latestOutput = '';
const value = id => $(id)?.value?.trim() || '';
const show = (id, text) => { if ($(id)) $(id).textContent = text; };
function openNx(name) {
  oldExpansion.querySelectorAll('.tool-view').forEach(view => view.classList.toggle('active', view.id === 'nx-' + name));
  $('nx-' + name)?.scrollIntoView({behavior:'smooth',block:'start'});
}
function openTool(name) {
  const library = $('ssgHub-tools-library');
  if (library) library.open = true;
  if (typeof window.openTool === 'function') window.openTool(name);
  else {
    document.querySelectorAll('.tool-view').forEach(view => view.classList.toggle('active', view.id === 'tool-' + name));
    $('tool-' + name)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
}
dashboard.querySelectorAll('[data-open-nx]').forEach(button => button.addEventListener('click', () => {openNx(button.dataset.openNx); oldExpansion.scrollIntoView({behavior:'smooth',block:'start'});}));
dashboard.querySelectorAll('[data-open-tool]').forEach(button => button.addEventListener('click', () => openTool(button.dataset.openTool)));
dashboard.querySelector('[data-open-tools]')?.addEventListener('click', () => {
  const details=$('ssgHub-tools-library');
  if(details){details.open=true;details.scrollIntoView({behavior:'smooth',block:'start'});}
});
oldExpansion.querySelectorAll('[data-nx]').forEach(card => {
  const activate = () => openNx(card.dataset.nx);
  card.addEventListener('click', activate);
  card.addEventListener('keydown', event => {if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}});
});
oldExpansion.querySelectorAll('[data-nx-close]').forEach(button => button.addEventListener('click', () => button.closest('.tool-view')?.classList.remove('active')));

const templates = {
 Friendly:['A little inspiration for {x} ✨','Let’s make progress together with {x}.','Small steps, meaningful results: {x}.'],
 Professional:['Discover a practical approach to {x}.','Focused on quality, clarity and value: {x}.','Here is what to know about {x}.'],
 Funny:['We have a serious case of loving {x}. 😄','Plot twist: {x} makes the day better.','Warning: {x} may cause happy customers.'],
 Inspirational:['Start where you are and grow with {x}.','Your next big idea can begin with {x}.','Keep learning, keep creating: {x}.'],
 Promotional:['Looking for a better way to enjoy {x}? Explore what we offer.','A fresh choice for anyone interested in {x}. Message us to learn more.','Discover the value of {x}. Availability and terms may apply.']
};
$('nx-generate').addEventListener('click', () => {
 const topic=value('nx-topic'); if(!topic){show('nx-result','Enter a topic first.');return;}
 const tone=value('nx-tone'), platform=value('nx-platform'), words=topic.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,'').trim().split(/\s+/).filter(Boolean);
 latestOutput=platform+' content ideas for '+topic+'\n\n'+(templates[tone]||templates.Friendly).map(line=>line.replaceAll('{x}',topic)).join('\n\n')+'\n\nHook: Have you ever wondered how '+topic+' could make a difference?\n\nHashtags: #'+words.join('')+' #'+words.join('')+'Tips #'+words.join('')+'Ideas #CreativeContent';
 show('nx-result',latestOutput);
});
$('nx-copy').addEventListener('click',async()=>{if(latestOutput)try{await navigator.clipboard.writeText(latestOutput);show('nx-result',latestOutput+'\n\nCopied.');}catch{show('nx-result',latestOutput+'\n\nClipboard unavailable.');}});
$('nx-download').addEventListener('click',()=>{if(latestOutput)download('social-content-drafts.txt',latestOutput);});
$('nx-bio').addEventListener('click',()=>{const name=value('nx-name'),niche=value('nx-niche');show('nx-bio-result',!name||!niche?'Enter both fields.':name+' | '+niche+'. Sharing useful ideas, updates and inspiration.\n\n'+name+' — helping people discover more about '+niche+'.');});
$('nx-plan').addEventListener('click',()=>{const topic=value('nx-plan-topic');if(!topic){show('nx-plan-result','Enter a topic first.');return;}latestOutput=['Monday — Helpful tip','Tuesday — Behind the scenes','Wednesday — Answer a common question','Thursday — Product or service spotlight','Friday — Short video demonstration','Saturday — Community question','Sunday — Weekly recap'].map((day,i)=>day+'\nTopic: '+topic+'\nFormat: '+['Carousel or text post','Photo or short clip','FAQ post','Product photo or demo','Short-form video','Question or testimonial with permission','Story or recap'][i]).join('\n\n');show('nx-plan-result',latestOutput);});
$('nx-plan-download').addEventListener('click',()=>{if(latestOutput)download('7-day-content-plan.txt',latestOutput);});
$('nx-business-generate').addEventListener('click',()=>{const product=value('nx-product'),benefit=value('nx-benefit'),type=value('nx-business-type');if(!product||!benefit){show('nx-business-result','Enter the product and its main benefit.');return;}latestOutput=type==='Product description'?product+'\n\nDesigned for people who want '+benefit+'. Contact us for details, availability and current pricing.':type==='Promotional post'?'Discover '+product+'.\n\nThe key benefit: '+benefit+'.\n\nMessage us to learn more. Availability and terms may apply.':type==='Customer thank-you'?'Thank you for choosing '+product+'. We appreciate your support.':'Thank you for your patience. We are checking the details and will share an update as soon as possible.';show('nx-business-result',latestOutput);});
$('nx-business-copy').addEventListener('click',async()=>{if(latestOutput)try{await navigator.clipboard.writeText(latestOutput);}catch{}});
$('nx-cv-build').addEventListener('click',()=>{const name=value('nx-cv-name'),role=value('nx-cv-role'),skills=value('nx-cv-skills'),experience=value('nx-cv-experience');if(!name||!role||!skills||!experience){show('nx-cv-result','Complete all fields using accurate information.');return;}latestOutput=name+'\nTarget role: '+role+'\n\nPROFESSIONAL SUMMARY\nApplicant seeking a '+role+' opportunity. Add a short summary based on your real experience.\n\nKEY SKILLS\n'+skills+'\n\nEXPERIENCE / EDUCATION\n'+experience+'\n\nREFERENCES\nAvailable upon request.';show('nx-cv-result',latestOutput);});
$('nx-cv-download').addEventListener('click',()=>{if(latestOutput)download('resume-draft.txt',latestOutput);});
$('nx-ideas-generate').addEventListener('click',()=>{const topic=value('nx-idea-topic');if(!topic){show('nx-ideas-result','Enter a topic first.');return;}latestOutput=['5 beginner mistakes about '+topic+' and how to avoid them','A simple checklist for getting started with '+topic,'Myth vs fact: what people misunderstand about '+topic,'A step-by-step guide to '+topic,'Three questions to ask before choosing '+topic,'A personal story or lesson about '+topic,'Compare two approaches to '+topic,'Answer a frequently asked question about '+topic].map((line,i)=>(i+1)+'. '+line).join('\n');show('nx-ideas-result',latestOutput);});


/* Owner Control Center: deliberately not exposed until a real owner-authentication
   provider is configured. Front-end-only passwords are not an acceptable security boundary. */
const ownerCenter = document.createElement('section');
ownerCenter.id = 'ssgHub-owner-control-center';
ownerCenter.className = 'ssgHub-owner-center';
ownerCenter.hidden = true;
ownerCenter.innerHTML = `
  <header class="ssgHub-owner-header"><div><span class="ssgHub-kicker">PRIVATE ADMINISTRATION</span><h2>Owner Control Center</h2><p>Private reporting and management for the site owner</p></div><span class="ssgHub-owner-status">Authentication required</span></header>
  <nav class="ssgHub-owner-nav" aria-label="Owner dashboard sections">
    <button type="button" data-owner-tab="overview" aria-selected="true">Main Dashboard</button>
    <button type="button" data-owner-tab="analytics" aria-selected="false">Analytics</button>
    <button type="button" data-owner-tab="business" aria-selected="false">Business</button>
    <button type="button" data-owner-tab="skills" aria-selected="false">Skills</button>
    <button type="button" data-owner-tab="wallet" aria-selected="false">Owner Wallet 🔒</button>
  </nav>
  <section class="ssgHub-owner-panel" data-owner-panel="overview"><h3>Main Dashboard</h3><div class="ssgHub-owner-stats"><article><span>Total app views</span><strong>Not connected</strong></article><article><span>Today's views</span><strong>Not connected</strong></article><article><span>Tool uses</span><strong>Not connected</strong></article><article><span>Net income</span><strong>Not connected</strong></article></div><p class="ssgHub-owner-note">Live figures will appear only after verified analytics and revenue sources are connected.</p></section>
  <section class="ssgHub-owner-panel" data-owner-panel="analytics" hidden><h3>Analytics Dashboard</h3><div class="ssgHub-owner-stats"><article><span>Top countries</span><strong>Awaiting data</strong></article><article><span>Popular tools</span><strong>Awaiting data</strong></article><article><span>Device types</span><strong>Awaiting data</strong></article></div><div class="ssgHub-owner-periods"><span>Daily</span><span>Weekly</span><span>Monthly</span></div><p class="ssgHub-owner-note">Country rankings, daily/weekly/monthly views and separate tool-use counts require analytics integration. No sample or invented numbers are shown.</p></section>
  <section class="ssgHub-owner-panel" data-owner-panel="business" hidden><h3>Business Dashboard</h3><p>Business resources, verified partner programs, application status and performance reporting will be managed here.</p><p class="ssgHub-owner-note">No partner earnings or application status is assumed until connected and verified.</p></section>
  <section class="ssgHub-owner-panel" data-owner-panel="skills" hidden><h3>Skills Dashboard</h3><p>Manage learning topics, published lessons, resource quality checks and learner engagement reporting.</p><p class="ssgHub-owner-note">Learner analytics will appear only when a privacy-respecting measurement source is connected.</p></section>
  <section class="ssgHub-owner-panel" data-owner-panel="wallet" hidden><h3>Owner Wallet</h3><div class="ssgHub-wallet-lock"><strong>🔒 Wallet access is locked</strong><p>Secure owner authentication must be configured before income or financial records can be opened.</p></div><div class="ssgHub-owner-stats"><article><span>Affiliate income</span><strong>Not connected</strong></article><article><span>Ad revenue</span><strong>Not connected</strong></article><article><span>Sponsorship</span><strong>Not connected</strong></article><article><span>Tax & deductions</span><strong>Not connected</strong></article><article><span>Fees & expenses</span><strong>Not connected</strong></article><article><span>Net income</span><strong>Not connected</strong></article></div></section>
`;
oldExpansion.insertAdjacentElement('afterend', ownerCenter);
ownerCenter.querySelectorAll('[data-owner-tab]').forEach(button => button.addEventListener('click', () => {
  const tab=button.dataset.ownerTab;
  ownerCenter.querySelectorAll('[data-owner-tab]').forEach(item=>item.setAttribute('aria-selected',String(item===button)));
  ownerCenter.querySelectorAll('[data-owner-panel]').forEach(panel=>panel.hidden=panel.dataset.ownerPanel!==tab);
}));

if (!document.getElementById('ssgHub-style')) {
 const style=document.createElement('style'); style.id='ssgHub-style';
 style.textContent=`
 #ssgHub-channels{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:20px 0 0;padding:17px 20px;border:1px solid rgba(105,154,205,.22);border-radius:17px;background:linear-gradient(120deg,#10233b,#17213c)}#ssgHub-channels h3{margin:5px 0;font-size:1.2rem}#ssgHub-channels p{margin:0;color:#b8c8dc;font-size:.88rem}.ssgHub-channel-note{color:#9cebf0;font-size:.78rem;font-weight:800;border:1px solid #ffffff22;border-radius:999px;padding:8px 12px}
 .ssgHub-tools-details{margin:18px 0 24px;padding:14px 16px;border:1px solid #ffffff20;border-radius:14px;background:#ffffff08}.ssgHub-tools-details>summary{cursor:pointer;color:#9cebf0;font-weight:850}.ssgHub-tools-details[open]>summary{margin-bottom:14px}.ssgHub-tools-details>.section{margin:0}
 .ssgHub-owner-center{margin:30px auto;padding:24px;border:1px solid #ffffff22;border-radius:22px;background:linear-gradient(145deg,#101d34,#17233e);color:#eef5ff}.ssgHub-owner-center[hidden]{display:none!important}.ssgHub-owner-header{display:flex;justify-content:space-between;gap:16px;align-items:center}.ssgHub-owner-header h2{margin:6px 0}.ssgHub-owner-header p,.ssgHub-owner-note{color:#b8c8dc}.ssgHub-owner-status{font-size:.78rem;border:1px solid #d7a34b;color:#f3c978;border-radius:999px;padding:8px 12px;white-space:nowrap}.ssgHub-owner-nav{display:flex;gap:8px;flex-wrap:wrap;margin:22px 0}.ssgHub-owner-nav button{padding:10px 14px;border:1px solid #ffffff24;border-radius:10px;background:#ffffff0a;color:#eaf2ff;cursor:pointer}.ssgHub-owner-nav button[aria-selected=true]{background:#164d61;border-color:#66dce5;color:white}.ssgHub-owner-panel{padding:20px;border:1px solid #ffffff1c;border-radius:16px;background:#ffffff08}.ssgHub-owner-panel[hidden]{display:none}.ssgHub-owner-panel h3{margin-top:0}.ssgHub-owner-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.ssgHub-owner-stats article{padding:14px;border:1px solid #ffffff1c;border-radius:12px;background:#ffffff08}.ssgHub-owner-stats article span{display:block;color:#b8c8dc;font-size:.8rem}.ssgHub-owner-stats article strong{display:block;margin-top:9px;font-size:1rem}.ssgHub-owner-periods{display:flex;gap:8px;margin:15px 0}.ssgHub-owner-periods span{padding:7px 12px;border-radius:999px;background:#ffffff12;color:#bfeef0;font-size:.8rem}.ssgHub-wallet-lock{padding:15px;border:1px solid #d7a34b55;border-radius:12px;background:#5b431b33;margin-bottom:16px}.ssgHub-wallet-lock p{margin-bottom:0;color:#d9dce3}
 @media(max-width:650px){#ssgHub-channels,.ssgHub-owner-header{align-items:flex-start;flex-direction:column}.ssgHub-owner-center{padding:15px}.ssgHub-owner-stats{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-owner-nav button{flex:1 1 42%}}

 #ssgHub-dashboard{margin:28px auto 48px;padding:clamp(18px,3vw,30px);border:1px solid rgba(105,154,205,.22);border-radius:26px;background:linear-gradient(145deg,rgba(15,36,64,.98),rgba(20,24,53,.97));box-shadow:0 22px 70px rgba(0,0,0,.2)}
 .ssgHub-intro{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:22px}.ssgHub-kicker{color:#79e7ed;font-size:.72rem;font-weight:900;letter-spacing:.16em}.ssgHub-intro h2{margin:6px 0;font-size:clamp(25px,4vw,36px);letter-spacing:-.03em}.ssgHub-intro p{margin:0;color:#b8c8dc}.ssgHub-free{white-space:nowrap;border:1px solid #55e6a5;color:#7af0bb;border-radius:999px;padding:7px 12px;font-size:.72rem;font-weight:900}
 .ssgHub-feature-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ssgHub-feature{min-height:190px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:20px;border:1px solid rgba(150,180,220,.23);border-radius:19px;color:#f2f7ff;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s;background:linear-gradient(145deg,#203a60,#142642)}.ssgHub-feature:hover,.ssgHub-feature:focus-visible{transform:translateY(-3px);border-color:#8bdde8;box-shadow:0 14px 32px #0004;outline:2px solid transparent}.ssgHub-feature.creator{background:linear-gradient(140deg,#3b286c,#20284e)}.ssgHub-feature.smart{background:linear-gradient(140deg,#12526a,#17304e)}.ssgHub-feature.learn{background:linear-gradient(140deg,#27553f,#18364a)}.ssgHub-feature.shop{background:linear-gradient(140deg,#65431f,#302a43)}.ssgHub-feature.business{background:linear-gradient(140deg,#244c68,#25304d)}.ssgHub-feature.explore{background:linear-gradient(140deg,#4c315d,#23314e)}.ssgHub-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;background:#ffffff18;font-size:23px}.ssgHub-label{font-size:.68rem;font-weight:900;letter-spacing:.14em;color:#d5eaff}.ssgHub-feature strong{font-size:1.13rem;line-height:1.25}.ssgHub-feature small{font-size:.83rem;color:#d0d9e7;line-height:1.45}.ssgHub-arrow{margin-top:auto;font-size:.83rem;font-weight:800;color:#9cebf0}
 .ssgHub-popular{margin-top:28px;padding-top:22px;border-top:1px solid #ffffff20}.ssgHub-popular h3{margin:4px 0 14px;font-size:1.35rem}.ssgHub-quick-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px}.ssgHub-quick-grid button{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:13px 5px;border:1px solid #ffffff20;border-radius:13px;background:#ffffff0a;color:#9cebf0;font-size:1.25rem;cursor:pointer}.ssgHub-quick-grid button span{font-size:.72rem;color:#e7effa;text-align:center}.ssgHub-quick-grid button:hover,.ssgHub-quick-grid button:focus-visible{border-color:#8bdde8;background:#ffffff14;outline:2px solid transparent}
 .ssgHub-workspace{margin-top:30px;padding:25px;border-radius:22px;background:linear-gradient(145deg,#10233b,#111d34);border:1px solid #ffffff18}.ssgHub-workspace .tool-view{display:none}.ssgHub-workspace .tool-view.active{display:block}.ssgHub-workspace .tool-card:focus-visible{outline:2px solid #79e7ed;outline-offset:3px}
 @media(max-width:900px){.ssgHub-feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
 @media(max-width:560px){#ssgHub-dashboard{padding:15px;border-radius:18px;margin:18px auto 32px}.ssgHub-intro{align-items:flex-start;flex-direction:column}.ssgHub-feature-grid{grid-template-columns:1fr 1fr;gap:9px}.ssgHub-feature{min-height:176px;padding:14px}.ssgHub-feature strong{font-size:.98rem}.ssgHub-feature small{font-size:.76rem}.ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.ssgHub-quick-grid button{padding:11px 3px}.ssgHub-workspace{padding:14px}}
 @media(prefers-reduced-motion:reduce){#ssgHub-dashboard *{scroll-behavior:auto!important;transition:none!important}}
 `;
 document.head.appendChild(style);
}
console.info('SSG SMART HUB expansion module loaded.');
})();