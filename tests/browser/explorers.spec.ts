import {test,expect,type Page} from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

// Contrast is read once the opening fades have finished.
const settled = (page: Page, part: string) => page.locator(part).evaluate(el => Promise.all(el.getAnimations({subtree:true}).filter(a => a.timeline instanceof DocumentTimeline).map(a => a.finished.catch(() => undefined))).then(() => undefined));
const important = async (page: Page, part: string) => (await settled(page,part), await new AxeBuilder({page}).include(part).analyze()).violations
  .filter(v => ['critical','serious'].includes(v.impact || '')).map(v => ({id:v.id,nodes:v.nodes.map(n => n.target)}));
const inside = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);

for (const lang of ['en','hi']) {
  const t = (en: string, hi: string) => lang === 'hi' ? hi : en;

  test(`${lang} stream explorer: a tab opens its sheet, the pair changes the message, the language link keeps the stream`, async ({page}) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    const outside: string[] = []; page.on('request', r => { if (!r.url().startsWith('http://127.0.0.1:4321')) outside.push(r.url()); });
    await page.setViewportSize({width:390,height:844});
    await page.goto(`/${lang}/admissions/class-11/`);
    const sheets = page.locator('.stream-sheet');
    await expect(sheets).toHaveCount(3);
    await expect(page.locator('#science')).toBeVisible();
    await expect(page.locator('#commerce')).toBeHidden();
    await page.locator('.stream-tab').filter({hasText:t('Commerce','वाणिज्य')}).click();
    await expect(page.locator('#commerce')).toBeVisible();
    await expect(page.locator('#science')).toBeHidden();
    await expect(page).toHaveURL(/#commerce$/);
    await expect(page.locator('#commerce')).toContainText(t('Accountancy','लेखाशास्त्र'));
    await expect(page.locator('#commerce')).toContainText('11/11');
    const ask = page.locator('#commerce [data-stream-enquiry]:visible');
    await expect(ask).toHaveCount(1);
    await expect(ask).toHaveAttribute('data-stream-enquiry','commerce-economics');
    await page.locator('#commerce .pair-card').nth(1).click();
    await expect(ask).toHaveCount(1);
    await expect(ask).toHaveAttribute('data-stream-enquiry','commerce-literature');
    const url = new URL((await ask.getAttribute('href'))!);
    expect(url.origin + url.pathname).toBe('https://wa.me/918302207823');
    expect(url.searchParams.get('text')).toBe(t('Admission enquiry for Class 11 Commerce (English Literature)','नमस्ते, कक्षा 11 वाणिज्य (अंग्रेज़ी साहित्य) के लिए प्रवेश पूछताछ')+(process.env.PUBLIC_ADMISSION_SOURCES==='1'?' [VP27-W1]':''));
    const share = new URL((await page.locator('#commerce [data-share]:visible').getAttribute('href'))!);
    expect(share.origin + share.pathname).toBe('https://wa.me/');
    await expect(page.locator('.language-link').first()).toHaveAttribute('href',/#commerce$/);
    expect(errors).toEqual([]); expect(outside).toEqual([]);
  });

  test(`${lang} stream explorer: a shared address opens on its stream, arrow keys move, axe is clean, seven widths hold`, async ({page}) => {
    await page.goto(`/${lang}/admissions/class-11/#arts`);
    await expect(page.locator('#arts')).toBeVisible();
    await expect(page.locator('#streams')).toBeInViewport();
    await page.locator('input[name=stream][value=arts]').focus();
    await page.keyboard.press('ArrowLeft');
    await expect(page.locator('#commerce')).toBeVisible();
    for (const stream of [0,1,2]) {
      await page.locator('.stream-tab').nth(stream).click();
      expect(await important(page,'#streams')).toEqual([]);
    }
    for (const width of [320,375,414,768,1024,1280,1920]) {
      await page.setViewportSize({width,height:844});
      expect(await inside(page),`${width}px`).toBe(true);
      expect(await page.locator('.stream-tab').evaluateAll(tabs => tabs.every(tab => tab.getBoundingClientRect().height >= 44)),`${width}px tabs`).toBe(true);
    }
  });

  test(`${lang} campus map: a marker moves the view and opens its photograph; Escape and Back return`, async ({page}) => {
    const errors: string[] = []; page.on('pageerror', e => errors.push(e.message));
    await page.setViewportSize({width:1280,height:900});
    await page.goto(`/${lang}/`);
    const map = page.locator('[data-map]');
    await map.scrollIntoViewIfNeeded();
    await expect(map.locator('.map-pin')).toHaveCount(3);
    for (const id of ['courtyard-admin-block','entrance-drive']) {
      await expect(map.locator(`.map-pin[data-place="${id}"]`)).toHaveCount(0);
      await expect(map.locator(`.map-index a[data-place="${id}"]`)).toHaveCount(1);
    }
    await expect(map.locator('.map-index a')).toHaveCount(9);
    await map.locator('.map-pin').first().click();
    const stairs = map.locator('[data-room=back-facade-staircase]');
    await expect(stairs).toHaveClass(/is-open/);
    await expect(stairs.locator('figcaption')).toBeVisible();
    await expect(map.locator('[data-map-status]')).not.toBeEmpty();
    const field = map.locator('.map-index a[data-place=campus-green-field]');
    await field.focus(); await page.keyboard.press('Enter');
    await expect(map.locator('[data-room=campus-green-field]')).toHaveClass(/is-open/);
    await expect(field).toHaveAttribute('aria-pressed','true');
    await expect(stairs).toBeHidden();
    await page.keyboard.press('Escape');
    await expect(map.locator('[data-room]:visible')).toHaveCount(0);
    await expect(field).toBeFocused();
    await map.locator('.map-index a[data-place=first-school-room-archive]').click();
    await expect(map.locator('[data-room=first-school-room-archive]')).toHaveClass(/is-open/);
    await map.locator('[data-map-back]').click();
    await expect(map.locator('[data-room]:visible')).toHaveCount(0);
    expect(await important(page,'#campus')).toEqual([]);
    expect(errors).toEqual([]);
  });

  test(`${lang} campus map opens the full photograph and gives focus back`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(`/${lang}/`);
    const map = page.locator('[data-map]');
    await map.locator('.map-index a[data-place=corridor-marble]').click();
    const full = map.locator('[data-room=corridor-marble] .map-full');
    await expect(map.locator('[data-room=corridor-marble]')).toHaveClass(/is-open/);
    await full.click();
    await expect(page.locator('#photo-dialog')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#photo-dialog')).toBeHidden();
    await expect(full).toBeFocused();
    await expect(map.locator('[data-room=corridor-marble]')).toHaveClass(/is-open/);
  });

  test(`${lang} the paths join up: results to a stream, a map place to its page, the school's details to the family`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(`/${lang}/academics/`);
    await expect(page.locator('#secondary .inside-link').filter({hasText:t('after Class 10','दसवीं के बाद')})).toHaveAttribute('href',`/${lang}/admissions/class-11/#streams`);
    await page.locator('.inside-results__table a').filter({hasText:t('Commerce','वाणिज्य')}).click();
    await expect(page).toHaveURL(new RegExp(`/${lang}/admissions/class-11/#commerce$`));
    await expect(page.locator('#commerce')).toBeVisible();
    await page.goto(`/${lang}/`);
    const share = page.locator('#visit [data-share]');
    const words = new URL((await share.getAttribute('href'))!);
    expect(words.origin + words.pathname).toBe('https://wa.me/');
    expect(words.searchParams.get('text')).toContain(`https://vpps.co.in/${lang}/`);
    await expect(share).toHaveAttribute('rel',/noopener/);
    await page.locator('.map-index a[data-place=first-school-room-archive]').click();
    const activityRoom = page.locator('[data-room=first-school-room-archive]');
    await expect(activityRoom).toHaveClass(/is-open/);
    await activityRoom.locator('figcaption a').click();
    await expect(page).toHaveURL(`/${lang}/admissions/pre-primary/`);
  });

  test(`${lang} a phone with its own share sheet gets the same words; closing it opens nothing`, async ({page,context}) => {
    await page.addInitScript(() => {
      const shared: string[] = []; Object.assign(window,{shared});
      navigator.share = async data => { shared.push(data!.text!); throw new DOMException('closed','AbortError'); };
    });
    await page.goto(`/${lang}/admissions/class-11/`);
    const link = page.locator('#science [data-share]:visible');
    await link.click();
    const text = new URL((await link.getAttribute('href'))!).searchParams.get('text');
    expect(await page.evaluate(() => (window as unknown as {shared:string[]}).shared)).toEqual([text]);
    expect(context.pages()).toHaveLength(1);
  });

  test(`${lang} illustrated links work without JavaScript on both entry pages`, async ({browser,baseURL}) => {
    const context = await browser.newContext({javaScriptEnabled:false, viewport:{width:360,height:740}, isMobile:true, hasTouch:true});
    try {
      const page = await context.newPage();
      for (const [path, root] of [['admissions/class-11/', '.subject-cards'], ['academics/', '.senior-choices']]) {
        for (const key of ['commerce','arts','science']) {
          await page.goto(`${baseURL}/${lang}/${path}`);
          await page.locator(`${root} a[href$="#${key}"] img`).tap();
          const sheet = page.locator('#'+key);
          await expect(sheet).toBeInViewport();
          await expect(page.locator('.stream-sheet:visible')).toHaveCount(1);
          await sheet.locator('.pair-card').nth(1).tap();
          await expect(sheet.locator('[data-stream-enquiry]:visible')).toHaveAttribute('data-stream-enquiry',new RegExp('^'+key+'-'));
          const next = key === 'arts' ? 'science' : 'arts';
          await page.locator(`.stream-jump[href="#${next}"]`).tap();
          await expect(page.locator('#'+next)).toBeInViewport();
          await expect(sheet).toBeHidden();
        }
      }
    } finally { await context.close(); }
  });

  test(`${lang} without JavaScript the streams still switch and the map is a list of photographs`, async ({browser}) => {
    const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:4321/${lang}/`);
    await page.locator('.stream-tab').nth(2).click();
    await expect(page.locator('#arts')).toBeVisible();
    await expect(page.locator('#science')).toBeHidden();
    await expect(page.locator('#arts [data-stream-enquiry]:visible')).toHaveCount(1);
    for (const link of await page.locator('.map-index a').all()) await expect(link).toHaveAttribute('href',/^\/assets\/media\/.+\.webp(\?v=.+)?$/);
    await expect(page.locator('[data-count]').first()).toHaveText('29');
    await expect(page.locator('.mobile-contact [data-quick-enquiry]')).toBeVisible();
    await context.close();
  });

  test(`${lang} WhatsApp button stays on screen on every size and never covers a footer link`, async ({page}) => {
    for (const width of [320,390,600,768,1024,1440]) {
      await page.setViewportSize({width,height:820});
      await page.goto(`/${lang}/admissions/`);
      const button = page.locator('[data-quick-enquiry]');
      await expect(button).toBeInViewport({ratio:.99});
      const box = (await button.boundingBox())!;
      expect(box.height,`${width}px`).toBeGreaterThanOrEqual(48);
      await page.evaluate(() => scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
      await expect(button).toBeInViewport({ratio:.99});
      const covered = await page.evaluate(() => {
        const b = document.querySelector('[data-quick-enquiry]')!.getBoundingClientRect();
        return Array.from(document.querySelectorAll('.site-footer a'), a => ({text:a.textContent!.trim(),r:a.getBoundingClientRect()}))
          .filter(({r}) => r.width && r.left < b.right && r.right > b.left && r.top < b.bottom && r.bottom > b.top).map(({text}) => text);
      });
      expect(covered,`${width}px`).toEqual([]);
    }
  });

  for (const reducedMotion of ['reduce','no-preference'] as const) test(`${lang} first screen (${reducedMotion}): the results strip link stays clear of WhatsApp`, async ({page}) => {
    await page.emulateMedia({reducedMotion});
    for (const [width,height] of [[600,900],[768,1024],[1024,768],[1280,720],[1366,900],[1440,900],[1920,1080]]) {
      await page.setViewportSize({width,height}); await page.goto(`/${lang}/`);
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => {
        const a = document.querySelector('.report a')!.getBoundingClientRect(), b = document.querySelector('[data-quick-enquiry]')!.getBoundingClientRect();
        return a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top;
      }),`${width}x${height}`).toBe(true);
    }
  });

  test(`${lang} results count up once and settle on the real figures; reduced motion shows them at once`, async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    await page.goto(`/${lang}/`);
    const figures = page.locator('[data-count]');
    await figures.first().scrollIntoViewIfNeeded();
    await page.evaluate(() => scrollBy({top:200,behavior:'instant'}));
    await expect(page.locator('[data-report]')).toHaveClass(/is-counting/);
    await expect(figures).toHaveText(['29','33']);
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.reload();
    await expect(figures).toHaveText(['29','33']);
    await expect(page.locator('[data-report]')).not.toHaveClass(/is-counting/);
    await expect(page.locator('#cover canvas')).toHaveCount(0);
    await page.locator('.map-index a').first().click();
    await expect(page.locator('[data-room=back-facade-staircase]')).toHaveClass(/is-open/);
  });
}
