import {test,expect} from '@playwright/test';
import {leadView, shareView, campusIds, photoCredit} from '../../src/data/campus';

for (const lang of ['en','hi'] as const) {
  test(lang+' each public page uses its reviewed lead photograph and has a current preview',async({page})=>{
    for (const [route,id] of Object.entries(leadView)) {
      await page.goto('/'+lang+'/'+(route?route+'/':''));
      const placement = page.locator('[data-campus-view]').first();
      await expect(placement).toHaveAttribute('data-campus-view',id);
      await expect(placement.locator('figcaption span')).toHaveText(photoCredit(id,lang));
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

for (const lang of ['en','hi'] as const) {
  test(lang+' staged scenes carry disclosure in the gallery and enlarged view', async ({page}) => {
    await page.goto('/'+lang+'/gallery/');
    for (const id of ['building-evening-light','basketball-court-colour','classroom-benches','science-lab','courtyard-arch-quote']) {
      const figure=page.locator('figure[data-gallery-category]').filter({has:page.locator('img[src*="/'+id+'-"]')});
      const ai = lang === 'hi' ? /एआई/ : /AI/;
      await expect(figure.locator('figcaption')).toHaveText(ai);
      await figure.locator('a').click();
      await expect(page.locator('#photo-dialog-caption')).toHaveText(ai);
      await page.keyboard.press('Escape');
    }
  });
  test(lang+' illustrated stream links select the corresponding timetable', async ({page}) => {
    await page.goto('/'+lang+'/admissions/class-11/');
    for (const id of ['commerce','arts','science']) {
      await page.locator('.subject-cards a[href="#'+id+'"]').click();
      await expect(page.locator('[data-stream="'+id+'"]')).toBeVisible();
    }
  });
}

for (const width of [390, 768, 1360]) {
  test('Full album frames at ' + width + 'px', async ({page}) => {
    await page.setViewportSize({width, height: 860});
    await page.goto('/en/gallery/');
    const frames = page.locator('.album-print img');
    expect(await frames.count()).toBeGreaterThan(90);
    const cropped = await frames.evaluateAll(images => images.filter(image => {
      const box = image.getBoundingClientRect();
      const aspect = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
      return box.width <= 0 || Math.abs(box.width / aspect - box.height) > 1;
    }).map(image => image.getAttribute('src')));
    expect(cropped).toEqual([]);
  });
}
