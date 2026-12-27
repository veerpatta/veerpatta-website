import { createHash } from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { galleryIds, photos, videos } from '../src/data/media.ts';
import { normaliseCategory, countVisiblePhotos, galleryCategories } from '../src/scripts/gallery.ts';

const root = fileURLToPath(new URL('../', import.meta.url));

test('unrecognised or retired categories show the full album', () => {
  for (const input of ['all', 'celebrations', 'bad<script>', null]) {
    assert.equal(normaliseCategory(input), 'all');
  }
});

test('every visible filter has a photograph, and category counts are exact', () => {
  const album = galleryIds.map(id => photos[id].gallery!);
  assert.equal(countVisiblePhotos(album, 'all'), galleryIds.length);
  for (const category of galleryCategories.slice(1)) {
    assert.ok(countVisiblePhotos(album, category) > 0, category);
  }
  assert.equal(countVisiblePhotos(['campus', 'sports', 'sports'], 'sports'), 2);
  assert.equal(countVisiblePhotos(['campus'], 'ncc'), 0);
});

test('public photo files exactly match the reviewed responsive catalogue', () => {
  const expected = Object.entries(photos).flatMap(([id, photo]) => [
    ...photo.widths.map(width => `${id}-${width}.webp`),
    ...(photo.avifWidths ?? []).map(width => `${id}-${width}.avif`),
  ]);
  assert.deepEqual(readdirSync(join(root, '_site/assets/media/photos')).sort(), expected.sort());
  assert.ok(!expected.some(name => /^(hero-exhibition-|early-years-track-|learning-exhibition-|staff-team-)/.test(name)));
  for (const [id, photo] of Object.entries(photos)) {
    assert.deepEqual(photo.avifWidths, photo.widths, id);
    assert.ok(!id.startsWith('ai-'), 'No retired illustration in the public catalogue: ' + id);
  }
  assert.deepEqual(readdirSync(join(root, '_site/assets/media')).sort(), ['photos', 'videos']);
  const spec = JSON.parse(readFileSync(join(root,'scripts/campus-photos-2026-12-20.json'),'utf8'));
  const latest = Object.keys({...spec.replace,...spec.add});
  assert.equal(latest.length,24);
  const staged = ['building-evening-light','courtyard-arch-quote','basketball-court-colour'];
  const documentary = latest.filter(id => !staged.includes(id)).concat('entrance-drive');
  assert.equal(documentary.length,22);
  assert.deepEqual(galleryIds.filter(id=>photos[id].gallery==='campus').sort(),documentary.sort());
  for(const id of [...staged,'classroom-benches','science-lab']) assert.ok(!photos[id],id);
  assert.equal(videos['campus-spaces'].file,'amet-campus-20261227b.mp4');
  assert.ok(latest.includes(videos['campus-spaces'].poster));
});

test('public films contain their described bilingual VTT tracks and accurate mobile download sizes', () => {
  const directory = join(root, '_site/assets/media/videos');
  const expected: string[] = [];
  for (const [id, film] of Object.entries(videos)) {
    expected.push(film.file);
    assert.equal(statSync(join(directory, film.file)).size, film.bytes);
    assert.equal(film.scenes[0].start, 0);
    for (const lang of ['en', 'hi'] as const) {
      const filename = `${id}-${lang}.vtt`;
      expected.push(filename);
      const track = readFileSync(join(directory, filename), 'utf8');
      assert.match(track, /^WEBVTT\n/);
      for (const [index, scene] of film.scenes.entries()) {
        const end = film.scenes[index + 1]?.start ?? film.seconds;
        const time = (seconds: number) => new Date(seconds * 1000).toISOString().slice(11, 23);
        assert.ok(end > scene.start);
        assert.ok(track.includes(`${time(scene.start)} --> ${time(end)}\n${scene[lang]}\n`));
      }
    }
  }
  assert.deepEqual(readdirSync(directory).sort(), expected.sort());
});

// If a school archive file is renamed, the byte comparison must still catch it.
// The original files remain outside the deployable _site tree.
test('withdrawn archive families stay out of all public URLs, metadata and media', () => {
  const withdrawn = new Set(`
solar-system-visitors
sports-podium-amet
exhibition-pupils-amet
early-years-race
sports-day-house-flags
sports-day-oath
sports-day-drill
sports-day-sprint-start
sports-day-sprint
sports-day-finish-line
sports-day-sack-race
sports-day-three-legged
sports-day-musical-chairs
sports-day-boys-podium
sports-day-girls-podium
sports-day-junior-podium
sports-day-girls-team
sports-day-girls-trophy
sports-day-boys-trophy
sports-day-trophy-portrait
prize-giving-certificate
prize-giving-podium
ncc-cadets-line
ncc-podium-sports-day
annual-function-ganesh-dance
annual-function-ramayan-dance
annual-function-guest-welcome
annual-function-teachers-stage
independence-day-dance
dance-lawn-group
dance-line-costumes
early-years-dance
ihd-folk-dance
ihd-red-saree-dance
ihd-white-gold-dance
ihd-white-gold-cheer
ihd-saree-trophy
ihd-pt-drill
ihd-rajasthani-song
ihd-student-hosts
ihd-girl-award
ihd-boys-trophy
slc-butterfly-project
slc-hands-on-maths
teachers-robotics-training
teachers-sunset
`.trim().split(/\s+/));
  const assets = join(root, 'assets/media/photos');
  const sum = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');
  const hashes = new Set<string>();
  for (const name of readdirSync(assets)) {
    if (withdrawn.has(name.replace(/-\d+\.(?:webp|avif)$/, ''))) hashes.add(sum(join(assets, name)));
  }
  const banned = new RegExp([...withdrawn].join('|'));
  for (const id of withdrawn) assert.ok(!photos[id], id);
  for (const film of Object.values(videos)) assert.ok(!withdrawn.has(film.poster));
  const site = join(root, '_site');
  for (const name of readdirSync(site, { recursive: true, encoding: 'utf8' })) {
    const path = join(site, name);
    if (!statSync(path).isFile()) continue;
    assert.doesNotMatch(name, banned);
    assert.equal(hashes.has(sum(path)), false, name);
    if (/\.(?:html|css|m?js|svg|xml|webmanifest|json|txt|vtt)$/.test(name)) {
      assert.equal(banned.test(readFileSync(path, 'utf8')), false, name);
    }
  }
});

test('illustrations are kept out of the documentary gallery', () => {
  assert.equal(photos['house-colours-illustration'].illustration, true);
  assert.ok(galleryIds.every(id => !photos[id].illustration));
  assert.equal(galleryIds.length, 48);
});

test('identifiable archival frames only use the reviewed reel crops', () => {
  for (const [id, w, h] of [
    ['classroom-pupils-together', 1080, 1920],
    ['classroom-participation', 1080, 990],
    ['interhouse-dance-lawn', 588, 1048],
  ] as const) {
    assert.ok(!photos[id]);
    const frame = photos['archive-' + id];
    assert.deepEqual([frame.w, frame.h], [w, h]);
    assert.equal(Math.max(...frame.widths), w);
    assert.equal(frame.gallery === 'academic' || frame.gallery === 'cultural', true);
  }
});
