export { CODE_SHORT_COMPOSITION_ID } from "@/remotion/constants";
export { CodeShortVideo } from "@/remotion/compositions/CodeShortVideo";
export { SceneRenderer } from "@/remotion/components/SceneRenderer";
export { HookScene } from "@/remotion/components/scenes/HookScene";
export {
  CodeHighlightScene,
  type CodeHighlightSceneProps,
} from "@/remotion/components/scenes/CodeHighlightScene";
export {
  TikTokStyleCaptions,
  CaptionWord,
  CAPTION_LAYOUT,
  splitCaptionWords,
  type TikTokCaptionVariant,
  type TikTokStyleCaptionsProps,
} from "@/remotion/components/captions";
export {
  buildCompositionInput,
  type CompositionPreviewInput,
  type EditorPreviewInput,
} from "@/remotion/lib/build-composition-input";
export { RemotionRoot } from "@/remotion/Root";
export { TimelineSequences } from "@/remotion/components/TimelineSequences";
export {
  buildTimeline,
  TimelineEngine,
  type RemotionTimelineSequence,
  type TimelineResult,
} from "@tutorial-generator/shared";
