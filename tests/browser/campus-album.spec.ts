import {test,expect} from '@playwright/test';
import {leadView, shareView, campusIds, photoCredit} from '../../src/data/campus';

for (const lang of ['en','hi'] as const) {
  test(lang+' each public page uses its reviewed lead photograph and has a current preview',async({page})=>{
    for (const [route,id] of Object.entries(leadView)) {
      await page.goto('/'+lang+'/'+(route?route+'/':''));
      if (id === 'streams') {
        await expect(page.locator('.subject-cards img')).toHaveCount(3);
        await expect(page.locator('.stream-example')).toHaveCount(3);
        await expect(page.locator('main img[src*="/media/photos/"]')).toHaveCount(0);
      } else {
        const placement = page.locator('[data-campus-view]').first();
        await expect(placement).toHaveAttribute('data-campus-view',id);
        await expect(placement.locator('figcaption span')).toHaveText(photoCredit(id,lang));
        await expect(placement.locator('img')).toHaveAttribute('alt', /\S/);
        await placement.locator('img').evaluate((img:HTMLImageElement)=>img.decode());
      }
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
    await expect(full).toHaveAttribute('src',/entrance-drive/);
    for (const direction of ['-1','1']) {
      await expect(page.locator(`button[data-step="${direction}"] svg`)).toBeVisible();
    }
    await page.keyboard.press('ArrowLeft');
    await expect(full).toHaveAttribute('src',/campus-new-block-field/);
    await page.locator('button[data-step="1"]').click();
    await expect(full).toHaveAttribute('src',/entrance-drive/);
    await page.keyboard.press('Escape');
    await expect(album.first()).toBeFocused();
  });
}

for (const lang of ['en','hi'] as const) {
  test(lang+' staged scenes stay out of the album, captions and viewer', async ({page}) => {
    await page.goto('/'+lang+'/gallery/');
    await expect(page.locator('.album-print')).toHaveCount(48);
    for (const id of ['building-evening-light','basketball-court-colour','classroom-benches','science-lab','courtyard-arch-quote']) {
      await expect(page.locator('img[src*="/'+id+'-"],[data-photo-open][href*="/'+id+'-"]')).toHaveCount(0);
    }
    const first = page.locator('.album-print').first();
    await expect(first.locator('figcaption')).toContainText(photoCredit('entrance-drive', lang));
    await first.locator('a').click();
    await expect(page.locator('#photo-dialog-caption')).toContainText(photoCredit('entrance-drive',lang));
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
    await expect(frames).toHaveCount(48);
    const cropped = await frames.evaluateAll(images => images.filter(image => {
      const box = image.getBoundingClientRect();
      const aspect = Number(image.getAttribute('width')) / Number(image.getAttribute('height'));
      return box.width <= 0 || Math.abs(box.width / aspect - box.height) > 1;
    }).map(image => image.getAttribute('src')));
    expect(cropped).toEqual([]);
  });
}

for (const lang of ['en','hi']) {
  test(lang+' subject pictures work by touch and keyboard and never assign an exhibition pupil to Class 11',async ({browser,baseURL})=>{
    const context = await browser.newContext({viewport:{width:360,height:760},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
    try {
      const page=await context.newPage();
      await page.goto(baseURL+'/'+lang+'/admissions/class-11/');
      const preview = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect(preview).toContain('/campus/streams-11-12-guide-v1.jpg');
      await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute('content',preview!);
      for (const key of ['arts','science','commerce']) {
        const card = page.locator('.subject-cards a[href="#'+key+'"]');
        await card.locator('img').tap();
        const article = page.locator('#'+key);
        await expect(article).toBeInViewport();
        await expect(article.locator('.stream-example img')).toHaveAttribute('src','/subjects/'+key+'.svg');
        await article.locator('summary').tap();
        await expect(article.locator('details p')).toBeVisible();
        await expect(article.locator('[data-stream-enquiry]:visible')).toHaveAttribute('href',/^https:\/\/wa\.me\/918302207823\?text=/);
      }
      for(const key of ['science','commerce','arts']){
        const card=page.locator('.subject-cards a[href="#'+key+'"]');
        await card.focus();
        await page.keyboard.press('Enter');
        await expect(page.locator('#'+key)).toBeInViewport();
      }
      await page.goto(baseURL+'/'+lang+'/academics/#senior-secondary');
      await page.locator('.senior-choices a[href$="#commerce"] img').tap();
      await expect(page.locator('#commerce')).toBeInViewport();
    } finally { await context.close(); }
  });
}

for (const lang of ['en', 'hi'] as const) {
  test(lang+' house illustration is distinct from workshop photographs and archive filters', async ({page}) => {
    await page.setViewportSize({width:360,height:740});
    await page.goto('/'+lang+'/');
    const art = page.locator('#houses figure');
    await expect(art.locator('img')).toHaveAttribute('src', /house-colours-illustration-/);
    await expect(art.locator('figcaption')).toContainText(lang === 'hi' ? 'चित्रांकन' : 'Illustration');
    await expect(art.locator('[data-photo-open]')).toHaveCount(0);
    await expect(page.locator('.house-chips > li')).toHaveCount(4);
    await expect(page.locator('.moment')).toHaveCount(6);
    await expect(page.locator('.teachers-photo img')).toHaveAttribute('src', /robotics-kit-/);
    await expect(page.locator('.teachers-inset img')).toHaveAttribute('src', /robotics-circuit-/);
    await page.goto('/'+lang+'/gallery/');
    await expect(page.locator('img[src*="house-colours-illustration"]')).toHaveCount(0);
    for (const [filter, count] of [['campus',22], ['cultural',2], ['sports',3], ['academic',19], ['ncc',2], ['all',48]] as const) {
      await page.locator('[data-gallery-filter='+filter+']').click();
      await expect(page.locator('.album-print:visible')).toHaveCount(count);
    }
  });
}
