import { test, expect } from '@playwright/test';

test.use({ isMobile: true, hasTouch: true, deviceScaleFactor: 2 });

for (const lang of ['en', 'hi']) {
  test(lang + ' last menu item can be seen, focused and tapped with enlarged text', async ({page}) => {
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = '200%';
    }));
    for (const width of [360, 600, 640]) {
      await page.setViewportSize({width, height:740});
      await page.goto('/' + lang + '/');
      await page.evaluate(() => document.fonts.ready);
      const summary = page.locator('.mobile-menu summary');
      expect((await summary.boundingBox())!.width).toBeGreaterThanOrEqual(44);
      await summary.tap();
      const last = page.locator('.mobile-menu nav a').last();
      await summary.focus();
      for (let i=0; i<await page.locator('.mobile-menu nav a').count(); i++) await page.keyboard.press('Tab');
      await expect(last).toBeFocused();
      await expect(last).toBeInViewport({ratio:0.98});
      await last.tap();
      await expect(page).toHaveURL(new RegExp('/' + lang + '/news/$'));
    }
    for (const [path,width] of [['contact',768],['academics',820],['contact',1200]] as const) {
      await page.setViewportSize({width, height:740});
      await page.goto('/' + lang + '/' + path + '/');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
  });

  test(lang + ' phone visitors can switch language, find classes and reach campus and contact', async ({page}) => {
    await page.setViewportSize(lang === 'en' ? {width:360,height:740} : {width:390,height:844});
    const outside: string[] = [];
    await page.route('**/*', route => {
      const r = route.request();
      if (r.method() === 'GET' && r.url().startsWith('http://127.0.0.1:4321/')) return route.continue();
      outside.push(r.url());
      return route.abort();
    });
    await page.goto(lang === 'en' ? '/hi/' : '/en/');
    await page.locator('.site-header .language-link').tap();
    await expect(page.locator('html')).toHaveAttribute('lang',lang);
    const hero = page.locator('.hero-media .plate-frame img');
    await expect(hero).toHaveCount(1);
    await hero.evaluate((i:HTMLImageElement) => i.decode());
    expect(await hero.evaluate((i:HTMLImageElement) => i.currentSrc)).toMatch(/entrance-drive-800\./);
    await page.locator('.front-links a[href="#stages"]').tap();
    await expect(page.locator('#stages-title')).toBeInViewport();
    await page.locator('#stages .stage-link').last().tap();
    await expect(page.locator('#streams')).toBeVisible();
    await page.locator('.stream-tab').nth(1).tap();
    const enquiry = page.locator('#commerce [data-stream-enquiry]:visible');
    await expect(enquiry).toHaveAttribute('href',/^https:\/\/wa\.me\/918302207823\?text=/);
    await page.locator('.mobile-contact .mobile-admission').tap();
    await expect(page.locator('#classes [data-admission-class]')).toHaveCount(15);
    await page.locator('.admissions-visit a').tap();
    await expect(page.locator('#visit-title')).toBeInViewport();
    await expect(page.locator('#visit')).toContainText(lang === 'hi' ? 'छुट्टी' : 'holiday');
    await page.locator('#visit a[href*="category=campus"]').tap();
    const album=page.locator('[data-gallery-category]:visible a[data-photo-open]');
    await expect(album).toHaveCount(22);
    await album.first().tap();
    await expect(page.locator('#photo-dialog')).toBeVisible();
    await page.locator('#photo-dialog [data-dialog-close]').tap();
    await expect(album.first()).toBeFocused();
    expect(outside).toEqual([]);
  });
}

for (const mode of ['3g','saveData','reduce']) {
  test(mode + ' leaves the hero still and the tour and video on demand', async ({page}) => {
    await page.setViewportSize({width:390,height:844});
    if (mode === 'reduce') await page.emulateMedia({reducedMotion:'reduce'});
    else await page.addInitScript(mode => Object.defineProperty(navigator, 'connection', {
      value: {effectiveType: mode === '3g' ? '3g' : '4g',saveData:mode === 'saveData'}
    }),mode);
    const requests: string[] = [];
    page.on('request',r=>requests.push(new URL(r.url()).pathname));
    await page.goto('/en/');
    await page.locator('.front-watch').tap();
    await page.locator('[data-strip] [aria-controls="arrival"]').tap();
    await expect(page.locator('#arrival')).toBeVisible();
    await page.locator('#arrival img').evaluate((i:HTMLImageElement) => i.decode());
    await expect(page.locator('#classroom img')).toHaveAttribute('loading','lazy');
    await expect(page.locator('#cover .depth-canvas')).toHaveCount(0);
    const film = page.locator('[data-video-id="campus-spaces"]');
    await film.scrollIntoViewIfNeeded();
    const poster = await film.locator('img').evaluate(async (i:HTMLImageElement) => {await i.decode();return i.currentSrc;});
    expect(requests.filter(path=>/depth-window|\.mp4$/.test(path))).toEqual([]);
    await film.tap();
    await expect(page.locator('video')).toHaveAttribute('poster',poster);
  });
}

