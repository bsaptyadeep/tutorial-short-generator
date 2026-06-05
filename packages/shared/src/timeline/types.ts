import type { SceneId } from "../base";
import type { Scene, SceneType } from "../scenes";

/** Scene input before layout — `startFrame` / `durationInFrames` may be omitted. */
export type TimelineSceneInput = Omit<Scene, "startFrame" | "durationInFrames"> & {
  startFrame?: number;
  durationInFrames?: number;
};

/**
 * One Remotion `<Sequence />` derived from the timeline engine.
 * @see https://www.remotion.dev/docs/sequence
 */
export interface RemotionTimelineSequence {
  /** React key / Remotion sequence key */
  key: string;
  /** Maps to Remotion `from` */
  from: number;
  /** Maps to Remotion `durationInFrames` */
  durationInFrames: number;
  /** Maps to Remotion `name` */
  name: string;
  sceneId: SceneId;
  type: SceneType;
  /** Exclusive end frame (from + durationInFrames) */
  endFrame: number;
  transitionInFrames: number;
  transitionOutFrames: number;
  /** Fully resolved scene (with computed timing) */
  scene: Scene;
}

export interface TimelineResult {
  sequences: RemotionTimelineSequence[];
  /** Scenes with resolved `startFrame` and `durationInFrames` */
  scenes: Scene[];
  totalDurationInFrames: number;
  fps: number;
}

export type TimelineLayoutMode =
  /** Compute `startFrame` from order + transition overlaps */
  | "auto"
  /** Keep provided `startFrame`; fill missing durations only */
  | "preserve";

export interface TimelineEngineOptions {
  fps?: number;
  layoutMode?: TimelineLayoutMode;
  /** Minimum length for any scene (frames) */
  minSceneDurationFrames?: number;
  /** Override default seconds-per-type */
  defaultDurationSeconds?: Partial<Record<SceneType, number>>;
}
