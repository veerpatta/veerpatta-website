import { test, expect } from '@playwright/test';

const tags = 'utm_source=chatgpt&utm_medium=paid&utm_campaign=vpps_amet_admissions_2027';
for (const lang of ['hi','en']) {
  for (const path of ['academics/#elga', 'faq/#classes-and-visits', 'admissions/class-11/']) {
    test('Paid school reference on ' + lang + '/' + path, async ({ page }) => {
      const outside: string[] = [];
      await page.route('**/*', route => {
        if (new URL(route.request().url()).hostname === '127.0.0.1') return route.continue();
        outside.push(route.request().url());
        return route.abort();
      });
      const [slug, hash] = path.split('#');
      const url = 'http://127.0.0.1:4321/' + lang + '/' + slug;
      await page.goto(url + '?' + tags + '&creative=example' + (hash ? '#' + hash : ''));
      const quick = page.locator('[data-quick-enquiry]');
      const draft = async () => new URL((await quick.getAttribute('href'))!).searchParams.get('text');
      expect(await draft()).toMatch(/\nVPPS–GPT27$/);
      expect(await quick.locator('.quick-draft').textContent()).toBe(await draft());
      const alternate = page.locator('[data-language-switch]').first();
      const destination = (await alternate.getAttribute('href'))!;
      expect(destination).toContain('?' + tags);
      expect(destination).not.toContain('example');
      if (hash) expect(destination).toContain('#' + hash);
      await page.goto(new URL(destination, url).href);
      expect(await draft()).toMatch(/\nVPPS–GPT27$/);
      await page.goto(url);
      expect(await draft()).not.toContain('VPPS–GPT27');
      expect(outside).toEqual([]);
    });
  }
}