for (const lang of ['en','hi']) {
  test(lang + ' illustrated stream and campus controls remain usable at double text size', async ({page}) => {
    await page.setViewportSize({ width:320, height:568 });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => document.addEventListener('DOMContentLoaded', () => {
      document.documentElement.style.fontSize = '200%';
    }));
    await page.goto('/'+lang+'/admissions/class-11/');
    await page.evaluate(() => document.fonts.ready);
    for (const stream of ['commerce','arts','science','science']) {
      const link=page.locator('.subject-cards a[href="#'+stream+'"]');
      if (stream==='arts') {
        await link.focus();
        await page.keyboard.press('Enter');
      } else await link.locator('img').tap();
      const active=page.locator('.stream-tab input[value="'+stream+'"]');
      await expect(active).toBeChecked();
      await expect(active).toBeFocused();
      await expect.poll(() => active.evaluate(input => {
        const rect=input.getBoundingClientRect();
        const header=document.querySelector('.site-header')!.getBoundingClientRect();
        const bar=document.querySelector('.mobile-contact')!.getBoundingClientRect();
        const heading=document.querySelector(location.hash+' h3')!.getBoundingClientRect();
        return rect.top>=header.bottom && rect.bottom<=bar.top && heading.top<bar.top &&
          document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2)===input;
      })).toBe(true);
      expect(await page.locator('#'+stream+' .pair-card').evaluateAll(items =>
        items.length===2 && items[0].getBoundingClientRect().bottom<=items[1].getBoundingClientRect().top)).toBe(true);
    }
    await page.goto('about:blank');
    await page.goto('/'+lang+'/admissions/class-11/#commerce');
    await page.evaluate(() => document.fonts.ready);
    const commerce = page.locator('.stream-tab input[value="commerce"]');
    await expect.poll(() => commerce.evaluate(input => {
      const rect = input.getBoundingClientRect();
      return document.activeElement === input && rect.top >= document.querySelector('.site-header')!.getBoundingClientRect().bottom &&
        document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2) === input;
    })).toBe(true);
    await page.goto('/'+lang+'/');
    await page.evaluate(() => document.fonts.ready);
    const labels = page.locator('.map-index a');
    expect(await labels.evaluateAll(links => links.every(link => link.getBoundingClientRect().height < 180))).toBe(true);
    await page.locator('.map-index a[data-place="first-school-room-archive"]').tap();
    const room=page.locator('.map-room.is-open');
    await expect(room).toBeVisible();
    expect(await room.evaluate(el=>{
      const stage=el.parentElement!.getBoundingClientRect();
      const cap=el.querySelector('figcaption')!.getBoundingClientRect();
      const full=el.querySelector('.map-full')!.getBoundingClientRect();
      const back=el.parentElement!.querySelector('.map-back')!.getBoundingClientRect();
      return cap.bottom<=stage.bottom+1 && cap.top>=el.querySelector('img')!.getBoundingClientRect().bottom-1 && back.bottom<=full.top;
    })).toBe(true);
    await room.locator('.map-full').tap();
    await page.locator('#photo-dialog [data-dialog-close]').tap();
    await page.locator('.map-back').tap();
    await expect(room).toHaveCount(0);
    expect(await page.locator('.film-preview').evaluateAll(films=>films.length>0&&films.every(f=>{
      const play=f.querySelector('.film-play')!.getBoundingClientRect();
      const duration=f.querySelector('.film-length')!.getBoundingClientRect();
      return play.right<=duration.left || play.bottom<=duration.top;
    }))).toBe(true);
    await page.goto('/'+lang+'/privacy/');
    await page.evaluate(() => document.fonts.ready);
    expect((await page.locator('.inside-policy .inside-link[href^="tel:"]').boundingBox())!.height).toBeLessThan(220);
    expect(await page.locator('.footer-main').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length)).toBe(1);
  });
}
