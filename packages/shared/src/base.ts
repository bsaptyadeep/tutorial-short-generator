/**
 * Current schema version. Bump when adding breaking project shape changes.
 * Migrate older versions at the API/renderer boundary, not in Remotion components.
 */
export const VIDEO_PROJECT_VERSION = 1 as const;

export type VideoProjectVersion = typeof VIDEO_PROJECT_VERSION;

/** Branded id to avoid mixing job, project, and scene ids. */
export type ProjectId = string & { readonly __brand: "ProjectId" };
export type SceneId = string & { readonly __brand: "SceneId" };

export function projectId(value: string): ProjectId {
  return value as ProjectId;
}

export function sceneId(value: string): SceneId {
  return value as SceneId;
}

/**
 * Timing in frames — matches Remotion's `from` + `durationInFrames` on `<Sequence>`.
 * @see https://www.remotion.dev/docs/sequence
 */
export interface FrameTiming {
  /** Inclusive start frame (0-based). Maps to Remotion Sequence `from`. */
  startFrame: number;
  /** Length of the scene. Maps to Remotion Sequence `durationInFrames`. */
  durationInFrames: number;
}

/** Vertical Shorts (9:16) by default; other sizes allowed for future formats. */
export interface VideoFormat {
  width: number;
  height: number;
  fps: number;
  /** Total composition length; if omitted, derived from scenes + transitions. */
  durationInFrames?: number;
}

export const DEFAULT_VIDEO_FORMAT: VideoFormat = {
  width: 1080,
  height: 1920,
  fps: 30,
};

export interface Identifiable {
  id: SceneId;
}
