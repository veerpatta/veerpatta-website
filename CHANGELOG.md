# Changelog

All notable changes to the Shri Veer Patta Senior Secondary School website will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Explorers and depth (2026-12-22)**:
  - Class 11 page: a stream explorer. Science, Commerce and Arts each open a sheet with the subjects, the two subjects a pupil chooses between, where they can lead, the 2026 result as a row of dots, a question worth asking, and WhatsApp buttons that already name the class, stream and subject. Each stream has its own address (`#science`, `#commerce`, `#arts`), and the language link keeps it. Subjects come from the school's published Class 11 timetable for 2026–27
  - Home page: a campus map on the photograph taken from above. Five numbered places and four more open their own photo, and four of them lead on to the page about them. Without JavaScript each place is a link to its photo
  - Home page hero: the evening photo of 20 December has real depth and moves a little with the page and the pointer. The depth picture was made with Depth Anything V2 (small, Apache-2.0); the photo itself is unchanged. It stops off screen, and is left out with reduced motion, Data Saver or no WebGL, where the plain photo stays
  - A WhatsApp button that stays on screen, with a Hindi message for Hindi pages and an English one for English pages. The class pages name the class. It keeps clear of the results link and the footer
  - The results count up once: 29 of 29 in Class 10 and 33 of 33 in Class 12
  - Links to send a stream, or the school's details, to family on WhatsApp. Phones with a share sheet open that; others open WhatsApp with the words ready. Nothing is sent by the page
  - The Class 9–10 stage and the Class 12 results table lead to the streams

### Fixed
- The home page photo no longer looks doubled for the first half second: the depth picture used to fade in over the photo with a slightly tighter framing. It now starts as exactly the same picture and opens from there. Seen on a real iPhone 16 (2026-12-22)
- Scroll reveals were not running on the published site: the CSS minifier folded `animation-timeline` into the `animation` shorthand, which browsers reject. `cssTarget` in `astro.config.mjs` now keeps them apart (2026-12-22)
- The WhatsApp number in the footer no longer breaks in the middle on small phones (2026-12-22)

