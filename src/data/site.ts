import { admissionClassName, type AdmissionClass } from './admission-classes.ts';

export type Lang = 'en' | 'hi';
export type PageSlug = 'about'|'academics'|'admissions'|'beyond'|'digital'|'contact'|'faq'|'privacy'|'news';
export const pick = <T>(lang:Lang,en:T,hi:T):T => lang === 'hi' ? hi : en;
export const pathFor = (lang:Lang,slug=''):string => `/${lang}/${slug ? slug+'/' : ''}`;
export const site = {
  name: 'Veer Patta Senior Secondary School',
  nameHi: 'वीर पत्ता सीनियर सेकेंडरी स्कूल',
  fullName: 'Shri Veer Patta Senior Secondary School',
  fullNameHi: 'श्री वीर पत्ता सीनियर सेकेंडरी स्कूल',
  publicName: 'Veer Patta Public School Amet',
  publicNameHi: 'वीर पत्ता पब्लिक स्कूल आमेट',
  // Two school records share the Amet campus. Preserve the leading zeros in UDISE codes.
  publicUdise: '08250314904',
  seniorUdise: '08250314903',
  rbseCode: '1300187',
  // The school's public number, the same one on the Google listing and the Facebook Page (his choice, 16 Dec 2026).
  phone: '+919413748575', phoneDisplay: '+91 94137 48575',
  // School and office hours, as on the Google listing.
  hours: { days: 'Mo-Sa', opens: '08:00', closes: '14:00', en: 'Monday to Saturday, 8 AM to 2 PM', hi: 'सोमवार से शनिवार, सुबह 8 से दोपहर 2 बजे तक' },
  // The school's WhatsApp number, verified 21 Nov 2026: messages to it reach the school's WhatsApp service, which takes an
  // admission enquiry inside the chat and puts it on the office's Admissions board. Never infer it from the phone.
  whatsapp: '+918302207823', whatsappDisplay: '+91 83022 07823',
  address: 'Opp. Mela Ground, Amet, Rajasthan 313332',
  addressHi: 'मेला ग्राउंड के सामने, आमेट, राजस्थान 313332',
  // The registered society that runs the school. Meta's business verification matches this name and address against
  // the site, so keep the English name exactly as registered: no "Trust", no abbreviation.
  society: 'Rani Heer Kanwar Shikshan Sansthan',
  societyHi: 'रानी हीर कंवर शिक्षण संस्थान',
  societyAddress: 'Rajmahal, Amet, Rajsamand, Rajasthan 313332',
  societyAddressHi: 'राजमहल, आमेट, राजसमंद, राजस्थान 313332',
  // The school's own Google Business Profile listing, so directions land on the right pin.
  maps: 'https://maps.google.com/maps?cid=7136954552208713093',
  url: 'https://vpps.co.in',
  release: 'amet-families-20261127'
};
/** A wa.me link to the school's WhatsApp. `message` is typed into the chat for the parent; nothing is sent until they send it. */
export const whatsappUrl = (message = ''): string =>
  `https://wa.me/${site.whatsapp.replace(/\D/g, '')}${message ? `?text=${encodeURIComponent(message)}` : ''}`;
/** A new enquiry may carry the chosen class. The school asks for adult consent inside WhatsApp. */
export function admissionWhatsAppText(lang: Lang, grade?: AdmissionClass): string {
  if (!grade) return pick(lang, 'Admission enquiry', 'प्रवेश पूछताछ');
  return pick(lang, `Admission enquiry for ${grade}`, `${admissionClassName('hi', grade)} के लिए प्रवेश पूछताछ`);
}
export const admissionWhatsApp = (lang: Lang, grade?: AdmissionClass): string =>
  whatsappUrl(admissionWhatsAppText(lang, grade));
export const navigation = (lang:Lang) => [
  {slug:'',label:pick(lang,'Home','होम')},
  {slug:'about',label:pick(lang,'Our school','हमारा स्कूल')},
  {slug:'academics',label:pick(lang,'Learning','पढ़ाई')},
  {slug:'beyond',label:pick(lang,'School life','स्कूल जीवन')},
  {slug:'gallery',label:pick(lang,'Photos & films','तस्वीरें और फ़िल्में')},
  {slug:'contact',label:pick(lang,'Visit & contact','मुलाक़ात और संपर्क')}
];
