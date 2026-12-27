import { whatsappUrl, site, pathFor, type Lang } from './site.ts';

type Words = { en: string; hi: string };
export type SubjectIcon = 'atom' | 'flask' | 'leaf' | 'compass' | 'ledger' | 'case' | 'graph' | 'book' | 'hall' | 'globe';
export interface Subject { name: Words; icon: SubjectIcon }
export interface StreamChoice extends Subject { key: string; paths: Words }
export interface Stream {
  key: 'science' | 'commerce' | 'arts';
  name: Words;
  line: Words;
  core: [Subject, Subject];
  /** The two subjects the timetable runs side by side. A pupil takes one of them. */
  choice: [StreamChoice, StreamChoice];
  paths: Words[];
  ask: Words;
  result: { sat: number; passed: number; high: string };
}

const economics = { name: { en: 'Economics', hi: 'अर्थशास्त्र' }, icon: 'graph' } as const;
const literature = { name: { en: 'English Literature', hi: 'अंग्रेज़ी साहित्य' }, icon: 'book' } as const;

/**
 * Subjects come from the school's own published Class 11 timetable for 2026–27, checked 22 Dec 2026.
 * Results are the RBSE 2026 Class 12 results. Ask the school before changing either.
 */
export const subjectsYear = '2026–27';
export const languages: Words = { en: 'Hindi and English', hi: 'हिंदी और अंग्रेज़ी' };
export const streams: Stream[] = [
  {
    key: 'science',
    name: { en: 'Science', hi: 'विज्ञान' },
    line: { en: 'Experiments, numbers and living things', hi: 'प्रयोग, गणना और जीव-जगत' },
    core: [
      { name: { en: 'Physics', hi: 'भौतिक विज्ञान' }, icon: 'atom' },
      { name: { en: 'Chemistry', hi: 'रसायन विज्ञान' }, icon: 'flask' },
    ],
    choice: [
      { key: 'biology', name: { en: 'Biology', hi: 'जीव विज्ञान' }, icon: 'leaf', paths: { en: 'Medicine and dentistry through NEET, nursing, agriculture', hi: 'NEET से मेडिकल और डेंटल, नर्सिंग, कृषि' } },
      { key: 'maths', name: { en: 'Mathematics', hi: 'गणित' }, icon: 'compass', paths: { en: 'Engineering through JEE, architecture, computer science', hi: 'JEE से इंजीनियरिंग, आर्किटेक्चर, कंप्यूटर साइंस' } },
    ],
    paths: [
      { en: 'Pharmacy and B.Sc. degrees', hi: 'फ़ार्मेसी और B.Sc.' },
      { en: 'Laboratory and technical work', hi: 'प्रयोगशाला और तकनीकी काम' },
    ],
    ask: { en: 'Can my child take Biology and Mathematics together?', hi: 'क्या बच्चा जीव विज्ञान और गणित दोनों साथ ले सकता है?' },
    result: { sat: 9, passed: 9, high: '93%' },
  },
  {
    key: 'commerce',
    name: { en: 'Commerce', hi: 'वाणिज्य' },
    line: { en: 'Accounts, business and money', hi: 'हिसाब-किताब, व्यापार और पैसा' },
    core: [
      { name: { en: 'Accountancy', hi: 'लेखाशास्त्र' }, icon: 'ledger' },
      { name: { en: 'Business Studies', hi: 'व्यवसाय अध्ययन' }, icon: 'case' },
    ],
    choice: [
      { ...economics, key: 'economics', paths: { en: 'B.Com., BBA and economics degrees', hi: 'B.Com., BBA और अर्थशास्त्र की पढ़ाई' } },
      { ...literature, key: 'literature', paths: { en: 'B.Com., BBA, media and communication', hi: 'B.Com., BBA, मीडिया और संचार' } },
    ],
    paths: [
      { en: 'Chartered accountancy through CA Foundation', hi: 'CA फ़ाउंडेशन से चार्टर्ड अकाउंटेंट' },
      { en: 'Banking, tax work and a family business', hi: 'बैंक, टैक्स का काम और घर का व्यापार' },
    ],
    ask: { en: 'Can my child take Mathematics with Commerce?', hi: 'क्या वाणिज्य के साथ गणित ले सकते हैं?' },
    result: { sat: 11, passed: 11, high: '86%' },
  },
  {
    key: 'arts',
    name: { en: 'Arts', hi: 'कला' },
    line: { en: 'People, places and government', hi: 'लोग, जगहें और शासन' },
    core: [
      { name: { en: 'Political Science', hi: 'राजनीति विज्ञान' }, icon: 'hall' },
      { name: { en: 'Geography', hi: 'भूगोल' }, icon: 'globe' },
    ],
    choice: [
      { ...economics, key: 'economics', paths: { en: 'BA with Economics, planning and development work', hi: 'अर्थशास्त्र के साथ BA, योजना और विकास के काम' } },
      { ...literature, key: 'literature', paths: { en: 'BA with English, journalism and translation', hi: 'अंग्रेज़ी के साथ BA, पत्रकारिता और अनुवाद' } },
    ],
    paths: [
      { en: 'Civil service exams after graduation, including the RAS exam and the UPSC Civil Services Examination', hi: 'स्नातक के बाद आरएएस और यूपीएससी सिविल सेवा जैसी परीक्षाएँ' },
      { en: 'Teaching, law and social work', hi: 'शिक्षण, क़ानून और समाज सेवा' },
    ],
    ask: { en: 'Which other Arts subjects can my child choose?', hi: 'कला में और कौन-से विषय चुन सकते हैं?' },
    result: { sat: 13, passed: 13, high: '91.4%' },
  },
];

/**
 * The words the school's WhatsApp service reads as a Class 11 enquiry. Keep the class before the stream,
 * and leave out the word for "stream" in Hindi: with it the service answers a question instead.
 */
export const streamMessage = (lang: Lang, stream: Stream, choice: StreamChoice): string => lang === 'hi'
  ? `नमस्ते, कक्षा 11 ${stream.name.hi} (${choice.name.hi}) के लिए प्रवेश पूछताछ`
  : `Admission enquiry for Class 11 ${stream.name.en} (${choice.name.en})`;
export const streamWhatsApp = (lang: Lang, stream: Stream, choice: StreamChoice): string =>
  whatsappUrl(streamMessage(lang, stream, choice));

/** What a pupil sends to a parent, or a mother to a father who works away from home. */
export const streamShareText = (lang: Lang, stream: Stream, choice: StreamChoice): string => lang === 'hi'
  ? `वीर पत्ता स्कूल, आमेट में कक्षा 11 ${stream.name.hi}\nविषय: ${[...stream.core, choice].map(subject => subject.name.hi).join(', ')}, ${languages.hi}\n2026 का परिणाम: ${stream.result.sat} में से ${stream.result.passed} उत्तीर्ण\n${streamPage(lang, stream)}`
  : `Class 11 ${stream.name.en} at Veer Patta School, Amet\nSubjects: ${[...stream.core, choice].map(subject => subject.name.en).join(', ')}, ${languages.en}\n2026 result: ${stream.result.passed} of ${stream.result.sat} passed\n${streamPage(lang, stream)}`;
export const streamPage = (lang: Lang, stream: Stream): string =>
  `${site.url}${pathFor(lang, 'admissions/class-11')}#${stream.key}`;
