import test from 'node:test';
import assert from 'node:assert/strict';
import { streams, streamMessage, streamPage, streamShareText, streamWhatsApp } from '../src/data/streams.ts';
import { quickEnquiryText, schoolShareText, shareUrl, site, whatsappUrl } from '../src/data/site.ts';

const every = (['en', 'hi'] as const).flatMap(lang => streams.flatMap(stream => stream.choice.map(choice => ({ lang, stream, choice }))));

test('the three streams carry the RBSE 2026 results of all 33 Class 12 pupils', () => {
  assert.deepEqual(streams.map(stream => stream.key), ['science', 'commerce', 'arts']);
  assert.equal(streams.reduce((sum, stream) => sum + stream.result.sat, 0), 33);
  assert.equal(streams.reduce((sum, stream) => sum + stream.result.passed, 0), 33);
});

test('every stream message is one the school WhatsApp service reads as a Class 11 enquiry', () => {
  assert.equal(every.length, 12);
  for (const { lang, stream, choice } of every) {
    const words = streamMessage(lang, stream, choice);
    assert.match(words, lang === 'hi' ? /^नमस्ते, कक्षा 11 .+ के लिए प्रवेश पूछताछ$/ : /^Admission enquiry for Class 11 /);
    assert.doesNotMatch(words, /संकाय/, 'this word turns the enquiry into a question');
    assert.ok(words.includes(stream.name[lang]) && words.includes(choice.name[lang]));
    assert.equal(streamWhatsApp(lang, stream, choice), whatsappUrl(words));
  }
});

test('the words for the family name the school, four subjects, the result and a page that opens on the stream', () => {
  for (const { lang, stream, choice } of every) {
    const words = streamShareText(lang, stream, choice);
    for (const subject of [...stream.core, choice]) assert.ok(words.includes(subject.name[lang]));
    assert.ok(words.includes(lang === 'hi' ? 'वीर पत्ता' : 'Veer Patta'));
    assert.ok(words.endsWith(`https://vpps.co.in/${lang}/admissions/class-11/#${stream.key}`));
    assert.equal(streamPage(lang, stream), words.split('\n').at(-1));
  }
});

test('the quick button asks in Hindi and names Class 11 only on the Class 11 page', () => {
  assert.equal(quickEnquiryText('admissions/class-11'), `नमस्ते, कक्षा 11 (${site.admissionYear}) के लिए प्रवेश पूछताछ`);
  for (const slug of ['', 'admissions', 'admissions/pre-primary', 'contact']) {
    assert.equal(quickEnquiryText(slug), `नमस्ते, मुझे ${site.admissionYear} के प्रवेश की पूछताछ करनी है।`);
    assert.doesNotMatch(quickEnquiryText(slug), /कक्षा|नर्सरी|केजी/);
  }
});

test('the school’s details for the family carry the name, the results, the phone and the page in their language', () => {
  for (const lang of ['en', 'hi'] as const) {
    const words = schoolShareText(lang);
    for (const part of [lang === 'hi' ? 'वीर पत्ता' : 'Veer Patta', '29', '33', site.phoneDisplay]) assert.ok(words.includes(part));
    assert.ok(words.endsWith(`\nhttps://vpps.co.in/${lang}/`));
    assert.equal(new URL(shareUrl(words)).searchParams.get('text'), words);
  }
});
