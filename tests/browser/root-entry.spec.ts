import { test, expect, devices } from '@playwright/test';

test.use({ viewport: devices['Pixel 7'].viewport, userAgent: devices['Pixel 7'].userAgent, isMobile: true, hasTouch: true });

for (const reduce of [false, true]) {
  test(`cold mobile entry renders the logo and preserves its route (reduced: ${reduce})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: reduce ? 'reduce' : 'no-preference' });
    const states: string[] = [];
    page.on('console', message => {
      if (message.text().startsWith('ENTRY-QA')) states.push(message.text());
    });
    await page.addInitScript(() => {
      addEventListener('pageswap', () => {
        const icon = document.querySelector<HTMLImageElement>('.entry-emblem img');
        if (icon) console.info('ENTRY-QA mark', icon.currentSrc.split(';')[0], icon.naturalWidth > 0, document.querySelector<HTMLAnchorElement>('[lang=hi][data-entry-link]')?.href);
      });
      addEventListener('pagereveal', (event: Event) => {
        if (location.pathname !== '/en/') return;
        const transition = (event as Event & { viewTransition?: { ready: Promise<void> } }).viewTransition;
        if (!transition) console.info('ENTRY-QA none');
        transition?.ready.then(() => console.info('ENTRY-QA ready'), () => console.info('ENTRY-QA skipped'));
      });
    });
    await page.route(/\/en\/\?utm_source=entry-test$/, async route => {
      await new Promise(resolve => setTimeout(resolve, 1000));
      await route.continue();
    });
    await page.goto('/?utm_source=entry-test#visit', { waitUntil: 'commit' });
    await expect(page).toHaveURL(/\/en\/\?utm_source=entry-test#visit$/);
    await expect(page.locator('[data-root-header-emblem]')).toBeVisible();
    const kind = reduce ? 'data:image/png' : 'data:image/gif';
    await expect.poll(() => states.some(s => s.includes(`mark ${kind} true`) && s.includes('/hi/?utm_source=entry-test#visit'))).toBe(true);
    await expect.poll(() => states.some(s => reduce ? /ENTRY-QA (none|skipped)/.test(s) : s === 'ENTRY-QA ready')).toBe(true);
    await page.goto('/hi/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'hi');
    await expect(page.locator('[data-root-header-emblem]')).toBeVisible();
  });
}

test('no-script visitors still arrive on the English homepage', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto(baseURL! + '/', { waitUntil: 'commit' });
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.locator('.site-header .brand img')).toBeVisible();
  } finally {
    await context.close();
  }
});

for (const reducedMotion of ['reduce', 'no-preference'] as const) {
  test(`home language switches and departure leave no rejected transitions (${reducedMotion})`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion });
    await page.goto('/', { waitUntil: 'commit' });
    await expect(page).toHaveURL(/\/en\/$/);
    for (const lang of ['hi', 'en']) {
      await page.locator('.site-header .language-link').tap();
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('.hero-media .plate-frame img')).toBeVisible();
    }
    await page.locator('.front-links a[href="#stages"]').tap();
    await page.locator('#stages .stage-link').last().tap();
    await expect(page.locator('.subject-cards img').first()).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    expect(errors).toEqual([]);
  });
}
