import type { CodeSource, Scene, VideoMetadata, VideoStyle } from "@tutorial-generator/shared";
import { CaptionSceneView } from "@/remotion/components/scenes/CaptionSceneView";
import { CodeHighlightScene } from "@/remotion/components/scenes/CodeHighlightScene";
import type { CodeHighlightScene as CodeHighlightSceneData } from "@tutorial-generator/shared";
import { ExplanationSceneView } from "@/remotion/components/scenes/ExplanationSceneView";
import { HookScene } from "@/remotion/components/scenes/HookScene";

export type SceneRendererProps = {
  scene: Scene;
  source: CodeSource;
  style: VideoStyle;
  metadata: VideoMetadata;
};

/**
 * Dispatches a timeline scene to its Remotion view.
 * Add new scene types here and in SceneRegistry.
 */
export function SceneRenderer({
  scene,
  source,
  style,
}: SceneRendererProps) {
  switch (scene.type) {
    case "hook":
      return <HookScene scene={scene} style={style} />;
    case "explanation":
      return (
        <ExplanationSceneView scene={scene} source={source} style={style} />
      );
    case "codeHighlight": {
      const highlight = scene as CodeHighlightSceneData;
      const highlightedLines: number[] = [];
      for (let n = highlight.lineStart; n <= highlight.lineEnd; n++) {
        highlightedLines.push(n);
      }
      return (
        <CodeHighlightScene
          code={source.code}
          highlightedLines={highlightedLines}
          narrationText={highlight.narration}
          language={source.language}
          editorTheme={style.editorTheme}
          accentColor={style.accentColor}
          filename={source.filename}
          fontSize={style.fontSize}
          showLineNumbers={style.showLineNumbers}
        />
      );
    }
    case "caption":
      return <CaptionSceneView scene={scene} style={style} />;
    default: {
      const _exhaustive: never = scene;
      return _exhaustive;
    }
  }
}
