import type { CodeHighlightScene as CodeHighlightSceneData, CodeSource, VideoStyle } from "@tutorial-generator/shared";
import { CodeHighlightScene } from "@/remotion/components/scenes/CodeHighlightScene";

type CodeHighlightSceneViewProps = {
  scene: CodeHighlightSceneData;
  source: CodeSource;
  style: VideoStyle;
};

/** Maps shared `CodeHighlightScene` timeline data to {@link CodeHighlightScene} props. */
export function CodeHighlightSceneView({
  scene,
  source,
  style,
}: CodeHighlightSceneViewProps) {
  const highlightedLines: number[] = [];
  for (let n = scene.lineStart; n <= scene.lineEnd; n++) {
    highlightedLines.push(n);
  }

  return (
    <CodeHighlightScene
      code={source.code}
      highlightedLines={highlightedLines}
      narrationText={scene.narration}
      language={source.language}
      editorTheme={style.editorTheme}
      accentColor={style.accentColor}
      filename={source.filename}
      fontSize={style.fontSize}
      showLineNumbers={style.showLineNumbers}
    />
  );
}
