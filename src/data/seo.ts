import { previewPath } from './campus';
import { site, pick, type Lang } from './site.ts';

/**
 * Search titles and descriptions for each page, kept apart from the visible page copy in content.ts.
 * Titles stay near 60 characters and descriptions near 155, so Google shows them whole on a phone.
 * Each one names the place (Amet, Rajsamand) and what a parent searches for: board, classes, streams.
 * Keep the school facts here the same as on the Google listing and the Facebook Page.
 */
type Meta = { title: [string, string]; description: [string, string] };

export const brandSuffix = (lang: Lang) => pick(lang, 'Veer Patta School, Amet', 'वीर पत्ता स्कूल, आमेट');

export const pageMeta: Record<string, Meta> = {
  '': {
    title: ['Veer Patta School, Amet | K–12, English Medium, RBSE', 'वीर पत्ता स्कूल, आमेट | अंग्रेज़ी माध्यम, आरबीएसई, नर्सरी से 12वीं'],
    description: [
      'Veer Patta is an English-medium RBSE school in Amet, Rajsamand 313332, from Nursery to Class 12 (K–12). Classes 11–12 offer Science, Commerce and Arts.',
      'आमेट, राजसमंद 313332 में वीर पत्ता अंग्रेज़ी माध्यम का आरबीएसई (RBSE) विद्यालय है। नर्सरी से कक्षा 12 तक पढ़ाई और कक्षा 11–12 में विज्ञान, वाणिज्य और कला।'
    ]
  },
  about: {
    title: ['Our campus, Nursery to Class 12', 'हमारा परिसर, नर्सरी से कक्षा 12 तक'],
    description: [
      'Veer Patta Public School Amet and Shri Veer Patta Senior Secondary School share one campus opposite Mela Ground. English-medium RBSE, Nursery to Class 12.',
      'वीर पत्ता पब्लिक स्कूल आमेट और श्री वीर पत्ता सीनियर सेकेंडरी स्कूल एक ही परिसर में हैं। अंग्रेज़ी माध्यम, आरबीएसई, नर्सरी से कक्षा 12 तक।'
    ]
  },
  academics: {
    title: ['Classes, streams & RBSE results', 'कक्षाएँ, संकाय और बोर्ड परिणाम'],
    description: [
      'Learning at Veer Patta, Amet: Nursery to Class 10, then Science, Commerce or Arts in Classes 11–12. See the 2026 RBSE Class 12 results and pupils’ projects.',
      'वीर पत्ता, आमेट में पढ़ाई: नर्सरी से कक्षा 10, फिर कक्षा 11–12 में विज्ञान, वाणिज्य या कला। 2026 के कक्षा 12 बोर्ड परिणाम और बच्चों के प्रोजेक्ट देखें।'
    ]
  },
  admissions: {
    title: ['Admissions, Nursery to Class 12', 'प्रवेश, नर्सरी से कक्षा 12'],
    description: [
      'School admission in Amet, Rajsamand: choose a class from Nursery to Class 12, ask about fees on WhatsApp, or call the office to arrange a campus visit.',
      'आमेट, राजसमंद में स्कूल प्रवेश: नर्सरी से कक्षा 12 तक कक्षा चुनें, WhatsApp पर फ़ीस पूछें या स्कूल देखने के लिए कार्यालय में फ़ोन करें।'
    ]
  },
  'admissions/pre-primary': {
    title: ['Nursery & KG admission in Amet', 'आमेट में नर्सरी और केजी प्रवेश'],
    description: [
      'Nursery, Junior KG and Senior KG admission at Veer Patta, Amet. See the early-years activity room and ask about entry age, fees and a campus visit.',
      'वीर पत्ता, आमेट में नर्सरी, जूनियर केजी और सीनियर केजी प्रवेश। गतिविधि कक्ष देखें और प्रवेश की उम्र, फ़ीस और स्कूल आने का समय पूछें।'
    ]
  },
  'admissions/class-11': {
    title: ['Class 11 Science, Commerce, Arts', 'कक्षा 11 विज्ञान, वाणिज्य, कला प्रवेश'],
    description: [
      'Class 11 admission in Amet, Rajsamand. English-medium RBSE Science, Commerce and Arts. Mathematics is available. Ask about subject combinations and fees.',
      'आमेट, राजसमंद में कक्षा 11 में प्रवेश। अंग्रेज़ी माध्यम, आरबीएसई के विज्ञान, वाणिज्य और कला संकाय। गणित भी उपलब्ध है। विषयों के विकल्प और फ़ीस पूछें।'
    ]
  },
  beyond: {
    title: ['Sports, NCC & house events', 'खेल, एनसीसी और सदन कार्यक्रम'],
    description: [
      'School life at Veer Patta, Amet: Annual Sports Day, NCC cadets, inter-house dance, and cricket, basketball and volleyball on the school grounds.',
      'वीर पत्ता, आमेट का स्कूल जीवन: वार्षिक खेल दिवस, एनसीसी कैडेट, अंतर-सदन नृत्य, और विद्यालय मैदान पर क्रिकेट, बास्केटबॉल और वॉलीबॉल।'
    ]
  },
  digital: {
    title: ['Computer lab & digital campus', 'कंप्यूटर लैब और डिजिटल कैंपस'],
    description: [
      'The computer lab and pupils’ app projects at Veer Patta, Amet, and how families find class notices, use the parent login and pay school fees online.',
      'वीर पत्ता, आमेट की कंप्यूटर लैब और बच्चों के ऐप प्रोजेक्ट। अभिभावक कक्षा की सूचनाएँ, पेरेंट लॉगिन और ऑनलाइन फ़ीस भुगतान कैसे करें।'
    ]
  },
  contact: {
    title: ['Contact, directions & visits', 'संपर्क, रास्ता और मुलाक़ात'],
    description: [
      `Veer Patta Senior Secondary School is opposite Mela Ground on Amet–Kelwa Road, Amet, Rajsamand 313332. Call ${site.phoneDisplay} or ask on WhatsApp.`,
      `वीर पत्ता सीनियर सेकेंडरी स्कूल, आमेट–केलवा रोड पर मेला ग्राउंड के सामने, आमेट, राजसमंद 313332। फ़ोन ${site.phoneDisplay} या WhatsApp पर पूछें।`
    ]
  },
  faq: {
    title: ['Admission & fee questions', 'प्रवेश और फ़ीस के सवाल'],
    description: [
      'Answers for parents in Amet: classes from Nursery to Class 12, the RBSE board, Class 11 streams, school fees and what to check before a campus visit.',
      'आमेट के अभिभावकों के सवालों के जवाब: नर्सरी से कक्षा 12, आरबीएसई बोर्ड, कक्षा 11 के संकाय, स्कूल फ़ीस और स्कूल आने से पहले क्या देखें।'
    ]
  },
  gallery: {
    title: ['Campus photos and films, Amet', 'आमेट परिसर की तस्वीरें और फ़िल्में'],
    description: [
      'Tour Veer Patta School in Amet in 24 enhanced campus photos. See the entrance, courtyard and grounds, plus school projects, Sports Day and performances.',
      'आमेट में वीर पत्ता स्कूल की 24 संवर्धित तस्वीरों में प्रवेश द्वार, आँगन और मैदान देखें। बच्चों के प्रोजेक्ट, खेल दिवस और मंच की झलकियाँ भी देखें।',
    ],
  },
  news: {
    title: ['School news', 'विद्यालय समाचार'],
    description: [
      'News from Veer Patta school in Amet: the Children’s Day film, early-years track games and a conference led by pupils. Call the office for this term’s dates.',
      'आमेट के वीर पत्ता स्कूल के समाचार: बाल दिवस की फ़िल्म, छोटे बच्चों के खेल और विद्यार्थियों का सम्मेलन। इस सत्र की तारीख़ों के लिए कार्यालय से पूछें।'
    ]
  },
  privacy: {
    title: ['Privacy policy', 'गोपनीयता नीति'],
    description: [
      'How admission enquiries work on WhatsApp, what stays on your device and how to contact Veer Patta school, Amet, about a correction or a photograph.',
      'WhatsApp पर प्रवेश की पूछताछ कैसे होती है, आपके डिवाइस पर क्या रहता है और सुधार या तस्वीर के लिए वीर पत्ता स्कूल, आमेट से कैसे संपर्क करें।'
    ]
  }
};

