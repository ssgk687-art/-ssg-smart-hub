(() => {
'use strict';
const $ = id => document.getElementById(id);
const esc = value => String(value || '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const copyText = async text => {
  try { await navigator.clipboard.writeText(text); return true; }
  catch (_) {
    const area=document.createElement('textarea');
    area.value=text; area.setAttribute('readonly','');
    area.style.position='fixed'; area.style.opacity='0';
    document.body.appendChild(area); area.select();
    let copied=false;
    try { copied=document.execCommand('copy'); } catch (_) {}
    area.remove();
    if(!copied) throw new Error('Clipboard unavailable.');
    return true;
  }
};
const download = (name, value) => {
  const url = URL.createObjectURL(new Blob([value], {type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a'); link.href=url; link.download=name; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};
const home = document.querySelector('#page-home .shell');
const hero = home?.querySelector('.hero');
if (!home || !hero || $('ssgHub-dashboard')) return;
hero.hidden = true;

const dashboard = document.createElement('section');
dashboard.id = 'ssgHub-dashboard';
dashboard.className = 'ssgHub-dashboard';
dashboard.innerHTML = `
  <div class="ssgHub-intro">
    <div>
      <span class="ssgHub-kicker">SSG SMART HUB · FREE DIGITAL WORKSPACE</span>
      <h2>Your tools, all in one place.</h2>
      <p>Choose a tool to get started. Free to use, with no account required.</p>
    </div>
    <span class="ssgHub-free">FREE TO USE</span>
  </div>
  <div class="ssgHub-welcome-banner">
    <div><span class="ssgHub-welcome-kicker">✨ CREATE · EDIT · PLAN · LEARN · GROW ✨</span><h2>👋 Welcome to SSG SMART HUB!</h2><p>Choose a tool below to get started. Work smart, save time!</p></div>
    <div class="ssgHub-welcome-art" aria-hidden="true"><span>▣</span><small>Smart Tools<br>Brighter Future</small></div>
  </div>
  <div class="ssgHub-search-row" role="search">
    <label for="ssgHub-tool-search">Find a tool or feature</label>
    <input id="ssgHub-tool-search" type="search" placeholder="Try: resize image, merge PDF, QR code, farming, creator, CV..." autocomplete="off" aria-describedby="ssgHub-search-feedback">
    <button type="button" id="ssgHub-search-clear" class="ssgHub-search-clear" hidden>Clear</button>
    <output id="ssgHub-search-feedback" class="ssgHub-search-hint" aria-live="polite">Search by tool name or task</output>
  </div>
  <div id="ssgHub-search-results" class="ssgHub-search-results" hidden aria-label="Search results"></div>
  <div class="ssgHub-primary-grid" aria-label="Main tools">
    <button type="button" class="ssgHub-primary-card image" data-open-tool="image" aria-label="Open Image Tools">
      <span class="ssgHub-primary-icon" aria-hidden="true">▧</span>
      <span class="ssgHub-primary-label">IMAGE WORKSPACE</span>
      <strong>Image Tools</strong>
      <small>Resize, compress, convert, crop and edit images manually.</small>
      <span class="ssgHub-primary-action">Open Image Tools <span aria-hidden="true">→</span></span>
    </button>
    <button type="button" class="ssgHub-primary-card pdf" data-open-tool="pdf" aria-label="Open PDF Tools">
      <span class="ssgHub-primary-icon" aria-hidden="true">▤</span>
      <span class="ssgHub-primary-label">DOCUMENT WORKSPACE</span>
      <strong>PDF Tools</strong>
      <small>View PDF details, merge files, extract pages and print.</small>
      <span class="ssgHub-primary-action">Open PDF Tools <span aria-hidden="true">→</span></span>
    </button>
    <button type="button" class="ssgHub-primary-card qr" data-open-tool="qr" aria-label="Open QR Tools">
      <span class="ssgHub-primary-icon" aria-hidden="true">▦</span>
      <span class="ssgHub-primary-label">QR WORKSPACE</span>
      <strong>QR Tools</strong>
      <small>Create and download compact QR codes.</small>
      <span class="ssgHub-primary-action">Open QR Tools <span aria-hidden="true">→</span></span>
    </button>
  </div>
  <section class="ssgHub-quick-access" aria-labelledby="ssgHub-quick-title">
    <div class="ssgHub-section-heading">
      <div><span class="ssgHub-kicker">QUICK ACCESS</span><h3 id="ssgHub-quick-title">More Useful Tools</h3></div>
      <button type="button" class="ssgHub-all-tools-link" data-open-all-tools>View All Tools →</button>
    </div>
    <div class="ssgHub-quick-grid" aria-label="Seven additional tools">
      <button type="button" class="agri" data-open-nx="agriculture"><span class="ssgHub-quick-icon" aria-hidden="true">🌾</span><strong>Agriculture & Farmers</strong><small>Farming Tips & Info</small></button>
      <button type="button" class="news" data-open-nx="news"><span class="ssgHub-quick-icon" aria-hidden="true">🌐</span><strong>News & Information</strong><small>Latest News & Facts</small></button>
      <button type="button" class="creator" data-open-nx="creator"><span class="ssgHub-quick-icon" aria-hidden="true">🎬</span><strong>Creator Studio</strong><small>Social Media Content</small></button>
      <button type="button" class="planner" data-open-nx="planner"><span class="ssgHub-quick-icon" aria-hidden="true">🗓️</span><strong>7-Day Planner</strong><small>Plan Your Week</small></button>
      <button type="button" class="business" data-open-nx="business"><span class="ssgHub-quick-icon" aria-hidden="true">💼</span><strong>Business Writer</strong><small>Write Business Content</small></button>
      <button type="button" class="resume" data-open-nx="resume"><span class="ssgHub-quick-icon" aria-hidden="true">🧑‍💼</span><strong>Resume Builder</strong><small>Create Your CV</small></button>
      <button type="button" class="ideas" data-open-nx="ideas"><span class="ssgHub-quick-icon" aria-hidden="true">💡</span><strong>Idea Generator</strong><small>Get New Ideas</small></button>
    </div>
  </section>
`;
hero.insertAdjacentElement('afterend', dashboard);

const categorySection = home.querySelector('#toolGrid')?.closest('.section');
if (categorySection) {
  const legacySearch = categorySection.querySelector('#toolSearch');
  if (legacySearch) legacySearch.closest('.section-head')?.classList.add('ssgHub-legacy-search-hidden');
  categorySection.id = 'ssgHub-all-tools';
  const heading = categorySection.querySelector('.section-head h2');
  if (heading) { heading.textContent = 'All Tools & Categories'; heading.removeAttribute('data-i18n'); }
  const eyebrow = categorySection.querySelector('.eyebrow');
  if (eyebrow) { eyebrow.textContent = 'TOOLS LIBRARY'; eyebrow.removeAttribute('data-i18n'); }
  const description = categorySection.querySelector('.muted');
  if (description) { description.textContent = 'Browse the complete tool library and additional learning modules below.'; description.removeAttribute('data-i18n'); }
}

const oldExpansion = document.createElement('section');
oldExpansion.id = 'ssgHub-workspace';
oldExpansion.className = 'section ssgHub-workspace';
oldExpansion.innerHTML = `
  <div class="section-head"><div><div class="ssgHub-kicker">MORE TOOLS · LEARN · EXPLORE</div><h2>More Tools & Learning</h2><div class="muted">Explore the additional creator, business, career, agriculture and information modules.</div></div></div>
  <div class="tool-grid" id="nx-grid">
    <div class="tool-card" role="button" tabindex="0" data-nx="creator"><div class="tool-icon">✦</div><h3>Social Creator Studio</h3><p>Captions, hashtags, hooks and platform ideas.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="planner"><div class="tool-icon">▦</div><h3>7-Day Content Planner</h3><p>Build a practical weekly posting plan.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="business"><div class="tool-icon">▣</div><h3>Small Business Writer</h3><p>Product descriptions and promotional drafts.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="resume"><div class="tool-icon">▤</div><h3>Resume Draft Builder</h3><p>Create an editable first draft from your details.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="ideas"><div class="tool-icon">✧</div><h3>Idea Generator</h3><p>Generate useful content angles and prompts.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="explore"><div class="tool-icon">⌕</div><h3>Explore & Resources</h3><p>Shopping, learning, jobs, travel and useful guides.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="agriculture"><div class="tool-icon">🌱</div><h3>Agriculture & Farmers</h3><p>Practical learning about crops, soil, water, seeds and farm care.</p></div>
    <div class="tool-card" role="button" tabindex="0" data-nx="news"><div class="tool-icon">📰</div><h3>News & Information</h3><p>Trusted news publishers, useful updates and quick knowledge.</p></div>
  </div>
  <section class="tool-view" id="nx-creator"><div class="tool-title"><h2>Social Creator Studio</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panels"><div class="panel"><h3>Create content</h3><label class="field-label">Platform</label><select class="field" id="nx-platform"><option value="Instagram">Instagram</option><option value="Facebook">Facebook</option><option value="TikTok">TikTok</option><option value="YouTube">YouTube</option><option value="WhatsApp">WhatsApp</option><option value="LinkedIn">LinkedIn</option></select><label class="field-label">Tone</label><select class="field" id="nx-tone"><option value="Friendly">Friendly</option><option value="Professional">Professional</option><option value="Funny">Funny</option><option value="Inspirational">Inspirational</option><option value="Promotional">Promotional</option></select><label class="field-label">Topic / product</label><input class="field" id="nx-topic" maxlength="180" placeholder="e.g. home bakery"><button class="btn small" id="nx-generate">Generate content</button><div class="result" id="nx-result" aria-live="polite">Template-based suggestions, not AI-generated facts.</div><button class="btn small" id="nx-copy">Copy</button> <button class="btn small" id="nx-download">Download</button></div><div class="panel"><h3>Profile bio ideas</h3><input class="field" id="nx-name" placeholder="Name or brand" maxlength="100"><input class="field" id="nx-niche" placeholder="What you do" maxlength="150"><button class="btn small" id="nx-bio">Create bio ideas</button><div class="result" id="nx-bio-result"></div></div></div></section>
  <section class="tool-view" id="nx-planner"><div class="tool-title"><h2>7-Day Content Planner</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-plan-topic" maxlength="180" placeholder="Your topic or business" aria-label="Your topic or business"><button class="btn small" id="nx-plan">Build plan</button><div class="result" id="nx-plan-result" aria-live="polite"></div><button class="btn small" id="nx-plan-download">Download plan</button></div></section>
  <section class="tool-view" id="nx-business"><div class="tool-title"><h2>Small Business Writer</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><input class="field" id="nx-product" maxlength="180" aria-label="Product or service" placeholder="Product or service (needed for descriptions and promotions)"><input class="field" id="nx-benefit" maxlength="240" aria-label="Main customer benefit" placeholder="Main customer benefit (needed for descriptions and promotions)"><select class="field" id="nx-business-type" aria-label="Draft type"><option value="Product description">Product description</option><option value="Promotional post">Promotional post</option><option value="Customer thank-you">Customer thank-you</option><option value="Polite delay response">Polite delay response</option></select><button class="btn small" id="nx-business-generate">Create draft</button><div class="result" id="nx-business-result" aria-live="polite"></div><button class="btn small" id="nx-business-copy">Copy draft</button><p id="nx-business-copy-status" aria-live="polite"></p></div></section>
  <section class="tool-view" id="nx-resume"><div class="tool-title"><h2>Resume Draft Builder</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><label class="field-label" for="nx-cv-name">Full name</label><input class="field" id="nx-cv-name" maxlength="100" autocomplete="name" placeholder="Full name"><label class="field-label" for="nx-cv-role">Target role</label><input class="field" id="nx-cv-role" maxlength="120" placeholder="Target role"><label class="field-label" for="nx-cv-skills">Skills (comma separated)</label><input class="field" id="nx-cv-skills" maxlength="500" placeholder="Skills (comma separated)"><label class="field-label" for="nx-cv-experience">Experience and education</label><textarea class="field" id="nx-cv-experience" maxlength="2000" rows="4" placeholder="Enter accurate experience and education details. If you are new to work, describe relevant education, projects or training."></textarea><button class="btn small" id="nx-cv-build">Build resume draft</button><div class="result" id="nx-cv-result" aria-live="polite"></div><button class="btn small" id="nx-cv-download">Download draft</button><p id="nx-cv-download-status" aria-live="polite"></p><p class="notice">Review every detail. This tool does not invent qualifications or guarantee employment.</p></div></section>
  <section class="tool-view" id="nx-ideas"><div class="tool-title"><h2>Idea Generator</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panel"><label class="field-label" for="nx-idea-mode">Idea type</label><select class="field" id="nx-idea-mode"><option value="content">Content ideas</option><option value="business">Small business ideas</option><option value="hashtags">Hashtag ideas</option></select><label class="field-label" for="nx-idea-topic">Topic or audience</label><input class="field" id="nx-idea-topic" maxlength="180" placeholder="e.g. home bakery, learning English, gardening"><button class="btn small" id="nx-ideas-generate">Generate ideas</button><div class="result" id="nx-ideas-result" aria-live="polite"></div><button class="btn small" id="nx-ideas-download">Download ideas</button><p id="nx-ideas-download-status" aria-live="polite"></p><p class="notice">Business ideas are starting points, not verified market research. Check local demand, costs, rules and competition before investing.</p></div></section>
  <section class="tool-view" id="nx-explore"><div class="tool-title"><h2>Explore & Resources</h2><button class="close" data-nx-close>✕ Close</button></div><div class="panels"><div class="panel"><h3>Shopping & deals</h3><p class="muted">Partner offers will be added only after verification and clear affiliate disclosure. No live prices are shown.</p></div><div class="panel"><h3>Learning & jobs</h3><p class="muted">Curated resources are planned. Job availability will not be claimed without a current source.</p></div><div class="panel"><h3>Travel & food</h3><p class="muted">Guides and partner information will be published only when checked and dated.</p></div><div class="panel"><h3>Agriculture & discovery</h3><p class="muted">Regional information requires trusted sources and regular review.</p></div></div></section>
  <section class="tool-view" id="nx-agriculture" aria-labelledby="agri-title">
    <div class="tool-title"><h2 id="agri-title">Agriculture & Farmers</h2><button class="close" data-nx-close>✕ Close</button></div>
    <p class="muted">Free, practical agricultural learning. Guidance is educational; local climate, soil tests and official regional advice always take priority.</p>
    <div class="agri-controls">
      <div class="panel"><label class="field-label" for="agri-country">Choose your country</label>
        <select class="field" id="agri-country">
          <option value="Pakistan">Pakistan</option><option value="India">India</option><option value="United Arab Emirates">United Arab Emirates</option><option value="Saudi Arabia">Saudi Arabia</option><option value="United Kingdom">United Kingdom</option><option value="United States">United States</option><option value="Canada">Canada</option><option value="Australia">Australia</option>
        </select>
        <label class="field-label" for="agri-crop">Crop or farm activity (optional)</label>
        <input class="field" id="agri-crop" maxlength="80" placeholder="e.g. wheat, rice, tomatoes, orchard">
        <p class="notice">Country selection helps you find official regional resources; it does not generate a live crop calendar or local diagnosis.</p>
      </div>
      <div class="panel"><h3>Farmer's field checklist</h3>
        <label class="agri-check"><input type="checkbox" value="Soil condition and drainage checked"> Soil condition and drainage checked</label>
        <label class="agri-check"><input type="checkbox" value="Seed label, variety and expiry checked"> Seed label, variety and expiry checked</label>
        <label class="agri-check"><input type="checkbox" value="Irrigation source and water quality reviewed"> Irrigation source and water quality reviewed</label>
        <label class="agri-check"><input type="checkbox" value="Crop inspected for pests and disease symptoms"> Crop inspected for pests and disease symptoms</label>
        <label class="agri-check"><input type="checkbox" value="Weather and local advisory checked"> Weather and local advisory checked</label>
        <button class="btn small" id="agri-build-notes" type="button">Create my field notes</button>
        <button class="btn small secondary" id="agri-download-notes" type="button" disabled>Download notes</button>
        <div class="result" id="agri-notes-result" aria-live="polite">Select the checks completed on your farm, then create notes.</div>
      </div>
    </div>
    <div class="agri-topic-area">
      <h3>Learn by topic</h3>
      <div class="agri-topic-tabs" role="group" aria-label="Agriculture learning topics">
        <button type="button" class="tab active" data-agri-topic="soil" aria-pressed="true">Soil health</button>
        <button type="button" class="tab" data-agri-topic="water" aria-pressed="false">Water & irrigation</button>
        <button type="button" class="tab" data-agri-topic="seeds" aria-pressed="false">Seeds & planting</button>
        <button type="button" class="tab" data-agri-topic="nutrients" aria-pressed="false">Plant nutrition</button>
        <button type="button" class="tab" data-agri-topic="pests" aria-pressed="false">Pests & diseases</button>
        <button type="button" class="tab" data-agri-topic="calendar" aria-pressed="false">Crop planning</button>
        <button type="button" class="tab" data-agri-topic="harvest" aria-pressed="false">Harvest & storage</button>
      </div>
      <article class="panel agri-lesson" id="agri-lesson" aria-live="polite">
        <h3 id="agri-lesson-title">Soil health</h3><p id="agri-lesson-intro">Healthy soil supports strong roots, water movement and nutrient availability.</p>
        <ul id="agri-lesson-points"><li>Test representative soil samples through a recognised local laboratory.</li><li>Check drainage, salinity, pH and organic matter where tests are available.</li><li>Use crop rotation, residue management and suitable organic matter to support soil structure.</li></ul>
        <p class="notice" id="agri-lesson-caution">Do not apply amendments or fertiliser rates based on guesswork; use test results and local extension advice.</p>
      </article>
    </div>
    <div class="panel agri-resources">
      <h3>Trusted agricultural resources</h3>
      <p class="muted" id="agri-resource-caption">Official and research-based resources for Pakistan.</p>
      <ul id="agri-resource-list">
        <li><a href="https://www.parc.gov.pk/" target="_blank" rel="noopener noreferrer">Pakistan Agricultural Research Council (PARC)</a></li>
        <li><a href="https://www.fao.org/" target="_blank" rel="noopener noreferrer">Food and Agriculture Organization (FAO)</a></li>
        <li><a href="https://csaguide.cgiar.org/" target="_blank" rel="noopener noreferrer">CGIAR Climate-Smart Agriculture Guide</a></li>
      </ul>
    </div>
    <p class="notice">Safety: Never mix or apply pesticides without reading the approved product label and local regulations. Use trained local agricultural extension services for diagnosis and treatment decisions.</p>
  </section>
  <section class="tool-view" id="nx-news" aria-labelledby="news-title">
    <div class="tool-title"><h2 id="news-title">News & Information</h2><button class="close" data-nx-close type="button">✕ Close</button></div>
    <p class="muted">Explore trusted publishers by topic. Headlines, publication dates and live updates are provided by each publisher; SSG SMART HUB does not invent or present an unverified live news feed.</p>
    <div class="news-intro panel"><strong>How to use this news desk</strong><p>Choose a topic, then open a trusted source. Check the article date, author and original reporting before sharing important information.</p><p class="notice">External publisher pages may use their own cookies, subscriptions or advertising. Links open in a new tab.</p></div>
    <div class="news-category-tabs" role="group" aria-label="News and information categories">
      <button type="button" class="tab active" data-news-category="world" aria-pressed="true">World</button>
      <button type="button" class="tab" data-news-category="science" aria-pressed="false">Science</button>
      <button type="button" class="tab" data-news-category="technology" aria-pressed="false">Technology</button>
      <button type="button" class="tab" data-news-category="business" aria-pressed="false">Business</button>
      <button type="button" class="tab" data-news-category="environment" aria-pressed="false">Environment</button>
      <button type="button" class="tab" data-news-category="education" aria-pressed="false">Education</button>
      <button type="button" class="tab" data-news-category="sports" aria-pressed="false">Sports</button>
      <button type="button" class="tab" data-news-category="daily" aria-pressed="false">Health & daily life</button>
    </div>
    <section class="panel news-sources" aria-live="polite">
      <div class="news-source-heading"><div><span class="ssgHub-kicker">TRUSTED PUBLISHERS</span><h3 id="news-category-title">World news</h3></div><span id="news-opened-date" class="news-date"></span></div>
      <p id="news-category-description" class="muted">International reporting and updates from established news organisations.</p>
      <ul id="news-source-list">
        <li><a href="https://news.un.org/en/" target="_blank" rel="noopener noreferrer">UN News</a> — updates and reporting from the United Nations.</li>
        <li><a href="https://www.reuters.com/world/" target="_blank" rel="noopener noreferrer">Reuters World</a> — international reporting and developing stories.</li>
      </ul>
    </section>
    <section class="panel news-literacy">
      <h3>Read news responsibly</h3>
      <ul><li>Check when the article was published and last updated.</li><li>Compare important claims with a second reliable source.</li><li>Look for original documents, named sources and clear evidence.</li><li>Do not forward alarming claims before verifying them.</li></ul>
    </section>
    <section class="panel news-quiz">
      <span class="ssgHub-kicker">QUICK KNOWLEDGE</span><h3>Mini quiz</h3>
      <p>Which gas makes up the largest share of Earth's atmosphere?</p>
      <div class="news-quiz-options" role="group" aria-label="Mini quiz answers">
        <button type="button" data-news-answer="oxygen">Oxygen</button>
        <button type="button" data-news-answer="nitrogen">Nitrogen</button>
        <button type="button" data-news-answer="carbon-dioxide">Carbon dioxide</button>
      </div>
      <p id="news-quiz-feedback" class="muted" aria-live="polite">Choose an answer to check your knowledge.</p>
    </section>
  </section>`;

// The legacy tool views were nested inside #toolGrid, making each active tool a
// grid item only one card wide on phones. Move the whole tool-view container into
// its own full-width sibling workspace while preserving every existing tool ID.
const mainToolViews = home.querySelector('#toolViews');
let mainWorkspace = null;
if (categorySection && mainToolViews) {
  mainWorkspace = document.createElement('section');
  mainWorkspace.id = 'ssgHub-main-workspace';
  mainWorkspace.className = 'section ssgHub-main-workspace';
  mainWorkspace.setAttribute('aria-label', 'Main tool workspace');
  mainWorkspace.appendChild(mainToolViews);
  categorySection.insertAdjacentElement('afterend', mainWorkspace);
}
if (mainWorkspace) mainWorkspace.insertAdjacentElement('afterend', oldExpansion);
else categorySection?.insertAdjacentElement('afterend', oldExpansion);

let latestOutput = '', creatorOutput = '', plannerOutput = '', businessOutput = '', resumeOutput = '', ideaOutput = '';
const value = id => $(id)?.value?.trim() || '';
const show = (id, text) => { if ($(id)) $(id).textContent = window.SSGTranslateValue ? window.SSGTranslateValue(text,$('language')?.value||'en') : text; };
function openNx(name,options={}) {
  if(window.SSGHubOpenWorkspace)window.SSGHubOpenWorkspace(name,options);
  else {
    document.querySelectorAll('.tool-view').forEach(view=>view.classList.toggle('active',view.id==='nx-'+name));
    $('nx-'+name)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
}
function openTool(name,options={}) {
  if(window.SSGHubOpenTool)window.SSGHubOpenTool(name,options);
  else {
    document.querySelectorAll('.tool-view').forEach(view=>view.classList.toggle('active',view.id==='tool-'+name));
    $('tool-'+name)?.scrollIntoView({behavior:'smooth',block:'start'});
  }
}
dashboard.querySelectorAll('[data-open-nx]').forEach(button => button.addEventListener('click', () => {openNx(button.dataset.openNx); oldExpansion.scrollIntoView({behavior:'smooth',block:'start'});}));
dashboard.querySelectorAll('[data-open-tool]').forEach(button => button.addEventListener('click', () => openTool(button.dataset.openTool)));
dashboard.querySelector('[data-open-all-tools]')?.addEventListener('click', () => categorySection?.scrollIntoView({behavior:'smooth',block:'start'}));
const dashboardSearch = dashboard.querySelector('#ssgHub-tool-search');
const searchClear = dashboard.querySelector('#ssgHub-search-clear');
const searchFeedback = dashboard.querySelector('#ssgHub-search-feedback');
const searchResults = dashboard.querySelector('#ssgHub-search-results');
const searchTerms = {
 image:'image photo resize resizer compress compressor convert crop background erase remove restore brush recolor filter brightness contrast saturation text overlay png jpg webp',
 pdf:'pdf document merge pdf pdf merge merge pdf pdf merger combine join extract pages split information info print open',
 qr:'qr code barcode generator scan download png',
 agriculture:'agriculture farmer farming crops soil water seeds irrigation harvest',
 news:'news information world science technology business environment education sports',
 creator:'creator studio social media caption captions hashtags bio hook content',
 planner:'planner plan schedule weekly seven day 7-day content',
 business:'business writer product description promotion promotional customer thank-you reply',
 resume:'resume cv curriculum vitae career skills experience education',
 ideas:'idea generator brainstorm prompts topics',
 color:'color colour picker hex rgb hsl palette swatch',
 web:'web utilities unit converter conversion date calculator days text utilities',
 learning:'learning center guide tutorial help how to use'
};
function runDashboardSearch(){
 const query=dashboardSearch?.value.trim().toLocaleLowerCase()||'';
 const groups=[
  dashboard.querySelectorAll('.ssgHub-primary-card'),
  dashboard.querySelectorAll('.ssgHub-quick-grid button'),
  home.querySelectorAll('#toolGrid .tool-card'),
  oldExpansion.querySelectorAll('#nx-grid .tool-card')
 ];
 const matches=new Map();
 groups.forEach(cards=>cards.forEach(card=>{
  const action=card.dataset.openTool?'tool':card.dataset.openNx?'nx':card.dataset.tool?'tool':'nx';
  const key=card.dataset.openTool||card.dataset.openNx||card.dataset.tool||card.dataset.nx||'';
  const haystack=(card.textContent+' '+(card.dataset.search||'')+' '+key+' '+(searchTerms[key]||'')).toLocaleLowerCase();
  const match=!query||haystack.includes(query);
  card.hidden=!match;
  if(match&&query){
   const identity=action+':'+key;
   if(!matches.has(identity))matches.set(identity,{card,action,key});
  }
 }));
 if(searchClear)searchClear.hidden=!query;
 if(searchFeedback)searchFeedback.textContent=query?(matches.size?String(matches.size)+(matches.size===1?' matching tool':' matching tools'):'No matching tools. Try a simpler keyword.'):'Search by tool name or task';
 if(searchResults){
  searchResults.replaceChildren();
  searchResults.hidden=!query;
  if(query&&matches.size){
   matches.forEach(({card,action,key})=>{
    const button=document.createElement('button');
    button.type='button';button.className='ssgHub-search-result';
    button.dataset.searchResult=action+':'+key;
    const title=card.querySelector('strong,h3')?.textContent?.trim()||card.textContent.trim().split('\n')[0]||key;
    const description=card.querySelector('small,p')?.textContent?.trim()||'Open this workspace';
    const heading=document.createElement('strong');heading.textContent=title;
    const detail=document.createElement('small');detail.textContent=description;
    const arrow=document.createElement('span');arrow.textContent='Open →';arrow.setAttribute('aria-hidden','true');
    button.append(heading,detail,arrow);
    button.addEventListener('click',()=>action==='tool'?openTool(key):openNx(key));
    searchResults.appendChild(button);
   });
  }else if(query){
   const empty=document.createElement('p');empty.className='ssgHub-search-empty';empty.textContent='No matching tool found. Try another word, such as image, PDF, QR, farming or creator.';
   searchResults.appendChild(empty);
  }
 }
}
dashboardSearch?.addEventListener('input',runDashboardSearch);
searchClear?.addEventListener('click',()=>{if(dashboardSearch){dashboardSearch.value='';runDashboardSearch();dashboardSearch.focus();}});

oldExpansion.querySelectorAll('[data-nx]').forEach(card => {
  const activate = () => openNx(card.dataset.nx);
  card.addEventListener('click', activate);
  card.addEventListener('keydown', event => {if(event.key==='Enter'||event.key===' '){event.preventDefault();activate();}});
});
oldExpansion.querySelectorAll('[data-nx-close]').forEach(button => button.addEventListener('click', () => {
  if(history.state?.ssgHubView==='nx')history.back();
  else button.closest('.tool-view')?.classList.remove('active');
}));

const currentLanguage=()=> $('language')?.value||'en';
const localized=(en,ur,hi)=>currentLanguage()==='ur'?ur:currentLanguage()==='hi'?hi:en;
const creatorTemplates = {
 Friendly:{
  en:['A little inspiration for {x} ✨','Let’s make progress together with {x}.','Small steps, meaningful results: {x}.'],
  ur:['{x} کے لیے ایک نئی اور خوبصورت ترغیب ✨','آئیے {x} کے ساتھ مل کر آگے بڑھیں۔','چھوٹے قدم، بہترین نتائج: {x}۔'],
  hi:['{x} के लिए एक नई और सुंदर प्रेरणा ✨','आइए {x} के साथ मिलकर आगे बढ़ें।','छोटे कदम, बेहतर नतीजे: {x}।']},
 Professional:{
  en:['Discover a practical approach to {x}.','Focused on quality, clarity and value: {x}.','Here is what to know about {x}.'],
  ur:['{x} کے لیے ایک عملی اور مؤثر طریقہ دریافت کریں۔','معیار، وضاحت اور فائدے پر توجہ: {x}۔','{x} کے بارے میں جاننے کے لیے اہم باتیں۔'],
  hi:['{x} के लिए एक व्यावहारिक और प्रभावी तरीका जानें।','गुणवत्ता, स्पष्टता और लाभ पर ध्यान: {x}।','{x} के बारे में जानने योग्य जरूरी बातें।']},
 Funny:{
  en:['We have a serious case of loving {x}. 😄','Plot twist: {x} makes the day better.','Warning: {x} may cause happy customers.'],
  ur:['ہمیں {x} بہت پسند آ گیا ہے! 😄','دلچسپ بات: {x} دن کو بہتر بنا سکتا ہے۔','خبردار: {x} سے صارفین خوش ہو سکتے ہیں!'],
  hi:['हमें {x} बहुत पसंद आ गया है! 😄','दिलचस्प बात: {x} दिन को बेहतर बना सकता है।','सावधान: {x} से ग्राहक खुश हो सकते हैं!']},
 Inspirational:{
  en:['Start where you are and grow with {x}.','Your next big idea can begin with {x}.','Keep learning, keep creating: {x}.'],
  ur:['جہاں ہیں وہیں سے آغاز کریں اور {x} کے ساتھ ترقی کریں۔','آپ کا اگلا بڑا خیال {x} سے شروع ہو سکتا ہے۔','سیکھتے رہیں، تخلیق کرتے رہیں: {x}۔'],
  hi:['जहां हैं वहीं से शुरुआत करें और {x} के साथ आगे बढ़ें।','आपका अगला बड़ा विचार {x} से शुरू हो सकता है।','सीखते रहें, बनाते रहें: {x}।']},
 Promotional:{
  en:['Looking for a better way to enjoy {x}? Explore what we offer.','A fresh choice for anyone interested in {x}. Message us to learn more.','Discover the value of {x}. Availability and terms may apply.'],
  ur:['کیا آپ {x} سے فائدہ اٹھانے کا بہتر طریقہ چاہتے ہیں؟ ہماری پیشکش دیکھیں۔','{x} میں دلچسپی رکھنے والوں کے لیے ایک نیا انتخاب۔ مزید جاننے کے لیے رابطہ کریں۔','{x} کی افادیت دریافت کریں۔ دستیابی اور شرائط لاگو ہو سکتی ہیں۔'],
  hi:['क्या आप {x} का बेहतर लाभ लेना चाहते हैं? हमारी पेशकश देखें।','{x} में रुचि रखने वालों के लिए एक नया विकल्प। अधिक जानने के लिए संपर्क करें।','{x} की उपयोगिता जानें। उपलब्धता और शर्तें लागू हो सकती हैं।']}
};
$('nx-generate').addEventListener('click', () => {
 const topic=value('nx-topic'); if(!topic){show('nx-result',localized('Enter a topic first.','پہلے موضوع درج کریں۔','पहले विषय लिखें।'));return;}
 const tone=value('nx-tone'),platform=value('nx-platform'),lang=currentLanguage(),words=topic.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,'').trim().split(/\s+/).filter(Boolean);
 const lines=(creatorTemplates[tone]||creatorTemplates.Friendly)[lang]||creatorTemplates.Friendly.en;
 creatorOutput=platform+' '+localized('content ideas for ','کے لیے مواد کی تجاویز: ','के लिए सामग्री सुझाव: ')+topic+'\n\n'+lines.map(line=>line.replaceAll('{x}',topic)).join('\n\n')+'\n\n'+localized('Hook: ','ابتدائی جملہ: ','शुरुआती पंक्ति: ')+localized('Have you ever wondered how ','کیا آپ نے کبھی سوچا کہ ','क्या आपने कभी सोचा है कि ')+topic+localized(' could make a difference?',' کس طرح مثبت فرق پیدا کر سکتا ہے؟',' कैसे अच्छा बदलाव ला सकता है?')+'\n\n'+localized('Hashtags: ','ہیش ٹیگز: ','हैशटैग: ')+'#'+words.join('')+' #'+words.join('')+'Tips #'+words.join('')+'Ideas #CreativeContent';
 show('nx-result',creatorOutput);
});
$('nx-copy').addEventListener('click',async()=>{if(creatorOutput)try{await copyText(creatorOutput);show('nx-result',creatorOutput+'\n\n'+localized('Copied.','کاپی ہو گیا۔','कॉपी हो गया।'));}catch{show('nx-result',creatorOutput+'\n\n'+localized('Clipboard unavailable.','کلپ بورڈ دستیاب نہیں۔','क्लिपबोर्ड उपलब्ध नहीं है।'));}});
$('nx-download').addEventListener('click',()=>{if(creatorOutput)download('social-content-drafts.txt',creatorOutput);});
$('nx-bio').addEventListener('click',()=>{
 const name=value('nx-name'),niche=value('nx-niche');
 if(!name||!niche){show('nx-bio-result',localized('Enter both fields.','دونوں خانے پُر کریں۔','दोनों फ़ील्ड भरें।'));return;}
 show('nx-bio-result',name+' | '+niche+'. '+localized('Sharing useful ideas, updates and inspiration.','مفید خیالات، تازہ معلومات اور ترغیب آپ تک پہنچاتے ہیں۔','उपयोगी विचार, अपडेट और प्रेरणा साझा करते हैं।')+'\n\n'+name+' — '+localized('helping people discover more about ','لوگوں کو مزید جاننے میں مدد: ','लोगों को अधिक जानने में मदद: ')+niche+'.');
});
$('nx-plan').addEventListener('click',()=>{
 const topic=value('nx-plan-topic');if(!topic){plannerOutput='';show('nx-plan-result',localized('Enter a topic first.','پہلے موضوع درج کریں۔','पहले विषय लिखें।'));return;}
 const lang=currentLanguage();
 const days={
 en:['Monday — Helpful tip','Tuesday — Behind the scenes','Wednesday — Answer a common question','Thursday — Product or service spotlight','Friday — Short video demonstration','Saturday — Community question','Sunday — Weekly recap'],
 ur:['پیر — مفید مشورہ','منگل — کام کے پسِ منظر کی جھلک','بدھ — عام سوال کا جواب','جمعرات — پروڈکٹ یا سروس کا تعارف','جمعہ — مختصر ویڈیو مظاہرہ','ہفتہ — کمیونٹی سے سوال','اتوار — ہفتہ وار خلاصہ'],
 hi:['सोमवार — उपयोगी सुझाव','मंगलवार — पर्दे के पीछे की झलक','बुधवार — आम सवाल का जवाब','गुरुवार — उत्पाद या सेवा की जानकारी','शुक्रवार — छोटा वीडियो प्रदर्शन','शनिवार — समुदाय से सवाल','रविवार — साप्ताहिक सारांश']};
 const formats={
 en:['Carousel or text post','Photo or short clip','FAQ post','Product photo or demo','Short-form video','Question or testimonial with permission','Story or recap'],
 ur:['سلائیڈز یا تحریری پوسٹ','تصویر یا مختصر کلپ','سوال و جواب کی پوسٹ','پروڈکٹ کی تصویر یا ڈیمو','مختصر ویڈیو','اجازت کے ساتھ سوال یا رائے','اسٹوری یا ہفتہ وار خلاصہ'],
 hi:['कैरousel या टेक्स्ट पोस्ट','फोटो या छोटा क्लिप','FAQ पोस्ट','उत्पाद फोटो या डेमो','छोटा वीडियो','अनुमति के साथ सवाल या प्रतिक्रिया','स्टोरी या साप्ताहिक सारांश']};
 const topicLabel=localized('Topic: ','موضوع: ','विषय: '),formatLabel=localized('Format: ','فارمیٹ: ','फॉर्मेट: ');
 plannerOutput=days[lang].map((day,i)=>day+'\n'+topicLabel+topic+'\n'+formatLabel+formats[lang][i]).join('\n\n');
 show('nx-plan-result',plannerOutput);
});
$('nx-plan-download').addEventListener('click',()=>{if(plannerOutput)download('7-day-content-plan.txt',plannerOutput);});
$('nx-business-generate').addEventListener('click',()=>{
 const product=value('nx-product'),benefit=value('nx-benefit'),type=value('nx-business-type');businessOutput='';show('nx-business-copy-status','');
 if((type==='Product description'||type==='Promotional post')&&(!product||!benefit)){show('nx-business-result',localized('Enter the product or service and its main customer benefit.','پروڈکٹ یا سروس اور صارف کے لیے اس کا بنیادی فائدہ درج کریں۔','उत्पाद या सेवा और ग्राहक के लिए उसका मुख्य लाभ लिखें।'));return;}
 if(type==='Customer thank-you'&&!product){show('nx-business-result',localized('Enter the product or service to thank your customer.','صارف کا شکریہ ادا کرنے کے لیے پروڈکٹ یا سروس درج کریں۔','ग्राहक को धन्यवाद देने के लिए उत्पाद या सेवा लिखें।'));return;}
 if(type==='Product description')businessOutput=product+'\n\n'+localized('Designed for people who want ','ان لوگوں کے لیے موزوں جو چاہتے ہیں: ','उन लोगों के लिए बनाया गया है जो चाहते हैं: ')+benefit+'. '+localized('Contact us for details, availability and current pricing.','تفصیلات، دستیابی اور موجودہ قیمت کے لیے رابطہ کریں۔','विवरण, उपलब्धता और मौजूदा कीमत के लिए संपर्क करें।');
 else if(type==='Promotional post')businessOutput=localized('Discover ','जानیں ','जानिए: ')+product+'.\n\n'+localized('The key benefit: ','بنیادی فائدہ: ','मुख्य लाभ: ')+benefit+'.\n\n'+localized('Message us to learn more. Availability and terms may apply.','مزید معلومات کے لیے پیغام بھیجیں۔ دستیابی اور شرائط لاگو ہو سکتی ہیں۔','अधिक जानकारी के लिए संदेश भेजें। उपलब्धता और शर्तें लागू हो सकती हैं।');
 else if(type==='Customer thank-you')businessOutput=localized('Thank you for choosing ','منتخب کرنے کا شکریہ: ','चुनने के लिए धन्यवाद: ')+product+'. '+(benefit?localized('We are glad it helps with ','ہمیں خوشی ہے کہ یہ مددگار ہے: ','हमें खुशी है कि यह मदद करता है: ')+benefit+'.':localized('We appreciate your support.','ہم آپ کے اعتماد کے شکر گزار ہیں۔','हम आपके सहयोग के आभारी हैं।'));
 else businessOutput=localized('Thank you for your patience','آپ کے صبر کا شکریہ','आपके धैर्य के लिए धन्यवाद')+(product?' '+localized('regarding ','کے بارے میں: ','के संबंध में: ')+product:'')+'. '+localized('We are checking the details and will share an update as soon as possible.','ہم تفصیلات دیکھ رہے ہیں اور جلد از جلد آپ کو آگاہ کریں گے۔','हम विवरण की जांच कर रहे हैं और जल्द से जल्द अपडेट देंगे।');
 show('nx-business-result',businessOutput);
});
$('nx-business-copy').addEventListener('click',async()=>{if(!businessOutput){show('nx-business-copy-status',localized('Create a valid draft first.','پہلے درست مسودہ بنائیں۔','पहले सही ड्राफ्ट बनाएं।'));return;}try{await copyText(businessOutput);show('nx-business-copy-status',localized('Draft copied.','مسودہ کاپی ہو گیا۔','ड्राफ्ट कॉपी हो गया।'));}catch{show('nx-business-copy-status',localized('Clipboard unavailable. Please check browser permissions.','کلپ بورڈ دستیاب نہیں۔ براہِ کرم براؤزر کی اجازت دیکھیں۔','क्लिपबोर्ड उपलब्ध नहीं। कृपया ब्राउज़र अनुमति जांचें।'));}});
$('nx-cv-build').addEventListener('click',()=>{
 const name=value('nx-cv-name'),role=value('nx-cv-role'),skills=value('nx-cv-skills'),experience=value('nx-cv-experience');resumeOutput='';show('nx-cv-download-status','');
 if(!name||!role||!skills||!experience){show('nx-cv-result',localized('Complete all four fields using accurate information. If you have no formal work history, you can describe education, projects or training.','درست معلومات کے ساتھ چاروں خانے پُر کریں۔ رسمی ملازمت کا تجربہ نہ ہو تو تعلیم، منصوبوں یا تربیت کی تفصیل دیں۔','सही जानकारी के साथ चारों फ़ील्ड भरें। औपचारिक नौकरी का अनुभव न हो तो शिक्षा, प्रोजेक्ट या प्रशिक्षण बताएं।'));return;}
 resumeOutput=name+'\n'+localized('Target role: ','مطلوبہ عہدہ: ','लक्षित पद: ')+role+'\n\n'+localized('PROFESSIONAL SUMMARY','پیشہ ورانہ خلاصہ','पेशेवर सारांश')+'\n'+localized('Applicant seeking a ','درخواست گزار اس عہدے کے لیے مواقع تلاش کر رہا ہے: ','आवेदक इस पद के अवसर तलाश रहा है: ')+role+' opportunity. '+localized('Add a short summary based only on your real experience and strengths.','صرف اپنے حقیقی تجربے اور صلاحیتوں پر مبنی مختصر خلاصہ شامل کریں۔','केवल अपने वास्तविक अनुभव और खूबियों पर आधारित छोटा सारांश जोड़ें।')+'\n\n'+localized('KEY SKILLS','اہم مہارتیں','मुख्य कौशल')+'\n'+skills+'\n\n'+localized('EXPERIENCE / EDUCATION','تجربہ / تعلیم','अनुभव / शिक्षा')+'\n'+experience+'\n\n'+localized('REFERENCES','حوالہ جات','संदर्भ')+'\n'+localized('Available upon request.','ضرورت پر فراہم کیے جائیں گے۔','अनुरोध पर उपलब्ध।');
 show('nx-cv-result',resumeOutput);
});
$('nx-cv-download').addEventListener('click',()=>{if(!resumeOutput){show('nx-cv-download-status',localized('Build a valid resume draft first.','پہلے درست ریزیومے کا مسودہ بنائیں۔','पहले सही रिज्यूमे ड्राफ्ट बनाएं।'));return;}download('resume-draft.txt',resumeOutput);show('nx-cv-download-status',localized('Resume draft downloaded.','ریزیومے کا مسودہ ڈاؤن لوڈ ہو گیا۔','रिज्यूमे ड्राफ्ट डाउनलोड हो गया।'));});
$('nx-ideas-generate').addEventListener('click',()=>{
 const topic=value('nx-idea-topic');ideaOutput='';show('nx-ideas-download-status','');
 if(!topic){show('nx-ideas-result',localized('Enter a topic first.','پہلے موضوع درج کریں۔','पहले विषय लिखें।'));return;}
 const lang=currentLanguage(),mode=$('nx-idea-mode')?.value||'content';
 if(mode==='hashtags'){
  const words=topic.toLowerCase().normalize('NFKD').replace(/[^\p{L}\p{N}\s]/gu,'').trim().split(/\s+/).filter(Boolean);
  const root=words.join('')||'ideas';
  ideaOutput=localized('Hashtag ideas for ','کے لیے ہیش ٹیگ تجاویز: ','के लिए हैशटैग सुझाव: ')+topic+'\n\n'+['#'+root,'#'+root+'Ideas','#'+root+'Tips','#Learn'+root,'#Explore'+root,'#Daily'+root,'#Creative'+root,'#Community'+root].join('  ');
 }else if(mode==='business'){
  const focus=/business|idea|startup|کاروبار|व्यवसाय/i.test(topic)?localized('your skills or local demand','آپ کی مہارت یا مقامی طلب','आपकी कौशल या स्थानीय मांग'):topic;
  const ideas={
   en:['Start a small made-to-order service around '+focus+'. Take confirmed orders before buying stock.','Offer a home-based product or service and begin with a limited weekly schedule.','Create a simple online catalogue for '+focus+' and accept enquiries through a contact channel.','Bundle related low-cost products into a useful starter kit for a specific customer group.','Teach a short beginner workshop or one-to-one lesson related to '+focus+'.','Provide a local maintenance, setup or support service with clear fixed packages.','Make downloadable checklists, templates or learning guides for people interested in '+focus+'.','Test a pre-order or subscription offer with a small group before expanding.'],
   ur:[focus+' سے متعلق چھوٹی آرڈر پر تیار ہونے والی سروس شروع کریں؛ سامان خریدنے سے پہلے آرڈر کی تصدیق لیں۔',focus+' سے متعلق گھر سے چلنے والی پروڈکٹ یا سروس محدود ہفتہ وار شیڈول کے ساتھ شروع کریں۔',focus+' کے لیے سادہ آن لائن کیٹلاگ بنائیں اور رابطے کے ذریعے سوالات وصول کریں۔','کسی مخصوص صارف گروپ کے لیے کم قیمت متعلقہ مصنوعات کا مفید ابتدائی پیکج بنائیں۔',focus+' سے متعلق ابتدائی افراد کے لیے مختصر ورکشاپ یا انفرادی سبق دیں۔','واضح مقررہ پیکجز کے ساتھ مقامی مرمت، سیٹ اپ یا معاونت کی سروس دیں۔',focus+' میں دلچسپی رکھنے والوں کے لیے ڈاؤن لوڈ ہونے والی چیک لسٹ، ٹیمپلیٹس یا رہنما مواد بنائیں۔','کاروبار بڑھانے سے پہلے محدود صارفین کے ساتھ پیشگی آرڈر یا سبسکرپشن آزمائیں۔'],
   hi:[focus+' से जुड़ी छोटी ऑर्डर-आधारित सेवा शुरू करें; सामान खरीदने से पहले ऑर्डर पक्का करें।',focus+' से जुड़ा घर-आधारित उत्पाद या सेवा सीमित साप्ताहिक समय के साथ शुरू करें।',focus+' के लिए सरल ऑनलाइन कैटलॉग बनाएं और संपर्क माध्यम से पूछताछ लें।','किसी खास ग्राहक समूह के लिए कम लागत वाले संबंधित उत्पादों का उपयोगी स्टार्टर पैक बनाएं।',focus+' से जुड़ी शुरुआती लोगों की छोटी कार्यशाला या व्यक्तिगत कक्षा दें।','स्पष्ट तय पैकेज के साथ स्थानीय मरम्मत, सेटअप या सहायता सेवा दें।',focus+' में रुचि रखने वालों के लिए डाउनलोड योग्य चेकलिस्ट, टेम्पलेट या गाइड बनाएं।','बढ़ाने से पहले छोटे समूह के साथ प्री-ऑर्डर या सदस्यता का परीक्षण करें।']};
  ideaOutput=ideas[lang].map((line,i)=>(i+1)+'. '+line).join('\n')+'\n\n'+localized('Before spending money: interview potential customers, estimate all costs, check local rules and test demand on a small scale.','رقم خرچ کرنے سے پہلے ممکنہ صارفین سے بات کریں، تمام اخراجات معلوم کریں، مقامی قوانین دیکھیں اور محدود پیمانے پر طلب آزمائیں۔','पैसा खर्च करने से पहले संभावित ग्राहकों से बात करें, सभी लागत जोड़ें, स्थानीय नियम जांचें और छोटे स्तर पर मांग परखें।');
 }else{
  const ideas={
   en:['5 beginner mistakes about '+topic+' and how to avoid them','A simple checklist for getting started with '+topic,'Myth vs fact: what people misunderstand about '+topic,'A step-by-step guide to '+topic,'Three questions to ask before choosing '+topic,'A personal story or lesson about '+topic,'Compare two approaches to '+topic,'Answer a frequently asked question about '+topic],
   ur:[topic+' کے بارے میں نئے لوگوں کی 5 عام غلطیاں اور ان سے بچاؤ',topic+' شروع کرنے کے لیے ایک آسان چیک لسٹ',topic+' کے متعلق غلط فہمیاں اور حقائق',topic+' کے لیے مرحلہ وار رہنمائی',topic+' منتخب کرنے سے پہلے پوچھنے کے لیے تین سوالات',topic+' سے متعلق ذاتی تجربہ یا سبق',topic+' کے دو طریقوں کا موازنہ',topic+' کے بارے میں ایک عام سوال کا جواب'],
   hi:[topic+' से जुड़ी शुरुआती लोगों की 5 आम गलतियां और उनसे बचाव',topic+' शुरू करने के लिए आसान चेकलिस्ट',topic+' से जुड़ी गलतफहमियां और तथ्य',topic+' के लिए चरण-दर-चरण गाइड',topic+' चुनने से पहले पूछने योग्य तीन सवाल',topic+' से जुड़ा व्यक्तिगत अनुभव या सीख',topic+' के दो तरीकों की तुलना',topic+' के बारे में एक आम सवाल का जवाब']};
  ideaOutput=ideas[lang].map((line,i)=>(i+1)+'. '+line).join('\n');
 }
 show('nx-ideas-result',ideaOutput);
});
$('nx-ideas-download').addEventListener('click',()=>{if(!ideaOutput){show('nx-ideas-download-status',localized('Generate valid ideas first.','پہلے درست خیالات بنائیں۔','पहले सही विचार बनाएं।'));return;}download('idea-generator-drafts.txt',ideaOutput);show('nx-ideas-download-status',localized('Ideas downloaded.','خیالات ڈاؤن لوڈ ہو گئے۔','विचार डाउनलोड हो गए।'));});


const agricultureLessons = {
 soil:{title:'Soil health',intro:'Healthy soil supports strong roots, water movement and nutrient availability.',points:['Test representative soil samples through a recognised local laboratory.','Check drainage, salinity, pH and organic matter where tests are available.','Use crop rotation, residue management and suitable organic matter to support soil structure.'],caution:'Do not apply amendments or fertiliser rates based on guesswork; use test results and local extension advice.'},
 water:{title:'Water & irrigation',intro:'Efficient irrigation aims to supply the crop root zone without unnecessary losses.',points:['Check the field for uneven wetting, leaks, runoff and waterlogging.','Where suitable, consider drip or sprinkler systems and maintain filters and lines.','Irrigate according to crop stage, soil moisture and local weather guidance.'],caution:'Water needs vary by crop, soil, growth stage and climate. Avoid fixed schedules copied from another region.'},
 seeds:{title:'Seeds & planting',intro:'Good establishment begins with suitable, healthy seed and locally appropriate planting decisions.',points:['Choose a locally recommended variety for your climate, soil and growing season.','Check certified seed labels, lot details, germination information and expiry.','Prepare a suitable seedbed and follow the local recommended planting depth and spacing.'],caution:'Do not rely on an unverified seed seller or a planting date from a different district.'},
 nutrients:{title:'Plant nutrition',intro:'Balanced plant nutrition starts with understanding soil and crop requirements.',points:['Use soil or plant analysis where available before choosing fertiliser.','Consider organic matter and balanced nutrient management as part of the whole farm plan.','Keep fertiliser dry, labelled and safely stored away from children, animals and water.'],caution:'This learning tool does not prescribe fertiliser brands, quantities or application rates.'},
 pests:{title:'Pests & diseases',intro:'Regular field scouting helps identify problems early and supports safer decisions.',points:['Inspect both sides of leaves, stems, roots and nearby plants; record affected areas.','Compare symptoms with trusted local extension guidance before deciding what caused them.','Use prevention, field hygiene, resistant varieties and integrated pest management where suitable.'],caution:'Never guess a pesticide dose or mix products. Follow the registered product label and local agricultural authority.'},
 calendar:{title:'Crop planning',intro:'Crop calendars depend on location, elevation, water availability and seasonal conditions.',points:['Confirm the current sowing and harvesting window with your district agriculture department.','Plan land preparation, seed availability, irrigation, labour and storage before planting.','Re-check official weather and pest advisories during the growing season.'],caution:'No fixed month-by-month calendar is shown here because planting windows differ by region and year.'},
 harvest:{title:'Harvest & storage',intro:'Careful harvesting and storage protect quality and reduce avoidable post-harvest losses.',points:['Harvest at the locally recommended maturity stage and avoid unnecessary crop damage.','Dry produce to safe crop-specific storage moisture levels using recognised guidance.','Keep stores clean, dry, ventilated as appropriate, and protected from pests and rodents.'],caution:'Storage moisture and handling requirements vary by crop; confirm the correct standard with an official source.'}
};
let agricultureNotes='', activeAgricultureTopic='soil';
const agriTopicButtons=[...oldExpansion.querySelectorAll('[data-agri-topic]')];
function showAgricultureTopic(topic){
 activeAgricultureTopic=topic;
 const item=agricultureLessons[topic]||agricultureLessons.soil;
 show('agri-lesson-title',item.title); show('agri-lesson-intro',item.intro); show('agri-lesson-caution',item.caution);
 const list=$('agri-lesson-points'); if(list) list.replaceChildren(...item.points.map(point=>{const li=document.createElement('li');li.textContent=window.SSGTranslateValue?window.SSGTranslateValue(point,$('language')?.value||'en'):point;return li;}));
 agriTopicButtons.forEach(button=>{const active=button.dataset.agriTopic===topic;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
}
agriTopicButtons.forEach(button=>button.addEventListener('click',()=>showAgricultureTopic(button.dataset.agriTopic)));
const agriResources={
 'Pakistan':[['Pakistan Agricultural Research Council (PARC)','https://www.parc.gov.pk/'],['PARC — Soil, water and plant analysis services','https://www.parc.gov.pk/Detail/M2Y3YjM5YmYtYzM4Zi00ZWM0LWI2YjItMWYyYTJkNDliODJl'],['FAO — Agriculture','https://www.fao.org/'],['CGIAR Climate-Smart Agriculture Guide','https://csaguide.cgiar.org/']],
 'India':[['Indian Council of Agricultural Research (ICAR)','https://www.icar.gov.in/en'],['ICAR publications','https://www.icar.gov.in/en/all-publications'],['FAO — Agriculture','https://www.fao.org/'],['CGIAR Climate-Smart Agriculture Guide','https://csaguide.cgiar.org/']],
 'United Arab Emirates':[['Abu Dhabi Agriculture and Food Safety Authority (ADAFSA)','https://www.adafsa.gov.ae/en/work/agricultural-sustainability/Pages/default.aspx'],['UAE Ministry of Climate Change and Environment','https://www.moccae.gov.ae/'],['FAO — Agriculture','https://www.fao.org/']],
 'Saudi Arabia':[['Ministry of Environment, Water and Agriculture','https://www.mewa.gov.sa/'],['FAO — Agriculture','https://www.fao.org/']],
 'United Kingdom':[['Department for Environment, Food & Rural Affairs','https://www.gov.uk/government/organisations/department-for-environment-food-rural-affairs'],['AHDB — Agriculture and horticulture knowledge','https://ahdb.org.uk/'],['FAO — Agriculture','https://www.fao.org/']],
 'United States':[['US Department of Agriculture (USDA)','https://www.usda.gov/'],['USDA National Agricultural Library','https://www.nal.usda.gov/'],['FAO — Agriculture','https://www.fao.org/']],
 'Canada':[['Agriculture and Agri-Food Canada','https://agriculture.canada.ca/en'],['Government of Canada agriculture resources','https://agriculture.canada.ca/en/agricultural-production'],['FAO — Agriculture','https://www.fao.org/']],
 'Australia':[['Australian Department of Agriculture, Fisheries and Forestry','https://www.agriculture.gov.au/'],['GRDC grower resources','https://grdc.com.au/'],['FAO — Agriculture','https://www.fao.org/']]
};
function updateAgriResources(){
 const country=value('agri-country')||'Pakistan', links=agriResources[country]||agriResources.Pakistan;
 show('agri-resource-caption','Official and research-based resources for '+country+'. Links open the publisher’s website.');
 const list=$('agri-resource-list'); if(!list)return;
 list.replaceChildren(...links.map(([label,url])=>{const li=document.createElement('li'),a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;li.appendChild(a);return li;}));
}
$('agri-country')?.addEventListener('change',updateAgriResources);
$('agri-build-notes')?.addEventListener('click',()=>{
 const crop=value('agri-crop'),checks=[...oldExpansion.querySelectorAll('#nx-agriculture input[type="checkbox"]:checked')].map(input=>input.value);
 agricultureNotes='SSG SMART HUB — Farmer Field Notes\nCountry: '+(value('agri-country')||'Pakistan')+'\nCrop / activity: '+(crop||'Not specified')+'\nDate recorded: '+new Date().toISOString().slice(0,10)+'\n\nCompleted checks:\n'+(checks.length?checks.map(item=>'[x] '+item).join('\n'):'No checks selected')+'\n\nReminder: Educational checklist only. Confirm field decisions with local agricultural extension advice.';
 show('agri-notes-result',agricultureNotes); if($('agri-download-notes'))$('agri-download-notes').disabled=false;
});
$('agri-download-notes')?.addEventListener('click',()=>{if(agricultureNotes)download('ssg-farmer-field-notes.txt',agricultureNotes);});
showAgricultureTopic('soil'); updateAgriResources();

const newsCategories={
 world:{title:'World news',description:'International reporting and updates from established news organisations.',sources:[['UN News','https://news.un.org/en/','Updates and reporting from the United Nations.'],['Reuters World','https://www.reuters.com/world/','International reporting and developing stories.']]},
 science:{title:'Science',description:'Research, space, nature and scientific discoveries. Read original research carefully and distinguish studies from headlines.',sources:[['NASA Science','https://science.nasa.gov/','Space, Earth and scientific mission updates.'],['Nature News','https://www.nature.com/news','Science reporting and research developments.']]},
 technology:{title:'Technology',description:'Technology research, digital innovation and cyber-safety information.',sources:[['MIT Technology Review','https://www.technologyreview.com/','Reporting on emerging technologies and their impact.'],['CISA News','https://www.cisa.gov/news-events','Official cybersecurity alerts and guidance from the US Cybersecurity and Infrastructure Security Agency.']]},
 business:{title:'Business & economy',description:'Economic developments, policy updates and international development information.',sources:[['World Bank News','https://www.worldbank.org/en/news','Development, economic and country updates.'],['IMF News','https://www.imf.org/en/News','International monetary and economic policy updates.']]},
 environment:{title:'Environment & climate',description:'Climate, weather, biodiversity and environmental reporting from international organisations.',sources:[['UN Environment Programme','https://www.unep.org/news-and-stories','Environmental news, analysis and stories.'],['World Meteorological Organization','https://wmo.int/news','Official weather, climate and water information.']]},
 education:{title:'Education & learning',description:'Education policy, learning opportunities and child-focused education information.',sources:[['UNESCO News','https://www.unesco.org/en/articles','Education, science and culture updates.'],['UNICEF Education','https://www.unicef.org/education','Education information and learning initiatives.']]},
 sports:{title:'Sports',description:'Sports organisation updates, competition information and official announcements.',sources:[['Olympics News','https://olympics.com/en/news','Olympic movement news and athlete stories.'],['FIFA News','https://www.fifa.com/news','International football organisation news and announcements.']]},
 daily:{title:'Health & daily life',description:'Public health guidance and practical safety information. For personal medical advice, consult a qualified professional.',sources:[['World Health Organization','https://www.who.int/news','Public health news and official guidance.'],['Ready.gov','https://www.ready.gov/','Practical emergency preparedness information.']]}
};
const newsButtons=[...oldExpansion.querySelectorAll('[data-news-category]')];
let activeNewsCategory='world';
function showNewsCategory(category){
 activeNewsCategory=category;
 const item=newsCategories[category]||newsCategories.world;
 show('news-category-title',item.title);show('news-category-description',item.description);
 const list=$('news-source-list');
 if(list)list.replaceChildren(...item.sources.map(([name,url,description])=>{
  const li=document.createElement('li'),a=document.createElement('a'),span=document.createElement('span');
  a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=name;
  span.textContent=' — '+(window.SSGTranslateValue?window.SSGTranslateValue(description,$('language')?.value||'en'):description);li.append(a,span);return li;
 }));
 newsButtons.forEach(button=>{const active=button.dataset.newsCategory===category;button.classList.toggle('active',active);button.setAttribute('aria-pressed',String(active));});
}
newsButtons.forEach(button=>button.addEventListener('click',()=>showNewsCategory(button.dataset.newsCategory)));
show('news-opened-date','Opened: '+new Intl.DateTimeFormat('en',{dateStyle:'medium'}).format(new Date()));
showNewsCategory('world');
window.addEventListener('ssg:language-change',()=>{
 showAgricultureTopic(activeAgricultureTopic);
 showNewsCategory(activeNewsCategory);
 updateAgriResources();
});
oldExpansion.querySelectorAll('[data-news-answer]').forEach(button=>button.addEventListener('click',()=>{
 const correct=button.dataset.newsAnswer==='nitrogen';
 show('news-quiz-feedback',correct?'Correct! Nitrogen makes up about 78% of Earth’s dry atmosphere.':'Not quite. The correct answer is nitrogen, at about 78% of Earth’s dry atmosphere.');
}));

if (!document.getElementById('ssgHub-style')) {
 const style=document.createElement('style'); style.id='ssgHub-style';
 style.textContent=`

 #nx-news .news-intro{margin:16px 0}#nx-news .news-intro p{margin:8px 0}#nx-news .news-category-tabs{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0}#nx-news .news-category-tabs .tab{min-height:40px}#nx-news .news-sources{margin:16px 0;min-height:220px}#nx-news .news-source-heading{display:flex;align-items:flex-start;justify-content:space-between;gap:12px}#nx-news .news-source-heading h3{margin:6px 0}#nx-news .news-date{font-size:.78rem;color:#a9bed6;white-space:nowrap}#nx-news .news-sources li{margin:13px 0;color:#dbe8f7;line-height:1.5}#nx-news .news-sources a{color:#8ceaf0;font-weight:700;overflow-wrap:anywhere}#nx-news .news-literacy,#nx-news .news-quiz{margin:16px 0}#nx-news .news-literacy li{margin:8px 0;color:#dbe8f7}#nx-news .news-quiz-options{display:flex;flex-wrap:wrap;gap:9px}#nx-news .news-quiz-options button{padding:10px 14px;border:1px solid #ffffff30;border-radius:10px;background:#ffffff0b;color:#edf5ff;cursor:pointer}#nx-news .news-quiz-options button:hover,#nx-news .news-quiz-options button:focus-visible{border-color:#79e7ed;outline:2px solid transparent}@media(max-width:640px){#nx-news .news-source-heading{flex-direction:column}#nx-news .news-category-tabs .tab{flex:1 1 calc(50% - 8px)}}
 #nx-agriculture .agri-controls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin:18px 0}
 #nx-agriculture .agri-check{display:flex;align-items:flex-start;gap:9px;margin:10px 0;color:#dbe8f7;font-size:.9rem}
 #nx-agriculture .agri-check input{margin-top:4px;accent-color:#31e6f2}
 #nx-agriculture .agri-topic-area{margin:24px 0}
 #nx-agriculture .agri-topic-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:12px 0}
 #nx-agriculture .agri-lesson{min-height:210px}
 #nx-agriculture .agri-lesson li{margin:8px 0;color:#dbe8f7}
 #nx-agriculture .agri-resources{margin-top:18px}
 #nx-agriculture .agri-resources li{margin:10px 0}
 #nx-agriculture .agri-resources a{overflow-wrap:anywhere}
 @media(max-width:640px){#nx-agriculture .agri-controls{grid-template-columns:1fr}#nx-agriculture .agri-topic-tabs .tab{flex:1 1 calc(50% - 8px);min-height:42px}}

 /* Dashboard refresh: light blue canvas, pastel tool tiles and a dedicated search row. */
 .topbar{background:linear-gradient(105deg,#123b83,#087bd0 58%,#079be0);border-bottom:1px solid #8ecdf5}
 .topbar .brand,.topbar .brand small{color:#fff}.topbar .logo{background:linear-gradient(135deg,#32e8ed,#9475ff,#ffd166);color:#09214a}
 body:has(#ssgHub-dashboard){background:#edf4ff;color:#10234c}
 #ssgHub-dashboard{margin:18px auto 38px;padding:clamp(16px,2.4vw,28px);border:1px solid #c7d8f4;border-radius:22px;background:linear-gradient(145deg,#f9fbff,#e8f2ff);box-shadow:0 14px 38px rgba(35,82,150,.12);color:#10234c}
 #ssgHub-dashboard .ssgHub-intro{margin-bottom:16px}#ssgHub-dashboard .ssgHub-intro h2{color:#10234c}#ssgHub-dashboard .ssgHub-intro p{color:#334b78}#ssgHub-dashboard .ssgHub-kicker{color:#1554a5}
 #ssgHub-dashboard .ssgHub-free{border-color:#31a56a;color:#167846;background:#e7faef}
 .ssgHub-welcome-banner{display:flex;align-items:center;justify-content:space-between;gap:20px;min-height:150px;margin:12px 0 18px;padding:22px 26px;border:1px solid #b6d7f8;border-radius:18px;background:linear-gradient(110deg,#e5edff,#d9f2ff 62%,#c6e8ff);box-shadow:0 5px 16px #3869a51a}
 .ssgHub-welcome-banner h2{margin:8px 0 4px;color:#10234c;font-size:clamp(1.35rem,2.4vw,2rem)}.ssgHub-welcome-banner p{margin:0;color:#1c315c;font-size:1rem}.ssgHub-welcome-kicker{color:#1554a5;font-weight:850;font-size:.82rem;letter-spacing:.04em}
 .ssgHub-welcome-art{display:flex;align-items:center;gap:14px;color:#10234c}.ssgHub-welcome-art>span{display:grid;place-items:center;width:100px;height:82px;border:5px solid #176bd0;border-radius:12px;background:linear-gradient(135deg,#fff,#c7e9ff);font-size:2.8rem;color:#1883cf;box-shadow:0 8px 18px #315b8b25}.ssgHub-welcome-art small{font-weight:900;font-size:1rem;font-style:italic}
 .ssgHub-search-row{display:grid;grid-template-columns:auto minmax(220px,1fr) auto;align-items:center;gap:14px;margin:0 0 20px;padding:13px 17px;border:1px solid #c4d6f1;border-radius:14px;background:#fff;box-shadow:0 4px 13px #315b8b12}.ssgHub-search-row label{font-weight:850;color:#173b79}.ssgHub-search-row input{width:100%;min-width:0;padding:12px 15px;border:1px solid #b9cde9;border-radius:10px;background:#f7faff;color:#10234c;outline:none}.ssgHub-search-row input:focus{border-color:#2389df;box-shadow:0 0 0 3px #2389df22}.ssgHub-search-hint{color:#62799d;font-size:.82rem;white-space:nowrap}
 #ssgHub-dashboard [hidden],#ssgHub-all-tools [hidden],#ssgHub-workspace [hidden]{display:none!important}
 .ssgHub-primary-card{min-height:210px;padding:22px;color:#111b46;border-radius:18px;box-shadow:0 6px 18px #253f7620}.ssgHub-primary-card.image{background:linear-gradient(125deg,#e6d8ff,#c9b2ff);border-color:#b69be9}.ssgHub-primary-card.pdf{background:linear-gradient(125deg,#ffdce5,#ffb7c7);border-color:#e99aae}.ssgHub-primary-icon{background:#ffffffb8;color:#1757a9}.ssgHub-primary-card strong{color:#111b46}.ssgHub-primary-card small{color:#26345f}.ssgHub-primary-action{padding:10px 18px;border-radius:10px;background:#5324c8;color:#fff}.ssgHub-primary-card.pdf .ssgHub-primary-action{background:#d7192d;color:#fff}
 .ssgHub-quick-access,.ssgHub-connect{border-color:#c9d9ef}.ssgHub-section-heading h3{color:#10234c}.ssgHub-section-note{color:#48628c}.ssgHub-all-tools-link{padding:8px 12px;border:1px solid #aac6e9;border-radius:9px;background:#fff;color:#174b93;font-weight:800}
 .ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}.ssgHub-quick-grid button{min-height:112px;align-items:flex-start;text-align:left;padding:14px 15px;color:#10234c;background:#fff;border-color:#c4d6ef;box-shadow:0 4px 12px #284a7912}.ssgHub-quick-grid button strong{font-size:.98rem;line-height:1.25;color:#10234c}.ssgHub-quick-grid button small{font-size:.77rem;color:#405777}.ssgHub-quick-icon{font-size:1.6rem}.ssgHub-quick-grid button.qr{background:#e0f8ee;border-color:#a7dfc8}.ssgHub-quick-grid button.agri{background:#fff2df;border-color:#e9d1aa}.ssgHub-quick-grid button.news{background:#e0f1ff;border-color:#a8d0f3}.ssgHub-quick-grid button.creator{background:#eee5ff;border-color:#c9b5f2}.ssgHub-quick-grid button.planner{background:#e0faff;border-color:#a8e1e9}.ssgHub-quick-grid button.business{background:#e1f7f1;border-color:#a9dece}.ssgHub-quick-grid button.resume{background:#fff1df;border-color:#e9d1ae}.ssgHub-quick-grid button.ideas{background:#eaeaff;border-color:#c3c2ef}
 .ssgHub-social-item{background:#fff;border-color:#cad9ed}.ssgHub-social-item strong{color:#173b79}.ssgHub-social-item small{color:#607797}
 .ssgHub-legacy-search-hidden{display:none!important}
 @media(max-width:900px){.ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-social-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
 @media(max-width:600px){.ssgHub-welcome-banner{min-height:0;padding:17px;align-items:flex-start}.ssgHub-welcome-art{display:none}.ssgHub-search-row{grid-template-columns:1fr;gap:7px;padding:12px}.ssgHub-search-hint{display:none}.ssgHub-primary-grid{grid-template-columns:1fr}.ssgHub-primary-card{min-height:180px}.ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-quick-grid button{min-height:112px;padding:12px 10px}.ssgHub-section-heading{flex-direction:row;align-items:center}.ssgHub-all-tools-link{white-space:nowrap}}
 .ssgHub-owner-center{margin:28px auto;padding:22px;border:1px solid #ffffff22;border-radius:20px;background:#101e36;color:#edf5ff}.ssgHub-owner-center[hidden]{display:none!important}.ssgHub-owner-center header p,.ssgHub-owner-center small{color:#a6b8d0}.ssgHub-owner-center nav{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0}.ssgHub-owner-center nav button{padding:9px 12px;border:1px solid #29415f;border-radius:9px;background:#142642;color:#edf5ff}.ssgHub-owner-center nav button[aria-selected=true]{border-color:#31e6f2;color:#31e6f2}.ssgHub-owner-center [data-owner-panel]{padding:16px;border:1px solid #29415f;border-radius:12px;background:#0b1a30}.ssgHub-owner-center [hidden]{display:none!important}
 #ssgHub-dashboard{margin:28px auto 48px;padding:clamp(18px,3vw,30px);border:1px solid rgba(105,154,205,.22);border-radius:26px;background:linear-gradient(145deg,rgba(15,36,64,.98),rgba(20,24,53,.97));box-shadow:0 22px 70px rgba(0,0,0,.2)}
 .ssgHub-intro{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:22px}.ssgHub-kicker{color:#79e7ed;font-size:.72rem;font-weight:900;letter-spacing:.16em}.ssgHub-intro h2{margin:6px 0;font-size:clamp(25px,4vw,36px);letter-spacing:-.03em}.ssgHub-intro p{margin:0;color:#b8c8dc}.ssgHub-free{white-space:nowrap;border:1px solid #55e6a5;color:#7af0bb;border-radius:999px;padding:7px 12px;font-size:.72rem;font-weight:900}
 .ssgHub-feature-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ssgHub-feature{min-height:190px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:20px;border:1px solid rgba(150,180,220,.23);border-radius:19px;color:#f2f7ff;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s;background:linear-gradient(145deg,#203a60,#142642)}.ssgHub-feature:hover,.ssgHub-feature:focus-visible{transform:translateY(-3px);border-color:#8bdde8;box-shadow:0 14px 32px #0004;outline:2px solid transparent}.ssgHub-feature.creator{background:linear-gradient(140deg,#3b286c,#20284e)}.ssgHub-feature.smart{background:linear-gradient(140deg,#12526a,#17304e)}.ssgHub-feature.learn{background:linear-gradient(140deg,#27553f,#18364a)}.ssgHub-feature.shop{background:linear-gradient(140deg,#65431f,#302a43)}.ssgHub-feature.business{background:linear-gradient(140deg,#244c68,#25304d)}.ssgHub-feature.explore{background:linear-gradient(140deg,#4c315d,#23314e)}.ssgHub-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;background:#ffffff18;font-size:23px}.ssgHub-label{font-size:.68rem;font-weight:900;letter-spacing:.14em;color:#d5eaff}.ssgHub-feature strong{font-size:1.13rem;line-height:1.25}.ssgHub-feature small{font-size:.83rem;color:#d0d9e7;line-height:1.45}.ssgHub-arrow{margin-top:auto;font-size:.83rem;font-weight:800;color:#9cebf0}
 .ssgHub-location{margin-top:24px;padding:20px;border:1px solid rgba(150,180,220,.23);border-radius:18px;background:#ffffff08}.ssgHub-location h3{margin:6px 0}.ssgHub-location p{color:#b8c8dc}.ssgHub-location label{display:block;margin:10px 0 5px;color:#d5eaff}.ssgHub-location select{width:min(100%,360px);padding:11px;border-radius:10px;border:1px solid #345174;background:#09172b;color:#edf5ff}.ssgHub-location-note{font-size:.8rem}.ssgHub-popular{margin-top:28px;padding-top:22px;border-top:1px solid #ffffff20}.ssgHub-popular h3{margin:4px 0 14px;font-size:1.35rem}.ssgHub-quick-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px}.ssgHub-quick-grid button{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:13px 5px;border:1px solid #ffffff20;border-radius:13px;background:#ffffff0a;color:#9cebf0;font-size:1.25rem;cursor:pointer}.ssgHub-quick-grid button span{font-size:.72rem;color:#e7effa;text-align:center}.ssgHub-quick-grid button:hover,.ssgHub-quick-grid button:focus-visible{border-color:#8bdde8;background:#ffffff14;outline:2px solid transparent}
 .ssgHub-workspace{margin-top:30px;padding:25px;border-radius:22px;background:linear-gradient(145deg,#10233b,#111d34);border:1px solid #ffffff18}.ssgHub-workspace .tool-view{display:none}.ssgHub-workspace .tool-view.active{display:block}.ssgHub-workspace .tool-card:focus-visible{outline:2px solid #79e7ed;outline-offset:3px}
 @media(max-width:900px){.ssgHub-feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
 @media(max-width:560px){#ssgHub-dashboard{padding:15px;border-radius:18px;margin:18px auto 32px}.ssgHub-intro{align-items:flex-start;flex-direction:column}.ssgHub-feature-grid{grid-template-columns:1fr 1fr;gap:9px}.ssgHub-feature{min-height:176px;padding:14px}.ssgHub-feature strong{font-size:.98rem}.ssgHub-feature small{font-size:.76rem}.ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.ssgHub-quick-grid button{padding:11px 3px}.ssgHub-workspace{padding:14px}}

 #ssgHub-dashboard{margin:28px auto 44px;padding:clamp(18px,3vw,32px);border:1px solid rgba(105,154,205,.24);border-radius:26px;background:linear-gradient(145deg,rgba(15,36,64,.98),rgba(20,24,53,.97));box-shadow:0 22px 70px rgba(0,0,0,.2)}
 #ssgHub-dashboard .ssgHub-intro{margin-bottom:26px}
 .ssgHub-primary-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
 .ssgHub-primary-card{min-width:0;min-height:238px;padding:24px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:10px;border:1px solid rgba(150,190,225,.28);border-radius:22px;color:#f2f7ff;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s}
 .ssgHub-primary-card.image{background:linear-gradient(140deg,#0f6275,#173452 78%)}
 .ssgHub-primary-card.pdf{background:linear-gradient(140deg,#46377c,#202c50 78%)}
 .ssgHub-primary-card:hover,.ssgHub-primary-card:focus-visible{transform:translateY(-3px);border-color:#8ceaf0;box-shadow:0 16px 34px #0005;outline:2px solid transparent}
 .ssgHub-primary-icon{width:54px;height:54px;display:grid;place-items:center;border-radius:16px;background:#ffffff1b;font-size:29px}
 .ssgHub-primary-label{font-size:.7rem;font-weight:900;letter-spacing:.15em;color:#d3eaff}
 .ssgHub-primary-card strong{font-size:clamp(1.45rem,2.5vw,2rem);line-height:1.15}
 .ssgHub-primary-card small{max-width:440px;color:#d4e1ef;font-size:.92rem;line-height:1.5}
 .ssgHub-primary-action{margin-top:auto;padding-top:7px;font-weight:850;color:#a6f1f4}
 .ssgHub-quick-access,.ssgHub-connect{margin-top:30px;padding-top:24px;border-top:1px solid #ffffff20}
 .ssgHub-section-heading{display:flex;align-items:center;justify-content:space-between;gap:16px;margin-bottom:14px}
 .ssgHub-section-heading h3{margin:4px 0 0;font-size:1.35rem}
 .ssgHub-section-note{font-size:.82rem;color:#a6b8d0}
 .ssgHub-quick-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
 .ssgHub-quick-grid button{min-width:0;min-height:104px;padding:14px 10px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;border:1px solid #ffffff22;border-radius:15px;background:#ffffff0a;color:#edf5ff;font-weight:750;cursor:pointer;text-align:center;transition:border-color .18s,background .18s}
 .ssgHub-quick-grid button:hover,.ssgHub-quick-grid button:focus-visible{border-color:#79e7ed;background:#ffffff14;outline:2px solid transparent}
 #ssgHub-dashboard .ssgHub-quick-grid button[hidden]{display:none!important}
 #ssgHub-dashboard .ssgHub-intro h2,#ssgHub-dashboard .ssgHub-section-heading h3,#ssgHub-dashboard .ssgHub-connect h3{color:#f2f7ff!important}
 #ssgHub-dashboard .ssgHub-section-note,#ssgHub-dashboard .ssgHub-connect-copy{color:#b8c8dc!important}
 #ssgHub-dashboard .ssgHub-kicker{color:#79e7ed!important}
 .ssgHub-quick-icon{font-size:1.55rem;color:#8ceaf0;line-height:1}
 .ssgHub-connect-copy{margin:0 0 14px;color:#b8c8dc;font-size:.9rem}
 .ssgHub-social-grid{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:10px}
 .ssgHub-social-item{min-width:0;padding:13px 10px;border:1px solid #ffffff1c;border-radius:13px;background:#ffffff08;display:flex;flex-direction:column;gap:4px}
 .ssgHub-social-item strong{font-size:.88rem;color:#edf5ff}
 .ssgHub-social-item small{font-size:.7rem;line-height:1.35;color:#9fb2ca}
 @media(max-width:900px){.ssgHub-social-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
 @media(max-width:600px){
  #ssgHub-dashboard{margin:18px auto 30px;padding:15px;border-radius:19px}
  #ssgHub-dashboard .ssgHub-intro{gap:10px}
  .ssgHub-primary-grid{grid-template-columns:1fr;gap:11px}
  .ssgHub-primary-card{min-height:196px;padding:19px;border-radius:18px}
  .ssgHub-primary-icon{width:46px;height:46px;font-size:25px}
  .ssgHub-section-heading{align-items:flex-start;flex-direction:column;gap:4px}
  .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .ssgHub-quick-grid button{min-height:94px;padding:12px 7px;font-size:.86rem}
  .ssgHub-social-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
  .ssgHub-social-item{padding:11px 9px}
 }
 @media(prefers-reduced-motion:reduce){#ssgHub-dashboard *{scroll-behavior:auto!important;transition:none!important}}

/* Screenshot-aligned dashboard skin */
#ssgHub-dashboard{background:#f1f6ff!important;color:#102044!important;border:1px solid #d2e0f3!important;box-shadow:0 14px 40px #173d6d14!important}
#ssgHub-dashboard .ssgHub-intro h2,#ssgHub-dashboard .ssgHub-section-heading h3,#ssgHub-dashboard .ssgHub-connect h3{color:#102044!important}
#ssgHub-dashboard .ssgHub-intro p,#ssgHub-dashboard .ssgHub-section-note,#ssgHub-dashboard .ssgHub-connect-copy{color:#536783!important}
#ssgHub-dashboard .ssgHub-kicker{color:#245db4!important}
#ssgHub-dashboard .ssgHub-welcome-banner{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:12px 0 20px;padding:24px 28px;border:1px solid #b9d5f3;border-radius:18px;background:linear-gradient(110deg,#d9edff,#eff7ff 60%,#c9e9ff);color:#102044}
#ssgHub-dashboard .ssgHub-welcome-banner h2{margin:7px 0;font-size:clamp(22px,3vw,34px);color:#102044}
#ssgHub-dashboard .ssgHub-welcome-banner p{margin:0;color:#243c60}
#ssgHub-dashboard .ssgHub-welcome-kicker{font-weight:900;color:#174f9d}
#ssgHub-dashboard .ssgHub-welcome-art{min-width:180px;text-align:center;color:#174f9d;font-size:3rem}
#ssgHub-dashboard .ssgHub-welcome-art small{display:block;font-size:1rem;font-weight:850;line-height:1.2}
#ssgHub-dashboard .ssgHub-search-row{display:grid;grid-template-columns:auto minmax(180px,1fr) auto;align-items:center;gap:12px;margin:16px 0}
#ssgHub-dashboard .ssgHub-search-row label{font-weight:800;color:#18345d}
#ssgHub-dashboard .ssgHub-search-row input{width:100%;padding:11px 13px;border:1px solid #c5d5e9;border-radius:10px;background:#fff;color:#102044}
#ssgHub-dashboard .ssgHub-search-hint{font-size:.78rem;color:#647a96}
 #ssgHub-dashboard .ssgHub-search-clear{border:1px solid #b8cbe3;border-radius:9px;padding:9px 13px;background:#fff;color:#174f9d;font-weight:800}
 #ssgHub-dashboard .ssgHub-search-clear[hidden]{display:none!important}
 #ssgHub-dashboard .ssgHub-search-results{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px;margin:-5px 0 16px;padding:12px;border:1px solid #c9d9ef;border-radius:14px;background:#fff}
 #ssgHub-dashboard .ssgHub-search-results[hidden]{display:none!important}
 #ssgHub-dashboard .ssgHub-search-result{display:flex;flex-direction:column;align-items:flex-start;gap:4px;min-width:0;padding:12px 14px;border:1px solid #d4e1f0;border-radius:11px;background:#f7faff;color:#102044;text-align:left;cursor:pointer}
 #ssgHub-dashboard .ssgHub-search-result:hover,#ssgHub-dashboard .ssgHub-search-result:focus-visible{border-color:#2389df;background:#edf6ff}
 #ssgHub-dashboard .ssgHub-search-result small{color:#5b6f89;line-height:1.35}
 #ssgHub-dashboard .ssgHub-search-result>span{margin-top:4px;color:#174f9d;font-size:.78rem;font-weight:850}
 #ssgHub-dashboard .ssgHub-search-empty{grid-column:1/-1;margin:0;padding:8px;color:#536783}
 @media(max-width:600px){#ssgHub-dashboard .ssgHub-search-results{grid-template-columns:1fr}}

 #ssgHub-dashboard .ssgHub-search-row{grid-template-columns:auto minmax(180px,1fr) auto auto}
 #ssgHub-dashboard .ssgHub-quick-tips,#ssgHub-dashboard .ssgHub-connect{display:none!important}
 @media(max-width:600px){#ssgHub-dashboard .ssgHub-search-row{grid-template-columns:1fr auto}#ssgHub-dashboard .ssgHub-search-row label,#ssgHub-dashboard .ssgHub-search-hint{grid-column:1/-1}}

#ssgHub-dashboard .ssgHub-primary-card{min-height:190px;display:grid;grid-template-columns:84px 1fr;grid-template-rows:auto auto auto 1fr;align-items:center;column-gap:18px;padding:20px 24px;color:#102044;border-color:#c4d3e9}
#ssgHub-dashboard .ssgHub-primary-card.image{background:linear-gradient(120deg,#e5d8ff,#f3edff)}
#ssgHub-dashboard .ssgHub-primary-card.pdf{background:linear-gradient(120deg,#ffe0e6,#fff0f2)}
#ssgHub-dashboard .ssgHub-primary-icon{grid-row:1/5;width:76px;height:76px;font-size:42px;background:#ffffffa8;color:#245db4}
#ssgHub-dashboard .ssgHub-primary-label{color:#536783}
#ssgHub-dashboard .ssgHub-primary-card strong{color:#102044}
#ssgHub-dashboard .ssgHub-primary-card small{color:#344966}
#ssgHub-dashboard .ssgHub-primary-action{color:#174f9d}
#ssgHub-dashboard .ssgHub-quick-access,#ssgHub-dashboard .ssgHub-connect{border-color:#d3dfef}
#ssgHub-dashboard .ssgHub-quick-grid button{min-height:105px;background:#fff;color:#102044;border-color:#d0deef}
#ssgHub-dashboard .ssgHub-quick-grid button strong{font-size:.92rem}
#ssgHub-dashboard .ssgHub-quick-grid button small{font-size:.75rem;color:#5a6f8b}
#ssgHub-dashboard .ssgHub-quick-grid button.qr{background:#e3fbf1}
#ssgHub-dashboard .ssgHub-quick-grid button.agri{background:#fff2df}
#ssgHub-dashboard .ssgHub-quick-grid button.news{background:#e2f2ff}
#ssgHub-dashboard .ssgHub-quick-grid button.creator{background:#f0e7ff}
#ssgHub-dashboard .ssgHub-quick-grid button.planner{background:#e2faff}
#ssgHub-dashboard .ssgHub-quick-grid button.business{background:#e3f8ef}
#ssgHub-dashboard .ssgHub-quick-grid button.resume{background:#fff0dc}
#ssgHub-dashboard .ssgHub-quick-grid button.ideas{background:#eceeff}
#ssgHub-dashboard .ssgHub-social-item{background:#fff;border-color:#d3dfef}
#ssgHub-dashboard .ssgHub-social-item strong{color:#102044}
#ssgHub-dashboard .ssgHub-social-item small{color:#647a96}
:root[data-theme="dark"] #ssgHub-dashboard{background:linear-gradient(145deg,#10233e,#142642)!important;color:#edf5ff!important}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-intro h2,:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-section-heading h3,:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-connect h3{color:#edf5ff!important}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-intro p,:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-section-note,:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-connect-copy{color:#b8c8dc!important}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-kicker{color:#79e7ed!important}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-social-item{background:#ffffff08;border-color:#ffffff1c}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-social-item strong{color:#edf5ff}
@media(max-width:700px){#ssgHub-dashboard .ssgHub-welcome-banner{padding:17px;flex-direction:column;align-items:flex-start}#ssgHub-dashboard .ssgHub-welcome-art{display:none}#ssgHub-dashboard .ssgHub-search-row{grid-template-columns:1fr;gap:6px}#ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:1fr}#ssgHub-dashboard .ssgHub-primary-card{min-height:160px;padding:16px;grid-template-columns:58px 1fr;column-gap:12px}#ssgHub-dashboard .ssgHub-primary-icon{width:54px;height:54px;font-size:30px}#ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}


/* Final compact, screenshot-led public dashboard layout */
#ssgHub-dashboard>.ssgHub-intro{display:none!important}
#ssgHub-dashboard{width:min(1320px,calc(100% - 28px));margin:14px auto 30px;padding:clamp(12px,1.8vw,22px);border-radius:20px}
.topbar{background:linear-gradient(105deg,#103c83 0%,#087fc8 58%,#079be4 100%)!important;border-bottom:1px solid #72b8ed}
.topbar .brand,.topbar .navlinks button,.topbar .lang,.topbar .menu-toggle{color:#fff}
.topbar .brand small{color:#e0f2ff}
.topbar .navlinks button:hover,.topbar .navlinks button.active{background:#ffffff20;color:#fff;border-color:#ffffff55}
.topbar .lang{border-color:#ffffff55;background:#ffffff12}
#ssgHub-dashboard .ssgHub-welcome-banner{min-height:136px;margin:0 0 16px;padding:18px 24px;position:relative;overflow:hidden}
#ssgHub-dashboard .ssgHub-welcome-banner>div:first-child{position:relative;z-index:1}
#ssgHub-dashboard .ssgHub-welcome-art{min-width:210px;min-height:94px;display:grid;place-content:center;border-radius:16px;background:linear-gradient(135deg,#d3f2ff,#b6dcff);font-size:2.6rem}
#ssgHub-dashboard .ssgHub-welcome-art small{font-size:.85rem;text-align:center}
#ssgHub-dashboard .ssgHub-search-row{margin:0 0 16px;padding:10px 14px}
#ssgHub-dashboard .ssgHub-primary-grid{gap:14px}
#ssgHub-dashboard .ssgHub-primary-card{min-height:170px;padding:17px 20px}
#ssgHub-dashboard .ssgHub-primary-card strong{font-size:clamp(1.35rem,2.2vw,1.8rem)}
#ssgHub-dashboard .ssgHub-quick-access{display:grid;grid-template-columns:minmax(0,1fr) 220px;column-gap:14px;align-items:stretch;margin-top:16px;padding:14px;border:1px solid #d3dfef;border-radius:16px;background:#e9f1fc}
#ssgHub-dashboard .ssgHub-quick-access>.ssgHub-section-heading{grid-column:1/-1;margin-bottom:10px}
#ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:9px}
#ssgHub-dashboard .ssgHub-quick-grid button{min-height:92px;padding:10px 9px;gap:5px;border-radius:12px}
#ssgHub-dashboard .ssgHub-quick-icon{font-size:1.45rem}
#ssgHub-dashboard .ssgHub-quick-tips{align-self:stretch;padding:13px 14px;border:1px solid #e5d9bd;border-radius:14px;background:linear-gradient(150deg,#fff9e9,#fff2d6);color:#25334b}
#ssgHub-dashboard .ssgHub-quick-tips h3{margin:0 0 11px;font-size:1rem;color:#172b4c}
#ssgHub-dashboard .ssgHub-quick-tips p{margin:9px 0;font-size:.83rem;line-height:1.4;color:#34445d}
#ssgHub-dashboard .ssgHub-quick-tips span{display:block;margin-top:13px;font-weight:850;font-style:italic;color:#174f9d}
#ssgHub-dashboard .ssgHub-connect{margin-top:15px;padding-top:14px}
#ssgHub-dashboard .ssgHub-social-grid{gap:8px}
#ssgHub-dashboard .ssgHub-social-item{padding:10px 12px;border-radius:11px}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-quick-access{background:#142642;border-color:#29415f}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-quick-tips{background:linear-gradient(150deg,#263b56,#1a2b43);border-color:#405574;color:#edf5ff}
:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-quick-tips h3,:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-quick-tips p,:root[data-theme="dark"] #ssgHub-dashboard .ssgHub-quick-tips span{color:#edf5ff}
@media(max-width:820px){#ssgHub-dashboard .ssgHub-quick-access{grid-template-columns:1fr}#ssgHub-dashboard .ssgHub-quick-tips{margin-top:10px}#ssgHub-dashboard .ssgHub-welcome-art{min-width:150px}}
@media(max-width:600px){#ssgHub-dashboard{width:calc(100% - 18px);margin:9px auto 20px;padding:10px;border-radius:15px}#ssgHub-dashboard .ssgHub-welcome-banner{min-height:0;padding:15px}#ssgHub-dashboard .ssgHub-welcome-banner h2{font-size:1.35rem}#ssgHub-dashboard .ssgHub-welcome-banner p{font-size:.88rem}#ssgHub-dashboard .ssgHub-primary-card{min-height:148px;padding:14px}#ssgHub-dashboard .ssgHub-quick-access{padding:10px}#ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}#ssgHub-dashboard .ssgHub-quick-grid button{min-height:88px}#ssgHub-dashboard .ssgHub-section-heading{flex-direction:row;align-items:center}#ssgHub-dashboard .ssgHub-connect{padding-top:12px}}


 /* Compact, consistent dashboard: ten clear tool tiles without oversized cards. */
 #ssgHub-dashboard{margin:10px auto 18px!important;padding:clamp(10px,1.5vw,18px)!important;border-radius:18px!important}
 #ssgHub-dashboard .ssgHub-intro{margin-bottom:8px!important;gap:8px}
 #ssgHub-dashboard .ssgHub-intro h2{font-size:clamp(19px,2vw,25px)!important;margin:2px 0}
 #ssgHub-dashboard .ssgHub-intro p{font-size:.82rem;line-height:1.3}
 #ssgHub-dashboard .ssgHub-free{padding:5px 9px;font-size:.65rem}
 #ssgHub-dashboard .ssgHub-welcome-banner{min-height:0!important;margin:8px 0 10px!important;padding:11px 15px!important;border-radius:13px!important}
 #ssgHub-dashboard .ssgHub-welcome-banner h2{font-size:clamp(16px,2vw,21px)!important;margin:3px 0!important}
 #ssgHub-dashboard .ssgHub-welcome-banner p{font-size:.78rem!important}
 #ssgHub-dashboard .ssgHub-welcome-kicker{font-size:.66rem!important}
 #ssgHub-dashboard .ssgHub-welcome-art{display:none!important}
 #ssgHub-dashboard .ssgHub-search-row{margin:8px 0 10px!important;padding:8px 10px!important;gap:8px!important}
 #ssgHub-dashboard .ssgHub-search-row label{font-size:.8rem}
 #ssgHub-dashboard .ssgHub-search-row input{padding:8px 10px!important;font-size:.86rem}
 #ssgHub-dashboard .ssgHub-search-hint{font-size:.7rem}
 #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:8px!important}
 #ssgHub-dashboard .ssgHub-primary-card{min-height:96px!important;padding:9px!important;display:flex!important;align-items:center!important;justify-content:center!important;gap:4px!important;text-align:center!important;border-radius:13px!important;box-shadow:0 3px 10px #1c355015!important}
 #ssgHub-dashboard .ssgHub-primary-icon{width:31px!important;height:31px!important;grid-row:auto!important;font-size:20px!important;border-radius:9px!important}
 #ssgHub-dashboard .ssgHub-primary-label{font-size:.56rem!important;letter-spacing:.07em!important}
 #ssgHub-dashboard .ssgHub-primary-card strong{font-size:.82rem!important;line-height:1.15!important}
 #ssgHub-dashboard .ssgHub-primary-card small{font-size:.67rem!important;line-height:1.2!important}
 #ssgHub-dashboard .ssgHub-primary-action{font-size:.68rem!important;padding:2px 0!important;margin:0!important}
 #ssgHub-dashboard .ssgHub-quick-access{margin-top:10px!important;padding-top:8px!important}
 #ssgHub-dashboard .ssgHub-section-heading{margin-bottom:7px!important}
 #ssgHub-dashboard .ssgHub-section-heading h3{font-size:.98rem!important;margin:1px 0!important}
 #ssgHub-dashboard .ssgHub-section-heading .ssgHub-kicker{font-size:.58rem!important}
 #ssgHub-dashboard .ssgHub-all-tools-link{font-size:.68rem!important;padding:5px 8px!important}
 #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:8px!important}
 #ssgHub-dashboard .ssgHub-quick-grid button{min-height:88px!important;padding:8px 5px!important;gap:4px!important;border-radius:12px!important}
 #ssgHub-dashboard .ssgHub-quick-icon{font-size:1.25rem!important}
 #ssgHub-dashboard .ssgHub-quick-grid button strong{font-size:.76rem!important;line-height:1.15!important}
 #ssgHub-dashboard .ssgHub-quick-grid button small{font-size:.63rem!important;line-height:1.15!important}
 #ssgHub-dashboard .ssgHub-connect,#ssgHub-dashboard .ssgHub-quick-tips{display:none!important}
 @media(max-width:760px){
  #ssgHub-dashboard{width:calc(100% - 12px)!important;margin:6px auto 14px!important;padding:9px!important}
  #ssgHub-dashboard .ssgHub-intro{flex-direction:row!important;align-items:center!important}
  #ssgHub-dashboard .ssgHub-intro h2{font-size:18px!important}
  #ssgHub-dashboard .ssgHub-intro p{font-size:.72rem!important}
  #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}
  #ssgHub-dashboard .ssgHub-primary-card{min-height:76px!important;display:grid!important;grid-template-columns:34px 1fr!important;grid-template-rows:auto auto!important;column-gap:8px!important;text-align:left!important;justify-content:stretch!important}
  #ssgHub-dashboard .ssgHub-primary-icon{grid-column:1;grid-row:1/3!important;width:32px!important;height:32px!important}
  #ssgHub-dashboard .ssgHub-primary-label{display:none!important}
  #ssgHub-dashboard .ssgHub-primary-card strong{font-size:.78rem!important;align-self:end}
  #ssgHub-dashboard .ssgHub-primary-card small{display:none!important}
  #ssgHub-dashboard .ssgHub-primary-action{font-size:.62rem!important;align-self:start}
  #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}
  #ssgHub-dashboard .ssgHub-quick-grid button{min-height:70px!important;display:grid!important;grid-template-columns:28px 1fr!important;grid-template-rows:auto auto!important;column-gap:7px!important;text-align:left!important;justify-items:start!important;align-content:center!important;padding:7px 8px!important}
  #ssgHub-dashboard .ssgHub-quick-icon{grid-column:1;grid-row:1/3;font-size:1.2rem!important;align-self:center}
  #ssgHub-dashboard .ssgHub-quick-grid button strong{font-size:.73rem!important;align-self:end}
  #ssgHub-dashboard .ssgHub-quick-grid button small{font-size:.6rem!important;align-self:start}
  #ssgHub-dashboard .ssgHub-section-heading{flex-direction:row!important;align-items:center!important}
  #ssgHub-dashboard .ssgHub-search-row{grid-template-columns:1fr auto!important}
  #ssgHub-dashboard .ssgHub-search-row label,#ssgHub-dashboard .ssgHub-search-hint{grid-column:1/-1}
  #ssgHub-dashboard .ssgHub-search-hint{display:none!important}
 }
 @media(max-width:360px){
  #ssgHub-dashboard .ssgHub-quick-grid button{grid-template-columns:24px 1fr!important;padding:6px!important}
  #ssgHub-dashboard .ssgHub-quick-grid button strong{font-size:.68rem!important}
 }

 /* Final responsive layout and search visibility overrides. */
 #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important}
 #ssgHub-dashboard [hidden],#ssgHub-all-tools [hidden],#ssgHub-workspace [hidden]{display:none!important}
 @media(max-width:760px){
  #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:minmax(0,1fr)!important}
  #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}
 }


 
 /* Dashboard structural repair: remove the unused side column and nested gutters. */
 #ssgHub-dashboard{
   width:100%!important;
   max-width:100%!important;
   box-sizing:border-box!important;
   margin:12px 0 22px!important;
 }
 #ssgHub-dashboard .ssgHub-primary-grid{
   display:grid!important;
   grid-template-columns:repeat(2,minmax(0,1fr))!important;
   width:100%!important;
   gap:14px!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card{
   width:100%!important;
   min-width:0!important;
   min-height:124px!important;
   padding:12px 16px!important;
   border-radius:18px!important;
   box-sizing:border-box!important;
   display:grid!important;
   grid-template-columns:48px minmax(0,1fr) auto!important;
   grid-template-rows:auto auto auto!important;
   align-items:center!important;
   column-gap:12px!important;
   row-gap:2px!important;
   text-align:left!important;
   transition:transform .18s ease,box-shadow .18s ease!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card:hover{
   transform:translateY(-2px)!important;
   box-shadow:0 12px 24px rgba(27,52,100,.18)!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{
   grid-column:1;grid-row:1/4!important;
   width:46px!important;height:46px!important;
   display:grid!important;place-items:center!important;
   border-radius:14px!important;font-size:1.65rem!important;
   box-shadow:0 4px 12px rgba(35,50,100,.10)!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-label{
   grid-column:2/4!important;grid-row:1!important;
   font-size:.66rem!important;letter-spacing:.11em!important;font-weight:900!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card strong{
   grid-column:2!important;grid-row:2!important;
   font-size:1.2rem!important;line-height:1.15!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card small{
   grid-column:2!important;grid-row:3!important;
   font-size:.76rem!important;line-height:1.3!important;
   max-width:48ch!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-action{
   grid-column:3!important;grid-row:2/4!important;
   padding:8px 10px!important;font-size:.75rem!important;
   white-space:nowrap!important;
 }
 #ssgHub-dashboard .ssgHub-quick-access{
   display:block!important;
   width:100%!important;
   min-width:0!important;
   box-sizing:border-box!important;
   grid-template-columns:none!important;
   margin-top:16px!important;
 }
 #ssgHub-dashboard .ssgHub-quick-access>.ssgHub-section-heading{
   display:flex!important;
   width:100%!important;
   grid-column:auto!important;
   justify-content:space-between!important;
   align-items:center!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid{
   display:grid!important;
   width:100%!important;
   grid-template-columns:repeat(4,minmax(0,1fr))!important;
   gap:10px!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid>button{
   width:100%!important;
   min-width:0!important;
   min-height:94px!important;
   padding:10px 12px!important;
   border-radius:15px!important;
   box-sizing:border-box!important;
   position:relative!important;
   overflow:hidden!important;
   transition:transform .18s ease,box-shadow .18s ease!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid>button::before{
   content:"";position:absolute;inset:0 0 auto;height:4px;
   background:currentColor;opacity:.32;
 }
 #ssgHub-dashboard .ssgHub-quick-grid>button:hover{
   transform:translateY(-2px)!important;
   box-shadow:0 10px 20px rgba(27,52,100,.14)!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid .ssgHub-quick-icon{
   display:inline-grid!important;place-items:center!important;
   width:34px!important;height:34px!important;
   border-radius:11px!important;background:rgba(255,255,255,.72)!important;
   font-size:1.25rem!important;margin-bottom:4px!important;
 }
 #ssgHub-dashboard .ssgHub-search-row{
   display:grid!important;
   width:100%!important;
   box-sizing:border-box!important;
   grid-template-columns:auto minmax(0,1fr) auto auto!important;
 }
 #ssgHub-dashboard .ssgHub-search-row input{min-width:0!important;width:100%!important;box-sizing:border-box!important}
 #ssgHub-dashboard .ssgHub-search-results{width:100%!important;box-sizing:border-box!important}
 #ssgHub-main-workspace,#ssgHub-workspace{width:100%!important;max-width:100%!important;box-sizing:border-box!important}
 #ssgHub-main-workspace #toolViews{display:block!important;width:100%!important;max-width:100%!important}
 #ssgHub-main-workspace .tool-view.active{display:block!important;width:100%!important;max-width:100%!important;box-sizing:border-box!important}
 @media(max-width:760px){
   #ssgHub-dashboard{margin:8px 0 16px!important;padding:11px!important}
   #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:minmax(0,1fr)!important;gap:9px!important}
   #ssgHub-dashboard .ssgHub-primary-card{
     min-height:94px!important;padding:8px 10px!important;
     grid-template-columns:36px minmax(0,1fr)!important;
     grid-template-rows:auto auto auto!important;
     column-gap:9px!important;row-gap:1px!important;
   }
   #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{
     width:34px!important;height:34px!important;grid-column:1!important;grid-row:1/4!important;
     font-size:1.25rem!important;border-radius:11px!important;
   }
   #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-label{grid-column:2!important;font-size:.58rem!important}
   #ssgHub-dashboard .ssgHub-primary-card strong{grid-column:2!important;font-size:1rem!important}
   #ssgHub-dashboard .ssgHub-primary-card small{grid-column:2!important;font-size:.68rem!important;line-height:1.2!important}
   #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-action{display:none!important}
   #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button{min-height:82px!important;padding:8px 8px!important}
   #ssgHub-dashboard .ssgHub-search-row{grid-template-columns:minmax(0,1fr) auto!important;gap:7px!important}
   #ssgHub-dashboard .ssgHub-search-row label{grid-column:1/-1!important}
   #ssgHub-dashboard .ssgHub-search-row input{grid-column:1!important}
   #ssgHub-dashboard .ssgHub-search-clear{grid-column:2!important}
   #ssgHub-dashboard .ssgHub-search-hint{display:none!important}
   #ssgHub-dashboard .ssgHub-section-heading{flex-direction:row!important;align-items:center!important}
 }
 @media(max-width:360px){
   #ssgHub-dashboard .ssgHub-primary-card{min-height:132px!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button{padding:8px 6px!important}
 }

 /* Final dashboard visibility and visual identity pass. */
 #ssgHub-dashboard [hidden]{display:none!important}
 #ssgHub-dashboard .ssgHub-welcome-banner{
   position:relative!important;overflow:hidden!important;
   background:linear-gradient(118deg,#10265b 0%,#174a91 54%,#2675b9 100%)!important;
   border:1px solid #2b5f9e!important;border-radius:22px!important;
   padding:24px 28px!important;box-shadow:0 14px 32px rgba(19,52,105,.18)!important;
 }
 #ssgHub-dashboard .ssgHub-welcome-banner h2,#ssgHub-dashboard .ssgHub-welcome-banner p,
 #ssgHub-dashboard .ssgHub-welcome-kicker,#ssgHub-dashboard .ssgHub-welcome-art{color:#fff!important}
 #ssgHub-dashboard .ssgHub-welcome-banner p{opacity:.88!important}
 #ssgHub-dashboard .ssgHub-welcome-art{background:rgba(255,255,255,.12)!important;border:1px solid rgba(255,255,255,.2)!important;border-radius:18px!important;padding:12px!important}
 #ssgHub-dashboard .ssgHub-primary-card.image{
   background:linear-gradient(125deg,#5426b8 0%,#7544d8 58%,#9869ef 100%)!important;
   border:1px solid #6336c6!important;color:#fff!important;box-shadow:0 12px 26px rgba(91,48,180,.2)!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card.pdf{
   background:linear-gradient(125deg,#b92e55 0%,#df4969 58%,#f17882 100%)!important;
   border:1px solid #c83b60!important;color:#fff!important;box-shadow:0 12px 26px rgba(190,49,89,.18)!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card.image strong,#ssgHub-dashboard .ssgHub-primary-card.pdf strong,
 #ssgHub-dashboard .ssgHub-primary-card.image small,#ssgHub-dashboard .ssgHub-primary-card.pdf small,
 #ssgHub-dashboard .ssgHub-primary-card.image .ssgHub-primary-label,#ssgHub-dashboard .ssgHub-primary-card.pdf .ssgHub-primary-label,
 #ssgHub-dashboard .ssgHub-primary-card.image .ssgHub-primary-action,#ssgHub-dashboard .ssgHub-primary-card.pdf .ssgHub-primary-action{color:#fff!important}
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{background:rgba(255,255,255,.18)!important;color:#fff!important;border:1px solid rgba(255,255,255,.26)!important}
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-label{opacity:.84!important}
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-action{background:rgba(255,255,255,.16)!important;border:1px solid rgba(255,255,255,.3)!important;border-radius:11px!important;padding:9px 12px!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button{border:1px solid #d9e2f1!important;border-radius:17px!important;box-shadow:0 5px 14px rgba(31,58,99,.07)!important;text-align:left!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.qr{background:linear-gradient(145deg,#e7f1ff,#f7faff)!important;border-color:#c8dcfa!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.agri{background:linear-gradient(145deg,#e5f7e9,#f7fcf7)!important;border-color:#c8e9d0!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.news{background:linear-gradient(145deg,#e4f4fb,#f7fcff)!important;border-color:#c7e6f2!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.creator{background:linear-gradient(145deg,#f0e9ff,#fbf9ff)!important;border-color:#ded0fb!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.planner{background:linear-gradient(145deg,#fff2df,#fffaf3)!important;border-color:#f3dfbd!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.business{background:linear-gradient(145deg,#e7f4f0,#f8fcfa)!important;border-color:#cce7de!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.resume{background:linear-gradient(145deg,#fceaf0,#fff8fa)!important;border-color:#f2d3df!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button.ideas{background:linear-gradient(145deg,#fff8d9,#fffdf1)!important;border-color:#eee3ae!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button .ssgHub-quick-icon{width:40px!important;height:40px!important;border-radius:13px!important;background:rgba(255,255,255,.82)!important;box-shadow:0 3px 9px rgba(31,58,99,.08)!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button strong{font-weight:850!important;color:#142b4d!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button small{color:#506783!important}
 #ssgHub-dashboard .ssgHub-section-heading h3{font-size:1.15rem!important;letter-spacing:-.02em!important}
 #ssgHub-dashboard .ssgHub-all-tools-link{border-radius:10px!important;padding:9px 12px!important;background:#edf4ff!important}
 #ssgHub-dashboard .ssgHub-primary-card[hidden],#ssgHub-dashboard .ssgHub-quick-grid>button[hidden]{display:none!important}
 @media(max-width:760px){
   #ssgHub-dashboard .ssgHub-welcome-banner{padding:17px!important;border-radius:17px!important}
   #ssgHub-dashboard .ssgHub-welcome-art{display:none!important}
   #ssgHub-dashboard .ssgHub-primary-card.image,#ssgHub-dashboard .ssgHub-primary-card.pdf{box-shadow:0 7px 16px rgba(31,58,99,.14)!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button{min-height:92px!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button .ssgHub-quick-icon{width:34px!important;height:34px!important}
 }




 /* Compact three-feature dashboard: Image, PDF and QR together; seven remaining tools in one tight grid. */
 #ssgHub-dashboard{width:min(1180px,calc(100% - 24px))!important;max-width:1180px!important;margin:10px auto 18px!important;padding:12px!important;box-sizing:border-box!important}
 #ssgHub-dashboard>.ssgHub-intro{display:none!important}
 #ssgHub-dashboard .ssgHub-welcome-banner{min-height:0!important;margin:0 0 10px!important;padding:10px 14px!important;border-radius:13px!important}
 #ssgHub-dashboard .ssgHub-welcome-banner h2{font-size:clamp(16px,1.8vw,21px)!important;margin:2px 0!important}
 #ssgHub-dashboard .ssgHub-welcome-banner p{font-size:.76rem!important;margin:0!important}
 #ssgHub-dashboard .ssgHub-welcome-kicker{font-size:.62rem!important}
 #ssgHub-dashboard .ssgHub-welcome-art{display:none!important}
 #ssgHub-dashboard .ssgHub-search-row{margin:0 0 10px!important;padding:8px 10px!important;gap:8px!important}
 #ssgHub-dashboard .ssgHub-search-row label{font-size:.78rem!important}
 #ssgHub-dashboard .ssgHub-search-row input{padding:8px 10px!important;min-width:0!important}
 #ssgHub-dashboard .ssgHub-primary-grid{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:9px!important;margin:0!important}
 #ssgHub-dashboard .ssgHub-primary-card{min-width:0!important;min-height:112px!important;height:auto!important;padding:10px 12px!important;display:grid!important;grid-template-columns:38px minmax(0,1fr)!important;grid-template-rows:auto auto auto!important;column-gap:9px!important;row-gap:2px!important;align-content:center!important;border-radius:14px!important;box-sizing:border-box!important;text-align:left!important}
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{grid-column:1!important;grid-row:1/4!important;width:36px!important;height:36px!important;font-size:1.3rem!important}
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-label{grid-column:2!important;grid-row:1!important;font-size:.56rem!important;letter-spacing:.08em!important}
 #ssgHub-dashboard .ssgHub-primary-card strong{grid-column:2!important;grid-row:2!important;font-size:1rem!important;line-height:1.12!important}
 #ssgHub-dashboard .ssgHub-primary-card small{grid-column:2!important;grid-row:3!important;display:block!important;font-size:.66rem!important;line-height:1.2!important}
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-action{display:none!important}
 #ssgHub-dashboard .ssgHub-primary-card.qr{background:linear-gradient(125deg,#087b68,#16a58b)!important;border:1px solid #07846f!important;color:#fff!important;box-shadow:0 7px 16px rgba(8,123,104,.16)!important}
 #ssgHub-dashboard .ssgHub-primary-card.qr strong,#ssgHub-dashboard .ssgHub-primary-card.qr small,#ssgHub-dashboard .ssgHub-primary-card.qr .ssgHub-primary-label{color:#fff!important}
 #ssgHub-dashboard .ssgHub-quick-access{display:block!important;margin:10px 0 0!important;padding:10px!important;border-radius:14px!important}
 #ssgHub-dashboard .ssgHub-section-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8px!important;margin:0 0 8px!important}
 #ssgHub-dashboard .ssgHub-section-heading h3{font-size:.98rem!important;margin:0!important}
 #ssgHub-dashboard .ssgHub-section-heading .ssgHub-kicker{font-size:.58rem!important}
 #ssgHub-dashboard .ssgHub-all-tools-link{padding:5px 8px!important;font-size:.68rem!important}
 #ssgHub-dashboard .ssgHub-quick-grid{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:8px!important;width:100%!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button{min-width:0!important;min-height:76px!important;padding:7px 8px!important;display:grid!important;grid-template-columns:28px minmax(0,1fr)!important;grid-template-rows:auto auto!important;column-gap:7px!important;row-gap:2px!important;align-content:center!important;justify-items:start!important;border-radius:12px!important;text-align:left!important;box-sizing:border-box!important}
 #ssgHub-dashboard .ssgHub-quick-grid .ssgHub-quick-icon{grid-column:1!important;grid-row:1/3!important;width:27px!important;height:27px!important;font-size:1rem!important;align-self:center!important;margin:0!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button strong{grid-column:2!important;grid-row:1!important;font-size:.72rem!important;line-height:1.12!important;align-self:end!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button small{grid-column:2!important;grid-row:2!important;font-size:.59rem!important;line-height:1.12!important;align-self:start!important}
 #ssgHub-dashboard .ssgHub-connect,#ssgHub-dashboard .ssgHub-quick-tips{display:none!important}
 #ssgHub-dashboard [hidden]{display:none!important}
 @media(max-width:760px){
  #ssgHub-dashboard{width:calc(100% - 14px)!important;margin:7px auto 14px!important;padding:9px!important}
  #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}
  #ssgHub-dashboard .ssgHub-primary-card{min-height:82px!important;padding:8px!important;grid-template-columns:31px minmax(0,1fr)!important;column-gap:7px!important}
  #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{width:30px!important;height:30px!important;font-size:1.1rem!important}
  #ssgHub-dashboard .ssgHub-primary-card strong{font-size:.84rem!important}
  #ssgHub-dashboard .ssgHub-primary-card small{font-size:.59rem!important}
  #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}
  #ssgHub-dashboard .ssgHub-quick-grid>button{min-height:64px!important;padding:6px 7px!important;grid-template-columns:25px minmax(0,1fr)!important;column-gap:6px!important}
  #ssgHub-dashboard .ssgHub-quick-grid .ssgHub-quick-icon{width:24px!important;height:24px!important;font-size:.9rem!important}
  #ssgHub-dashboard .ssgHub-quick-grid>button strong{font-size:.69rem!important}
  #ssgHub-dashboard .ssgHub-quick-grid>button small{font-size:.56rem!important}
  #ssgHub-dashboard .ssgHub-search-row{grid-template-columns:minmax(0,1fr) auto!important}
  #ssgHub-dashboard .ssgHub-search-row label{grid-column:1/-1!important}
  #ssgHub-dashboard .ssgHub-search-row input{grid-column:1!important}
  #ssgHub-dashboard .ssgHub-search-clear{grid-column:2!important}
  #ssgHub-dashboard .ssgHub-search-hint{display:none!important}
 }
 @media(max-width:360px){
  #ssgHub-dashboard .ssgHub-primary-card{grid-template-columns:26px minmax(0,1fr)!important;column-gap:5px!important}
  #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{width:25px!important;height:25px!important;font-size:.9rem!important}
  #ssgHub-dashboard .ssgHub-quick-grid>button strong{font-size:.64rem!important}
 }
 
 /* Mobile-first compact workspaces. Desktop expands this same structure at wider breakpoints. */
 #ssgHub-main-workspace.section,#ssgHub-workspace.section{
   width:100vw!important;max-width:100vw!important;
   margin-left:calc(50% - 50vw)!important;margin-right:calc(50% - 50vw)!important;
   padding:5px 0 10px!important;box-sizing:border-box!important;
 }
 #ssgHub-all-tools:has(+ #ssgHub-main-workspace .tool-view.active){display:none!important}
 #ssgHub-workspace:has(.tool-view.active)>.section-head,
 #ssgHub-workspace:has(.tool-view.active) #nx-grid{display:none!important}
 #ssgHub-main-workspace #toolViews,#ssgHub-workspace .tool-view{min-width:0!important}
 .tool-view.active{
   position:relative!important;inset:auto!important;z-index:1!important;display:block!important;
   box-sizing:border-box!important;width:calc(100% - 10px)!important;max-width:none!important;
   margin:5px auto!important;padding:9px!important;border:1px solid var(--line)!important;
   border-radius:13px!important;overflow:visible!important;overflow-x:hidden!important;
   background:var(--panel)!important;scroll-margin-top:8px!important;
 }
 .tool-view.active>.tool-title{
   position:static!important;display:flex!important;align-items:center!important;
   justify-content:space-between!important;gap:8px!important;
   margin:0 0 8px!important;padding:0 0 7px!important;
   border-bottom:1px solid var(--line)!important;background:transparent!important;
 }
 .tool-view.active>.tool-title h2{font-size:18px!important;line-height:1.2!important;margin:0!important}
 .tool-view.active>.tool-title .close{flex:0 0 auto;padding:6px 9px!important;font-size:12px!important}
 .tool-view.active .panels{
   display:grid!important;grid-template-columns:minmax(0,1fr)!important;
   align-items:start!important;gap:8px!important;width:100%!important;max-width:none!important;margin:0!important;
 }
 .tool-view.active .panel{
   box-sizing:border-box!important;min-width:0!important;min-height:0!important;
   margin:0!important;padding:10px!important;border-radius:11px!important;
 }
 .tool-view.active .panel h3{font-size:15px!important;line-height:1.25!important;margin:0 0 7px!important}
 .tool-view.active .field{box-sizing:border-box!important;width:100%;max-width:100%;margin:4px 0 8px!important;padding:7px 9px!important;min-height:36px!important}
 .tool-view.active textarea.field{min-height:68px!important}
 .tool-view.active .field-label{margin:5px 0 3px!important;font-size:12px!important}
 .tool-view.active .btn.small{padding:7px 10px!important;font-size:12px!important}
 .tool-view.active .result{min-height:36px!important;margin:7px 0!important;padding:9px!important}
 .tool-view.active .status,.tool-view.active .editor-status{min-height:0!important;margin:5px 0!important}
 .tool-view.active .notice{font-size:11px!important;line-height:1.4!important;margin:7px 0!important}
 .tool-view.active p{margin:6px 0!important}
 .tool-view.active .tabs,.tool-view.active .agri-topic-tabs,.tool-view.active .news-category-tabs{
   display:flex!important;flex-wrap:wrap!important;gap:5px!important;margin:8px 0 10px!important
 }
 .tool-view.active .tab{padding:6px 8px!important;font-size:11px!important}
 .tool-view.active .editor-stage{max-width:100%!important;min-height:110px!important;max-height:38dvh!important;padding:5px!important}
 .tool-view.active .editor-actions{display:flex!important;flex-wrap:wrap!important;gap:7px!important;margin-top:8px!important}
 .tool-view.active .editor-actions>*{flex:1 1 100%!important;min-width:0!important}
 .tool-view.active .agri-controls{display:grid!important;grid-template-columns:minmax(0,1fr)!important;gap:8px!important}
 .tool-view.active .agri-topic-area,.tool-view.active .agri-resources{margin-top:9px!important}
 .tool-view.active .news-intro,.tool-view.active .news-sources,.tool-view.active .news-literacy,.tool-view.active .news-quiz{margin:8px 0!important}
 #tool-image .panels{grid-template-columns:minmax(0,1fr)!important}
 #tool-pdf .panels{grid-template-columns:minmax(0,1fr)!important}
 #tool-qr{width:calc(100% - 10px)!important;max-width:none!important}
 #tool-qr .qr-output-panel #qrResult{display:grid;place-items:center;min-height:0!important}
 #tool-qr .qr-output-panel #qrResult canvas,#tool-qr .qr-output-panel #qrResult img{max-width:100%!important;height:auto!important}
 #tool-qr .qr-settings{display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;gap:7px!important}
 #tool-qr .qr-settings .field-label{grid-column:1/-1!important}
 /* Desktop is an expansion of the compact mobile layout, not a separate oversized design. */
 @media(min-width:901px){
   #ssgHub-main-workspace.section,#ssgHub-workspace.section{
     width:100%!important;max-width:100%!important;margin-left:0!important;margin-right:0!important;
     padding:8px 0 14px!important
   }
   .tool-view.active{
     width:min(1160px,calc(100% - 24px))!important;max-width:1160px!important;
     margin:8px auto!important;padding:12px!important;border-radius:16px!important
   }
   .tool-view.active>.tool-title{gap:10px!important;margin-bottom:10px!important;padding-bottom:8px!important}
   .tool-view.active>.tool-title h2{font-size:clamp(19px,2vw,23px)!important}
   .tool-view.active .panels{
     grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr))!important;gap:10px!important
   }
   .tool-view.active .panel{padding:12px!important;border-radius:12px!important}
   .tool-view.active .field{padding:8px 10px!important;min-height:38px!important}
   .tool-view.active .tab{padding:6px 9px!important;font-size:12px!important}
   .tool-view.active .editor-stage{min-height:120px!important;max-height:44dvh!important;padding:7px!important}
   .tool-view.active .editor-actions>*{flex:1 1 130px!important}
   .tool-view.active .agri-controls{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:10px!important}
   #tool-image .panels{grid-template-columns:minmax(0,1fr)!important}
   #tool-pdf .panels{grid-template-columns:repeat(2,minmax(0,1fr))!important}
   #tool-qr{width:min(760px,calc(100% - 24px))!important;max-width:760px!important}
   #tool-qr .qr-settings{grid-template-columns:minmax(0,1fr) auto!important}
 }
 @media(min-width:1200px){
   .tool-view.active{padding:14px!important}
   .tool-view.active .panels{gap:12px!important}
 }
 @media(max-width:360px){
   .tool-view.active{padding:8px!important}
   .tool-view.active>.tool-title h2{font-size:16px!important}
   .tool-view.active .panel{padding:9px!important}
 }

 /* HOME SCREEN + NAVIGATION: mobile is the source layout; desktop progressively expands it. */
 #ssgHub-dashboard{
   box-sizing:border-box!important;width:calc(100% - 12px)!important;max-width:none!important;
   margin:6px auto 12px!important;padding:8px!important;border-radius:13px!important;
 }
 #ssgHub-dashboard>.ssgHub-intro{display:none!important}
 #ssgHub-dashboard .ssgHub-welcome-banner{
   display:block!important;min-height:0!important;margin:0 0 8px!important;padding:10px!important;
   border-radius:10px!important;
 }
 #ssgHub-dashboard .ssgHub-welcome-banner h2{font-size:1.08rem!important;line-height:1.2!important;margin:2px 0!important}
 #ssgHub-dashboard .ssgHub-welcome-banner p{font-size:.72rem!important;line-height:1.3!important}
 #ssgHub-dashboard .ssgHub-welcome-kicker{font-size:.56rem!important;letter-spacing:.03em!important}
 #ssgHub-dashboard .ssgHub-welcome-art{display:none!important}
 #ssgHub-dashboard .ssgHub-search-row{
   display:grid!important;grid-template-columns:minmax(0,1fr) auto!important;
   gap:5px!important;margin:0 0 8px!important;padding:7px!important;border-radius:10px!important;
 }
 #ssgHub-dashboard .ssgHub-search-row label{grid-column:1/-1!important;font-size:.7rem!important}
 #ssgHub-dashboard .ssgHub-search-row input{grid-column:1!important;min-width:0!important;width:100%!important;padding:8px!important;font-size:16px!important}
 #ssgHub-dashboard .ssgHub-search-clear{grid-column:2!important;padding:7px 9px!important;font-size:.7rem!important}
 #ssgHub-dashboard .ssgHub-search-hint{display:none!important}
 #ssgHub-dashboard .ssgHub-search-results{grid-template-columns:minmax(0,1fr)!important;gap:6px!important;margin:0 0 8px!important;padding:7px!important}
 #ssgHub-dashboard .ssgHub-primary-grid{
   display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
   gap:7px!important;margin:0!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card{
   box-sizing:border-box!important;display:grid!important;grid-template-columns:27px minmax(0,1fr)!important;
   grid-template-rows:auto auto!important;align-content:center!important;align-items:center!important;
   gap:2px 6px!important;min-width:0!important;min-height:72px!important;height:auto!important;
   padding:7px!important;border-radius:10px!important;text-align:left!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{
   grid-column:1!important;grid-row:1/3!important;width:26px!important;height:26px!important;font-size:1rem!important;
 }
 #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-label{grid-column:2!important;grid-row:1!important;font-size:.5rem!important;letter-spacing:.04em!important}
 #ssgHub-dashboard .ssgHub-primary-card strong{grid-column:2!important;grid-row:2!important;font-size:.78rem!important;line-height:1.12!important;overflow-wrap:anywhere}
 #ssgHub-dashboard .ssgHub-primary-card small,#ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-action{display:none!important}
 #ssgHub-dashboard .ssgHub-quick-access{display:block!important;margin:8px 0 0!important;padding:8px!important;border-radius:11px!important}
 #ssgHub-dashboard .ssgHub-section-heading{display:flex!important;flex-direction:row!important;align-items:center!important;justify-content:space-between!important;gap:6px!important;margin:0 0 7px!important}
 #ssgHub-dashboard .ssgHub-section-heading h3{font-size:.86rem!important;margin:0!important}
 #ssgHub-dashboard .ssgHub-section-heading .ssgHub-kicker{font-size:.52rem!important}
 #ssgHub-dashboard .ssgHub-all-tools-link{padding:4px 7px!important;font-size:.62rem!important;white-space:nowrap!important}
 #ssgHub-dashboard .ssgHub-quick-grid{
   display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;
   gap:6px!important;width:100%!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid>button{
   box-sizing:border-box!important;display:grid!important;grid-template-columns:23px minmax(0,1fr)!important;
   grid-template-rows:auto auto!important;align-content:center!important;justify-items:start!important;
   min-width:0!important;min-height:56px!important;padding:6px!important;gap:1px 5px!important;
   border-radius:9px!important;text-align:left!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid .ssgHub-quick-icon{
   grid-column:1!important;grid-row:1/3!important;width:22px!important;height:22px!important;
   font-size:.82rem!important;align-self:center!important;margin:0!important;
 }
 #ssgHub-dashboard .ssgHub-quick-grid>button strong{grid-column:2!important;grid-row:1!important;font-size:.65rem!important;line-height:1.12!important;align-self:end!important}
 #ssgHub-dashboard .ssgHub-quick-grid>button small{grid-column:2!important;grid-row:2!important;font-size:.52rem!important;line-height:1.1!important;align-self:start!important}
 #ssgHub-dashboard .ssgHub-connect,#ssgHub-dashboard .ssgHub-quick-tips{display:none!important}
 #ssgHub-dashboard [hidden]{display:none!important}
 .topbar .nav{display:flex!important;flex-wrap:wrap!important;gap:6px!important;min-height:54px!important;padding:6px 0!important}
 .topbar .brand{flex:1 1 auto!important;min-width:0!important;gap:7px!important}
 .topbar .brand .logo-img{width:32px!important;height:32px!important}
 .topbar .brand span{font-size:.76rem!important;line-height:1.1!important}
 .topbar .brand small{font-size:.48rem!important;letter-spacing:0!important}
 .topbar .menu-toggle{display:block!important;flex:0 0 auto!important;padding:7px 9px!important;font-size:.72rem!important}
 .topbar .lang{flex:0 0 auto!important;max-width:90px!important;padding:6px 5px!important;font-size:.68rem!important}
 .topbar .navlinks{
   display:none!important;position:absolute!important;top:100%!important;left:0!important;right:0!important;
   z-index:1000!important;box-sizing:border-box!important;width:100%!important;
   max-height:calc(100dvh - 76px)!important;overflow-y:auto!important;overscroll-behavior:contain!important;
   padding:8px!important;gap:5px!important;background:#0b1a30!important;
   border:1px solid var(--line)!important;border-radius:0 0 12px 12px!important;
 }
 .topbar .navlinks.open{display:flex!important;flex-direction:column!important;align-items:stretch!important}
 .topbar .navlinks button{width:100%!important;min-height:36px!important;padding:8px 10px!important;text-align:start!important;font-size:.8rem!important}
 @media(max-width:360px){
   #ssgHub-dashboard{width:calc(100% - 8px)!important;padding:6px!important}
   #ssgHub-dashboard .ssgHub-primary-card{min-height:66px!important;grid-template-columns:23px minmax(0,1fr)!important;padding:5px!important}
   #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{width:22px!important;height:22px!important;font-size:.85rem!important}
   #ssgHub-dashboard .ssgHub-primary-card strong{font-size:.7rem!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button{min-height:52px!important;grid-template-columns:19px minmax(0,1fr)!important;padding:5px!important}
   #ssgHub-dashboard .ssgHub-quick-grid .ssgHub-quick-icon{width:18px!important;height:18px!important;font-size:.72rem!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button strong{font-size:.59rem!important}
 }
 @media(min-width:761px){
   #ssgHub-dashboard{width:min(1180px,calc(100% - 24px))!important;margin:10px auto 18px!important;padding:12px!important;border-radius:17px!important}
   #ssgHub-dashboard .ssgHub-welcome-banner{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:14px!important;min-height:0!important;padding:12px 16px!important;margin-bottom:10px!important}
   #ssgHub-dashboard .ssgHub-welcome-banner h2{font-size:clamp(18px,2vw,24px)!important}
   #ssgHub-dashboard .ssgHub-welcome-banner p{font-size:.82rem!important}
   #ssgHub-dashboard .ssgHub-welcome-art{display:none!important}
   #ssgHub-dashboard .ssgHub-search-row{grid-template-columns:auto minmax(180px,1fr) auto!important;align-items:center!important;padding:8px 10px!important}
   #ssgHub-dashboard .ssgHub-search-row label{grid-column:auto!important}
   #ssgHub-dashboard .ssgHub-search-row input{grid-column:auto!important}
   #ssgHub-dashboard .ssgHub-search-hint{display:block!important}
   #ssgHub-dashboard .ssgHub-search-results{grid-template-columns:repeat(2,minmax(0,1fr))!important}
   #ssgHub-dashboard .ssgHub-primary-grid{grid-template-columns:repeat(3,minmax(0,1fr))!important;gap:9px!important}
   #ssgHub-dashboard .ssgHub-primary-card{min-height:92px!important;grid-template-columns:34px minmax(0,1fr)!important;padding:9px!important}
   #ssgHub-dashboard .ssgHub-primary-card .ssgHub-primary-icon{width:32px!important;height:32px!important;font-size:1.15rem!important}
   #ssgHub-dashboard .ssgHub-primary-card strong{font-size:.9rem!important}
   #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:7px!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button{min-height:68px!important;padding:7px!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button strong{font-size:.7rem!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button small{font-size:.57rem!important}
   .topbar .nav{flex-wrap:nowrap!important;gap:10px!important;min-height:68px!important;padding:10px 0!important}
   .topbar .brand .logo-img{width:42px!important;height:42px!important}
   .topbar .brand span{font-size:.9rem!important}
   .topbar .brand small{font-size:.56rem!important}
   .topbar .menu-toggle{display:none!important}
   .topbar .navlinks{display:flex!important;position:static!important;flex-direction:row!important;align-items:center!important;gap:4px!important;max-height:none!important;overflow:visible!important;padding:0!important;background:transparent!important;border:0!important}
   .topbar .navlinks button{width:auto!important;min-height:34px!important;padding:7px 8px!important;font-size:.72rem!important}
   .topbar .lang{max-width:110px!important;font-size:.75rem!important}
 }
 @media(min-width:1100px){
   #ssgHub-dashboard{width:min(1280px,calc(100% - 40px))!important;padding:16px!important}
   #ssgHub-dashboard .ssgHub-primary-card{min-height:106px!important;padding:11px!important}
   #ssgHub-dashboard .ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:9px!important}
   #ssgHub-dashboard .ssgHub-quick-grid>button{min-height:76px!important;padding:9px!important}
   .topbar .navlinks button{font-size:.78rem!important;padding:8px 10px!important}
 }


 `;
 document.head.appendChild(style);
}

const dashboardOriginalText = new WeakMap();
const dashboardOriginalAttributes = new WeakMap();
const dashboardWords = {
 ur: {
  'Your tools, all in one place.':'آپ کے تمام ٹولز ایک ہی جگہ پر۔',
  'Choose a tool to get started. Free to use, with no account required.':'شروع کرنے کے لیے کوئی ٹول منتخب کریں۔ مفت استعمال کریں، اکاؤنٹ کی ضرورت نہیں۔',
  '👋 Welcome to SSG SMART HUB!':'👋 SSG SMART HUB میں خوش آمدید!',
  'Choose a tool below to get started. Work smart, save time!':'شروع کرنے کے لیے نیچے سے ٹول منتخب کریں۔ سمجھداری سے کام کریں، وقت بچائیں!',
  'Find a tool or feature':'ٹول یا سہولت تلاش کریں',
  'Try: resize image, merge PDF, QR code, farming, creator, CV...':'مثلاً تصویر کا سائز، PDF جوڑیں، QR کوڈ، زراعت، کریئیٹر، CV...',
  'Search by tool name or task':'ٹول کے نام یا کام سے تلاش کریں',
  'More Useful Tools':'مزید مفید ٹولز',
  'Image Tools':'امیج ٹولز','PDF Tools':'پی ڈی ایف ٹولز','QR Tools':'کیو آر ٹولز',
  'Agriculture & Farmers':'زراعت اور کسان','News & Information':'خبریں اور معلومات',
  'Creator Studio':'کریئیٹر اسٹوڈیو','7-Day Planner':'7 روزہ منصوبہ ساز',
  'Business Writer':'بزنس رائٹر','Resume Builder':'ریزیومے بلڈر','Idea Generator':'آئیڈیا جنریٹر',
  'Resize, compress, convert, crop and edit images manually.':'تصویر کا سائز بدلیں، فائل چھوٹی کریں، فارمیٹ تبدیل کریں، کاٹیں اور خود ترمیم کریں۔',
  'View PDF details, merge files, extract pages and print.':'PDF کی تفصیلات دیکھیں، فائلیں جوڑیں، صفحات نکالیں اور پرنٹ کریں۔',
  'Create QR Codes':'QR کوڈ بنائیں','Farming Tips & Info':'کاشتکاری کے مشورے اور معلومات',
  'Latest News & Facts':'تازہ خبریں اور معلومات','Social Media Content':'سوشل میڈیا مواد',
  'Plan Your Week':'اپنے ہفتے کی منصوبہ بندی','Write Business Content':'کاروباری مواد لکھیں',
  'Create Your CV':'اپنا CV بنائیں','Get New Ideas':'نئے خیالات حاصل کریں',
  'Open Image Tools':'امیج ٹولز کھولیں','Open PDF Tools':'پی ڈی ایف ٹولز کھولیں',
  'View All Tools →':'تمام ٹولز دیکھیں ←','Clear':'صاف کریں'
 },
 hi: {
  'Your tools, all in one place.':'आपके सभी टूल एक ही जगह।',
  'Choose a tool to get started. Free to use, with no account required.':'शुरू करने के लिए कोई टूल चुनें। मुफ़्त इस्तेमाल करें, अकाउंट की ज़रूरत नहीं।',
  '👋 Welcome to SSG SMART HUB!':'👋 SSG SMART HUB में आपका स्वागत है!',
  'Choose a tool below to get started. Work smart, save time!':'शुरू करने के लिए नीचे से टूल चुनें। स्मार्ट काम करें, समय बचाएं!',
  'Find a tool or feature':'टूल या सुविधा खोजें',
  'Try: resize image, merge PDF, QR code, farming, creator, CV...':'जैसे इमेज रिसाइज़, PDF जोड़ें, QR कोड, खेती, क्रिएटर, CV...',
  'Search by tool name or task':'टूल के नाम या काम से खोजें',
  'Image Tools':'इमेज टूल','PDF Tools':'PDF टूल','QR Tools':'QR टूल',
  'Agriculture & Farmers':'कृषि और किसान','News & Information':'समाचार और जानकारी',
  'Creator Studio':'क्रिएटर स्टूडियो','7-Day Planner':'7-दिन प्लानर',
  'Business Writer':'बिज़नेस राइटर','Resume Builder':'रिज़्यूमे बिल्डर','Idea Generator':'आइडिया जनरेटर',
  'Resize, compress, convert, crop and edit images manually.':'इमेज का आकार बदलें, कंप्रेस, कन्वर्ट, क्रॉप और मैन्युअल एडिट करें।',
  'View PDF details, merge files, extract pages and print.':'PDF विवरण देखें, फ़ाइलें जोड़ें, पेज निकालें और प्रिंट करें।',
  'Create QR Codes':'QR कोड बनाएं','Farming Tips & Info':'खेती के सुझाव और जानकारी',
  'Latest News & Facts':'ताज़ा समाचार और तथ्य','Social Media Content':'सोशल मीडिया सामग्री',
  'Plan Your Week':'अपने सप्ताह की योजना','Write Business Content':'बिज़नेस सामग्री लिखें',
  'Create Your CV':'अपना CV बनाएं','Get New Ideas':'नए विचार पाएं',
  'Open Image Tools':'इमेज टूल खोलें','Open PDF Tools':'PDF टूल खोलें',
  'View All Tools →':'सभी टूल देखें →','Clear':'साफ़ करें'
 }
};
function applyDashboardLanguage(lang){
 if(!dashboard?.isConnected)return;
 const dict=dashboardWords[lang]||{};
 const walker=document.createTreeWalker(dashboard,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(!dashboardOriginalText.has(node))dashboardOriginalText.set(node,node.nodeValue);
  const original=dashboardOriginalText.get(node),trimmed=original.trim();
  if(!trimmed)continue;
  const translated=dict[trimmed]||trimmed;
  node.nodeValue=original.replace(trimmed,translated);
 }
 dashboard.querySelectorAll('[placeholder],[aria-label],title').forEach(el=>{
  if(!dashboardOriginalAttributes.has(el))dashboardOriginalAttributes.set(el,{
   placeholder:el.getAttribute('placeholder'),aria:el.getAttribute('aria-label'),title:el.getAttribute('title')
  });
  const original=dashboardOriginalAttributes.get(el);
  for(const [attr,value] of Object.entries(original)){
   if(value!==null)el.setAttribute(attr,dict[value]||value);
  }
 });
}
window.addEventListener('ssg:language-change',event=>applyDashboardLanguage(event.detail?.lang||'en'));

if (typeof window.applySSGHubLanguage === 'function') window.applySSGHubLanguage(document.getElementById('language')?.value || 'en');
applyDashboardLanguage(document.getElementById('language')?.value || 'en');
console.info('SSG SMART HUB expansion module loaded.');
})();