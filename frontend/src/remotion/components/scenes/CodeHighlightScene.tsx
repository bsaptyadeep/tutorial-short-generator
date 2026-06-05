import type { CSSProperties } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import type { CodeLanguageId } from "@tutorial-generator/shared";
import { useSyntaxHighlight } from "@/remotion/hooks/useSyntaxHighlight";
import {
  getVisibleLineRange,
  normalizeHighlightedLines,
} from "@/remotion/lib/highlighted-lines";
import { HighlightedCodeBlock } from "@/remotion/components/scenes/HighlightedCodeBlock";
import {
  getNarrationEntrance,
  getPanelEntrance,
} from "@/remotion/components/scenes/code-highlight-animations";
import { CODE_HIGHLIGHT_LAYOUT } from "@/remotion/components/scenes/code-highlight-layout";
import { ShortsFrame } from "@/remotion/components/ShortsFrame";

export type CodeHighlightSceneProps = {
  /** Full source code. */
  code: string;
  /** 1-based line numbers to emphasize (e.g. [4, 5, 6]). */
  highlightedLines: number[];
  /** Optional caption above the editor. */
  narrationText?: string;
  language?: CodeLanguageId;
  editorTheme?: "vs-dark" | "vs-light" | "hc-black";
  accentColor?: string;
  filename?: string;
  fontSize?: number;
  showLineNumbers?: boolean;
};

/**
 * Code walkthrough beat for 1080×1920 Shorts.
 * Shiki syntax highlighting, line focus pulse, and zoom-to-highlight animation.
 */
export function CodeHighlightScene({
  code,
  highlightedLines,
  narrationText,
  language = "javascript",
  editorTheme = "vs-dark",
  accentColor = "#8b5cf6",
  filename,
  fontSize = CODE_HIGHLIGHT_LAYOUT.codeFontSize,
  showLineNumbers = true,
}: CodeHighlightSceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const tokenLines = useSyntaxHighlight(code, language, editorTheme);

  const { start, end, focus, set } = normalizeHighlightedLines(highlightedLines);
  const totalLines = code.split("\n").length;
  const { from, to } = getVisibleLineRange(totalLines, start, end);

  const panelAnim = getPanelEntrance(frame, fps);
  const narrationAnim = getNarrationEntrance(frame, fps);

  const rootStyle: CSSProperties = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    paddingLeft: CODE_HIGHLIGHT_LAYOUT.paddingX,
    paddingRight: CODE_HIGHLIGHT_LAYOUT.paddingX,
    paddingTop: CODE_HIGHLIGHT_LAYOUT.paddingTop,
    opacity: panelAnim.opacity,
    transform: `translateY(${panelAnim.translateY}px)`,
  };

  const narrationStyle: CSSProperties = {
    marginBottom: 20,
    fontSize: CODE_HIGHLIGHT_LAYOUT.narrationFontSize,
    lineHeight: 1.35,
    fontWeight: 500,
    color: "#e4e4e7",
    opacity: narrationAnim.opacity,
    maxWidth: CODE_HIGHLIGHT_LAYOUT.width - CODE_HIGHLIGHT_LAYOUT.paddingX * 2,
  };

  const placeholderLines = code.split("\n").map((line) => [
    { content: line || " ", color: "#d4d4d4" },
  ]);

  return (
    <ShortsFrame
      style={{
        editorTheme,
        fontSize,
        showLineNumbers,
        accentColor,
      }}
      variant="code"
    >
      <AbsoluteFill style={rootStyle}>
        {narrationText ? (
          <p style={narrationStyle}>{narrationText}</p>
        ) : null}
        <HighlightedCodeBlock
          tokenLines={tokenLines ?? placeholderLines}
          visibleFrom={from}
          visibleTo={to}
          highlightedSet={set}
          focusLine={focus}
          accentColor={accentColor}
          editorTheme={editorTheme}
          fontSize={fontSize}
          showLineNumbers={showLineNumbers}
          filename={filename}
        />
      </AbsoluteFill>
    </ShortsFrame>
  );
}
