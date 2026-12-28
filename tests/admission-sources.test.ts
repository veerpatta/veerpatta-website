import {test} from 'node:test';
import assert from 'node:assert/strict';
import {admissionLabel,labelledDraft} from '../src/scripts/admission-sources.ts';
import {admissionWhatsApp,shareUrl} from '../src/data/site.ts';

const label = (query:string) => admissionLabel(new URL('https://example.test/hi/admissions/?'+query));
test('only reviewed codes and all four exact campaign parameters select a label',()=>{
  const exact='utm_source=facebook&utm_medium=paid_social&utm_campaign=vp27_peak&utm_content=e1';
  assert.equal(label(exact+'&fbclid=ignore'),'VP27-WE1');
  assert.equal(label('via=VP27-O1'),'VP27-O1');
  for (const query of ['utm_source=facebook',exact+'&utm_content=e1',exact+'&via=VP27-O1',exact+'x','via=VP27-E1','via=VP27-WE1%0a','via=VP27-R1&via=VP27-R1','phone=example']) assert.equal(label(query),null);
});
test('the code cannot overwrite a class, reach a share, or get appended twice',()=>{
  for(const lang of ['hi','en'] as const){
    const draft=new URL(admissionWhatsApp(lang,'Class 5'));
    const next=new URL(labelledDraft(draft,'VP27-WE1')!);
    assert.equal(next.searchParams.get('text'),draft.searchParams.get('text')+' [VP27-WE1]');
    assert.equal(labelledDraft(next,'VP27-WE1'),null);
    assert.equal(labelledDraft(new URL(shareUrl('Share')),'VP27-R1'),null);
    draft.searchParams.set('fbclid','ignore');
    assert.equal(labelledDraft(draft,'VP27-R1'),null);
  }
});
