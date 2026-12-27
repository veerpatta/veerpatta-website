import {test, expect} from '@playwright/test';
import {leadView} from '../../src/data/campus';
for (const lang of ['en','hi']) {
 test(lang+' campus layouts fit seven viewport sizes',async({page},info)=>{
  test.setTimeout(160000);
  for(const slug of Object.keys(leadView)){
   await page.goto('/'+lang+'/'+(slug?slug+'/':''));
   for(const width of [320,375,414,768,1024,1280,1920]){
    await page.setViewportSize({width,height:width<768?844:950});
    await page.evaluate(()=>document.fonts.ready);
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth+1);
    expect(overflow,lang+'/'+slug+' '+width).toBe(false);
    if((width===375 || width===1280)&&process.env.VPPS_CAPTURE){
     await page.locator('[data-campus-view] img, .subject-cards img').first().evaluate((img:HTMLImageElement)=>img.decode());
     await page.screenshot({path:info.outputPath((slug||'home').replace('/','-')+'-'+lang+'-'+width+'.png'),animations:'disabled'});
    }
   }
  }
 });
}
