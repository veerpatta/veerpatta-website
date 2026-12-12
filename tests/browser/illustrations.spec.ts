import { test, expect } from '@playwright/test';

for (const lang of ['en', 'hi'] as const) {
  test(`${lang} lead images have visible illustration captions and documentary album entries stay distinct`, async ({ page }) => {
    const label = lang === 'en' ? 'AI illustration' : 'एआई से बनाया गया चित्र';
    for (const [route, id] of [
      ['', 'ai-pupils-arriving'],
      ['beyond/', 'ai-cricket-practice'],
      ['admissions/pre-primary/', 'ai-early-years-shapes'],
      ['admissions/class-11/', 'ai-senior-study'],
    ]) {
      await page.goto(`/${lang}/${route}`);
      const placement = page.locator(`[data-illustration="${id}"]`).first();
      await expect(placement.locator('figcaption strong')).toHaveText(label);
      await expect(placement.locator('figcaption')).toBeVisible();
      await expect(placement.locator('img')).toHaveAttribute('alt', /\S/);
      await placement.scrollIntoViewIfNeeded();
      await expect.poll(() => placement.locator('img').evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
    }
    await page.goto(`/${lang}/gallery/#illustrations`);
    await expect(page.locator('#illustrations [data-illustration]')).toHaveCount(18);
    await expect(page.locator('#illustrations [data-gallery-category]')).toHaveCount(0);
    await expect(page.locator('#photos [data-illustration]')).toHaveCount(0);
  });
}
