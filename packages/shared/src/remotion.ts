import type { AudioTrack } from "./audio";
import type { FrameTiming } from "./base";
import type { Scene } from "./scenes";
import type { VideoProject } from "./video-project";

/**
 * Props for the root Remotion composition (`<Composition component={...} />`).
 * Subset of VideoProject — omit version/id/extensions not needed at render time.
 */
export interface VideoCompositionProps {
  format: VideoProject["format"];
  source: VideoProject["source"];
  style: VideoProject["style"];
  scenes: VideoProject["scenes"];
  metadata: VideoProject["metadata"];
  /** TTS / voiceover clips synced to scene start frames. */
  audioTracks?: AudioTrack[];
}

/** Maps a VideoProject to Remotion `defaultProps` / CLI input props. */
export function toCompositionProps(project: VideoProject): VideoCompositionProps {
  return {
    format: project.format,
    source: project.source,
    style: project.style,
    scenes: project.scenes,
    metadata: project.metadata,
    audioTracks: project.audioTracks,
  };
}

/** Remotion metadata callback input shape. */
export interface VideoCompositionMetadata {
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}

import { buildTimeline } from "./timeline/engine";

/**
 * Derives composition duration from scenes and transition overlaps.
 * Use in `calculateMetadata` when `format.durationInFrames` is not set.
 */
export function calculateProjectDurationInFrames(project: VideoProject): number {
  if (project.format.durationInFrames != null) {
    return project.format.durationInFrames;
  }

  return buildTimeline(project.scenes, {
    fps: project.format.fps,
    layoutMode: "preserve",
  }).totalDurationInFrames;
}

export function getCompositionMetadata(
  project: VideoProject,
): VideoCompositionMetadata {
  return {
    durationInFrames: calculateProjectDurationInFrames(project),
    fps: project.format.fps,
    width: project.format.width,
    height: project.format.height,
  };
}

/** Per-scene sequence config for `<Sequence from durationInFrames />`. */
export interface RemotionSequenceConfig extends FrameTiming {
  sceneId: Scene["id"];
  type: Scene["type"];
}

export function toRemotionSequences(scenes: Scene[]): RemotionSequenceConfig[] {
  return scenes.map((scene) => ({
    sceneId: scene.id,
    type: scene.type,
    startFrame: scene.startFrame,
    durationInFrames: scene.durationInFrames,
  }));
}

export { getTransitionOverlapFrames } from "./transitions";
