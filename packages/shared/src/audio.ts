import type { FrameTiming } from "./base";
import type { Scene } from "./scenes";
import { isCodeHighlightScene, isExplanationScene, isHookScene } from "./scenes";

/** Voiceover clip aligned to the timeline (TTS or uploaded). */
export interface AudioTrack extends FrameTiming {
  id: string;
  sceneId: string;
  /** HTTP(S) URL or absolute filesystem path (headless render). */
  src: string;
}

/** Text read aloud for a scene, if any. */
export function sceneSpeechText(scene: Scene): string | null {
  if (isHookScene(scene)) {
    const headline = scene.headline.trim();
    if (!headline) return null;
    const subtext = scene.subtext?.trim();
    return subtext ? `${headline}. ${subtext}` : headline;
  }

  if (isExplanationScene(scene)) {
    const text = scene.text.trim();
    return text || null;
  }

  if (isCodeHighlightScene(scene)) {
    const narration = scene.narration?.trim();
    return narration || null;
  }

  return null;
}
