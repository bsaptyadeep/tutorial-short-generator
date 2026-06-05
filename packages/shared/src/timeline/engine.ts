import { DEFAULT_VIDEO_FORMAT } from "../base";
import type { Scene, SceneType } from "../scenes";
import {
  DEFAULT_SCENE_DURATION_SECONDS,
  enrichDurationFromContent,
  type SceneDurationResolver,
} from "./duration";
import {
  PreserveTimingLayoutStrategy,
  SequentialOverlapLayoutStrategy,
  type TimelineLayoutStrategy,
} from "./layout";
import {
  calculateTimelineDuration,
  scenesToRemotionSequences,
} from "./sequences";
import type {
  RemotionTimelineSequence,
  TimelineEngineOptions,
  TimelineLayoutMode,
  TimelineResult,
  TimelineSceneInput,
} from "./types";

const DEFAULT_MIN_SCENE_FRAMES = 1;

/**
 * Converts storyboard scenes into timed scenes + Remotion Sequence configs.
 *
 * @example
 * const { sequences, scenes } = new TimelineEngine({ layoutMode: "auto" })
 *   .build(storyboardScenes);
 */
export class TimelineEngine {
  private readonly fps: number;
  private readonly layoutMode: TimelineLayoutMode;
  private readonly minSceneDurationFrames: number;
  private readonly defaultDurationSeconds: Record<SceneType, number>;
  private durationResolver?: SceneDurationResolver;
  private layoutStrategy: TimelineLayoutStrategy;

  constructor(options: TimelineEngineOptions = {}) {
    this.fps = options.fps ?? DEFAULT_VIDEO_FORMAT.fps;
    this.layoutMode = options.layoutMode ?? "preserve";
    this.minSceneDurationFrames =
      options.minSceneDurationFrames ?? DEFAULT_MIN_SCENE_FRAMES;
    this.defaultDurationSeconds = {
      ...DEFAULT_SCENE_DURATION_SECONDS,
      ...options.defaultDurationSeconds,
    };

    this.layoutStrategy =
      this.layoutMode === "auto"
        ? new SequentialOverlapLayoutStrategy()
        : new PreserveTimingLayoutStrategy();
  }

  /**
   * Register a custom duration resolver (fluent).
   */
  withDurationResolver(resolver: SceneDurationResolver): this {
    this.durationResolver = resolver;
    return this;
  }

  /**
   * Register a custom layout strategy (fluent).
   */
  withLayoutStrategy(strategy: TimelineLayoutStrategy): this {
    this.layoutStrategy = strategy;
    return this;
  }

  /**
   * Full pipeline: normalize → layout timing → emit Remotion sequences.
   */
  build(inputs: TimelineSceneInput[]): TimelineResult {
    const normalized = inputs.map((s) =>
      enrichDurationFromContent(s, this.fps),
    );

    const scenes = this.layoutStrategy.layout(normalized, {
      fps: this.fps,
      minSceneDurationFrames: this.minSceneDurationFrames,
      defaultDurationSeconds: this.defaultDurationSeconds,
      durationResolver: this.durationResolver,
    });

    const sequences = scenesToRemotionSequences(scenes);
    const totalDurationInFrames = calculateTimelineDuration(sequences);

    return {
      sequences,
      scenes,
      totalDurationInFrames,
      fps: this.fps,
    };
  }

  /** Sequences only (convenience). */
  toSequences(inputs: TimelineSceneInput[]): RemotionTimelineSequence[] {
    return this.build(inputs).sequences;
  }
}

/** Functional entry point — preferred for tree-shaking. */
export function buildTimeline(
  inputs: TimelineSceneInput[],
  options?: TimelineEngineOptions,
): TimelineResult {
  return new TimelineEngine(options).build(inputs);
}

/** @deprecated Use `buildTimeline().sequences` */
export function toRemotionTimelineSequences(
  scenes: Scene[],
): RemotionTimelineSequence[] {
  return scenesToRemotionSequences(scenes);
}
