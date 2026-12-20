import { test, expect } from '@playwright/test';

for (const lang of ['hi', 'en']) {
  test(`${lang} pupils’ wheel responds to the keyboard and releases focus`, async ({page}) => {
    await page.setViewportSize({width: 360, height: 760});
    await page.goto(`/${lang}/`);
    await expect(page.locator('#cover .hero-media img')).toHaveAttribute('alt', /\S/);
    const original = page.locator('#cover [data-photo-open]');
    await original.click();
    await expect(page.locator('#photo-dialog img')).toHaveAttribute('src', /building-evening-light-/);
    await page.keyboard.press('Escape');
    await expect(original).toBeFocused();
    const opener = page.locator('[data-angle-open]');
    const dialog = page.locator('#angle-activity');
    await opener.click();
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('#angle')).toBeFocused();
    for (let i = 0; i < 9; i++) await page.keyboard.press('ArrowRight');
    await expect(dialog.locator('output')).toHaveText('90°');
    await expect(dialog.locator('[data-feedback]')).toContainText('90°');
    await expect(dialog.locator('[data-pointer]')).toHaveAttribute('transform','rotate(-90 160 145)');
    await page.keyboard.press('Escape');
    await expect(opener).toBeFocused();
    await opener.click();
    await expect(dialog.locator('output')).toHaveText('45°');
    await dialog.locator('[data-dialog-close]').click();
    await expect(dialog).toBeHidden();
  });

  test(`${lang} only the chosen chapter loads a full picture on mobile`, async ({browser,baseURL}) => {
    const page = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3, isMobile:true,serviceWorkers:'block',reducedMotion:'reduce'});
    const shots: string[] = [];
    page.on('request', request => {
      const file = new URL(request.url()).pathname.split('/').pop()!;
      if (/^(amet-campus-terrace-clean|campus-front-clean)-(640|800)\./.test(file)) shots.push(file);
    });
    await page.goto(`${baseURL}/${lang}/`);
    const visible = page.locator('[data-shot]:visible');
    await page.locator('[data-strip]').scrollIntoViewIfNeeded();
    await expect(page.locator('[data-strip] button')).toHaveCount(6);
    await expect(visible).toHaveCount(1);
    await visible.locator('img').evaluate((img: HTMLImageElement) => img.decode());
    expect(shots.filter(s=>s.startsWith('amet-campus-terrace-clean'))).toHaveLength(1);
    expect((await visible.locator('img').evaluate((img:HTMLImageElement)=>img.currentSrc))).toMatch(/amet-campus-terrace-clean-(640|800)\.(avif|webp)/);
    await page.locator('[aria-controls="arrival"]').click();
    await expect(visible).toHaveAttribute('id','arrival');
    await visible.locator('img').evaluate((img: HTMLImageElement) => img.decode());
    expect(shots.some(s=>s.startsWith('campus-front-clean'))).toBe(true);
    expect(await visible.locator('img').evaluate((img:HTMLImageElement)=>img.currentSrc)).toMatch(/campus-front-clean-(640|800)\.(avif|webp)/);
    await page.keyboard.press('ArrowRight');
    await expect(visible).toHaveAttribute('id','classroom');
    await expect(page.locator('[aria-controls="classroom"]')).toBeFocused();
    await expect(visible.locator('.tag')).toContainText(lang === 'hi' ? 'संवर्धित' : 'Enhanced');
    const photo = visible.locator('[data-photo-open]');
    await photo.click();
    await expect(page.locator('#photo-dialog')).toBeVisible();
    await expect(page.locator('#photo-dialog img')).toHaveAttribute('src', /corridor-classrooms-1080/);
    await page.keyboard.press('Escape');
    await expect(photo).toBeFocused();
    await page.close();
  });

  test(`${lang} album enlarges the selected picture in AVIF and keeps the WebP link`, async ({page}) => {
    await page.goto(`/${lang}/gallery/`);
    const target = page.locator('[data-photo-open]');
    for (const index of [0, 1]) {
      const link = target.nth(index);
      await expect(link).toHaveAttribute('href',/\.webp\?v=/);
      await link.click();
      const full = page.locator('#photo-dialog img');
      await expect.poll(() => full.evaluate((img:HTMLImageElement) =>
        img.complete && img.naturalWidth > 0 ? new URL(img.currentSrc).pathname : ''
      )).toBe((await link.getAttribute('data-photo-avif'))!.split('?')[0]);
      await page.keyboard.press('Escape');
      await expect(link).toBeFocused();
    }
  });
}

test('without scripts the cover still opens the project and the film links work', async ({ browser, baseURL }) => {
  const page = await browser.newPage({javaScriptEnabled:false,viewport:{width:360,height:720}});
  await page.goto(`${baseURL}/en/`);
  await expect(page.locator('[data-strip]')).toBeHidden();
  await expect(page.locator('#morning .cta')).toHaveAttribute('href','#school-film');
  await expect(page.locator('#school-film [data-video-src]')).toHaveAttribute('href',/\.mp4$/);
  await page.locator('[data-angle-open]').click();
  await expect(page).toHaveURL(/\/en\/academics\/#exhibitions$/);
  await expect(page.locator('#exhibitions')).toBeVisible();
  await page.close();
});
