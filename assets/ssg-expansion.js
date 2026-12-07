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
  <div class="ssgHub-intro"><div><span class="ssgHub-kicker">SSG SMART HUB · ONE PLACE</span><h2>Smart tools for everyday life.</h2><p>Create, work, learn and get everyday tasks done in one place.</p></div><span class="ssgHub-free">FREE TO USE</span></div>
  <div class="ssgHub-feature-grid" aria-label="Main sections">
    <button class="ssgHub-feature creator" data-open-nx="creator"><span class="ssgHub-icon">✦</span><span class="ssgHub-label">CREATE STUDIO</span><strong>Make content that connects</strong><small>Captions, ideas, bios and creator planning</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature smart" data-open-tool="image"><span class="ssgHub-icon">▧</span><span class="ssgHub-label">SMART TOOLS</span><strong>Get everyday tasks done</strong><small>Image, PDF, QR, text, color and utilities</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature learn" data-open-nx="skills"><span class="ssgHub-icon">▣</span><span class="ssgHub-label">LEARN & WORK</span><strong>Build practical skills</strong><small>Free lessons for work, business and everyday life</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature shop" data-open-nx="explore"><span class="ssgHub-icon">◇</span><span class="ssgHub-label">SHOPPING & DEALS</span><strong>Discover useful finds</strong><small>Curated shopping resources — partner offers later</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature business" data-open-nx="business"><span class="ssgHub-icon">▥</span><span class="ssgHub-label">BUSINESS HUB</span><strong>Grow your small business</strong><small>Product copy, promotion drafts and planning</small><span class="ssgHub-arrow">Explore →</span></button>
    <button class="ssgHub-feature explore" data-open-nx="explore"><span class="ssgHub-icon">⌖</span><span class="ssgHub-label">LIFE & EXPLORE</span><strong>Explore more possibilities</strong><small>Travel, food, agriculture and daily discovery</small><span class="ssgHub-arrow">Explore →</span></button>
  </div>
  <div class="ssgHub-popular"><div><span class="ssgHub-kicker">QUICK ACCESS</span><h3>Popular tools</h3></div><div class="ssgHub-quick-grid">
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
  <section class="tool-view" id="nx-explore">
    <div class="tool-title"><div><span class="ssgHub-kicker">FREE EVERYDAY KNOWLEDGE</span><h2>Explore & Resources</h2><p class="muted">Practical information and learning guides. No bookings, job placement, live deals or paid services.</p></div><button class="close" data-nx-close>✕ Close</button></div>
    <div class="panels">
      <div class="panel"><h3>Smart shopping</h3><p>Compare the full cost, seller reputation, delivery charges and return policy before buying. Never share a one-time password with a seller.</p><ul><li>Compare unit prices, not just package prices</li><li>Check seller contact details and independent reviews</li><li>Read refund and warranty terms first</li></ul><p class="small-note">Partner offers and affiliate links will appear only after approval and clear disclosure. No live prices are claimed.</p></div>
      <div class="panel"><h3>Work & learning</h3><p>Build practical skills for work without misleading job promises.</p><ul><li>Prepare a truthful CV and practise interviews</li><li>Improve computer, email and spreadsheet skills</li><li>Learn basic budgeting and customer communication</li></ul><button class="btn small" type="button" data-open-nx="skills">Open free skills lessons</button><p class="small-note">Educational guidance only; no vacancies or job placement.</p></div>
      <div class="panel"><h3>Travel planning</h3><p>Plan responsibly before spending money.</p><ul><li>Verify entry rules with official government sources</li><li>Check passport validity, baggage and cancellation terms</li><li>Prepare a realistic transport, food and emergency budget</li></ul><p class="small-note">This is travel education, not ticketing or reservations.</p></div>
      <div class="panel"><h3>Food & kitchen safety</h3><p>Simple habits help make food preparation safer.</p><ul><li>Wash hands and clean food-contact surfaces</li><li>Keep raw foods separate from ready-to-eat foods</li><li>Follow safe storage instructions and use-by dates</li></ul><p class="small-note">General education only, not personal medical or dietary advice.</p></div>
      <div class="panel" id="nx-business-ideas-library"><h3>Business ideas for different communities</h3><p>Starter ideas to research locally. Demand, permissions, skills and costs vary by area—validate before investing.</p><ul><li><strong>Digital help:</strong> CV formatting, document design, translation or basic computer support.</li><li><strong>Local learning:</strong> tutoring, language practice or beginner computer lessons.</li><li><strong>Small-business support:</strong> product photography, catalogue setup or social media scheduling.</li><li><strong>Repair and reuse:</strong> clothing alterations, bicycle repair or device setup support where qualified.</li><li><strong>Home and neighbourhood:</strong> plant care, tailoring, cleaning checklists or made-to-order crafts, subject to local rules.</li><li><strong>Food preparation:</strong> small-batch snacks or meal preparation only after checking food safety and licensing rules.</li><li><strong>Farm support:</strong> seedling nursery, compost education or irrigation maintenance with suitable local knowledge.</li><li><strong>Online learning support:</strong> help people navigate free courses and practise digital skills.</li></ul><p class="small-note">For each idea: identify one customer group, interview potential customers, compare local alternatives, estimate startup costs and test demand on a small scale.</p></div>
      <div class="panel" id="nx-free-learning-portals"><h3>Free courses from trusted learning platforms</h3><p>Open these free learning libraries directly. Course availability, language and certificates vary by provider.</p><ul><li><a href="https://ocw.mit.edu/" target="_blank" rel="noopener noreferrer">MIT OpenCourseWare</a> — open course materials across many subjects; no enrolment required.</li><li><a href="https://www.open.edu/openlearn/free-courses" target="_blank" rel="noopener noreferrer">OpenLearn</a> — hundreds of free short courses from The Open University.</li><li><a href="https://www.khanacademy.org/" target="_blank" rel="noopener noreferrer">Khan Academy</a> — free lessons and practice in core academic subjects.</li><li><a href="https://learn.microsoft.com/training/" target="_blank" rel="noopener noreferrer">Microsoft Learn</a> — free technical and workplace learning paths.</li></ul><p class="small-note">SSG SMART HUB links to providers; it does not claim to own or host their course content.</p></div>
      <div class="panel" id="nx-open-data-sources"><h3>Global business and development data</h3><p>Use open statistics to understand industries, countries and small-business environments—not as a guarantee of profit.</p><ul><li><a href="https://data.worldbank.org/" target="_blank" rel="noopener noreferrer">World Bank Open Data</a> — country and development indicators.</li><li><a href="https://www.oecd.org/en/data/dashboards/oecd-data-lake-on-smes-and-entrepreneurship.html" target="_blank" rel="noopener noreferrer">OECD SME & Entrepreneurship Data Lake</a> — research and indicators about small businesses and entrepreneurship.</li></ul></div>
      <div class="panel" id="nx-weather-links"><h3>Weather & climate updates</h3><p>Check local forecasts and official warnings from recognized meteorological services. Always follow your country's emergency instructions.</p><ul><li><a href="https://worldweather.wmo.int/en/home.html" target="_blank" rel="noopener noreferrer">World Meteorological Organization — World Weather Information Service</a> — official forecasts from national weather services for many cities.</li><li><a href="https://www.weather.gov/" target="_blank" rel="noopener noreferrer">US National Weather Service</a> — forecasts and alerts for the United States.</li><li><a href="https://www.weather.gov.pk/" target="_blank" rel="noopener noreferrer">Pakistan Meteorological Department</a> — forecasts, warnings and climate information for Pakistan.</li><li><a href="https://www.metoffice.gov.uk/" target="_blank" rel="noopener noreferrer">UK Met Office</a> — forecasts and weather warnings for the United Kingdom.</li><li><a href="https://www.ncm.ae/" target="_blank" rel="noopener noreferrer">UAE National Center of Meteorology</a> — local forecasts and official UAE weather updates.</li></ul><p class="small-note">Forecast pages open at the provider. Coverage and language vary by country.</p></div>
      <div class="panel" id="nx-sports-links"><h3>Sports news, fixtures & results</h3><p>Follow official sports organizations and established sports desks. Match coverage and live-score availability vary by competition and region.</p><ul><li><a href="https://www.icc-cricket.com/" target="_blank" rel="noopener noreferrer">International Cricket Council (ICC)</a> — international cricket news, fixtures and tournament updates.</li><li><a href="https://www.fifa.com/" target="_blank" rel="noopener noreferrer">FIFA</a> — international football news and competition updates.</li><li><a href="https://olympics.com/" target="_blank" rel="noopener noreferrer">Olympics</a> — Olympic sports, athletes and event updates.</li><li><a href="https://www.espn.com/" target="_blank" rel="noopener noreferrer">ESPN</a> — sports news, schedules and scores across multiple sports.</li><li><a href="https://www.bbc.com/sport" target="_blank" rel="noopener noreferrer">BBC Sport</a> — sports reporting, results and fixtures.</li><li><a href="https://www.pcb.com.pk/" target="_blank" rel="noopener noreferrer">Pakistan Cricket Board</a> — Pakistan cricket news and official updates.</li></ul><p class="small-note">No betting links. SSG does not reproduce protected broadcasts, articles or sports artwork.</p></div>
      <div class="panel" id="nx-news-links"><h3>World news & current affairs</h3><p>Compare coverage from more than one newsroom. Separate reported facts from opinion and check dates, locations and original statements.</p><ul><li><a href="https://www.reuters.com/world/" target="_blank" rel="noopener noreferrer">Reuters World</a> — international reporting.</li><li><a href="https://apnews.com/" target="_blank" rel="noopener noreferrer">Associated Press (AP)</a> — global and regional news.</li><li><a href="https://www.bbc.com/news" target="_blank" rel="noopener noreferrer">BBC News</a> — world, regional and current-affairs coverage.</li><li><a href="https://www.aljazeera.com/" target="_blank" rel="noopener noreferrer">Al Jazeera</a> — international and Middle East coverage.</li><li><a href="https://www.dw.com/" target="_blank" rel="noopener noreferrer">Deutsche Welle (DW)</a> — international reporting and analysis.</li></ul><p class="small-note">These are independent external publishers. We link to their pages; we do not copy their articles or claim their reporting as our own.</p></div>
      <div class="panel"><h3>Farming & agriculture</h3><p>Good crop decisions depend on local conditions.</p><ul><li>Check soil drainage, texture and salinity</li><li>Choose seeds and planting times suited to the region</li><li>Monitor soil moisture and crop growth regularly</li></ul><p class="small-note">For local crop or pest decisions, confirm with trusted agricultural extension services.</p></div>
      <div class="panel"><h3>Weather literacy</h3><p>Read forecasts carefully and use official warnings.</p><ul><li>Check the forecast location and issue time</li><li>Understand rain probability and wind direction</li><li>Follow local authority alerts during severe weather</li></ul><p class="small-note">Educational guide only; no live forecast or emergency alert is provided here.</p></div>
    </div>
    <div class="panel" id="nx-business-calculator">
      <h3>Free small-business calculator</h3>
      <p>Estimate a selling price, gross profit and break-even quantity. Enter amounts in your own currency.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Cost per item<input class="field" id="nx-biz-cost" type="number" min="0.01" step="0.01" placeholder="e.g. 25"></label>
        <label>Target gross margin (%)<input class="field" id="nx-biz-margin" type="number" min="0" max="90" step="0.1" value="30"></label>
        <label>Monthly fixed costs<input class="field" id="nx-biz-fixed" type="number" min="0" step="0.01" value="0"></label>
        <label>Expected monthly sales (units)<input class="field" id="nx-biz-units" type="number" min="1" step="1" value="100"></label>
      </div>
      <button class="btn small" id="nx-biz-calculate" type="button">Calculate estimates</button>
      <div class="result" id="nx-biz-result" aria-live="polite">Enter your figures and calculate. Results are estimates, not a guarantee of sales or profit.</div>
      <p class="small-note">Gross margin = (selling price − item cost) ÷ selling price. Excludes taxes, payment fees, returns and other variable costs. For learning only.</p>
    </div>
    <div class="panel" id="nx-invoice-maker">
      <h3>Free invoice maker</h3>
      <p>Create a simple invoice on this device and download it as a text file. No account or upload.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Business name<input class="field" id="nx-invoice-business" maxlength="100" placeholder="Your business"></label>
        <label>Customer name<input class="field" id="nx-invoice-customer" maxlength="100" placeholder="Customer"></label>
        <label>Invoice number<input class="field" id="nx-invoice-number" maxlength="40" placeholder="INV-001"></label>
        <label>Date<input class="field" id="nx-invoice-date" type="date"></label>
        <label>Item / service<input class="field" id="nx-invoice-item" maxlength="120" placeholder="Description"></label>
        <label>Quantity<input class="field" id="nx-invoice-qty" type="number" min="1" step="1" value="1"></label>
        <label>Unit price<input class="field" id="nx-invoice-price" type="number" min="0" step="0.01" placeholder="0.00"></label>
        <label>Currency code<input class="field" id="nx-invoice-currency" maxlength="8" value="USD" placeholder="USD"></label>
      </div>
      <button class="btn small" id="nx-invoice-create" type="button">Create invoice</button>
      <button class="btn small" id="nx-invoice-download" type="button" disabled>Download invoice</button>
      <pre class="result" id="nx-invoice-result" aria-live="polite">Enter invoice details to create a draft. Check local tax and legal requirements yourself.</pre>
      <p class="small-note">Draft template only; it does not calculate tax, collect payments, or replace local invoicing rules.</p>
    </div>
    <div class="panel" id="nx-business-math">
      <h3>Free business quick calculators</h3>
      <p>Estimate a discount price or add a tax rate that you enter yourself. These are arithmetic helpers, not tax guidance.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Original price<input class="field" id="nx-math-price" type="number" min="0" step="0.01" placeholder="100"></label>
        <label>Discount (%)<input class="field" id="nx-math-discount" type="number" min="0" max="100" step="0.1" value="10"></label>
        <label>Your tax rate (%)<input class="field" id="nx-math-tax" type="number" min="0" max="100" step="0.1" value="0"></label>
      </div>
      <button class="btn small" id="nx-math-calculate" type="button">Calculate final price</button>
      <div class="result" id="nx-math-result" aria-live="polite">Enter values to estimate the discounted price and optional tax.</div>
    </div>
    <div class="panel" id="nx-cashflow-tool">
      <h3>Monthly cash-flow snapshot</h3>
      <p>Compare expected income with regular and one-off expenses. Values stay in this page only.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Sales / income<input class="field" id="nx-cash-income" type="number" min="0" step="0.01" placeholder="0"></label>
        <label>Operating expenses<input class="field" id="nx-cash-operating" type="number" min="0" step="0.01" placeholder="0"></label>
        <label>Other expenses<input class="field" id="nx-cash-other" type="number" min="0" step="0.01" placeholder="0"></label>
      </div>
      <button class="btn small" id="nx-cash-calculate" type="button">Calculate monthly balance</button>
      <div class="result" id="nx-cash-result" aria-live="polite">Enter monthly amounts to see the estimated balance.</div>
      <p class="small-note">A simple estimate, not accounting advice. Excludes any items you do not enter.</p>
    </div>
    <div class="panel" id="nx-stock-tool">
      <h3>Simple stock / inventory calculator</h3>
      <p>Estimate stock remaining and see whether it has reached your reorder level. Nothing is saved or uploaded.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Product name<input class="field" id="nx-stock-name" maxlength="100" placeholder="Product name"></label>
        <label>Opening stock<input class="field" id="nx-stock-opening" type="number" min="0" step="1" placeholder="0"></label>
        <label>Stock received<input class="field" id="nx-stock-received" type="number" min="0" step="1" placeholder="0"></label>
        <label>Units sold / used<input class="field" id="nx-stock-sold" type="number" min="0" step="1" placeholder="0"></label>
        <label>Reorder level<input class="field" id="nx-stock-reorder" type="number" min="0" step="1" value="5"></label>
      </div>
      <button class="btn small" id="nx-stock-calculate" type="button">Check stock</button>
      <div class="result" id="nx-stock-result" aria-live="polite">Enter stock quantities to calculate remaining inventory.</div>
      <p class="small-note">This is a one-time estimate, not a saved inventory or accounting system.</p>
    </div>
    <div class="panel" id="nx-unit-price-tool">
      <h3>Unit-price comparison</h3>
      <p>Compare two package sizes by cost per unit or per 100 g / 100 ml. Enter matching units for a fair comparison.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Option A price<input class="field" id="nx-unit-a-price" type="number" min="0" step="0.01" placeholder="e.g. 8.50"></label>
        <label>Option A quantity<input class="field" id="nx-unit-a-qty" type="number" min="0.001" step="any" placeholder="e.g. 500"></label>
        <label>Option B price<input class="field" id="nx-unit-b-price" type="number" min="0" step="0.01" placeholder="e.g. 12"></label>
        <label>Option B quantity<input class="field" id="nx-unit-b-qty" type="number" min="0.001" step="any" placeholder="e.g. 800"></label>
        <label>Quantity unit<input class="field" id="nx-unit-label" maxlength="20" value="g" placeholder="g, ml, pieces"></label>
      </div>
      <button class="btn small" id="nx-unit-compare" type="button">Compare unit prices</button>
      <div class="result" id="nx-unit-result" aria-live="polite">Enter both prices and quantities to compare value.</div>
      <p class="small-note">Compare like with like (for example, grams with grams). This is a price comparison only; quality and suitability may differ.</p>
    </div>
    <div class="panel" id="nx-trip-budget-tool">
      <h3>Travel budget planner</h3>
      <p>Estimate a trip budget from your own figures. This does not search or book travel.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Transport total<input class="field" id="nx-trip-transport" type="number" min="0" step="0.01"></label>
        <label>Accommodation per night<input class="field" id="nx-trip-night" type="number" min="0" step="0.01"></label>
        <label>Number of nights<input class="field" id="nx-trip-nights" type="number" min="0" step="1"></label>
        <label>Daily food budget<input class="field" id="nx-trip-food" type="number" min="0" step="0.01"></label>
        <label>Trip days<input class="field" id="nx-trip-days" type="number" min="1" step="1"></label>
        <label>Other costs<input class="field" id="nx-trip-other" type="number" min="0" step="0.01"></label>
      </div>
      <button class="btn small" id="nx-trip-calculate" type="button">Estimate trip budget</button>
      <div class="result" id="nx-trip-result" aria-live="polite">Enter your estimated costs to see a trip total.</div>
    </div>
    <div class="panel" id="nx-recipe-scale-tool">
      <h3>Recipe portion scaler</h3>
      <p>Scale ingredient quantities for a different number of servings.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Original servings<input class="field" id="nx-recipe-from" type="number" min="1" step="1" value="4"></label>
        <label>New servings<input class="field" id="nx-recipe-to" type="number" min="1" step="1" value="6"></label>
        <label>Ingredient quantity<input class="field" id="nx-recipe-qty" type="number" min="0" step="any" value="200"></label>
        <label>Ingredient unit<input class="field" id="nx-recipe-unit" maxlength="20" value="g"></label>
      </div>
      <button class="btn small" id="nx-recipe-calculate" type="button">Scale ingredient</button>
      <div class="result" id="nx-recipe-result" aria-live="polite">Enter servings and an ingredient quantity.</div>
    </div>
    <div class="panel" id="nx-water-tool">
      <h3>Daily water-use estimator</h3>
      <p>Estimate household water use from the daily amounts you enter. This is an awareness tool, not a utility meter.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>People in household<input class="field" id="nx-water-people" type="number" min="1" step="1" value="2"></label>
        <label>Litres per person per day<input class="field" id="nx-water-litres" type="number" min="0" step="0.1" value="100"></label>
        <label>Days to estimate<input class="field" id="nx-water-days" type="number" min="1" step="1" value="30"></label>
      </div>
      <button class="btn small" id="nx-water-calculate" type="button">Estimate water use</button>
      <div class="result" id="nx-water-result" aria-live="polite">Enter household figures to estimate water use.</div>
    </div>
    <div class="panel" id="nx-plot-layout-tool">
      <h3>Garden / crop plot layout estimator</h3>
      <p>Estimate planting positions from dimensions and spacing that you choose. Confirm suitable spacing for your crop and local conditions with agricultural guidance.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Plot length (m)<input class="field" id="nx-plot-length" type="number" min="0.01" step="any" placeholder="10"></label>
        <label>Plot width (m)<input class="field" id="nx-plot-width" type="number" min="0.01" step="any" placeholder="5"></label>
        <label>Row spacing (m)<input class="field" id="nx-plot-row-gap" type="number" min="0.01" step="any" placeholder="0.5"></label>
        <label>Plant spacing (m)<input class="field" id="nx-plot-plant-gap" type="number" min="0.01" step="any" placeholder="0.3"></label>
        <label>Edge margin (m)<input class="field" id="nx-plot-margin" type="number" min="0" step="any" value="0"></label>
      </div>
      <button class="btn small" id="nx-plot-calculate" type="button">Estimate planting positions</button>
      <div class="result" id="nx-plot-result" aria-live="polite">Enter plot dimensions and chosen spacing.</div>
    </div>
    <div class="panel" id="nx-study-plan-tool">
      <h3>Weekly study-time planner</h3>
      <p>Turn a weekly study target into a simple daily schedule.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Weekly study hours<input class="field" id="nx-study-hours" type="number" min="0.1" step="0.1" placeholder="10"></label>
        <label>Study days per week<input class="field" id="nx-study-days" type="number" min="1" max="7" step="1" value="5"></label>
        <label>Subjects / topics<input class="field" id="nx-study-subjects" type="number" min="1" step="1" value="2"></label>
      </div>
      <button class="btn small" id="nx-study-calculate" type="button">Build study plan</button>
      <div class="result" id="nx-study-result" aria-live="polite">Enter your weekly target and available days.</div>
    </div>
    <div class="panel" id="nx-energy-cost-tool">
      <h3>Electricity cost estimator</h3>
      <p>Estimate a bill from meter units and the rate you enter. Actual bills may include fixed fees, taxes and tiered rates.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Units used (kWh)<input class="field" id="nx-energy-units" type="number" min="0" step="any" placeholder="250"></label>
        <label>Price per unit<input class="field" id="nx-energy-rate" type="number" min="0" step="any" placeholder="0.30"></label>
        <label>Other fixed charges<input class="field" id="nx-energy-fixed" type="number" min="0" step="any" value="0"></label>
        <label>Currency code<input class="field" id="nx-energy-currency" maxlength="8" value="AED"></label>
      </div>
      <button class="btn small" id="nx-energy-calculate" type="button">Estimate electricity cost</button>
      <div class="result" id="nx-energy-result" aria-live="polite">Enter meter units and your tariff.</div>
    </div>
    <div class="panel" id="nx-grocery-budget-tool">
      <h3>Grocery budget planner</h3>
      <p>Split a shopping budget across categories and see the planned total and remaining amount.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Total budget<input class="field" id="nx-grocery-budget" type="number" min="0" step="0.01" placeholder="500"></label>
        <label>Fresh food<input class="field" id="nx-grocery-fresh" type="number" min="0" step="0.01" value="0"></label>
        <label>Pantry items<input class="field" id="nx-grocery-pantry" type="number" min="0" step="0.01" value="0"></label>
        <label>Household items<input class="field" id="nx-grocery-home" type="number" min="0" step="0.01" value="0"></label>
        <label>Other items<input class="field" id="nx-grocery-other" type="number" min="0" step="0.01" value="0"></label>
      </div>
      <button class="btn small" id="nx-grocery-calculate" type="button">Check grocery budget</button>
      <div class="result" id="nx-grocery-result" aria-live="polite">Enter your budget and planned category amounts.</div>
    </div>
    <div class="panel" id="nx-quote-tool">
      <h3>Business quotation maker</h3>
      <p>Create and download a simple price quotation draft. No customer details are uploaded or saved.</p>
      <div class="tool-grid" style="grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px">
        <label>Business name<input class="field" id="nx-quote-business" maxlength="100"></label>
        <label>Customer name<input class="field" id="nx-quote-customer" maxlength="100"></label>
        <label>Quote reference<input class="field" id="nx-quote-ref" maxlength="40" placeholder="Q-001"></label>
        <label>Valid until<input class="field" id="nx-quote-valid" type="date"></label>
        <label>Service / product<input class="field" id="nx-quote-item" maxlength="120"></label>
        <label>Quantity<input class="field" id="nx-quote-qty" type="number" min="1" step="1" value="1"></label>
        <label>Unit price<input class="field" id="nx-quote-price" type="number" min="0" step="0.01"></label>
        <label>Currency code<input class="field" id="nx-quote-currency" maxlength="8" value="AED"></label>
      </div>
      <button class="btn small" id="nx-quote-create" type="button">Create quotation</button>
      <button class="btn small" id="nx-quote-download" type="button" disabled>Download quotation</button>
      <pre class="result" id="nx-quote-result" aria-live="polite">Enter quotation details to create a draft.</pre>
    </div>
  </section>`;
categorySection?.insertAdjacentElement('afterend', oldExpansion);

oldExpansion.insertAdjacentHTML('beforeend', `
  <section class="tool-view" id="nx-skills">
    <div class="tool-title"><div><span class="ssgHub-kicker">FREE LEARNING LIBRARY</span><h2>Skills for work and everyday life</h2><p class="muted">Practical, self-paced guides. We teach skills; we do not provide jobs, bookings, professional services or live listings.</p></div><button class="close" data-nx-close>✕ Close</button></div>
    <div class="panel">
      <label class="field-label" for="nx-skill-search">Find a lesson</label>
      <input class="field" id="nx-skill-search" type="search" placeholder="Search skills, courses or topics…" maxlength="80">
      <div class="tabs" id="nx-skill-filters" aria-label="Filter lessons">
        <button class="tab active" type="button" data-skill-filter="all">All lessons</button>
        <button class="tab" type="button" data-skill-filter="work">Work skills</button>
        <button class="tab" type="button" data-skill-filter="digital">Digital skills</button>
        <button class="tab" type="button" data-skill-filter="life">Life skills</button>
        <button class="tab" type="button" data-skill-filter="business">Business</button>
      </div>
      <p class="small-note">Free starter lessons · No account · No AI · No payment required</p>
    </div>
    <div class="tool-grid nx-skill-grid" id="nx-skill-grid">
      <article class="tool-card" data-skill-category="work" data-skill-search="cv resume interview job application work skills"><div class="tool-icon">▤</div><h3>CV & Interview Basics</h3><p>Prepare a clear CV and practise common interview questions.</p><details><summary>Open free lesson</summary><ol><li>Write your contact details and a short professional summary.</li><li>List real work experience, education and practical skills.</li><li>Use action words and measurable results where truthful.</li><li>Prepare examples of teamwork, problem-solving and reliability.</li><li>Practise concise answers; never invent qualifications.</li></ol><p><strong>Practice:</strong> Draft a one-page CV and rehearse a 60-second introduction.</p></details></article>
      <article class="tool-card" data-skill-category="digital" data-skill-search="computer digital basics email files internet safety"><div class="tool-icon">⌘</div><h3>Computer & Internet Basics</h3><p>Learn files, folders, email, browser use and online safety.</p><details><summary>Open free lesson</summary><ol><li>Create folders with clear names and organise documents.</li><li>Recognise common file types such as PDF, DOCX and JPG.</li><li>Write a clear email subject and polite message.</li><li>Use unique passwords and enable two-step verification.</li><li>Avoid unknown attachments, suspicious links and requests for codes.</li></ol><p><strong>Practice:</strong> Create a folder, save a PDF and write a sample email.</p></details></article>
      <article class="tool-card" data-skill-category="work" data-skill-search="office skills excel spreadsheet documents workplace"><div class="tool-icon">▦</div><h3>Office & Spreadsheet Skills</h3><p>Understand tables, simple formulas and tidy documents.</p><details><summary>Open free lesson</summary><ol><li>Enter information in rows and columns with clear headings.</li><li>Use SUM to add values and AVERAGE to find a mean.</li><li>Sort and filter lists carefully without losing rows.</li><li>Format dates, currency and percentages consistently.</li><li>Save a copy before making major changes.</li></ol><p><strong>Practice:</strong> Make a simple monthly expense sheet and calculate its total.</p></details></article>
      <article class="tool-card" data-skill-category="business" data-skill-search="small business budgeting pricing customer service marketing"><div class="tool-icon">▣</div><h3>Small Business Basics</h3><p>Learn simple budgeting, pricing and customer communication.</p><details><summary>Open free lesson</summary><ol><li>Describe the customer problem your product or service addresses.</li><li>List fixed costs and costs that change with each sale.</li><li>Calculate a basic selling price from costs and a planned margin.</li><li>Keep clear records of sales, expenses and stock.</li><li>Respond politely and never promise what you cannot deliver.</li></ol><p><strong>Practice:</strong> Build a one-page cost and price sheet for a sample product.</p></details></article>
      <article class="tool-card" data-skill-category="life" data-skill-search="weather forecast temperature rain wind weather literacy"><div class="tool-icon">☁</div><h3>Understand the Weather</h3><p>Learn temperature, rain chances, wind and forecast symbols.</p><details><summary>Open free lesson</summary><ol><li>Temperature describes how warm or cold the air is.</li><li>Rain probability is a chance for a location and time period, not a promise of rainfall everywhere.</li><li>Wind speed and direction help explain changing conditions.</li><li>Check the forecast issue time and the location it covers.</li><li>Follow local official warnings during severe weather.</li></ol><p><strong>Practice:</strong> Read a local forecast and explain its temperature, rain chance and wind.</p></details></article>
      <article class="tool-card" data-skill-category="life" data-skill-search="agriculture farming crops soil irrigation seeds learning"><div class="tool-icon">♧</div><h3>Agriculture Starter Guide</h3><p>Understand soil, seeds, irrigation and crop care basics.</p><details><summary>Open free lesson</summary><ol><li>Choose crop guidance suited to your local climate and season.</li><li>Check soil texture, drainage and salinity before planting.</li><li>Use healthy seeds from a reliable source.</li><li>Water according to crop stage and soil moisture, not a fixed guess.</li><li>Identify pests early and consult local agricultural extension advice before treatment.</li></ol><p><strong>Practice:</strong> Keep a simple planting diary with dates, watering and observations.</p></details></article>
      <article class="tool-card" data-skill-category="life" data-skill-search="travel planning documents budget safety packing"><div class="tool-icon">✈</div><h3>Travel Planning Skills</h3><p>Learn how to plan documents, budgets and safe journeys.</p><details><summary>Open free lesson</summary><ol><li>Check passport validity and entry requirements with official authorities.</li><li>Make a realistic transport, accommodation and food budget.</li><li>Keep digital and paper copies of essential documents securely.</li><li>Check baggage rules, cancellation terms and local transport options.</li><li>Share your itinerary with a trusted contact.</li></ol><p><strong>Practice:</strong> Prepare a sample three-day trip budget without booking anything.</p></details></article>
      <article class="tool-card" data-skill-category="life" data-skill-search="food nutrition food safety groceries meal planning"><div class="tool-icon">♨</div><h3>Food & Nutrition Basics</h3><p>Learn balanced meals, food labels, storage and kitchen safety.</p><details><summary>Open free lesson</summary><ol><li>Build varied meals using vegetables, fruit, grains and protein foods.</li><li>Compare food labels for serving size, sugar, salt and ingredients.</li><li>Keep raw and ready-to-eat foods separate.</li><li>Store food at safe temperatures and follow use-by instructions.</li><li>Wash hands and clean preparation surfaces before cooking.</li></ol><p><strong>Practice:</strong> Plan a simple balanced day of meals and make a grocery list.</p></details></article>
      <article class="tool-card" data-skill-category="business" data-skill-search="smart shopping consumer skills compare prices online scams"><div class="tool-icon">◇</div><h3>Smart Shopping & Online Safety</h3><p>Compare value, check sellers and recognise common scams.</p><details><summary>Open free lesson</summary><ol><li>Compare unit prices, delivery fees and return conditions.</li><li>Check seller identity, contact details and independent reviews.</li><li>Use secure payment methods and never share one-time passcodes.</li><li>Be cautious of urgent offers and prices that seem unrealistic.</li><li>Keep receipts and understand the return policy before purchase.</li></ol><p><strong>Practice:</strong> Compare two sample products using total cost and return terms.</p></details></article>
      <article class="tool-card" data-skill-category="work" data-skill-search="communication teamwork customer service workplace writing"><div class="tool-icon">✉</div><h3>Workplace Communication</h3><p>Practise clear messages, active listening and respectful teamwork.</p><details><summary>Open free lesson</summary><ol><li>Start messages with the purpose and include only relevant details.</li><li>Listen without interrupting and confirm what you understood.</li><li>Ask clear questions when instructions are uncertain.</li><li>Give feedback about the task, not the person.</li><li>Summarise decisions and next steps in writing when useful.</li></ol><p><strong>Practice:</strong> Write a short, polite message explaining a delay and the revised completion time.</p></details></article>
      <article class="tool-card" data-skill-category="business" data-skill-search="personal budget saving expenses money planning"><div class="tool-icon">▤</div><h3>Everyday Budgeting</h3><p>Track income, essential costs and savings goals.</p><details><summary>Open free lesson</summary><ol><li>Record income received during a chosen period.</li><li>List essential expenses before optional spending.</li><li>Track small purchases because they add up over time.</li><li>Set a realistic savings target and review it regularly.</li><li>Avoid borrowing for non-essential purchases if repayment is uncertain.</li></ol><p><strong>Practice:</strong> Make a one-month sample budget and compare planned spending with actual spending.</p></details></article>
      <article class="tool-card" data-skill-category="life" data-skill-search="water conservation irrigation home farming saving"><div class="tool-icon">♧</div><h3>Water-Saving Basics</h3><p>Learn simple ways to reduce water waste at home and on farms.</p><details><summary>Open free lesson</summary><ol><li>Check taps, pipes and irrigation lines for leaks.</li><li>Water plants when evaporation is lower, following local crop advice.</li><li>Use mulch where suitable to reduce soil moisture loss.</li><li>Group plants with similar water needs where practical.</li><li>Measure water use and compare it over time.</li></ol><p><strong>Practice:</strong> Keep a seven-day record of one water-saving change and its results.</p></details></article>
    </div>
    <p class="notice" id="nx-skill-empty" hidden>No lessons match that search. Try another word or category.</p>
    <p class="notice">Learning content is general education, not live weather alerts, job placement, financial, medical, legal or agricultural professional advice. Region-specific guidance should be checked with trusted local authorities.</p>
  </section>`);
const skillSearch = $('nx-skill-search');
const skillCards = [...document.querySelectorAll('#nx-skill-grid [data-skill-category]')];
let skillFilter = 'all';
function filterSkillCards() {
  const q = (skillSearch?.value || '').trim().toLowerCase();
  let visible = 0;
  skillCards.forEach(card => {
    const match = (skillFilter === 'all' || card.dataset.skillCategory === skillFilter) &&
      (q === '' || (card.dataset.skillSearch + ' ' + card.textContent).toLowerCase().includes(q));
    card.hidden = !match;
    if (match) visible++;
  });
  $('nx-skill-empty').hidden = visible > 0;
}
skillSearch?.addEventListener('input', filterSkillCards);
document.querySelectorAll('#nx-skill-filters [data-skill-filter]').forEach(button => button.addEventListener('click', () => {
  skillFilter = button.dataset.skillFilter;
  document.querySelectorAll('#nx-skill-filters [data-skill-filter]').forEach(item => item.classList.toggle('active', item === button));
  filterSkillCards();
}));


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

$('nx-energy-calculate')?.addEventListener('click',()=>{
 const ids=['nx-energy-units','nx-energy-rate','nx-energy-fixed'], raw=ids.map(id=>value(id)), v=raw.map(Number), currency=value('nx-energy-currency').trim().toUpperCase();
 if(raw.some(x=>x==='')||v.some(x=>!Number.isFinite(x)||x<0)||! /^[A-Z]{3,8}$/.test(currency)){show('nx-energy-result','Enter non-negative units, rate and charges, plus a 3–8 letter currency code.');return;}
 const usage=v[0]*v[1], total=usage+v[2];
 show('nx-energy-result','Energy charge: '+currency+' '+usage.toFixed(2)+'\nFixed charges: '+currency+' '+v[2].toFixed(2)+'\nEstimated total: '+currency+' '+total.toFixed(2)+'\nEstimate only; check your actual utility tariff and bill.');
});
$('nx-grocery-calculate')?.addEventListener('click',()=>{
 const ids=['nx-grocery-budget','nx-grocery-fresh','nx-grocery-pantry','nx-grocery-home','nx-grocery-other'], raw=ids.map(id=>value(id)), v=raw.map(Number);
 if(raw.some(x=>x==='')||v.some(x=>!Number.isFinite(x)||x<0)){show('nx-grocery-result','Enter a total budget and non-negative amounts for every category.');return;}
 const spent=v.slice(1).reduce((sum,x)=>sum+x,0), remaining=v[0]-spent;
 show('nx-grocery-result','Planned shopping total: '+spent.toFixed(2)+'\n'+(remaining>=0?'Budget remaining: '+remaining.toFixed(2):'Over budget by: '+Math.abs(remaining).toFixed(2)));
});
let quotationDraft='';
$('nx-quote-create')?.addEventListener('click',()=>{
 const business=value('nx-quote-business').trim(), customer=value('nx-quote-customer').trim(), ref=value('nx-quote-ref').trim(), valid=value('nx-quote-valid'), item=value('nx-quote-item').trim(), currency=value('nx-quote-currency').trim().toUpperCase(), qty=Number(value('nx-quote-qty')), price=Number(value('nx-quote-price'));
 if(!business||!customer||!ref||!valid||!item||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0||!/^[A-Z]{3,8}$/.test(currency)){quotationDraft='';$('nx-quote-download').disabled=true;show('nx-quote-result','Complete all fields. Quantity must be a positive whole number, price non-negative and currency a 3–8 letter code.');return;}
 const total=qty*price;
 quotationDraft=['QUOTATION','Business: '+business,'Prepared for: '+customer,'Reference: '+ref,'Valid until: '+valid,'','Item / service: '+item,'Quantity: '+qty,'Unit price: '+currency+' '+price.toFixed(2),'Estimated total: '+currency+' '+total.toFixed(2),'','Draft quotation. Confirm scope, validity, applicable taxes and terms before sending.'].join('\n');
 show('nx-quote-result',quotationDraft);$('nx-quote-download').disabled=false;
});
$('nx-quote-download')?.addEventListener('click',()=>{if(quotationDraft)download('quotation-'+(value('nx-quote-ref').replace(/[^a-z0-9_-]/gi,'-')||'draft')+'.txt',quotationDraft);});
$('nx-plot-calculate')?.addEventListener('click',()=>{
 const ids=['nx-plot-length','nx-plot-width','nx-plot-row-gap','nx-plot-plant-gap','nx-plot-margin'], raw=ids.map(id=>value(id)), v=raw.map(Number);
 if(raw.some(x=>x==='')||v.some(x=>!Number.isFinite(x))||v[0]<=0||v[1]<=0||v[2]<=0||v[3]<=0||v[4]<0||v[4]*2>=v[0]||v[4]*2>=v[1]){show('nx-plot-result','Enter positive plot dimensions and spacing, with an edge margin smaller than half of each plot dimension.');return;}
 const rows=Math.floor((v[1]-2*v[4])/v[2])+1, perRow=Math.floor((v[0]-2*v[4])/v[3])+1;
 show('nx-plot-result','Estimated rows: '+rows+'\nPlanting positions per row: '+perRow+'\nEstimated total positions: '+(rows*perRow)+'\nLayout estimate only; follow crop-specific local spacing advice.');
});
$('nx-study-calculate')?.addEventListener('click',()=>{
 const raw=[value('nx-study-hours'),value('nx-study-days'),value('nx-study-subjects')], v=raw.map(Number);
 if(raw.some(x=>x==='')||!Number.isFinite(v[0])||v[0]<=0||!Number.isInteger(v[1])||v[1]<1||v[1]>7||!Number.isInteger(v[2])||v[2]<1){show('nx-study-result','Enter positive weekly hours, 1–7 study days and at least one subject.');return;}
 const daily=v[0]/v[1], perTopic=daily/v[2];
 show('nx-study-result','Study days: '+v[1]+' per week\nTime per study day: '+daily.toFixed(2)+' hours\nTopics per day: '+v[2]+'\nSuggested time per topic: '+(perTopic*60).toFixed(0)+' minutes.');
});
$('nx-trip-calculate')?.addEventListener('click',()=>{
 const ids=['nx-trip-transport','nx-trip-night','nx-trip-nights','nx-trip-food','nx-trip-days','nx-trip-other'];
 const raw=ids.map(id=>value(id)), v=raw.map(Number);
 if(raw.some(x=>x==='')||v.some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(v[2])||!Number.isInteger(v[4])||v[4]<1){show('nx-trip-result','Enter non-negative costs, whole nights and at least one trip day.');return;}
 const [transport,night,nights,food,days,other]=v, stay=night*nights, meals=food*days, total=transport+stay+meals+other;
 show('nx-trip-result','Transport: '+transport.toFixed(2)+'\nAccommodation: '+stay.toFixed(2)+'\nFood: '+meals.toFixed(2)+'\nOther: '+other.toFixed(2)+'\nEstimated trip total: '+total.toFixed(2));
});
$('nx-recipe-calculate')?.addEventListener('click',()=>{
 const from=Number(value('nx-recipe-from')), to=Number(value('nx-recipe-to')), qty=Number(value('nx-recipe-qty')), unit=value('nx-recipe-unit').trim();
 if(!Number.isInteger(from)||from<1||!Number.isInteger(to)||to<1||!Number.isFinite(qty)||qty<0||!unit){show('nx-recipe-result','Enter positive whole-number servings, a non-negative quantity and a unit.');return;}
 show('nx-recipe-result','New ingredient quantity: '+(qty*to/from).toFixed(2)+' '+unit+' (for '+to+' servings).');
});
$('nx-water-calculate')?.addEventListener('click',()=>{
 const ids=['nx-water-people','nx-water-litres','nx-water-days'], raw=ids.map(id=>value(id)), v=raw.map(Number);
 if(raw.some(x=>x==='')||v.some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(v[0])||v[0]<1||!Number.isInteger(v[2])||v[2]<1){show('nx-water-result','Enter at least one person, a non-negative daily amount and a positive whole number of days.');return;}
 const total=v[0]*v[1]*v[2];
 show('nx-water-result','Estimated daily household use: '+(v[0]*v[1]).toFixed(1)+' litres\nEstimated total for '+v[2]+' days: '+total.toFixed(1)+' litres.');
});
$('nx-unit-compare')?.addEventListener('click',()=>{
 const ids=['nx-unit-a-price','nx-unit-a-qty','nx-unit-b-price','nx-unit-b-qty'];
 const raw=ids.map(id=>value(id));
 const [priceA,qtyA,priceB,qtyB]=raw.map(Number), unit=value('nx-unit-label').trim();
 if(raw.some(v=>v==='')||raw.some(v=>!Number.isFinite(Number(v)))||priceA<0||priceB<0||qtyA<=0||qtyB<=0||!unit){
   show('nx-unit-result','Enter non-negative prices, positive quantities and a unit label.');return;
 }
 const rateA=priceA/qtyA, rateB=priceB/qtyB;
 const money=n=>n.toFixed(4);
 const winner= Math.abs(rateA-rateB)<1e-10 ? 'Both options have the same unit price.' : (rateA<rateB?'Option A is cheaper per '+unit+'.':'Option B is cheaper per '+unit+'.');
 show('nx-unit-result','Option A: '+money(rateA)+' per '+unit+'\nOption B: '+money(rateB)+' per '+unit+'\n'+winner);
});
$('nx-math-calculate')?.addEventListener('click',()=>{
 const price=Number(value('nx-math-price')), discount=Number(value('nx-math-discount')), tax=Number(value('nx-math-tax'));
 if(value('nx-math-price')===''||!Number.isFinite(price)||price<0||!Number.isFinite(discount)||discount<0||discount>100||!Number.isFinite(tax)||tax<0||tax>100){show('nx-math-result','Enter a non-negative price and discount/tax rates from 0 to 100%.');return;}
 const discounted=price*(1-discount/100), total=discounted*(1+tax/100);
 show('nx-math-result','After discount: '+discounted.toFixed(2)+'\\nTax amount (your entered rate): '+(total-discounted).toFixed(2)+'\\nEstimated total: '+total.toFixed(2));
});
$('nx-stock-calculate')?.addEventListener('click',()=>{
 const name=value('nx-stock-name').trim();
 const ids=['nx-stock-opening','nx-stock-received','nx-stock-sold','nx-stock-reorder'];
 const vals=ids.map(id=>value(id));
 if(!name||vals.some(v=>v===''||!Number.isSafeInteger(Number(v))||Number(v)<0)){show('nx-stock-result','Enter a product name and whole-number quantities of zero or more.');return;}
 const [opening,received,sold,reorder]=vals.map(Number), remaining=opening+received-sold;
 if(remaining<0){show('nx-stock-result','Sold / used quantity cannot exceed available stock.');return;}
 show('nx-stock-result','Product: '+name+'\\nRemaining stock: '+remaining+'\\n'+(remaining<=reorder?'Reorder alert: stock is at or below your reorder level.':'Stock is above your reorder level.'));
});
$('nx-cash-calculate')?.addEventListener('click',()=>{
 const ids=['nx-cash-income','nx-cash-operating','nx-cash-other'];
 if(ids.some(id=>value(id)===''||!Number.isFinite(Number(value(id)))||Number(value(id))<0)){show('nx-cash-result','Enter all three amounts as zero or more.');return;}
 const [income,operating,other]=ids.map(id=>Number(value(id))), balance=income-operating-other;
 show('nx-cash-result','Total income: '+income.toFixed(2)+'\\nTotal expenses: '+(operating+other).toFixed(2)+'\\nEstimated monthly balance: '+balance.toFixed(2));
});
let invoiceDraft = '';
$('nx-invoice-create')?.addEventListener('click',()=>{
 const business=value('nx-invoice-business'), customer=value('nx-invoice-customer'), number=value('nx-invoice-number'), date=value('nx-invoice-date'), item=value('nx-invoice-item'), currency=(value('nx-invoice-currency')||'USD').toUpperCase();
 const qty=Number(value('nx-invoice-qty')), price=Number(value('nx-invoice-price'));
 if(!business||!customer||!number||!date||!item||!Number.isInteger(qty)||qty<1||!Number.isFinite(price)||price<0||!/^[A-Z]{3,8}$/.test(currency)){
   invoiceDraft=''; $('nx-invoice-download').disabled=true; show('nx-invoice-result','Please complete all invoice fields. Quantity must be a positive whole number, price cannot be negative, and currency must be a 3–8 letter code.'); return;
 }
 const total=qty*price;
 invoiceDraft=['INVOICE', 'Business: '+business, 'Customer: '+customer, 'Invoice number: '+number, 'Date: '+date, '', 'Description: '+item, 'Quantity: '+qty, 'Unit price: '+currency+' '+price.toFixed(2), 'TOTAL: '+currency+' '+total.toFixed(2), '', 'Draft only. Confirm applicable tax and legal requirements.'].join('\\n');
 show('nx-invoice-result',invoiceDraft); $('nx-invoice-download').disabled=false;
});
$('nx-invoice-download')?.addEventListener('click',()=>{if(invoiceDraft)download('invoice-'+(value('nx-invoice-number').replace(/[^a-z0-9_-]/gi,'-')||'draft')+'.txt',invoiceDraft);});
$('nx-biz-calculate')?.addEventListener('click',()=>{
 const cost=Number(value('nx-biz-cost')), margin=Number(value('nx-biz-margin')), fixed=Number(value('nx-biz-fixed')), units=Number(value('nx-biz-units'));
 const out=$('nx-biz-result');
 if(!Number.isFinite(cost)||cost<=0||!Number.isFinite(margin)||margin<0||margin>90||!Number.isFinite(fixed)||fixed<0||!Number.isFinite(units)||units<1){
   show('nx-biz-result','Please enter a unit cost above zero, a margin from 0 to 90%, non-negative fixed costs and at least one expected unit.');return;
 }
 const price=cost/(1-margin/100), contribution=price-cost, breakEven=contribution>0?Math.ceil(fixed/contribution):null;
 const money=n=>n.toLocaleString(undefined,{minimumFractionDigits:2,maximumFractionDigits:2});
 const result='Estimated selling price per item: '+money(price)+'\nGross profit per item: '+money(contribution)+'\nEstimated monthly revenue at '+Math.floor(units)+' units: '+money(price*units)+'\nEstimated contribution after item costs: '+money(contribution*units)+'\nBreak-even quantity for fixed costs: '+(breakEven===null?'Not available':breakEven+' units');
 show('nx-biz-result',result+'\n\nEstimate only. Check all local costs, taxes and market prices before making business decisions.');
});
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

if (!document.getElementById('ssgHub-style')) {
 const style=document.createElement('style'); style.id='ssgHub-style';
 style.textContent=`
 #ssgHub-dashboard{margin:28px auto 48px;padding:clamp(18px,3vw,30px);border:1px solid rgba(105,154,205,.22);border-radius:26px;background:linear-gradient(145deg,rgba(15,36,64,.98),rgba(20,24,53,.97));box-shadow:0 22px 70px rgba(0,0,0,.2)}
 .ssgHub-intro{display:flex;align-items:center;justify-content:space-between;gap:18px;margin-bottom:22px}.ssgHub-kicker{color:#79e7ed;font-size:.72rem;font-weight:900;letter-spacing:.16em}.ssgHub-intro h2{margin:6px 0;font-size:clamp(25px,4vw,36px);letter-spacing:-.03em}.ssgHub-intro p{margin:0;color:#b8c8dc}.ssgHub-free{white-space:nowrap;border:1px solid #55e6a5;color:#7af0bb;border-radius:999px;padding:7px 12px;font-size:.72rem;font-weight:900}
 .ssgHub-feature-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}.ssgHub-feature{min-height:190px;text-align:left;display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:20px;border:1px solid rgba(150,180,220,.23);border-radius:19px;color:#f2f7ff;cursor:pointer;transition:transform .18s,border-color .18s,box-shadow .18s;background:linear-gradient(145deg,#203a60,#142642)}.ssgHub-feature:hover,.ssgHub-feature:focus-visible{transform:translateY(-3px);border-color:#8bdde8;box-shadow:0 14px 32px #0004;outline:2px solid transparent}.ssgHub-feature.creator{background:linear-gradient(140deg,#3b286c,#20284e)}.ssgHub-feature.smart{background:linear-gradient(140deg,#12526a,#17304e)}.ssgHub-feature.learn{background:linear-gradient(140deg,#27553f,#18364a)}.ssgHub-feature.shop{background:linear-gradient(140deg,#65431f,#302a43)}.ssgHub-feature.business{background:linear-gradient(140deg,#244c68,#25304d)}.ssgHub-feature.explore{background:linear-gradient(140deg,#4c315d,#23314e)}.ssgHub-icon{width:43px;height:43px;display:grid;place-items:center;border-radius:13px;background:#ffffff18;font-size:23px}.ssgHub-label{font-size:.68rem;font-weight:900;letter-spacing:.14em;color:#d5eaff}.ssgHub-feature strong{font-size:1.13rem;line-height:1.25}.ssgHub-feature small{font-size:.83rem;color:#d0d9e7;line-height:1.45}.ssgHub-arrow{margin-top:auto;font-size:.83rem;font-weight:800;color:#9cebf0}
 .ssgHub-popular{margin-top:28px;padding-top:22px;border-top:1px solid #ffffff20}.ssgHub-popular h3{margin:4px 0 14px;font-size:1.35rem}.ssgHub-quick-grid{display:grid;grid-template-columns:repeat(8,minmax(0,1fr));gap:9px}.ssgHub-quick-grid button{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:13px 5px;border:1px solid #ffffff20;border-radius:13px;background:#ffffff0a;color:#9cebf0;font-size:1.25rem;cursor:pointer}.ssgHub-quick-grid button span{font-size:.72rem;color:#e7effa;text-align:center}.ssgHub-quick-grid button:hover,.ssgHub-quick-grid button:focus-visible{border-color:#8bdde8;background:#ffffff14;outline:2px solid transparent}
 .nx-skill-grid{grid-template-columns:repeat(3,minmax(0,1fr));margin-top:14px}.nx-skill-grid .tool-card{cursor:default}.nx-skill-grid details{margin-top:12px;border-top:1px solid #ffffff24;padding-top:10px;color:#e6effb}.nx-skill-grid summary{cursor:pointer;color:#8fe9ee;font-weight:800}.nx-skill-grid ol{padding-left:20px;color:#d1deed;font-size:.9rem}.nx-skill-grid li{margin:7px 0}.nx-skill-grid details p{font-size:.88rem;color:#d1deed}.nx-skill-grid [hidden]{display:none!important}
 .ssgHub-workspace{margin-top:30px;padding:25px;border-radius:22px;background:linear-gradient(145deg,#10233b,#111d34);border:1px solid #ffffff18}.ssgHub-workspace .tool-view{display:none}.ssgHub-workspace .tool-view.active{display:block}.ssgHub-workspace .tool-card:focus-visible{outline:2px solid #79e7ed;outline-offset:3px}
 @media(max-width:900px){.nx-skill-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-feature-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
 @media(max-width:560px){.nx-skill-grid{grid-template-columns:1fr}#ssgHub-dashboard{padding:15px;border-radius:18px;margin:18px auto 32px}.ssgHub-intro{align-items:flex-start;flex-direction:column}.ssgHub-feature-grid{grid-template-columns:1fr 1fr;gap:9px}.ssgHub-feature{min-height:176px;padding:14px}.ssgHub-feature strong{font-size:.98rem}.ssgHub-feature small{font-size:.76rem}.ssgHub-quick-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:7px}.ssgHub-quick-grid button{padding:11px 3px}.ssgHub-workspace{padding:14px}}
 @media(prefers-reduced-motion:reduce){#ssgHub-dashboard *{scroll-behavior:auto!important;transition:none!important}}
 `;
 document.head.appendChild(style);
}
console.info('SSG SMART HUB expansion module loaded.');
})();