### Changed
- The photo story on the home page has the next photo ready before the old one leaves, and a play button that walks through the scenes (2026-12-22)
- The answer about Maths in Classes 11–12 now says it runs with Physics and Chemistry in Science this year (2026-12-22)
- **Society name (2026-12-11)**: the footer on every page, the About page and the Contact page now say the school is run by Rani Heer Kanwar Shikshan Sansthan, Rajmahal, Amet, Rajsamand, Rajasthan 313332, with the office phone. Hindi pages show the Hindi name and keep the registered English name beside it. The name is written exactly as registered (the old Jekyll copies said "Trust"), because Meta's business verification matches it against the site
- **Speed pass (2026-11-25)**:
  - Built CSS and JS under `/_astro/` (hashed names) are cached for a year; the logo and icons, and the school film clips, for a month like the photos. Before, every repeat visit re-checked them
  - The small per-page stylesheet and the site script are now inside each page, so a first visit on a slow connection waits for one CSS file instead of three files
  - AVIF copies for eight more photos (campus front, assembly courtyard, school hall, office, both computer-lab views, function stage, basketball court), made from the published WebP and kept only where they look the same (SSIM 0.985 or higher) and are at least 12% smaller. The other WebP-only photos stay as they are, because a smaller AVIF would have softened them
  - Photo `sizes` now match the real layout for the School life mosaic, campus and activity cards, the computer-lab and admissions visit photos and the large film poster, so phones and desktops stop downloading a larger file than they show
  - Lazy photos show a soft paper tint while they load
  - Home page on phones: the NCC photo no longer slides over the "Find your people" card, and its asterisk is drawn as a line mark (like the hero's), because Samsung phones showed the ✳ character as a green emoji
  - The school name link and the film's play button speak the same words they show

- **Admissions on WhatsApp (2026-11-21)**:
  - The admission enquiry now happens on the school's WhatsApp, +91 83022 07823, in English or Hindi. "Enquire on WhatsApp" opens the chat with "Admission enquiry" / "प्रवेश पूछताछ" already written; the chat asks an adult to agree to a call back and to choose the class, and the office's Admissions board gets the enquiry. The website collects nothing itself
  - The Formspree forms are gone from the admissions page, both class guides and the quick-enquiry dialog. "Call school" (+91 79761 99548) stays everywhere, and the phone bar's second button now opens WhatsApp
  - Contact, Digital, FAQ and Privacy copy describe the WhatsApp enquiry instead of the form; the privacy page links WhatsApp's privacy policy in place of Formspree's
  - Service worker cache is now `vpps-v15-whatsapp-admissions`, so offline copies of the old form pages are dropped
- **School photo story (2026-11-21)**:
  - The home page opens on pupils showing their shapes project at the learning exhibition: a wide crop on phones and a near-square crop of the same moment from 860px, so each screen downloads one image. Stage cards, Academics, School life, Digital and both admissions pages now show pupils' own work (place value, seasons, planets, angles, heart and lungs, greenhouse, a tablet activity), Sports Day (start line, finish tape, early-years track games) and the early-years dance, in place of small crops of legs and cones, a tablecloth, a teacher-training robotics kit and empty rooms
  - Photos newly taken from the Drive library are cropped so that no pupil's face can be recognised; faces appear only in photos the website had already published. Originals stay in Drive and are not committed. Ordinary crop, white balance, exposure and noise reduction only: nothing is added to or removed from any frame
  - AVIF with WebP fallback for every new photo. The gallery swaps 12 low-value shots for 12 new ones and is lighter on phones; the school film gets a poster taken from the film itself
  - Photos served in `<picture>` keep the frame sizes and hover zoom of plain images (admissions thumbnails, stage cards, campus cards, film posters)
- **Website imagery refresh (2026-11-01)**:
  - Approved AI-enhanced campus illustrations replace the home hero, with a dedicated portrait on phones and a landscape from 768px. Exposed roof rods and stray pipe stubs are removed in the approved v3 images. On phones and tablets the image appears above the copy; desktop copy stays on the quiet left of the campus view. The admissions detail moves below the image, and the background video no longer covers the new still.
  - Approved computer-learning and full-classroom illustrations appear in the Digital Campus and Academics sections, with English and Hindi captions and alt text identifying them as illustrations. The wide classroom shows 22 pupils in white polos with navy trim. Genuine gallery, facility, admissions and film photos remain unchanged.
  - Compressed responsive WebP derivatives, intrinsic dimensions and lazy loading for supporting images. Source provenance is retained in the photo manifest; the service worker cache is now `vpps-v12`.
  - The refreshed pages have a main content landmark. Removed two unused font stylesheet preloads that competed with the hero request; the existing applied font stylesheets remain.
  - Responsive header logo and a small favicon derived from the existing school artwork reduce image downloads on phones; the original logo remains available.

### Added
- **Campus photo refresh and a campus film (2026-10-28)**:
  - 19 campus photos re-done from the full-size Drive originals (13_AI_Visual_Library/03_CAMPUS, March and April 2026 shoot) with a new finishing step, `scripts/grade.py`: white balance from the white walls, exposure and shadow lift, clarity only where there is detail (so skies do not band), straightened verticals on wide-angle shots, greener grass. Nothing in the frame is retouched; crops only remove the photographer's shadow and bare earth. `optimize_photos.py` takes a `grade` block per photo and now skips photos whose original is not supplied, keeping their published files
  - New photos: reception hall, school office, shaded verandas, covered walkway, paved courtyard, arched staircase, green lawn, front steps, approach to the main building. Replaced: hero lawn, entrance, classrooms, labs, activity room, assembly courtyard, basketball court, staff portrait (now 1200px)
  - Home: a **Campus film** band after the partners strip (the hero's "Watch the campus film" button now jumps to it): a 45 s, 5 MB tap-to-play film built from the graded photos plus 3 s each of the house-dance and Sports Day clips, with English and Hindi captions burned in, four stills, and a "Book a campus visit" WhatsApp link. Facilities grow from 10 to 15 cards (3 rows of 5 on desktop). Journey stages now show children where we have them (activity room, classroom, learning exhibition, computer lab, prize-giving). The life mosaic leads with the staff photo and no longer leaves two empty cells at desktop widths
  - About: a campus photo strip under the heading and the staff group photo above the teacher cards. Admissions: a three-photo "see the campus" band with the WhatsApp visit link, right after the seats table
  - Gallery: campus film first in the videos band (2x2 on tablets, four across on desktop); the two placeholder albums (bus fleet, library: no photos exist yet) become "Campus and verandas" and "Lawns and grounds"; the campus showcase leads the grid
  - The dashed LOGO / PHOTO placeholders are now partner abbreviations and initials. The phone hero scrim is lighter so the campus shows through. Service worker cache bumped to `vpps-v11` so returning visitors get the new photos

### Fixed
- **Videos play on iPhone (2026-10-28)**: the static asset store ignores `Range`, and Safari will not play video without `206` responses. `worker.js` now handles byte ranges for `/assets/media/videos/*` only (`run_worker_first`); everything else is still served without running code
- **Deploys no longer lag one push behind**: the CI bot's rebuilt-`_site` commit carried `[skip ci]`, which Cloudflare Workers Builds also honours, so it never deployed. The tag is gone; see the troubleshooting entry in `docs/DEPLOYMENT.md`

### Added
- **Facilities, videos and a photo clean-up pass (2026-10-28)**:
  - Home has a **Facilities** band after the stats: ten real photos (classrooms, computer lab, science lab, activity room, basketball, cricket nets, volleyball, football lawn, assembly courtyard, open-air stage) with one-line EN/HI notes that only say what the photo shows. A swipeable row on phones, a grid from 768px
  - **Videos**: short clips from Sports Day 2026 and the cultural programmes, trimmed and re-encoded to 720p H.264 (about 2-3.5 MB each) with metadata stripped. They are tap-to-play cards: a page loads only the poster photo until someone taps, and shows each clip's length and size. Used in the home life mosaic and a new Videos band on the gallery
  - The home hero plays a silent background loop on desktops with a decent connection; phones, Data Saver and reduced-motion users keep the still photo
  - `optimize_photos.py` now gives every photo a gentle, global clean-up (levels without colour shift, a touch more vibrance, sharpening after resize) with per-photo `quality`/`enhance`/`sharpen`; the entrance photo loses its bare-earth foreground. 800px photos average 67 KB
  - Five more facility photos in the gallery; service worker cache bumped to `vpps-v10`
- **Real school photos in every design placeholder (2026-10-28)**:
  - 30 photos chosen from the school's Google Drive (campus shoot, Sports Day 2026, Learning Exhibition, robotics training, staff portrait) and Google Photos (Sports Day 2026, Inter House Dance 2025, Cultural 2026). Nothing from the RESTRICTED student-portrait folders or the AI-generated folders
  - Home: hero photo behind the copy (a portrait crop on phones, the wide shot from 768px), the five stage cards, the digital panel and the life mosaic. Also the Gallery albums, Beyond cards, Digital panel and the Notices photo highlights
  - Gallery grid now renders the photos at build time with a new Campus filter, and the filter pills are in Hindi on `/hi/`. `gallery-loader.js` keeps them and still appends anything registered in `gallery-items.js`
  - Mobile: each photo is WebP at 480/800/1200px (hero also 1600) with `srcset`/`sizes`, so a phone downloads about 20-50 KB per photo; `width`/`height` reserve the space; everything below the hero loads lazily. EXIF is stripped, so no GPS location is published. 3.7 MB for all 30 photos in every size
  - `_data/photos.yml` maps photos to slots and carries English and Hindi alt text; `_includes/design/photo.html` renders them; `scripts/optimize_photos.py` regenerates both from `scripts/photos-manifest.json`
  - Slots with no real photo yet keep their placeholder: the Bus fleet and Library albums, and the testimonial portraits. Home photo tiles now describe the photos they show (EN and HI)
  - `/assets/media/photos/*` is cached for 30 days; service worker cache bumped to `vpps-v9`
- **Governing trust stated on the home page (2026-09-08)**:
  - The hero now carries a line naming the trust the school runs under - "Run by Rani Heer Kanwar Shikshan Sansthan Trust", and रानी हीर कंवर शिक्षण संस्थान ट्रस्ट द्वारा संचालित on `/hi/`
  - Copy lives in `_data/design/<lang>.yml` as `heroTrust`, so the one home template serves both languages
  - The name is also in `_config.yml` as `school_trust`, and feeds `parentOrganization` on the School JSON-LD across every page
  - The footer states it on every page that has one, bilingually, from a `trust_line` in the footer's existing language branch

### Changed
- **School renamed to Shri Veer Patta Senior Secondary School (2026-09-08)**:
  - Replaced the former name site-wide in both languages: page titles, meta and Open Graph tags, School/FAQ JSON-LD, header, footer, WhatsApp and enquiry prefills, the PWA manifest, and the news posts
  - Hindi name is श्री वीर पट्टा सीनियर सेकेंडरी स्कूल; one stray वीर पत्ता spelling in the about copy corrected to श्री वीर पट्टा
  - **Header brand is now a two-tier lockup** - "Shri Veer Patta" over a smaller "Senior Secondary School". The new name is 38 characters against the old 24, and the brand was `white-space: nowrap` from 768px up, so a straight substitution pushed the nav off the row
  - `.header-brand` changed from `flex: 0 0 auto` to `flex: 1 1 auto` so it can give way to the mobile tools
  - Brand type is fluid at the low end. A legacy `max-width: 1200px` rule set `clamp(1rem, 2vw, 1.2rem)`, and its `1rem` floor overrode the new base size and wrapped the name over four lines at 320px
  - Header brand, logo `aria-label` and logo `alt` are bilingual now - `/hi/` reads श्री वीर पट्टा / सीनियर सेकेंडरी स्कूल with होम and लोगो labels, where the Hindi pages previously showed the English name
  - `<title>` and `og:site_name` use the Hindi name on `/hi/` pages; the School JSON-LD deliberately keeps the official English name, which is what search engines index the school under
  - `school_maps_url` - the Directions button on every page - now searches for the new name
  - Dropped the school name from both home pages' front-matter titles; `head.html` already appends it, so tabs and share cards were showing it twice
  - Checked at 320, 375, 768 and 1280 in EN and HI: no horizontal overflow, and the mobile header is 60px tall (79px before)

### Added
- **Website Modernization (2025-01-16)**:
  - **Testimonial Carousel System**: Auto-rotating carousel with 6 parent testimonials, touch/swipe gestures, keyboard navigation, and glassmorphism design
  - **Interactive Admission Wizard**: 5-step admission flow with localStorage progress tracking, document checklist, and WhatsApp integration
  - **Smart Fee Calculator**: Grade-based fee structure with automatic discounts (sibling 10%, annual 10%, merit 15%, early bird 5%), transport zones, and PDF export
  - **Animated Stats Dashboard**: Performance metrics with animated counters, Intersection Observer, and glassmorphism cards
  - **Marketing Analytics Tracker**: Privacy-focused client-side analytics tracking scroll depth, time on page, exit intent, CTA clicks, and engagement scoring
  - **Enhanced WhatsApp Integration**: Contextual pre-filled messages based on page context, online badge during school hours
  - **Modern CSS Components**: New `modern-components.css` with glassmorphism utilities, gradient system, and 1500+ lines of modern styles
  - **Enhanced Animations**: Testimonial slide transitions, wizard progress bar shimmer, fee table row stagger, stats counter animation, glass shimmer effect
  - **New Data Structures**: `/_data/testimonials.yml` with 6 bilingual testimonials, performance stats in `_config.yml`
  - **New Include Components**: `admission-wizard.html`, `fee-calculator.html`, `stats-dashboard.html`
  - **Comprehensive Documentation**: `MODERNIZATION_SUMMARY.md` with complete implementation guide, testing checklist, and maintenance instructions

- **New JavaScript Files (4)**:
  - `/assets/js/testimonial-carousel.js` - Carousel functionality with auto-play, touch support, and visibility API integration
  - `/assets/js/admission-wizard.js` - Step-by-step admission flow with localStorage persistence
  - `/assets/js/fee-calculator.js` - Interactive fee calculation with multiple discount types
  - `/assets/js/analytics-tracker.js` - Client-side analytics with engagement scoring

- **New CSS Files (1)**:
  - `/assets/css/modern-components.css` - Modern component library with glassmorphism and gradients

### Changed
- **Enhanced CSS Files**:
  - `/assets/css/animations.css` - Added 200+ lines for testimonial, wizard, fee calculator, and stats animations

- **Enhanced Include Files**:
  - `/_includes/whatsapp.html` - Context-aware messaging, online badge, bilingual support

- **Configuration Updates**:
  - `_config.yml` - Added performance stats section (pass_percentage, university_admits, sports_medals, ncc_cadets)

### Fixed
- **Animation and Visibility Issues (2025-11-13)**:
  - Fixed trust badges and "Why Parents Choose" cards remaining permanently invisible due to inline style conflicts
  - Removed inline style manipulation (`opacity: 0`, `transform`) in animation JavaScript - now uses CSS classes exclusively
  - Elements above the fold now animate correctly on page load instead of staying hidden
  - Elements below the fold animate smoothly when scrolled into view
  - Improved fallback behavior for browsers without IntersectionObserver support
  - Added new CSS classes: `.card-stagger-hidden`, `.card-stagger-visible`, and `.card-stagger-delay-1` through `.card-stagger-delay-6`
  - Updated `initStaggeredCards()` and `initScrollAnimations()` functions to use CSS classes instead of inline styles
  - Fixed issue where CSS default styles (`opacity: 1; transform: none;`) were being overridden by JavaScript inline styles
  - WhatsApp CTA properly integrated - no duplicates on mobile (desktop header button, sticky CTA bar on all devices, floating button hidden on mobile)

### Added
- **Marketing Features (2025-11-12)**:
  - Sticky CTA bar with Call, WhatsApp, Admissions, and Directions buttons
  - Bottom-sheet enquiry drawer with bilingual form validation
  - Enhanced admissions pages with 10 FAQ items (EN/HI parity)
  - JSON-LD FAQPage schema for improved SEO
  - School/Organization JSON-LD structured data
  - Privacy-first analytics event tracking for CTA interactions
  - News collection with sample posts (EN/HI)
  - News list pages at `/en/news/` and `/hi/news/`
  - PWA-lite support with manifest and service worker
  - Stale-while-revalidate caching for offline access
- PROJECT_GUIDE.md - Comprehensive guide for non-technical users
- CONTRIBUTING.md - Developer and coding agent guidelines
- docs/ARCHITECTURE.md - Technical architecture documentation
- CHANGELOG.md - This file, for tracking changes
- .gitignore - Standard Jekyll gitignore configuration
- CODE_OF_CONDUCT.md - Community guidelines
- .github/ directory with issue and PR templates

### Changed
- README.md - Updated with better navigation and structure
- Repository structure - Organized documentation in docs/ folder
- `_config.yml` - Added school contact data and news collection configuration
- Header navigation - Added "News" link in both English and Hindi versions
- Admissions pages - Expanded FAQ sections from 6 to 10 questions
- Default layout - Integrated sticky CTA bar and enquiry drawer globally

## [1.0.0] - 2025-11-09

### Added
- Complete bilingual website (English/Hindi)
- Mobile-first responsive header design
- Gallery system with 5 categories (Sports, NCC, Cultural, Academic, Celebrations)
- Media upload system for easy content updates
- WhatsApp contact integration
- Privacy-safe analytics support (disabled by default)
- Comprehensive documentation (MEDIA_UPLOAD_GUIDE, QUICK_REFERENCE, etc.)
- QA validation and accessibility compliance (WCAG AA)

### Features
- 7 pages in both languages (Home, About, Academics, Admissions, Gallery, Contact, Privacy)
- Lazy loading for images and videos
- Bilingual caption support
- Mobile menu with smooth animations
- Sticky WhatsApp button for easy contact
- SEO optimized with meta tags and structured data
- Responsive design for all devices (320px - 2560px)

### Performance
- Lighthouse Performance Score: >90
- Lighthouse Accessibility Score: >98
- Fast loading on 3G networks (<2s Time to Interactive)
- Optimized for budget Android smartphones

### Accessibility
- WCAG AA compliant
- Proper language attributes (lang="en" / lang="hi")
- Keyboard navigation support
- Screen reader friendly
- High color contrast ratios
- Focus visible on all interactive elements
- Large touch targets (56x56px minimum)

### Documentation
- MEDIA_UPLOAD_GUIDE.md - Step-by-step media upload instructions
- MEDIA_UPLOAD_GUIDE_HI.md - Hindi version of upload guide
- QUICK_REFERENCE.md - Quick reference for common tasks
- MOBILE_FIRST_HEADER.md - Mobile-first header implementation details
- MOBILE_HEADER_TESTING.md - Comprehensive testing guide
- QA_SUMMARY.md - QA validation report
- README.md - Project overview and setup

### Technical
- Jekyll 4.x static site generator
- GitHub Pages hosting
- Remote theme (pages-themes/cayman@v0.2.0)
- Jekyll SEO Tag plugin
- Custom CSS (mobile-first approach)
- Vanilla JavaScript (no dependencies)
- Bilingual support (English/Hindi)

---

## Version History

### [1.0.0] - Initial Release (2025-11-09)
- Complete website launch
- All core features implemented
- Full bilingual support
- Mobile-optimized design
- Comprehensive documentation

---

## How to Use This Changelog

### For Contributors
When making changes, add entries under `[Unreleased]` in the appropriate category:
- **Added** - New features
- **Changed** - Changes to existing functionality
- **Deprecated** - Soon-to-be-removed features
- **Removed** - Removed features
- **Fixed** - Bug fixes
- **Security** - Security improvements

### Example Entry
```markdown
## [Unreleased]

### Added
- Contact form with email integration

### Fixed
- Mobile menu not closing on landscape orientation
- Gallery filter buttons too small on mobile

### Changed
- Updated WhatsApp number in header
```

### Releasing a New Version
1. Move `[Unreleased]` changes to a new version section
2. Add date in YYYY-MM-DD format
3. Create a new `[Unreleased]` section
4. Tag the release in Git

---

## Links
- [Project Repository](https://github.com/veerpatta/veerpatta-website)
- [Live Website](https://veerpatta-website.raj-39e.workers.dev/)
- [Contributing Guidelines](CONTRIBUTING.md)
- [Project Guide](PROJECT_GUIDE.md)
