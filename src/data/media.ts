import catalogue from './published-media.json' with { type: 'json' };

interface Bilingual {
  en: string;
  hi: string;
}

export interface SchoolPhoto {
  widths: number[];
  avifWidths?: number[];
  w: number;
  h: number;
  pos?: string;
  gallery?: string;
  alt: Bilingual;
  illustration?: Bilingual;
}

export interface SchoolVideo {
  file: string;
  bytes: number;
  poster: string;
  seconds: number;
  caption: Bilingual;
  description: Bilingual;
  scenes: ({ start: number } & Bilingual)[];
}

// Staging reads this same catalogue. Unlisted originals, extra widths and
// historic event recordings stay out of the public site.
export const photos: Record<string, SchoolPhoto> = catalogue.photos;
export const videos: Record<string, SchoolVideo> = catalogue.videos;
// Revised URLs pick up the new photo bytes even in browsers with the previous month's cache.
export function photoUrl(id: string, width: number, format: 'webp' | 'avif' = 'webp') {
  const revision = photos[id]?.illustration ? catalogue.illustrationRevision : catalogue.photoRevision;
  return `/assets/media/photos/${id}-${width}.${format}?v=${revision}`;
}

export const galleryIds = Object.keys(photos).filter(id => photos[id].gallery);

export const illustrationIds = Object.keys(photos).filter(id => photos[id].illustration);
