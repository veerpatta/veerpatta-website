import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
test('Astro bilingual build preserves routes and does not publish tooling',()=>{
 const pkg=JSON.parse(fs.readFileSync(new URL('package.json',root),'utf8'));
 assert.equal(pkg.type,'module');
 for(const lang of ['en','hi']) for(const page of ['', 'about','academics','admissions','admissions/pre-primary','admissions/class-11','beyond','digital','contact','faq','gallery','news','privacy']) {
  const route=new URL(`_site/${lang}/${page ? page+'/' : ''}index.html`,root);
  const html=fs.readFileSync(route,'utf8');
  assert.match(html,/name="generator" content="Astro/);
  assert.match(html,new RegExp(`<html[^>]*lang="${lang}"`));
  assert.match(html,/name="site-release" content="amet-house-colours-20261227"/);
 }
 for(const path of ['worker.js','wrangler.jsonc','src','scripts','tests','package.json','docs','agents.md']) assert.equal(fs.existsSync(new URL('_site/'+path,root)),false,path+' must not publish');
});
test('admissions are WhatsApp-first in both languages: no public form, Call School kept',()=>{
 const pages=['', 'about','academics','admissions','admissions/pre-primary','admissions/class-11','beyond','digital','contact','faq','gallery','news','privacy'];
 for(const lang of ['en','hi']){
  for(const page of pages){
   const html=fs.readFileSync(new URL(`_site/${lang}/${page ? page+'/' : ''}index.html`,root),'utf8');
   assert.doesNotMatch(html,/formspree/i,`${lang}/${page} must not post to Formspree`);
   assert.doesNotMatch(html,/data-admission-form|data-campaign-form|enquiry-dialog/,`${lang}/${page} must not carry the old enquiry form`);
   // The quick button carries a Hindi message on every page, the English ones too.
   const words=page==='admissions/class-11'?'नमस्ते, कक्षा 11 (2027–28) के लिए प्रवेश पूछताछ':'नमस्ते, मुझे 2027–28 के प्रवेश की पूछताछ करनी है।';
   assert.ok(html.includes(`href="https://wa.me/918302207823?text=${encodeURIComponent(words)}"`),`${lang}/${page} quick button opens the school WhatsApp`);
   assert.match(html,/href="tel:\+919413748575"/,`${lang}/${page} keeps Call School`);
  }
  for(const page of ['admissions','admissions/pre-primary','admissions/class-11']){
   const html=fs.readFileSync(new URL(`_site/${lang}/${page}/index.html`,root),'utf8');
   assert.match(html,/id="enquiry"/,`${lang}/${page} keeps the #enquiry anchor`);
   assert.match(html,/\+91 83022 07823/,`${lang}/${page} shows the WhatsApp number`);
  }
 }
});
test('every page has a search title, description and school schema that match the listings',()=>{
 const pages=['', 'about','academics','admissions','admissions/pre-primary','admissions/class-11','beyond','digital','contact','faq','gallery','news','privacy'];
 const titles=new Set();
 for(const lang of ['en','hi']) for(const page of pages){
  const html=fs.readFileSync(new URL(`_site/${lang}/${page ? page+'/' : ''}index.html`,root),'utf8');
  const title=html.match(/<title>(.*?)<\/title>/)[1];
  assert.ok(!titles.has(title),`${lang}/${page} title is unique`); titles.add(title);
  assert.match(title,lang==='hi'?/आमेट/:/Amet/,`${lang}/${page} title names Amet`);
  const desc=html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(desc.length>=90&&desc.length<=170,`${lang}/${page} description is ${desc.length} characters`);
  const ld=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);
  const school=ld['@graph'].find(n=>Array.isArray(n['@type'])&&n['@type'].includes('School'));
  assert.equal(school.telephone,'+919413748575');
  assert.equal(school.address.postalCode,'313332');
  assert.deepEqual([school.openingHoursSpecification.opens,school.openingHoursSpecification.closes,school.openingHoursSpecification.dayOfWeek.length],['08:00','14:00',6]);
  assert.ok(school.sameAs.some(u=>u.includes('facebook.com/veerpattaschool')));
  if(page) assert.ok(ld['@graph'].some(n=>n['@type']==='BreadcrumbList'),`${lang}/${page} has breadcrumbs`);
 }
 for(const lang of ['en','hi']){
  const contact=fs.readFileSync(new URL(`_site/${lang}/contact/index.html`,root),'utf8');
  assert.match(contact,/\+91 94137 48575/,`${lang}/contact shows the school phone`);
  assert.match(contact,lang==='hi'?/सोमवार से शनिवार/:/Monday to Saturday, 8 AM to 2 PM/,`${lang}/contact shows the hours`);
 }
 const sitemap=fs.readFileSync(new URL('_site/sitemap.xml',root),'utf8');
 assert.equal((sitemap.match(/<url>/g)||[]).length,(pages.length+1)*2);
 assert.match(sitemap,/hreflang="hi" href="https:\/\/vpps.co.in\/hi\/admissions\/"/);
});

