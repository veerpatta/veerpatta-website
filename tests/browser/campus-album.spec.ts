import {test,expect} from '@playwright/test';
import {leadView, shareView, campusIds} from '../../src/data/campus';

for (const lang of ['en','hi'] as const) {
  test(lang+' each public page leads with the December collection and has a current preview',async({page})=>{
    for (const [route,id] of Object.entries(leadView)) {
      await page.goto('/'+lang+'/'+(route?route+'/':''));
      const placement = page.locator('[data-campus-view]').first();
      await expect(placement).toHaveAttribute('data-campus-view',id);
      await expect(placement.locator('figcaption')).toContainText('2026');
      await expect(placement.locator('img')).toHaveAttribute('alt', /\S/);
      await placement.locator('img').evaluate((img:HTMLImageElement)=>img.decode());
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content',new RegExp('/'+shareView[route]+'-'));
      await expect(page.locator('img[src*="/story/"],img[src*="/ai-"],[data-illustration]')).toHaveCount(0);
    }
  });
  test(lang+' filter, open, cycle through the current campus and restore focus', async({page})=>{
    await page.goto('/'+lang+'/gallery/?category=campus#photos');
    const album=page.locator('[data-gallery-category]:visible a[data-photo-open]');
    await expect(album).toHaveCount(campusIds.length);
    await album.first().click();
    const full=page.locator('#photo-dialog img');
    await expect(full).toHaveAttribute('src',/building-evening-light/);
    await page.keyboard.press('ArrowLeft');
    await expect(full).toHaveAttribute('src',/campus-new-block-field/);
    await page.locator('button[data-step="1"]').click();
    await expect(full).toHaveAttribute('src',/building-evening-light/);
    await page.keyboard.press('Escape');
    await expect(album.first()).toBeFocused();
  });
}
