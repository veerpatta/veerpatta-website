"""Publish the December 2026 enhanced school photos (16 Dec 2026).

Usage:
    python scripts/enhanced_photos_2026_12.py <folder with VPPS_*_Enhanced_4K.jpg> [spec.json]

The optional spec defaults to scripts/enhanced-photos-2026-12.json; the
20 Dec 2026 campus shoot uses scripts/campus-photos-2026-12-20.json.

Reads scripts/enhanced-photos-2026-12.json. For every entry it
  - opens <folder>/VPPS_<src>_Enhanced_4K.jpg (upright, sRGB, no EXIF kept),
  - resizes to the responsive widths: 320, 480, 800 and 1200 for album
    photos, plus 640 and 1600 for "feature" photos the pages show large and
    2400 for the full-width "hero" photos; portrait frames stop at 1080,
  - lightly sharpens after each resize and saves WebP (quality 70) and AVIF
    (quality 52) as assets/media/photos/<id>-<width>.<ext>,
  - deletes that id's previous files first, so retired widths do not linger,
  - writes the id into src/data/published-media.json with its new size and
    alt text. A replaced id keeps its gallery and alt unless the entry gives
    new ones (some empty rooms now show pupils, so their alt changed). The
    old object-position is dropped because the new frame is uncropped.
Finally it bumps photoRevision so browsers fetch the new bytes.

Needs Pillow with AVIF support. The 4K originals stay out of the repo.
"""
import datetime, glob, hashlib, json, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageFilter, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'assets', 'media', 'photos')
CATALOGUE = os.path.join(ROOT, 'src', 'data', 'published-media.json')
SPEC = os.path.join(ROOT, 'scripts', 'enhanced-photos-2026-12.json')
SHARPEN = ImageFilter.UnsharpMask(radius=0.6, percent=35, threshold=3)


def widths_for(pid, size, spec):
    w, h = size
    if h > w:
        return [320, 480, 800, 1080]
    out = [320, 480, 800, 1200]
    if pid in spec['feature'] or pid in spec['hero']:
        out = [320, 480, 640, 800, 1200, 1600]
    if pid in spec['hero']:
        out.append(2400)
    return [x for x in out if x <= w]


def encode(job):
    pid, path, widths = job
    for old in glob.glob(os.path.join(OUT, f'{pid}-[0-9]*.*')):
        os.remove(old)
    im = ImageOps.exif_transpose(Image.open(path)).convert('RGB')
    made = []
    for w in widths:
        h = round(im.height * w / im.width)
        small = im.resize((w, h), Image.LANCZOS).filter(SHARPEN)
        small.save(os.path.join(OUT, f'{pid}-{w}.webp'), 'WEBP', quality=70, method=6)
        small.save(os.path.join(OUT, f'{pid}-{w}.avif'), 'AVIF', quality=52, speed=6)
        made.append((w, h))
    return pid, made


def main(folder, spec_path=SPEC):
    spec = json.load(open(spec_path, encoding='utf-8'))
    catalogue = json.load(open(CATALOGUE, encoding='utf-8'))
    entries = {**spec['replace'], **spec['add']}
    jobs = []
    for pid, entry in entries.items():
        path = os.path.join(folder, f"VPPS_{entry['src']}_Enhanced_4K.jpg")
        if not os.path.exists(path):
            sys.exit(f'{pid}: missing {path}')
        with Image.open(path) as im:
            size = ImageOps.exif_transpose(im).size
        jobs.append((pid, path, widths_for(pid, size, spec)))
    with ProcessPoolExecutor() as pool:
        results = dict(pool.map(encode, jobs))
    photos = catalogue['photos']
    for pid, entry in entries.items():
        made = results[pid]
        old = photos.get(pid, {})
        item = {'widths': [w for w, _ in made], 'w': made[-1][0], 'h': made[-1][1],
                'avifWidths': [w for w, _ in made]}
        if entry.get('pos'):
            item['pos'] = entry['pos']
        gallery = entry.get('gallery', old.get('gallery'))
        if gallery:
            item['gallery'] = gallery
        item['alt'] = entry.get('alt', old.get('alt'))
        if not item['alt']:
            sys.exit(f'{pid}: no alt text')
        photos[pid] = item
        print(pid, item['widths'])
    digest = hashlib.sha256(json.dumps(spec, sort_keys=True).encode()).hexdigest()[:12]
    catalogue['photoRevision'] = datetime.date.today().strftime('%Y%m%d') + '-' + digest
    with open(CATALOGUE, 'w', encoding='utf-8', newline='\n') as f:
        f.write(dump(catalogue))


def dump(catalogue):
    # Same layout as before: one line per photo, films spelled out.
    lines = ['{']
    for key in ('photoRevision', 'illustrationRevision'):
        lines.append(f'  "{key}": {json.dumps(catalogue[key])},')
    lines.append('  "photos": {')
    rows = [f'    {json.dumps(k)}: {json.dumps(v, ensure_ascii=False)}' for k, v in catalogue['photos'].items()]
    lines.append(',\n'.join(rows))
    lines.append('  },')
    films = json.dumps(catalogue['videos'], ensure_ascii=False, indent=2).replace('\n', '\n  ')
    lines.append(f'  "videos": {films}')
    lines.append('}')
    return '\n'.join(lines) + '\n'


if __name__ == '__main__':
    main(sys.argv[1], *sys.argv[2:3])
