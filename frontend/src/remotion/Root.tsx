import { Composition } from "remotion";
import {
  calculateProjectDurationInFrames,
  DEFAULT_VIDEO_FORMAT,
  generateMockStoryboard,
  projectId,
  VIDEO_PROJECT_VERSION,
  type VideoCompositionProps,
  type VideoProject,
} from "@tutorial-generator/shared";
import { DEFAULT_EDITOR_CODE, DEFAULT_EDITOR_LANGUAGE } from "@/lib/editor/constants";
import { CODE_SHORT_COMPOSITION_ID } from "@/remotion/constants";
import { CodeShortVideo } from "@/remotion/compositions/CodeShortVideo";
import { buildCompositionInput } from "@/remotion/lib/build-composition-input";

const defaultCode = DEFAULT_EDITOR_CODE[DEFAULT_EDITOR_LANGUAGE];

const studioPreview = buildCompositionInput({
  code: defaultCode,
  language: DEFAULT_EDITOR_LANGUAGE,
  theme: "vs-dark",
  title: "Fibonacci explained — YouTube Short",
  scenes: generateMockStoryboard({
    code: defaultCode,
    language: DEFAULT_EDITOR_LANGUAGE,
  }),
});

function projectFromProps(props: Record<string, unknown>): VideoProject {
  const typed = props as unknown as VideoCompositionProps;
  return {
    version: VIDEO_PROJECT_VERSION,
    id: projectId("studio"),
    format: typed.format,
    source: typed.source,
    style: typed.style,
    scenes: typed.scenes,
    metadata: typed.metadata,
  };
}

/**
 * Remotion Studio / CLI entry. Register all compositions here.
 */
export function RemotionRoot() {
  return (
    <>
      <Composition
        id={CODE_SHORT_COMPOSITION_ID}
        component={CodeShortVideo}
        durationInFrames={studioPreview.durationInFrames}
        fps={DEFAULT_VIDEO_FORMAT.fps}
        width={DEFAULT_VIDEO_FORMAT.width}
        height={DEFAULT_VIDEO_FORMAT.height}
        defaultProps={
          studioPreview.props as unknown as Record<string, unknown>
        }
        calculateMetadata={({ props }) => {
          const project = projectFromProps(props);
          return {
            durationInFrames: calculateProjectDurationInFrames(project),
            fps: project.format.fps,
            width: project.format.width,
            height: project.format.height,
          };
        }}
      />
    </>
  );
}
