import { test, expect } from '@playwright/test';
import { writeFileSync } from 'node:fs';
import { site } from '../../src/data/site';

const enabled = process.env.PUBLIC_ADMISSION_SOURCES === '1';
const origin = 'http://127.0.0.1:4321';
const tags = '?utm_source=facebook&utm_medium=paid_social&utm_campaign=vp27_peak&utm_content=e1&fbclid=do-not-forward&budget=987650&name=private';
const destination = 'https://wa.me/'+site.whatsapp.replace(/\D/g,'');
for (const [lang,width] of [['hi',360],['en',1366]] as const) {
  test(lang+' approved web draft through navigation, no vendor, cookies or planner values',async({browser})=>{
    const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width,height:740},isMobile:width===360,hasTouch:width===360});
    const external:string[]=[], writes:string[]=[];
    await ctx.route('**/*', route=>{
      const u=new URL(route.request().url());
      if(route.request().method()!=='GET') writes.push(u.pathname);
      if(u.origin===origin) return route.continue();
      external.push(u.hostname);
      return route.abort();
    });
    const page=await ctx.newPage();
    await page.goto(origin+'/'+lang+'/admissions/'+tags);
    const choice=page.locator('[data-admission-class="Class 5"]').first();
    const expected=lang==='hi'?'कक्षा 5 के लिए प्रवेश पूछताछ':'Admission enquiry for Class 5';
    const draft = async(selector:string) => {
      const link=new URL((await page.locator(selector).first().getAttribute('href'))!);
      expect(link.origin+link.pathname).toBe(destination);
      expect(Array.from(link.searchParams.keys())).toEqual(['text']);
      return link.searchParams.get('text')!;
    };
    await expect(choice).toBeVisible();
    expect(await draft('[data-admission-class="Class 5"]')).toBe(expected+(enabled?' [VP27-WE1]':''));
    if (process.env.ADMISSIONS_PROOF_DIR) {
      const samples=await page.locator('#classes [data-admission-class]').evaluateAll(links=>links.map(link=>({
        grade:link.getAttribute('data-admission-class'),draft:new URL((link as HTMLAnchorElement).href).searchParams.get('text'),
      })));
      writeFileSync(process.env.ADMISSIONS_PROOF_DIR+'/drafts-'+lang+(enabled?'-on':'-off')+'.json',JSON.stringify(samples,null,2));
      await choice.evaluate(link=>link.scrollIntoView({block:'center',behavior:'instant'}));
      await page.screenshot({path:process.env.ADMISSIONS_PROOF_DIR+'/website-'+lang+(enabled?'-on':'-off')+'.png',animations:'disabled'});
    }
    await page.locator('[data-budget-form] input').first().fill('765432');
    const switcher=page.locator('a[data-language-switch]').first();
    await page.evaluate(()=>{location.hash='classes'});
    const next = (await switcher.getAttribute('href'))!;
    expect(next).not.toMatch(/fbclid|utm_|budget|private/);
    if(enabled) expect(next).toContain('via=VP27-WE1');
    await page.goto(new URL(next,origin).href);
    expect(await draft('[data-admission-class="Class 5"]')).toBe((lang==='hi'?'Admission enquiry for Class 5':'कक्षा 5 के लिए प्रवेश पूछताछ')+(enabled?' [VP27-WE1]':''));
    expect(await page.locator('#classes [data-admission-class]').count()).toBe(15);
    const class11=page.locator('a[href*="/admissions/class-11/"]').first();
    if (await class11.count()) await page.goto(new URL((await class11.getAttribute('href'))!,origin).href);
    else await page.goto(origin+'/'+lang+'/admissions/class-11/'+tags);
    const stream=await draft('[data-stream-enquiry]');
    expect(stream).toMatch(/(Class|कक्षा) 11/);
    expect(stream.match(/\[VP27-WE1\]/g)?.length??0).toBe(enabled?1:0);
    expect(await draft('[data-quick-enquiry]')).not.toMatch(/765432|private|987650|fbclid/);
    const footer=page.locator('footer a[href^="https://wa.me/"]').first();
    expect(await footer.getAttribute('href')).toBe(destination);
    expect(await ctx.cookies()).toEqual([]);
    expect(external).toEqual([]);
    expect(writes).toEqual([]);
    await ctx.close();
  });
}
test('a printed Open Campus link works without scripts and without a draft submission',async({browser})=>{
  const ctx=await browser.newContext({javaScriptEnabled:false,serviceWorkers:'block'});
  const page=await ctx.newPage();
  await page.goto(origin+'/hi/admissions/?via=VP27-O1');
  const href=await page.locator('[data-admission-class="Nursery"]').first().getAttribute('href');
  expect(new URL(href!).searchParams.get('text')).toBe('नर्सरी के लिए प्रवेश पूछताछ');
  await ctx.close();
});
test('a shared code stays visible only on approved paths',async({page})=>{
  for(const [route,code] of [['/hi/admissions/?via=VP27-O1','VP27-O1'],['/en/contact/?via=VP27-V1','VP27-V1'],['/hi/privacy/?via=VP27-O1',''],['/en/admissions/?via=VP27-E1',''],['/hi/admissions/?via=VP27-V1&via=VP27-WE1','']]) {
    await page.goto(route);
    const href=await page.locator('[data-quick-enquiry]').getAttribute('href');
    const text=new URL(href!).searchParams.get('text')!;
    expect(text.match(/\[(VP[^\]]+)\]$/)?.[1]??'').toBe(enabled?code:'');
  }
});