test('the Amet campus connects two distinct school records in both languages', () => {
 for (const lang of ['en', 'hi']) {
  const read = path => fs.readFileSync(new URL('_site/' + lang + '/' + path + 'index.html', root), 'utf8');
  const home = read('');
  const about = read('about/');
  const hero = home.match(/<p class="hero-lead"[^>]*>(.*?)<\/p>/s)[1];
  assert.match(hero, lang === 'hi' ? /अंग्रेज़ी माध्यम/ : /English-medium/);
  assert.match(hero, lang === 'hi' ? /नर्सरी से कक्षा 12/ : /Nursery to Class 12/);
  assert.match(hero, /RBSE/);
  assert.ok(home.includes('href="/' + lang + '/about/#school-records"'));
  for (const html of [home, about]) {
   const graph = JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1])['@graph'];
   const senior = graph.find(n => n.alternateName?.includes('Shri Veer Patta Senior Secondary School') && n.identifier);
   const primary = graph.find(n => n.name === 'Veer Patta Public School Amet');
   assert.equal(primary.identifier.propertyID, 'UDISE');
   assert.equal(primary.identifier.value, '08250314904');
   assert.deepEqual(senior.identifier.map(i => [i.propertyID, i.value]), [['UDISE', '08250314903'], ['RBSE school code', '1300187']]);
   assert.equal(primary.location['@id'], senior.location['@id']);
   const campus = graph.find(n => n['@id'] === senior.location['@id']);
   assert.equal(campus.address.postalCode, '313332');
  }
  const records = about.match(/<section id="school-records".*?<\/section>/s)[0];
  const rows = [...records.matchAll(/<dt>(.*?)<\/dt>\s*<dd>(.*?)<\/dd>/gs)];
  assert.equal(rows.length, 2);
  assert.equal(rows[0][1], lang === 'hi' ? 'वीर पत्ता पब्लिक स्कूल आमेट' : 'Veer Patta Public School Amet');
  assert.match(rows[0][2], /08250314904/);
  assert.equal(rows[1][1], lang === 'hi' ? 'श्री वीर पत्ता सीनियर सेकेंडरी स्कूल' : 'Shri Veer Patta Senior Secondary School');
  assert.match(rows[1][2], /08250314903.*1300187/);
  assert.ok(records.includes('href="/' + lang + '/academics/#results"'));
  assert.match(read('faq/'), lang === 'hi' ? /आठवीं के बाद.*कक्षा 9 से 12/s : /after Class 8.*Classes 9 to 12/s);
  assert.match(read('admissions/class-11/'), lang === 'hi' ? /कक्षा 11–12 में गणित उपलब्ध/ : /Mathematics is available in Classes 11–12/);
  assert.ok(read('academics/').includes('https://rajeduboard.rajasthan.gov.in/statistics2026.htm'));
 }
});

test('all 30 pages share current JPEGs, without legacy campus art, posters or the former film',()=>{
 const previews = new Set(['entrance-drive','amet-campus-terrace-clean','angle-wheel-demonstration',
  'campus-front-clean','first-school-room-archive','streams-11-12','race-lanes','computer-lab-wide',
  'campus-approach','courtyard-through-arch','courtyard-admin-block']);
 const documents = fs.readdirSync(new URL('_site/',root),{recursive:true}).filter(path=>path.endsWith('.html')).map(path=>path.replaceAll('\\','/'));
 assert.equal(documents.length,30);
 for (const file of documents) {
  const html = fs.readFileSync(new URL('_site/'+file,root),'utf8');
  const share = html.match(/<meta property="og:image" content="https:\/\/vpps\.co\.in\/campus\/(.+?)-guide-v1\.jpg"/)?.[1];
  assert.ok(previews.has(share),file+' must have a reviewed preview');
  assert.ok(fs.existsSync(new URL('_site/campus/'+share+'-guide-v1.jpg',root)));
  assert.doesNotMatch(html,/\/photos\/(?:building-evening-light|basketball-court-colour|courtyard-arch-quote|science-lab|classroom-benches)-/);
  if (file.includes('admissions/class-11/')) {
    assert.equal(share,'streams-11-12');
    for(const stream of ['science','commerce','arts'])assert.ok(html.includes('/subjects/'+stream+'.svg'));
    assert.doesNotMatch(html,/greenhouse-exhibition-group|subjects\.webp|classroom-participation/);
  }
  assert.ok(html.includes('name="twitter:image" content="https://vpps.co.in/campus/'+share+'-guide-v1.jpg"'),file);
  assert.doesNotMatch(html,/\/media\/story\/|\/photos\/ai-|school-overview-540|campus-spaces-poster|basketball-court-wide|campus-main-steps|building-palm-clean/i,file);
  if (file!=='index.html' && !file.includes('admissions/class-11/')) assert.match(html,/data-campus-view="/,file);
 }
});
