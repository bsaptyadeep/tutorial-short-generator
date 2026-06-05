import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import {
  buildTimeline,
  DEFAULT_VIDEO_FORMAT,
  type AudioTrack,
  type CodeLanguageId,
  type Scene,
  type VideoCompositionProps,
} from "@tutorial-generator/shared";

export interface EditorPreviewInput {
  code: string;
  language: EditorLanguageId;
  theme: EditorThemeId;
  title: string;
  scenes: Scene[];
  audioTracks?: AudioTrack[];
}

export interface CompositionPreviewInput {
  props: VideoCompositionProps;
  durationInFrames: number;
  fps: number;
  width: number;
  height: number;
}

export function buildCompositionInput(
  editor: EditorPreviewInput,
): CompositionPreviewInput {
  const props: VideoCompositionProps = {
    format: DEFAULT_VIDEO_FORMAT,
    source: {
      language: editor.language as CodeLanguageId,
      code: editor.code,
    },
    style: {
      editorTheme: editor.theme,
      fontSize: 28,
      showLineNumbers: true,
      accentColor: "#8b5cf6",
    },
    scenes: editor.scenes,
    metadata: {
      title: editor.title.trim() || "Untitled Short",
    },
    audioTracks: editor.audioTracks,
  };

  const timeline = buildTimeline(editor.scenes, {
    fps: DEFAULT_VIDEO_FORMAT.fps,
    layoutMode: "preserve",
  });

  return {
    props: {
      ...props,
      scenes: timeline.scenes,
    },
    durationInFrames: timeline.totalDurationInFrames,
    fps: DEFAULT_VIDEO_FORMAT.fps,
    width: DEFAULT_VIDEO_FORMAT.width,
    height: DEFAULT_VIDEO_FORMAT.height,
  };
}