for(const lang of ['en','hi'] as const){
  test(lang+' ordinary links stay clean, all classes keep one label and share text stays generic',async({page})=>{
    await page.goto('/'+lang+'/admissions/');
    const classes=page.locator('#classes [data-admission-class]');
    await expect(classes).toHaveCount(15);
    const drafts=async()=>classes.evaluateAll(links=>links.map(link=>new URL((link as HTMLAnchorElement).href).searchParams.get('text')!));
    const before=await drafts();
    expect(new Set(before).size).toBe(15);
    expect(await page.locator('a[href*="?via=VP27-W1"]').count()).toBe(0);
    for(const text of before) expect(text.match(/\[VP27-W1\]$/g)?.length??0).toBe(enabled?1:0);
    await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})));
    expect(await drafts()).toEqual(before);
    await page.goto('/'+lang+'/admissions/class-11/?via=VP27-R1');
    for(const anchor of await page.locator('[data-share]').all()) expect(await anchor.getAttribute('href')).not.toMatch(/VP27|via=|utm_|fbclid/);
    const current=await page.locator('[data-stream-enquiry]').first().getAttribute('href');
    expect(new URL(current!).searchParams.get('text')!.endsWith(' [VP27-R1]')).toBe(enabled);
    expect(await page.evaluate(()=>Object.keys(localStorage).concat(Object.keys(sessionStorage)).filter(k=>/utm|fbclid|source|track|campaign/i.test(k)))).toEqual([]);
  });
}

for (const lang of ['hi','en'] as const) {
  test(lang+' privacy explains that the visible code is optional in chat',async({page})=>{
    await page.goto('/'+lang+'/privacy/');
    const notice=page.getByText(lang==='hi'?'आप इसे हटाकर भी सवाल पूछ सकते हैं।':'You can remove it and still ask a question.');
    await expect(notice).toBeVisible();
    await expect(notice).toContainText(lang==='hi'?'प्रवेश की चैट में यह कोड तभी दिखता है जब आप इसे भेजते हैं।':'The code appears in the admissions chat only if you send it.');
    expect(await page.context().cookies()).toEqual([]);
  });
}

test('a native class link and a language change do not forward the landing query as a referrer',async({browser})=>{
  for(const javaScriptEnabled of [true,false]){
    const ctx=await browser.newContext({javaScriptEnabled,serviceWorkers:'block'});
    try{
      const external:string[]=[];
      await ctx.route('**/*',r=>{
        const u=new URL(r.request().url());
        if(u.origin===origin && r.request().method()==='GET') return r.continue();
        external.push(u.hostname);
        return r.abort();
      });
      const page=await ctx.newPage();
      await page.goto(origin+'/hi/admissions/'+tags);
      const target=page.locator('a[data-language-switch]').first();
      const [next]=await Promise.all([
        page.waitForRequest(r=>r.isNavigationRequest() && new URL(r.url()).pathname==='/en/admissions/'),
        target.evaluate((a:HTMLAnchorElement)=>a.click()),
      ]);
      await page.waitForURL(u=>u.pathname==='/en/admissions/');
      expect(new URL(next.url()).search).toBe(enabled && javaScriptEnabled?'?via=VP27-WE1':'');
      expect(next.headers().referer ?? '').toBe('');
      const nursery=page.locator('[data-admission-class="Nursery"]').first();
      await expect(nursery).toHaveAttribute('rel',/noreferrer/);
      expect(external).toEqual([]);
    }finally{await ctx.close();}
  }
});
