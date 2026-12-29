(() => {
'use strict';
const lessons={
soil:{title:'Soil health',summary:'Healthy soil supports strong roots, balanced water movement and resilient crops.',points:['Observe soil texture, drainage and compaction in several parts of the field.','Use a reliable soil test before making fertilizer or amendment decisions.','Protect soil cover and add suitable organic matter where locally recommended.'],caution:'Avoid applying lime, gypsum or fertilizer without a soil test and local advice.'},
water:{title:'Water & irrigation',summary:'Manage water around crop needs, soil type, weather and the root zone.',points:['Check moisture below the dry surface layer before irrigating.','Inspect canals, pipes, emitters and field levelling for leaks or uneven delivery.','Avoid prolonged waterlogging; drainage is as important as irrigation.'],caution:'Irrigation timing varies by crop, soil and local weather. Do not rely on a fixed universal schedule.'},
seeds:{title:'Seeds & planting',summary:'Good establishment begins with suitable, healthy and locally adapted seed.',points:['Choose a locally recommended variety for your season and region.','Check the certified seed label, lot number, expiry and germination information.','Follow locally recommended sowing depth, spacing and planting window.'],caution:'Do not treat seed with chemicals unless the product is approved for that crop and used exactly as labelled.'},
nutrients:{title:'Plant nutrition',summary:'Balanced nutrition starts with soil or plant analysis and crop-stage awareness.',points:['Look for patterns across the field rather than diagnosing from one leaf.','Use soil or plant analysis to identify likely nutrient gaps.','Record product name, batch, application date and rate used under local guidance.'],caution:'Leaf colour alone cannot reliably identify a nutrient deficiency. Avoid guessed fertilizer rates.'},
pests:{title:'Pests & diseases',summary:'Early detection and careful field scouting help prevent avoidable crop losses.',points:['Inspect both healthy and affected plants, including the underside of leaves.','Record affected area, symptoms, crop stage and recent weather.','Use integrated pest management: prevention, monitoring and approved controls.'],caution:'Do not apply pesticides based only on a photo or this general guide. Confirm the problem locally and follow label, protective equipment and re-entry instructions.'},
calendar:{title:'Crop planning',summary:'A useful crop calendar is local: it depends on region, variety, water and season.',points:['Confirm the local sowing window with your agriculture department or extension service.','Plan irrigation, scouting, weeding and nutrient checks around crop growth stages.','Keep a record of rainfall, field work, input use and important observations.'],caution:'Dates from another country or district may be unsuitable for your farm.'},
harvest:{title:'Harvest & storage',summary:'Careful harvest and clean, dry storage protect crop quality after the field.',points:['Harvest at the locally recommended maturity and moisture level.','Keep harvested produce clean and protect it from rain, pests and contamination.','Dry and store produce using safe local standards; inspect storage regularly.'],caution:'Food and feed storage safety standards differ by crop. Follow local guidance and moisture limits.'},
notes:{title:'My field notes',summary:'Create a simple record of your crop, field checks and observations.',points:['Choose the crop and growth stage.','Mark the checks you completed.','Add observations and download a text report for your own records.'],caution:'Your notes are generated in your browser and are not sent to SSG SMART HUB.'}
};
const resources={
'Pakistan':['Pakistan Agricultural Research Council (PARC)','https://parc.gov.pk/'],
'India':['Indian Council of Agricultural Research (ICAR)','https://icar.gov.in/'],
'United Arab Emirates':['Abu Dhabi Agriculture and Food Safety Authority (ADAFSA)','https://www.adafsa.gov.ae/'],
'Saudi Arabia':['Ministry of Environment, Water and Agriculture','https://www.mewa.gov.sa/'],
'United Kingdom':['Department for Environment, Food & Rural Affairs','https://www.gov.uk/government/organisations/department-for-environment-food-rural-affairs'],
'United States':['US Department of Agriculture (USDA)','https://www.usda.gov/'],
'Canada':['Agriculture and Agri-Food Canada','https://agriculture.canada.ca/'],
'Australia':['Australian Department of Agriculture, Fisheries and Forestry','https://www.agriculture.gov.au/']
};
const $=id=>document.getElementById(id);
document.querySelectorAll('[data-topic]').forEach(button=>button.addEventListener('click',()=>{
 const key=button.dataset.topic, item=lessons[key];
 document.querySelectorAll('[data-topic]').forEach(tab=>tab.setAttribute('aria-pressed',String(tab===button)));
 $('lesson-title').textContent=item.title;$('lesson-summary').textContent=item.summary;
 $('lesson-points').replaceChildren(...item.points.map(point=>{const li=document.createElement('li');li.textContent=point;return li;}));
 $('lesson-caution').textContent=item.caution;
 if(key==='notes') $('crop').focus();
}));
$('country').addEventListener('change',()=>{
 const item=resources[$('country').value];$('resource-caption').textContent='Official resources for '+$('country').value;
 const link=document.createElement('a');link.href=item[1];link.target='_blank';link.rel='noopener noreferrer';link.textContent=item[0];$('resource-list').replaceChildren(link);
});
let reportText='';
$('build').addEventListener('click',()=>{
 const crop=$('crop').value.trim();if(!crop){$('crop').focus();$('report').textContent='Please enter a crop or activity first.';$('download').disabled=true;return;}
 const checks=[...document.querySelectorAll('#checks input:checked')].map(x=>x.value);
 reportText=[
 'SSG SMART HUB — FARM FIELD REPORT',
 'Country / region: '+$('country').value,
 'Crop / activity: '+crop,
 'Crop stage: '+$('stage').value,
 'Field area: '+($('area').value.trim()||'Not provided'),
 'Observation date: '+($('date').value||(()=>{const now=new Date();return now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');})()),
 '',
 'FIELD CHECKS:',
 ...[...document.querySelectorAll('#checks input')].map(x=>(x.checked?'[x] ':'[ ] ')+x.value),
 '',
 'OBSERVATIONS:',
 $('observations').value.trim()||'None provided',
 '',
 'Reminder: General educational notes only. Confirm local agronomic and chemical-use advice with an authorised extension professional.'
 ].join('
');
 $('report').textContent=reportText;$('download').disabled=false;
});
$('download').addEventListener('click',()=>{
 if(!reportText)return;const blob=new Blob([reportText],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);
 const a=document.createElement('a');a.href=url;a.download='ssg-farmer-field-notes.txt';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
});
$('print').addEventListener('click',()=>window.print());
// Any edit after report generation invalidates the downloadable snapshot.
const reportInputs=[$('country'),$('crop'),$('stage'),$('area'),$('date'),$('observations'),...document.querySelectorAll('#checks input')];
reportInputs.forEach(input=>input.addEventListener('input',invalidateReport));
reportInputs.forEach(input=>input.addEventListener('change',invalidateReport));
function invalidateReport(){if(!reportText)return;reportText='';$('download').disabled=true;$('report').textContent='Changes detected. Create the field report again before downloading.';}
$('back').addEventListener('click',()=>{const ref=document.referrer;let sameOrigin=false;try{sameOrigin=!!ref&&new URL(ref).origin===location.origin;}catch(_){}if(sameOrigin)history.back();else location.href='./index.html';});
const lang=(()=>{try{return localStorage.getItem('ssg-language')||'en'}catch(_){return'en'}})();
if(lang==='ur'||lang==='ar'){document.documentElement.dir='rtl';document.documentElement.lang=lang;}
})();