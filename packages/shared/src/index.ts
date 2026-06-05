export {
  DEFAULT_VIDEO_FORMAT,
  VIDEO_PROJECT_VERSION,
  projectId,
  sceneId,
  type FrameTiming,
  type Identifiable,
  type ProjectId,
  type SceneId,
  type VideoFormat,
  type VideoProjectVersion,
} from "./base";

export {
  type CodeLanguageId,
  type CodeSource,
  type VideoMetadata,
  type VideoStyle,
} from "./source";

export {
  getTransitionOverlapFrames,
  type SceneTransitionIn,
  type SceneTransitionOut,
  type Transition,
  type TransitionDirection,
  type TransitionEasing,
  type TransitionKind,
} from "./transitions";

export {
  TimelineEngine,
  buildTimeline,
  toRemotionTimelineSequences,
  DEFAULT_SCENE_DURATION_SECONDS,
  DefaultSceneDurationResolver,
  SequentialOverlapLayoutStrategy,
  PreserveTimingLayoutStrategy,
  scenesToRemotionSequences,
  calculateTimelineDuration,
  type RemotionTimelineSequence,
  type TimelineEngineOptions,
  type TimelineLayoutMode,
  type TimelineResult,
  type TimelineSceneInput,
  type SceneDurationResolver,
  type TimelineLayoutStrategy,
} from "./timeline";

export {
  createSceneId,
  isCaptionScene,
  isCodeHighlightScene,
  isExplanationScene,
  isHookScene,
  isSceneOfType,
  type BaseScene,
  type BuiltinSceneType,
  type CaptionPosition,
  type CaptionScene,
  type CodeHighlightScene,
  type ExplanationScene,
  type HookScene,
  type Scene,
  type SceneOf,
  type SceneRegistry,
  type SceneType,
} from "./scenes";

export {
  sceneSpeechText,
  type AudioTrack,
} from "./audio";

export {
  formatSceneDuration,
  generateMockStoryboard,
  getSceneDisplayText,
  getSceneSummary,
  getStoryboardDurationSeconds,
  type MockStoryboardInput,
  type MockStoryboardOptions,
  type SceneDisplayContent,
} from "./storyboard";

export {
  isVideoProjectV1,
  type VideoProject,
  type VideoProjectExtensions,
} from "./video-project";

export { EXAMPLE_VIDEO_PROJECT } from "./examples";

export {
  calculateProjectDurationInFrames,
  getCompositionMetadata,
  toCompositionProps,
  toRemotionSequences,
  type RemotionSequenceConfig,
  type VideoCompositionMetadata,
  type VideoCompositionProps,
} from "./remotion";
