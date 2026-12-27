import {test,expect} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const publicInteriors = ['about','academics','beyond','digital','contact','faq','gallery','news','privacy'];

for (const lang of ['en','hi']) {
 test(lang + ': families can follow the school records to senior admissions and board results', async ({page}) => {
  await page.setViewportSize({width:375,height:812});
  await page.goto('/' + lang + '/');
  await page.locator('#campus a[href$="/about/#school-records"]').click();
  const records = page.locator('#school-records');
  await expect(records).toBeVisible();
  await expect(records.locator('dd')).toHaveText([/08250314904/, /08250314903.*1300187/s]);
  for (const width of [320,375,414,768,1024,1280,1920]) {
   await page.setViewportSize({width,height:820});
   const overflow = await records.evaluate(el => [el, ...el.querySelectorAll('dt,dd,p,a')].some(node => node.scrollWidth > node.clientWidth + 1));
   expect(overflow, 'school records at ' + width + 'px').toBe(false);
  }
  await page.setViewportSize({width:375,height:812});
  await records.locator('a[href$="/admissions/class-11/"]').click();
  await expect(page.locator('main')).toContainText(lang === 'hi' ? 'गणित' : 'Mathematics');
  await page.locator('.stage-links a[href$="/academics/#results"]').click();
  await expect(page.locator('#results')).toContainText('1300187');
  await expect(page.locator('#results .inside-link')).toHaveAttribute('href','https://rajeduboard.rajasthan.gov.in/statistics2026.htm');
 });

 test(`${lang}: the sports archive wraps the date above its programme with enlarged text`, async ({page}) => {
  await page.goto(`/news/2025-01-15-sports-day-${lang}/`);
  await page.evaluate(() => { document.documentElement.style.fontSize='200%'; });
  await page.evaluate(() => document.fonts.ready);
  for (const width of [640, 768]) {
   await page.setViewportSize({width, height:740});
   expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
   const date = (await page.locator('.inside-story-date').boundingBox())!;
   const copy = (await page.locator('.inside-story-layout .inside-copy').boundingBox())!;
   expect(copy.y).toBeGreaterThanOrEqual(date.y + date.height);
   await page.locator('.inside-story-layout p:not(.inside-label)').last().scrollIntoViewIfNeeded();
   const button = (await page.locator('[data-quick-enquiry]').boundingBox())!;
   expect(copy.x + copy.width).toBeLessThan(button.x);
  }
 });
 test(`${lang}: interior pages are readable at 320px and all hero jump targets exist`,async({page})=>{
  await page.setViewportSize({width:320,height:760});
  for(const slug of publicInteriors){
   const response=await page.goto(`/${lang}/${slug}/`);
   expect(response?.status(),slug).toBe(200);
   await expect(page.locator('main h1')).toHaveCount(1);
   await expect(page.locator('html')).toHaveAttribute('lang',lang);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(321);
   const badTargets=await page.locator('.inside-actions a[href^="#"]').evaluateAll(nodes=>nodes.map(a=>a.getAttribute('href')!.slice(1)).filter(id=>!document.getElementById(id)));
   expect(badTargets,slug).toEqual([]);
   const overflowingCaptions = await page.locator('.inside-photo-story').evaluateAll(figures => figures.filter(figure => {
    const caption = figure.querySelector('figcaption');
    return caption && caption.getBoundingClientRect().bottom > figure.getBoundingClientRect().bottom + 1;
   }).length);
   expect(overflowingCaptions, slug).toBe(0);
  }
 });
 test(`${lang}: parent paths connect class choices, gallery filters and the visit guide`,async({page})=>{
  await page.goto(`/${lang}/academics/`);
  await expect(page.locator('#early-years a')).toHaveAttribute('href',`/${lang}/admissions/pre-primary/`);
  await expect(page.locator('#senior-secondary a.inside-link')).toHaveAttribute('href',`/${lang}/admissions/class-11/#streams`);
  const choices = page.locator('#senior-secondary .senior-choices a');
  await expect(choices).toHaveCount(3);
  for (const [i, key] of ['science','commerce','arts'].entries()) {
    await expect(choices.nth(i)).toHaveAttribute('href',`/${lang}/admissions/class-11/#${key}`);
  }
  await page.goto(`/${lang}/beyond/`);
  await page.locator('a[href$="?category=sports#photos"]').click();
  await expect(page.locator('[data-gallery-filter=sports]')).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('[data-gallery-category=academic]').first()).toBeHidden();
  await page.locator('main a[href$="/contact/#visit"]').click();
  const campus = page.locator('#visit #visit-title + address');
  await expect(campus).toBeVisible();
  await expect(campus).toContainText('313332');
  await expect(page.locator('#visit #society address')).toContainText('Rani Heer Kanwar Shikshan Sansthan');
  await expect(page.locator('#visit a[href^="https://maps.google.com/"]')).toHaveAttribute('rel',/noopener/);
  await expect(page.locator('main a[href^="tel:"]').first()).toHaveAttribute('href','tel:+919413748575');
  // Admissions go to the school's WhatsApp (the hub number), never the call number.
  await expect(page.locator('main a[href*="wa.me"]')).toHaveCount(1);
  await expect(page.locator('main a[href*="wa.me"]')).toHaveAttribute('href',/^https:\/\/wa\.me\/918302207823\?text=/);
  await expect(page.locator('a[href*="wa.me/917976199548"]')).toHaveCount(0);
 });
 test(`${lang}: plain navigation, FAQs and the dated archive work without JavaScript`,async({browser,baseURL})=>{
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:375,height:820}});
  const page=await context.newPage();
  await page.goto(`${baseURL}/${lang}/faq/`);
  const disclosure=page.locator('#admissions-and-fees summary').first();
  await disclosure.click();
  await expect(disclosure.locator('..')).toHaveAttribute('open','');
  await page.goto(`${baseURL}/${lang}/gallery/`);
  await expect(page.locator('[data-enhanced-gallery]')).toBeHidden();
  await expect(page.locator('#photos [data-photo-open]').first()).toBeVisible();
  await expect(page.locator('#videos [data-video-src]').first()).toHaveAttribute('href',/\.mp4$/);
  await page.goto(`${baseURL}/${lang}/news/`);
  await expect(page.locator('#archive time[datetime="2025-02-10"]')).toBeVisible();
  await page.locator(`a[href="/news/2025-01-15-sports-day-${lang}/"]`).click();
  await expect(page.locator('main time')).toHaveAttribute('datetime','2025-02-10');
  await expect(page.locator(`main a[href="/${lang}/news/#archive"]`)).toBeVisible();
  await context.close();
 });
 test(`${lang}: other interior pages pass serious/critical axe checks`,async({page})=>{
  for(const slug of publicInteriors.filter(slug=>!['gallery','contact'].includes(slug))){
   await page.goto(`/${lang}/${slug}/`);
   const result=await new AxeBuilder({page}).analyze();
   expect(result.violations.filter(v=>['serious','critical'].includes(v.impact??'')).map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),slug).toEqual([]);
  }
 });
}
