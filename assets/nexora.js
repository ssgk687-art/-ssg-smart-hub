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
if (!home || !hero || $('luxora-dashboard')) return;

const dashboard = document.createElement('section');
dashboard.id = 'luxora-dashboard';
dashboard.className = 'luxora-dashboard';
dashboard.innerHTML = `
  <div class="luxora-intro"><div><span class="luxora-kicker">ONE HUB · MANY POSSIBILITIES</span><h2>Your digital life, made simpler.</h2><p>Create, work, learn and get everyday tasks done in one place.</p></div><span class="luxora-free">FREE TO USE</span></div>
  <div class="luxora-feature-grid" aria-label="Main sections">
    <button class="luxora-feature creator" data-open-nx="creator"><span class="luxora-icon">✦</span><span class="luxora-label">CREATE STUDIO</span><strong>Make content that connects</strong><small>Captions, ideas, bios and creator planning</small><span class="luxora-arrow">Explore →</span></button>
    <button class="luxora-feature smart" data-open-tool="image"><span class="luxora-icon">▧</span><span class="luxora-label">SMART TOOLS</span><strong>Get everyday tasks done</strong><small>Image, PDF, QR, text, color and utilities</small><span class="luxora-arrow">Explore →</span></button>
    <button class="luxora-feature learn" data-open-tool="learning"><span class="luxora-icon">▣</span><span class="luxora-label">LEARN & WORK</span><strong>Build skills and opportunities</strong><small>Guides, resume drafts and job resources</small><span class="luxora-arrow">Explore →</span></button>
    <button class="luxora-feature shop" data-open-nx="explore"><span class="luxora-icon">◇</span><span class="luxora-label">SHOPPING & DEALS</span><strong>Discover useful finds</strong><small>Curated shopping resources — partner offers later</small><span class="luxora-arrow">Explore →</span></button>
    <button class="luxora-feature business" data-open-nx="business"><span class="luxora-icon">▥</span><span class="luxora-label">BUSINESS HUB</span><strong>Grow your small business</strong><small>Product copy, promotion drafts and planning</small><span class="luxora-arrow">Explore →</span></button>
    <button class="luxora-feature explore" data-open-nx="explore"><span class="luxora-icon">⌖</span><span class="luxora-label">LIFE & EXPLORE</span><strong>Explore more possibilities</strong><small>Travel, food, agriculture and daily discovery</small><span class="luxora-arrow">Explore →</span></button>
  </div>
  <div class="luxora-popular"><div><span class="luxora-kicker">QUICK ACCESS</span><h3>Popular tools</h3></div><div class="luxora-quick-grid">
    <button data-open-tool="image">▧ <span>Image Tools</span></button><button data-open-tool="pdf">▤ <span>PDF Tools</span></button><button data-open-tool="qr">▦ <span>QR Generator</span></button><button data-open-nx="creator">✦ <span>Social Creator</span></button><button data-open-tool="text">T <span>Text Tools</span></button><button data-open-tool="color">◉ <span>Color Tools</span></button><button data-open-tool="web">⌁ <span>Web Utilities</span></button><button data-open-nx="resume">▤ <span>Resume Builder</span></button>
  </div></div>`;
hero.insertAdjacentElement('afterend', dashboard);

const categorySection = home.querySelector('#toolGrid')?.closest('.section');
if (categorySection) {
  const heading = categorySection.querySelector('.section-head h2');
  if (heading) heading.textContent = 'All smart tools';
  const eyebrow = categorySection.querySelector('.eyebrow');
  if (eyebrow) eyebrow.textContent = 'TOOLS LIBRARY';
  const description = categorySection.querySelector('.muted');
  if (description) description.textContent = 'Browse all eight practical tool categories.';
}

