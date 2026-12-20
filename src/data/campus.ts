// 20 December review. The campus collection and every lead use this set only.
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
  'main-building-front-portrait': ['Garden path', 'बगीचे का रास्ता'],
  'courtyard-through-arch': ['Through the arch', 'मेहराब से आँगन'],
  'courtyard-arch-quote': ['Across the courtyard', 'आँगन की झलक'],
  'courtyard-admin-block': ['School office courtyard', 'कार्यालय का आँगन'],
  'corridor-classrooms': ['Classroom corridor', 'कक्षाओं का गलियारा'],
  'corridor-marble': ['Between classes', 'कक्षाओं के बीच'],
  'activity-hall': ['Activity hall', 'गतिविधि कक्ष'],
  'drinking-water-station': ['Drinking water', 'पेयजल की व्यवस्था'],
  'central-staircase': ['Central staircase', 'बीच की सीढ़ियाँ'],
  'campus-side-path': ['Road to the new wing', 'नए भवन का रास्ता'],
  'back-facade-staircase': ['The rear staircase', 'पिछले भवन की सीढ़ियाँ'],
  'basketball-court-colour': ['Basketball court', 'बास्केटबॉल कोर्ट'],
  'campus-green-field': ['Playground view', 'खेल का मैदान'],
  'amet-campus-wide': ['The playing field', 'खेल का मैदान'],
  'campus-new-block-field': ['Sunset at the rear wing', 'ढलती शाम में स्कूल'],
} as const;
export type ViewId = keyof typeof campusViews;
export const campusIds = Object.keys(campusViews) as ViewId[];
export const isCampus = (id:string):id is ViewId => Object.hasOwn(campusViews, id);
export const viewTitle = (id:ViewId, lang:'en'|'hi') => campusViews[id][lang === 'hi' ? 1 : 0];
export const leadView:Record<string, ViewId> = {
  '': 'building-evening-light', about:'amet-campus-terrace-clean', academics:'corridor-marble',
  admissions:'campus-front-clean', 'admissions/pre-primary':'activity-hall',
  'admissions/class-11':'central-staircase', beyond:'amet-campus-wide', digital:'corridor-classrooms',
  contact:'campus-approach', gallery:'paved-courtyard', faq:'courtyard-admin-block',
  news:'campus-new-block-field', privacy:'courtyard-through-arch',
};
export const shareView:Record<string, ViewId> = {
  ...leadView, academics:'campus-side-path', 'admissions/pre-primary':'paved-courtyard',
  'admissions/class-11':'campus-new-block-field', digital:'amet-campus-terrace-clean',
  faq:'campus-front-clean', privacy:'campus-approach',
};

// Separate, dated JPEGs for chat clients and crawlers that do not decode WebP.
export const previewPath = (slug:string) =>
  '/campus/' + (shareView[slug] ?? 'building-evening-light') + '-20261220.jpg';
