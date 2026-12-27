// Keep the campus album separate from editorial photographs used as page leads.
// Keep the original file identifiers for responsive derivatives, never recycle stale URLs.
export const campusViews = {
  'entrance-drive': ['Main entrance', 'मुख्य प्रवेश द्वार'],
  'campus-front-clean': ['Front drive', 'मुख्य भवन का रास्ता'],
  'paved-courtyard': ['Courtyard roof work', 'आँगन की छत का काम'],
  'amet-campus-terrace-clean': ['The classroom wing', 'कक्षाओं वाला भवन'],
  'campus-approach': ['School gate', 'स्कूल का फाटक'],
  'main-entrance-front': ['Front steps', 'मुख्य सीढ़ियाँ'],
  'entrance-sign-closeup': ['School name board', 'स्कूल का नाम-पट्ट'],
  'main-entrance-steps': ['Entrance staircase', 'प्रवेश की सीढ़ियाँ'],
  'entrance-angle-portrait': ['The forecourt', 'प्रवेश का आँगन'],
  'main-building-front-portrait': ['From the drive', 'रास्ते से स्कूल का दृश्य'],
  'courtyard-through-arch': ['Through the arch', 'मेहराब से आँगन'],
  'courtyard-admin-block': ['School office courtyard', 'कार्यालय का आँगन'],
  'corridor-classrooms': ['Classroom corridor', 'कक्षाओं का गलियारा'],
  'corridor-marble': ['Between classes', 'कक्षाओं के बीच'],
  'activity-hall': ['Activity hall', 'गतिविधि कक्ष'],
  'drinking-water-station': ['Drinking water', 'पेयजल की व्यवस्था'],
  'central-staircase': ['Central staircase', 'बीच की सीढ़ियाँ'],
  'campus-side-path': ['Beside the new wing', 'नए भवन के पास'],
  'back-facade-staircase': ['The rear staircase', 'पिछले भवन की सीढ़ियाँ'],
  'campus-green-field': ['Playground view', 'खेल का मैदान'],
  'amet-campus-wide': ['The playing field', 'खेल का मैदान'],
  'campus-new-block-field': ['Sunset at the rear wing', 'ढलती शाम में स्कूल'],
} as const;
export type ViewId = keyof typeof campusViews;
export const campusIds = Object.keys(campusViews) as ViewId[];
export const isCampus = (id:string):id is ViewId => Object.hasOwn(campusViews, id);
const editorial = {
  'computer-lab-wide': ['Computer lab', 'कंप्यूटर लैब'],
  'angle-wheel-demonstration': ['Measuring angles', 'कोण मापना'],
  'junior-track-games-2025': ['On the starting line', 'दौड़ की शुरुआत'],
  'place-value-table': ['Tens and ones', 'दहाई और इकाई'],
  'tablet-quiz': ['An exhibition quiz', 'प्रदर्शनी में क्विज़'],
  'first-school-room-archive': ['The activity room', 'गतिविधि कक्ष'],
} as const;
const titles = { ...campusViews, ...editorial };
export type FeatureId = keyof typeof titles;
export const isFeature = (id:string):id is FeatureId => Object.hasOwn(titles, id);
export const viewTitle = (id:FeatureId, lang:'en'|'hi') => titles[id][lang === 'hi' ? 1 : 0];

const credits: Partial<Record<FeatureId, readonly [string,string]>> = {
  'entrance-drive': ['Retouched entrance photograph','प्रवेश द्वार की संपादित तस्वीर'],
  'paved-courtyard': ['Archive · Retouched photograph','संग्रह · संपादित तस्वीर'],
  'first-school-room-archive': ['School archive','स्कूल का संग्रह'],
  'place-value-table': ['Learning exhibition','शैक्षिक प्रदर्शनी'],
  'computer-lab-wide': ['Retouched photograph','संपादित तस्वीर'],
  'angle-wheel-demonstration': ['Learning exhibition','शैक्षिक प्रदर्शनी'],
  'tablet-quiz': ['Learning exhibition','शैक्षिक प्रदर्शनी'],
  'junior-track-games-2025': ['Sports Day · 2025','खेल दिवस · 2025'],
};
export function photoCredit(id:FeatureId, lang:'en'|'hi') {
  const label = credits[id] ?? ['Enhanced photo · 20 Dec 2026','संवर्धित तस्वीर · 20 दिसंबर 2026'];
  return label[lang === 'hi' ? 1 : 0];
}
export const leadView:Record<string, FeatureId | 'streams'> = {
  '': 'entrance-drive', about:'amet-campus-terrace-clean', academics:'angle-wheel-demonstration',
  admissions:'campus-front-clean', 'admissions/pre-primary':'first-school-room-archive',
  'admissions/class-11':'streams', beyond:'junior-track-games-2025', digital:'computer-lab-wide',
  contact:'campus-approach', gallery:'courtyard-through-arch', faq:'courtyard-admin-block',
  news:'campus-new-block-field', privacy:'campus-approach',
};
// Use a subject illustration for senior choices. Nobody in an archive photograph is assigned a grade.
export const shareView:Record<string, FeatureId | 'race-lanes' | 'streams-11-12'> = {
  '':'entrance-drive', about:'amet-campus-terrace-clean', academics:'angle-wheel-demonstration',
  admissions:'campus-front-clean', 'admissions/pre-primary':'first-school-room-archive',
  'admissions/class-11':'streams-11-12', beyond:'race-lanes', digital:'computer-lab-wide',
  contact:'campus-approach', gallery:'courtyard-through-arch', faq:'courtyard-admin-block',
  news:'race-lanes', privacy:'campus-approach',
};
export const previewPath = (slug:string) =>
  '/campus/' + (shareView[slug] ?? 'entrance-drive') + '-guide-v1.jpg';