/** The search title and description for a page, or undefined when a page sets its own (news articles). */
export function metaFor(lang: Lang, slug: string): { title: string; description: string } | undefined {
  const meta = pageMeta[slug];
  if (!meta) return undefined;
  return { title: pick(lang, ...meta.title), description: pick(lang, ...meta.description) };
}

/** Public profiles of the school, for schema.org sameAs. Same school, same name, phone and address. */
export const profiles = {
  googleMaps: 'https://maps.google.com/maps?cid=7136954552208713093',
  facebook: 'https://www.facebook.com/veerpattaschool',
  instagram: 'https://www.instagram.com/veerpatta/'
};

/** schema.org data for every page: the school, the website, and where the page sits in the site. */
export function structuredData(lang: Lang, slug: string, pageTitle: string, canonical: string) {
  const schoolId = `${site.url}/#school`;
  const campus = {
    '@type': 'Place',
    '@id': site.url + '/#amet-campus',
    name: 'Veer Patta School, Amet',
    hasMap: profiles.googleMaps,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Opp. Mela Ground, Amet–Kelwa Road',
      addressLocality: 'Amet',
      addressRegion: 'Rajasthan',
      postalCode: '313332',
      addressCountry: 'IN'
    }
  };
  const identifier = (propertyID: string, value: string) => ({ '@type': 'PropertyValue', propertyID, value });
  const school = {
    '@type': ['School', 'EducationalOrganization'],
    '@id': schoolId,
    name: site.name,
    alternateName: [site.fullName, 'Veer Patta School', 'VPPS', site.nameHi, site.fullNameHi],
    identifier: [identifier('UDISE', site.seniorUdise), identifier('RBSE school code', site.rbseCode)],
    location: { '@id': campus['@id'] },
    description: pick(lang, ...pageMeta[''].description),
    url: `${site.url}/en/`,
    logo: `${site.url}/assets/images/school-logo-240.webp`,
    image: site.url + previewPath(slug),
    telephone: site.phone,
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      opens: site.hours.opens,
      closes: site.hours.closes
    },
    address: campus.address,
    areaServed: [
      { '@type': 'City', name: 'Amet' },
      { '@type': 'AdministrativeArea', name: 'Rajsamand district' }
    ],
    hasMap: profiles.googleMaps,
    sameAs: [profiles.googleMaps, profiles.facebook, profiles.instagram],
    knowsLanguage: ['en', 'hi'],
    parentOrganization: { '@type': 'Organization', name: site.society, address: site.societyAddress }
  };
  const publicSchool = {
    '@type': 'School',
    '@id': site.url + '/#public-school',
    name: site.publicName,
    alternateName: site.publicNameHi,
    identifier: identifier('UDISE', site.publicUdise),
    location: { '@id': campus['@id'] },
    url: site.url + '/en/about/#school-records'
  };
  const website = {
    '@type': 'WebSite',
    '@id': `${site.url}/#website`,
    url: `${site.url}/`,
    name: site.name,
    alternateName: [site.publicName, site.publicNameHi, site.fullName, site.fullNameHi],
    about: [{ '@id': schoolId }, { '@id': publicSchool['@id'] }],
    inLanguage: ['en-IN', 'hi-IN'],
    publisher: { '@id': schoolId }
  };
  const graph: object[] = [school, publicSchool, campus, website];
  if (slug) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: pick(lang, 'Home', 'होम'), item: `${site.url}/${lang}/` },
        { '@type': 'ListItem', position: 2, name: pageTitle, item: canonical }
      ]
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}
