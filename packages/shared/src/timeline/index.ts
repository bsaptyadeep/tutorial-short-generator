export {
  TimelineEngine,
  buildTimeline,
  toRemotionTimelineSequences,
} from "./engine";

export {
  computeTargetDurationSeconds,
  countCodeMetrics,
  MAX_DURATION_SECONDS,
  MIN_DURATION_SECONDS,
  recommendedMaxHighlights,
  type CodeMetrics,
} from "./code-duration";

export {
  DEFAULT_SCENE_DURATION_SECONDS,
  DefaultSceneDurationResolver,
  enrichDurationFromContent,
  estimateDurationFromText,
  resolveSceneDuration,
  type SceneDurationResolver,
} from "./duration";

export {
  PreserveTimingLayoutStrategy,
  SequentialOverlapLayoutStrategy,
  type LayoutContext,
  type TimelineLayoutStrategy,
} from "./layout";

export {
  calculateTimelineDuration,
  scenesToRemotionSequences,
} from "./sequences";

export {
  getChainOverlapFrames,
  getSceneTransitionInFrames,
  getSceneTransitionOutFrames,
} from "./transitions";

export type {
  RemotionTimelineSequence,
  TimelineEngineOptions,
  TimelineLayoutMode,
  TimelineResult,
  TimelineSceneInput,
} from "./types";