const oldExpansion = document.createElement('section');
oldExpansion.id = 'luxora-workspace';
oldExpansion.className = 'section luxora-workspace';
oldExpansion.innerHTML = `
  <div class="section-head"><div><div class="luxora-kicker">CREATE · PLAN · GROW</div><h2>Creator & business workspace</h2><div class="muted">Useful browser-based helpers. No account required.</div></div></div>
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
categorySection?.insertAdjacentElement('afterend', oldExpansion);

let latestOutput = '';
const value = id => $(id)?.value?.trim() || '';
const show = (id, text) => { if ($(id)) $(id).textContent = text; };
function openNx(name) {
  oldExpansion.querySelectorAll('.tool-view').forEach(view => view.classList.toggle('active', view.id === 'nx-' + name));
  $('nx-' + name)?.scrollIntoView({behavior:'smooth',block:'start'});
}
function openTool(name) {
  if (typeof window.openTool === 'function') window.openTool(name);
  else {
    document.querySelectorAll('.tool-view').forEach(view => view.classList.toggle('active', view.id === 'tool-' + name));
    $('tool-' + name)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
}
dashboard.querySelectorAll('[data-open-nx]').forEach(button => button.addEventListener('click', () => {openNx(button.dataset.openNx); oldExpansion.scrollIntoView({behavior:'smooth',block:'start'});}));
dashboard.querySelectorAll('[data-open-tool]').forEach(button => button.addEventListener('click', () => openTool(button.dataset.openTool)));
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

if (!document.getElementById('luxora-style')) {
 const style=document.createElement('style'); style.id='luxora-style';
 style.textContent=`
 #luxora-dashboard{margin:28px auto 48px;padding:clamp(18px,3vw,30px);border:1px solid rgba(105,154,205,.22);border-radius:26px;background:linear-gradient(145deg,rgba(15,36,64,.98),rgba(20,24,53,.97));box-shadow:0 22px 70px rgba(0,0,0,.2)}
 .luxora-intro{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:22px}.luxora-kicker{color:#79e7ed;font-size:.72rem;font-weight:900;letter-spacing:.16em}.luxora-intro h2{margin:6px 0;font-size:clamp(25px,4vw,36px);letter-spacing:-.03em}.luxora-intro p{margin:0;color:#b8c8dc}.luxora-free{white-space:nowrap;border:1px solid #55e6a5;color:#7af0bb;border-radius:999px;padding:7px 12px;font-size:.72rem;font-weight:900}
 .luxora-feature-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.luxora-feature{min-height:190px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:20px;border:1px solid rgba(150,180,220,.23);border-radius:19px;color:#f2f7ff;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s;background:linear-gradient(145deg,#203a60,#142642)}.luxora-feature:hover,.luxora-feature:focus-visible{transform:translateY(-3px);border-color:#8bdde8;box-shadow:0 14px 32px #0004;outline:2px solid transparent}.luxora-feature.creator{background:linear-gradient(140deg,#3b286c,#20284e)}.luxora-feature.smart{background:linear-gradient(140deg,#12526a,#17304e)}.luxora-feature.learn{background:linear-gradient(140deg,#27553f,#18364a)}.luxora-feature.shop{background:linear-gradient(140deg,#65431f,#302a43)}.luxora-feature.business{background:linear-gradient(140deg,#244c68,#25304d)}.luxora-feature.explore{background:linear-gradient(140deg,#4c315d,#23314e)}.luxora-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;background:#ffffff18;font-size:23px}.luxora-label{font-size:.68rem;font-weight:900;letter-spacing:.14em;color:#d5eaff}.luxora-feature strong{font-size:1.13rem;line-height:1.25}.luxora-feature small{font-size:.83rem;color:#d0d9e7;line-height:1.45}.luxora-arrow{margin-top:auto;font-size:.83rem;font-weight:800;color:#9cebf0}
 .luxora-popular{margin-top:28px;padding-top:22px;border-top:1px solid #ffffff20}.luxora-popular h3{margin:4px 0 14px;font-size:1.35rem}.luxora-quick-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px}.luxora-quick-grid button{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:13px 5px;border:1px solid #ffffff20;border-radius:13px;background:#ffffff0a;color:#9cebf0;font-size:1.25rem;cursor:pointer}.luxora-quick-grid button span{font-size:.72rem;color:#e7effa;text-align:center}.luxora-quick-grid button:hover,.luxora-quick-grid button:focus-visible{border-color:#8bdde8;background:#ffffff14;outline:2px solid transparent}
 .luxora-workspace{margin-top:30px;padding:25px;border-radius:22px;background:linear-gradient(145deg,#10233b,#111d34);border:1px solid #ffffff18}.luxora-workspace .tool-view{display:none}.luxora-workspace .tool-view.active{display:block}.luxora-workspace .tool-card:focus-visible{outline:2px solid #79e7ed;outline-offset:3px}
 @media(max-width:900px){.luxora-feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.luxora-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
 @media(max-width:560px){#luxora-dashboard{padding:15px;border-radius:18px;margin:18px auto 32px}.luxora-intro{align-items:flex-start;flex-direction:column}.luxora-feature-grid{grid-template-columns:1fr 1fr;gap:9px}.luxora-feature{min-height:176px;padding:14px}.luxora-feature strong{font-size:.98rem}.luxora-feature small{font-size:.76rem}.luxora-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.luxora-quick-grid button{padding:11px 3px}.luxora-workspace{padding:14px}}
 @media(prefers-reduced-motion:reduce){#luxora-dashboard *{scroll-behavior:auto!important;transition:none!important}}
 `;
 document.head.appendChild(style);
}
console.info('Integrated dashboard module loaded.');
})();