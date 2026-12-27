// Keep the campus album separate from editorial photographs used as page leads.
// Keep the original file identifiers for responsive derivatives, never recycle stale URLs.
export const campusViews = {
  'building-evening-light': ['Main entrance', 'मुख्य प्रवेश द्वार'],
  'campus-front-clean': ['Front drive', 'मुख्य भवन का रास्ता'],
  'paved-courtyard': ['Under the blue canopy', 'नीली छत के नीचे'],
  'amet-campus-terrace-clean': ['The classroom wing', 'कक्षाओं वाला भवन'],
  'campus-approach': ['School gate', 'स्कूल का फाटक'],
  'main-entrance-front': ['Front steps', 'मुख्य सीढ़ियाँ'],
  'entrance-sign-closeup': ['School name board', 'स्कूल का नाम-पट्ट'],
  'main-entrance-steps': ['Entrance staircase', 'प्रवेश की सीढ़ियाँ'],
  'entrance-angle-portrait': ['The forecourt', 'प्रवेश का आँगन'],
  'main-building-front-portrait': ['From the drive', 'रास्ते से स्कूल का दृश्य'],
  'courtyard-through-arch': ['Through the arch', 'मेहराब से आँगन'],
  'courtyard-arch-quote': ['Between classes', 'दो कक्षाओं के बीच'],
  'courtyard-admin-block': ['School office courtyard', 'कार्यालय का आँगन'],
  'corridor-classrooms': ['Classroom corridor', 'कक्षाओं का गलियारा'],
  'corridor-marble': ['Between classes', 'कक्षाओं के बीच'],
  'activity-hall': ['Activity hall', 'गतिविधि कक्ष'],
  'drinking-water-station': ['Drinking water', 'पेयजल की व्यवस्था'],
  'central-staircase': ['Central staircase', 'बीच की सीढ़ियाँ'],
  'campus-side-path': ['Beside the new wing', 'नए भवन के पास'],
  'back-facade-staircase': ['The rear staircase', 'पिछले भवन की सीढ़ियाँ'],
  'basketball-court-colour': ['Basketball court', 'बास्केटबॉल कोर्ट'],
  'campus-green-field': ['Playground view', 'खेल का मैदान'],
  'amet-campus-wide': ['The playing field', 'खेल का मैदान'],
  'campus-new-block-field': ['Sunset at the rear wing', 'ढलती शाम में स्कूल'],
} as const;
export type ViewId = keyof typeof campusViews;
export const campusIds = Object.keys(campusViews) as ViewId[];
export const isCampus = (id:string):id is ViewId => Object.hasOwn(campusViews, id);
const editorial = {
  'computer-lab-wide': ['Computer lab', 'कंप्यूटर लैब'],
  'slc-hands-on-maths': ['Hands-on maths', 'गतिविधि से गणित'],
  'sports-day-house-flags': ['Four houses on Sports Day', 'खेल दिवस पर चारों सदन'],
  'place-value-table': ['Tens and ones', 'दहाई और इकाई'],
  'tablet-quiz': ['An exhibition quiz', 'प्रदर्शनी में क्विज़'],
  'first-school-room': ['The activity room', 'गतिविधि कक्ष'],
  'science-lab': ['At the lab bench', 'विज्ञान प्रयोगशाला में'],
  'classroom-benches': ['Exploring angles', 'कोण की समझ'],
} as const;
const titles = { ...campusViews, ...editorial };
export type FeatureId = keyof typeof titles;
export const isFeature = (id:string):id is FeatureId => Object.hasOwn(titles, id);
export const viewTitle = (id:FeatureId, lang:'en'|'hi') => titles[id][lang === 'hi' ? 1 : 0];

const credits: Partial<Record<FeatureId, readonly [string,string]>> = {
  'building-evening-light': ['AI-staged pupils · Retouched doors','एआई से बनाए विद्यार्थी · संपादित दरवाज़े'],
  'basketball-court-colour': ['AI-added players and net','खिलाड़ी और जाल एआई से जोड़े गए हैं'],
  'courtyard-arch-quote': ['AI-staged pupils','एआई से बनाए विद्यार्थी'],
  'classroom-benches': ['AI-staged activity','एआई से बनाया गया दृश्य'],
  'science-lab': ['AI-staged pupils','एआई से बनाए विद्यार्थी'],
  'paved-courtyard': ['Retouched photograph','संपादित तस्वीर'],
  'first-school-room': ['Retouched photograph','संपादित तस्वीर'],
  'place-value-table': ['Learning exhibition','शैक्षिक प्रदर्शनी'],
  'computer-lab-wide': ['Retouched photograph','संपादित तस्वीर'],
  'slc-hands-on-maths': ['Student-led conference · 2023','विद्यार्थी सम्मेलन · 2023'],
  'tablet-quiz': ['Learning exhibition','शैक्षिक प्रदर्शनी'],
  'sports-day-house-flags': ['Amet','आमेट'],
};
export function photoCredit(id:FeatureId, lang:'en'|'hi') {
  const label = credits[id] ?? ['Enhanced photo · 20 Dec 2026','संवर्धित तस्वीर · 20 दिसंबर 2026'];
  return label[lang === 'hi' ? 1 : 0];
}
export const leadView:Record<string, FeatureId> = {
  '': 'building-evening-light', about:'courtyard-arch-quote', academics:'slc-hands-on-maths',
  admissions:'campus-front-clean', 'admissions/pre-primary':'first-school-room',
  'admissions/class-11':'science-lab', beyond:'sports-day-house-flags', digital:'computer-lab-wide',
  contact:'campus-approach', gallery:'paved-courtyard', faq:'courtyard-admin-block',
  news:'campus-new-block-field', privacy:'courtyard-through-arch',
};
// Use landscape views without fictional pupils in link previews.
export const shareView:Record<string, ViewId> = {
  '':'campus-front-clean', about:'amet-campus-terrace-clean', academics:'campus-side-path',
  admissions:'campus-front-clean', 'admissions/pre-primary':'paved-courtyard',
  'admissions/class-11':'campus-new-block-field', beyond:'amet-campus-wide', digital:'amet-campus-terrace-clean',
  contact:'campus-approach', gallery:'paved-courtyard', faq:'campus-front-clean',
  news:'campus-new-block-field', privacy:'campus-approach',
};
export const previewPath = (slug:string) =>
  '/campus/' + (shareView[slug] ?? 'campus-front-clean') + '-20261227b.jpg';
