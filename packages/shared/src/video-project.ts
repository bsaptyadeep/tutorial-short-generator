import {
  VIDEO_PROJECT_VERSION,
  type ProjectId,
  type VideoFormat,
  type VideoProjectVersion,
} from "./base";
import type { CodeSource, VideoMetadata, VideoStyle } from "./source";
import type { AudioTrack } from "./audio";
import type { Scene } from "./scenes";

/**
 * Root document passed from API → renderer and Remotion `inputProps`.
 * Keep JSON-serializable (no functions, Dates as ISO strings if needed).
 */
export interface VideoProject {
  version: VideoProjectVersion;
  id: ProjectId;
  format: VideoFormat;
  source: CodeSource;
  style: VideoStyle;
  /** Ordered timeline; frames may overlap when transitions are used. */
  scenes: Scene[];
  metadata: VideoMetadata;
  /** Voiceover clips (URLs for preview, paths for headless render). */
  audioTracks?: AudioTrack[];
  /**
   * Optional extension bag for experiments (AI provider hints, A/B flags).
   * Prefer adding typed fields on new schema versions for production features.
   */
  extensions?: VideoProjectExtensions;
}

export interface VideoProjectExtensions {
  aiProvider?: "openai" | "gemini" | "stub";
  locale?: string;
  [key: string]: unknown;
}

/** Type guard for the current schema version. */
export function isVideoProjectV1(
  value: unknown,
): value is VideoProject & { version: typeof VIDEO_PROJECT_VERSION } {
  if (!value || typeof value !== "object") return false;
  const v = value as VideoProject;
  return (
    v.version === VIDEO_PROJECT_VERSION &&
    typeof v.id === "string" &&
    Array.isArray(v.scenes) &&
    typeof v.source?.code === "string"
  );
}
