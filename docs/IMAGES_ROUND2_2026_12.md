# Image round 2, 9 December 2026 (Nano Banana 3)

Branch `images/nano-banana-3-refresh-2026-12`. Images only: no page,
component or `src/data/published-media.json` change, so nothing here is on
the live site until someone wires it in. Provenance and alt text:
`assets/media/masters/manifest-round2.json` and
`assets/media/story/manifest.json`.

Ground rules kept in every picture:

- Buildings, signboards, windows and trim are the real Veer Patta campus.
  The AI scenes are built on our own photographs, not invented buildings.
- Pupils in AI pictures are generic children in the school uniform (white
  shirts or polos with navy trim, navy trousers, skirts or joggers). No real
  person's face was altered in any photograph.
- Every AI picture carries a visible "AI illustration" tag in each size.
  Real photos that were tidied are marked `retouched-photo` in the manifest.
- New filenames throughout, so nothing collides with the live files or with
  round 1 (`images/ai-campus-cleanup-2026-12`).

## Ideas list

1. **"A day at Veer Patta" scroll story** (made): six parallax scenes from
   morning to home time, each with desktop and phone frames and separate
   layers that move at different speeds.
2. **Tidy the real photos** (made): wires, loose cables, bags, stains and
   clutter removed; everything else untouched.
3. **Sharper AI pictures** (made): the ten AI illustrations on the site
   re-rendered at roughly twice the resolution.
4. **Missing everyday moments** (made): morning arrival, assembly, a lesson,
   a lab practical and a relay race, all on real campus backgrounds.
5. Admissions welcome at the reception doorway (later).
6. Basketball match on the real court with the far wing behind (later).
7. Sports-day house march across the open field towards the hills (later).
8. Annual-function rehearsal on the low courtyard stage (later).
9. Early years at the blue round tables in the activity room (later).
10. Morning yoga on the front lawn (later).

Ideas 5 to 10 use the reviewed campus photos in the Drive folder "VPPS School
Marketing – Reviewed Image Edits"; they were not made in this round.

## "A day at Veer Patta" story scenes

Folder `assets/media/story/`. Each scene has a desktop frame (16:9,
widths 960/1600/2560) and a phone frame (9:16, widths 480/720/1080), each as
WebP and AVIF, in four files:

| layer | what it holds | transparent |
|---|---|---|
| `full` | the finished picture, for reduced motion and as a fallback | no |
| `bg` | the scene with people and foreground removed | no |
| `mid` | the people (or, for the cover, the terrace and garden) | yes |
| `front` | the close foreground: leaves, flowers, bench, bunting | yes |

`bg` + `mid` + `front` re-compose to `full` (checked for every scene).
`full` and `front` carry the tag, so it stays visible while layers move.

| # | scene | real photo it is built on | proposed spot |
|---|---|---|---|
| 1 | `morning-cover`: golden-hour terrace, neem and bougainvillea in front | amet-campus-terrace (tidied) | story cover / home hero |
| 2 | `front-steps`: pupils climbing the front steps, marigold pots | campus-front (tidied) | "Arrival" chapter; admissions |
| 3 | `blue-benches`: a class at the blue benches | classroom-benches | "Lessons" chapter; academics |
| 4 | `field-houses`: cricket in the net, four house colours, bunting | cricket-nets (tidied) | "Games" chapter; school life / houses |
| 5 | `exhibition`: pupils showing models to parents | classroom (tidied) | "Exhibition" chapter; learning |
| 6 | `gate-dusk`: entrance at dusk, pupils leaving with a parent | campus-approach | closing chapter; contact / visit |

In `morning-cover` the background behind the terrace is AI-filled where the
terrace hid it; the building matches the photo but is redrawn there.

## Tidied real photos (`<id>-tidy`)

Swap-in replacements for the live photos of the same id.

| file | what was repaired | used today on |
|---|---|---|
| `campus-front-tidy` | wires, cable, peeling paint at the base | admissions, visit guide, campus gallery |
| `building-palm-tidy` | stained base and steps, litter | not shown on a page |
| `amet-campus-terrace-tidy` | bags, bottles, cut grass on the lawn | site layout, campus gallery |
| `volleyball-court-tidy` | overhead wire, dirty wall base | sports gallery |
| `assembly-courtyard-tidy` | two wooden poles against the wall | campus gallery |
| `classroom-tidy` | smudged walls | academic gallery |
| `activity-room-tidy` | TV cable, cloth on the stool | not shown on a page |
| `first-school-room-tidy` | TV cable, cloth on the stool | academic gallery |
| `school-office-tidy` | tangled cables | campus gallery |
| `veranda-courtyard-tidy` | stains at pillar bases and floor | campus gallery |
| `open-air-stage-tidy` | grime, debris, broken board | cultural gallery |
| `cricket-nets-tidy` | overhead wire | sports gallery |

## Sharper AI illustrations (`<id>-v2`)

Same scene as the live picture, about twice the resolution: `ai-cricket-practice`
(home), `ai-circuit-classroom` (school hero, academics), `ai-court-passing`
(school life), `ai-early-years-shapes` and `ai-senior-study` (admissions hub),
`ai-veranda-reading` and `ai-science-measurement` (about),
`ai-reading-partners` and `ai-maths-blocks` (academics),
`ai-computer-practice` (digital).

## New AI scenes

| file | scene | proposed spot |
|---|---|---|
| `ai-morning-arrivals` | pupils climbing the front steps | home, admissions |
| `ai-morning-assembly` | assembly rows under the blue canopy | about, school life |
| `ai-classroom-lesson` | hands up at the yellow desks | academics |
| `ai-lab-practical` | senior pupils at the science bench | academics (science) |
| `ai-lawn-relay` | relay race on the front lawn | school life, sports |

Following the repo's media policy, AI illustrations stay out of the
documentary gallery.
