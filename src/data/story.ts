// "A day at Veer Patta": layered home page scenes made with Nano Banana 3 on
// the school's own photographs. Each scene has a wide (16:9) and a tall
// phone (9:16) frame, cut into bg, mid and front layers that re-compose to
// the finished picture. See assets/media/story/manifest.json.
import manifest from '../../assets/media/story/manifest.json';
import type { Lang } from './site';

export const storyLayers = ['bg', 'mid', 'front'] as const;
export type StoryLayer = typeof storyLayers[number];
export type StoryFrame = 'desk' | 'phone';
interface FrameInfo { w: number; h: number; widths: number[] }
interface SceneInfo { order: number; title: Record<Lang, string>; alt: Record<Lang, string>; desk: FrameInfo; phone: FrameInfo }

export const storyScenes = manifest.scenes as Record<string, SceneInfo>;
export const storyRevision = '20261209-nb3story';

export const storyUrl = (scene: string, frame: StoryFrame, layer: StoryLayer, width: number, format: 'avif' | 'webp') =>
  `/assets/media/story/${scene}-${frame}-${layer}-${width}.${format}?v=${storyRevision}`;
