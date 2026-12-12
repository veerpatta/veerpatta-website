// Finished Nano Banana 3 frames have separate phone and desktop compositions.
// Keep the source layers in the archive. A visible chapter needs one image.
import manifest from '../../assets/media/story/manifest.json';
import type { Lang } from './site';

export type StoryFrame = 'desk' | 'phone';
interface FrameInfo { w:number; h:number; widths:number[] }
interface SceneInfo { order:number; title:Record<Lang,string>; alt:Record<Lang,string>; desk:FrameInfo; phone:FrameInfo }
export const storyScenes = manifest.scenes as Record<string, SceneInfo>;
export function storyUrl(scene:string, frame:StoryFrame, width:number, format:'avif'|'webp'){
  return `/assets/media/story/${scene}-${frame}-full-${width}.${format}?v=20261212-campus1`;
}
