import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const script = readFileSync('src/scripts/admissions-reference.js', 'utf8');
const tags = 'utm_source=chatgpt&utm_medium=paid&utm_campaign=vpps_amet_admissions_2027';
const suffix = '\nVPPS–GPT27';
const check = (html, search, tagged) => {
  const links = [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>/g)].map(([markup, raw]) => ({
    markup, raw, href: raw, preview: {textContent: ''},
    getAttribute(key) { return this[key]; },
    querySelector() { return this.markup.includes('data-quick-enquiry') ? this.preview : null; }
  }));
  const isDraft = a => /data-(whatsapp|stream|quick)-enquiry/.test(a.markup);
  const events = {};
  const context = {
    URLSearchParams, location: {search},
    window: {addEventListener(key, f) { events[key] = f; }},
    document: {
      addEventListener(key, f) { if (key === 'DOMContentLoaded') f(); },
      querySelectorAll(selector) {
        if (selector === 'a[href^="/"]') return links.filter(a => a.href.startsWith('/'));
        assert.equal(selector, 'a[data-whatsapp-enquiry], a[data-stream-enquiry], a[data-quick-enquiry]');
        return links.filter(isDraft);
      }
    }
  };
  runInNewContext(script, context);
  runInNewContext(script, context);
  for (const event of ['pageshow', 'hashchange']) {
    for (const a of links.filter(a => a.markup.includes('data-language-switch'))) a.href = a.raw;
    events[event]?.();
  }
  let drafts = 0;
  for (const a of links) {
    if (tagged && isDraft(a) && a.raw.startsWith('https://wa.me/918302207823?text=')) {
      const original = decodeURIComponent(a.raw.split('?text=')[1]);
      assert.equal(a.href, a.raw + encodeURIComponent(suffix));
      if (a.markup.includes('data-quick-enquiry')) assert.equal(a.preview.textContent, original + suffix);
      drafts++;
    } else if (tagged && /^\/(en|hi)\/(?:academics|faq|admissions(?:\/(?:class-11|pre-primary))?)\/(?:#.*)?$/.test(a.raw)) {
      assert.equal(a.href, a.raw.replace(/(?=#|$)/, '?' + tags));
    } else {
      assert.equal(a.href, a.raw);
    }
  }
  return drafts;
};

for (const lang of ['hi', 'en']) {
  for (const page of ['academics', 'faq', 'admissions', 'admissions/pre-primary', 'admissions/class-11']) {
    test(lang + '/' + page + ' keeps only the fixed reference on paid enquiry links', () => {
      const html = readFileSync('_site/' + lang + '/' + page + '/index.html', 'utf8');
      assert.ok(html.includes(script.trim()));
      assert.ok(check(html, '?' + tags + '&creative=example&oppref=dummy', true) > 0);
      for (const search of ['', '?utm_source=mock', '?' + tags + '&utm_source=other',
        '?' + tags.replace('paid', 'organic'), '?' + tags.replace('2027', '2026')]) {
        check(html, search, false);
      }
    });
  }
}

test('leaves non-school and private sharing links alone', () => {
  check('<a data-whatsapp-enquiry href="https://example.org/?text=hello"></a>' +
    '<a data-quick-enquiry href="https://wa.me/000000?text=test"></a>' +
    '<a data-share href="https://wa.me/?text=family"></a>' +
    '<a href="//example.org/hi/admissions/"></a><a href="/hi/admissions/?x=y"></a>', '?' + tags, true);
});
