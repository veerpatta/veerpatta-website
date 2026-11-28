import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const root = () => readFileSync('_site/index.html', 'utf8');

test('root first paint is a branded, reduced-motion-aware entry with two real locale links', () => {
  const html = root();
  assert.match(html, /data-root-splash/);
  assert.match(html, /data:image\/gif;base64,R0lGOD/);
  assert.match(html, /prefers-reduced-motion: reduce/);
  assert.match(html, /<noscript><meta http-equiv="refresh" content="0; url=\/en\/">/);
  assert.match(html, /href="\/en\/"[^>]*>English/);
  assert.match(html, /href="\/hi\/"[^>]*>हिंदी/);
});

test('root immediately replaces itself with English and preserves query and fragment on both language links', () => {
  const script = [...root().matchAll(/<script>([\s\S]*?)<\/script>/g)].find(([, code]) => code.includes('location.replace'))?.[1];
  assert.ok(script, 'inline navigation must not wait for external script');
  const links = [{ href: '/en/' }, { href: '/hi/' }];
  let navigated;
  vm.runInNewContext(script, {
    document: { querySelectorAll: () => links, querySelector: () => null },
    location: { search: '?utm_source=test&campaign=school', hash: '#visit', replace: (target) => { navigated = target; } },
  });
  assert.deepEqual(links.map(link => link.href), ['/en/?utm_source=test&campaign=school#visit', '/hi/?utm_source=test&campaign=school#visit']);
  assert.equal(navigated, links[0].href);
});

test('both built homepages identify the existing header logo for the entry transition', () => {
  for (const lang of ['en', 'hi']) {
    const html = readFileSync('_site/' + lang + '/index.html', 'utf8');
    assert.match(html, /<header[^>]*class="site-header"[\s\S]*?<img[^>]*data-root-header-emblem/);
    assert.match(html, /view-transition-name:\s*vpps-entry-emblem/);
  }
});
