import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { TokenLine } from "@/remotion/lib/shiki-highlighter";
import {
  getCodeZoomTransform,
  getDimmedLineOpacity,
  getFocusPulse,
} from "@/remotion/components/scenes/code-highlight-animations";
import { CODE_HIGHLIGHT_LAYOUT } from "@/remotion/components/scenes/code-highlight-layout";

type HighlightedCodeBlockProps = {
  tokenLines: TokenLine[];
  visibleFrom: number;
  visibleTo: number;
  highlightedSet: Set<number>;
  focusLine: number;
  accentColor: string;
  editorTheme: "vs-dark" | "vs-light" | "hc-black";
  fontSize?: number;
  showLineNumbers?: boolean;
  filename?: string;
};

const PANEL_THEME: Record<
  "vs-dark" | "vs-light" | "hc-black",
  { bg: string; border: string; gutter: string }
> = {
  "vs-dark": { bg: "#1e1e1e", border: "#3f3f46", gutter: "#6e7681" },
  "vs-light": { bg: "#ffffff", border: "#d0d7de", gutter: "#6a737d" },
  "hc-black": { bg: "#000000", border: "#333", gutter: "#aaa" },
};

export function HighlightedCodeBlock({
  tokenLines,
  visibleFrom,
  visibleTo,
  highlightedSet,
  focusLine,
  accentColor,
  editorTheme,
  fontSize = CODE_HIGHLIGHT_LAYOUT.codeFontSize,
  showLineNumbers = true,
  filename,
}: HighlightedCodeBlockProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const theme = PANEL_THEME[editorTheme];
  const lineHeightPx = fontSize * CODE_HIGHLIGHT_LAYOUT.lineHeight;

  const focusIndexInView = focusLine - visibleFrom;
  const focusOffsetPx = focusIndexInView * lineHeightPx;
  const viewCenter = (CODE_HIGHLIGHT_LAYOUT.maxVisibleLines * lineHeightPx) / 2;
  const panTarget = Math.max(0, focusOffsetPx - viewCenter + lineHeightPx);

  const zoom = getCodeZoomTransform(frame, fps, panTarget);
  const focusPulse = getFocusPulse(frame, fps);

  const panelStyle: CSSProperties = {
    flex: 1,
    borderRadius: CODE_HIGHLIGHT_LAYOUT.panelRadius,
    border: `1px solid ${theme.border}`,
    backgroundColor: theme.bg,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 28px 56px rgba(0,0,0,0.5)",
  };

  const dot = (color: string): CSSProperties => ({
    width: 11,
    height: 11,
    borderRadius: "50%",
    backgroundColor: color,
  });

  return (
    <div style={panelStyle}>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "12px 16px",
          borderBottom: `1px solid ${theme.border}`,
        }}
      >
        <div style={dot("#ff5f57")} />
        <div style={dot("#febc2e")} />
        <div style={dot("#28c840")} />
        {filename ? (
          <span
            style={{
              marginLeft: 8,
              fontSize: 18,
              color: theme.gutter,
              fontFamily: "monospace",
            }}
          >
            {filename}
          </span>
        ) : null}
      </div>

      <div
        style={{
          flex: 1,
          overflow: "hidden",
          position: "relative",
        }}
      >
        <div
          style={{
            transform: `scale(${zoom.scale}) translateY(${zoom.translateY}px)`,
            transformOrigin: "center center",
            padding: "16px 0",
            willChange: "transform",
          }}
        >
          {tokenLines.slice(visibleFrom - 1, visibleTo).map((tokens, index) => {
            const lineNumber = visibleFrom + index;
            const isHighlighted = highlightedSet.has(lineNumber);
            const isFocus = lineNumber === focusLine;
            const opacity = getDimmedLineOpacity(isHighlighted);

            const rowStyle: CSSProperties = {
              display: "flex",
              alignItems: "flex-start",
              padding: "4px 16px",
              opacity,
              backgroundColor: isHighlighted
                ? `${accentColor}18`
                : "transparent",
              borderLeft: isFocus
                ? `4px solid ${accentColor}`
                : isHighlighted
                  ? `4px solid ${accentColor}55`
                  : "4px solid transparent",
              boxShadow: isFocus
                ? `inset 0 0 24px ${accentColor}${Math.round(focusPulse * 40).toString(16).padStart(2, "0")}`
                : undefined,
            };

            return (
              <div key={lineNumber} style={rowStyle}>
                {showLineNumbers ? (
                  <span
                    style={{
                      width: CODE_HIGHLIGHT_LAYOUT.lineNumberWidth,
                      flexShrink: 0,
                      textAlign: "right",
                      paddingRight: 14,
                      fontSize: fontSize * 0.82,
                      lineHeight: CODE_HIGHLIGHT_LAYOUT.lineHeight,
                      color: isFocus ? accentColor : theme.gutter,
                      fontFamily: "monospace",
                      fontWeight: isFocus ? 700 : 400,
                    }}
                  >
                    {lineNumber}
                  </span>
                ) : null}
                <span
                  style={{
                    flex: 1,
                    fontSize,
                    lineHeight: CODE_HIGHLIGHT_LAYOUT.lineHeight,
                    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                    whiteSpace: "pre",
                  }}
                >
                  {tokens.map((token, ti) => (
                    <span key={ti} style={{ color: token.color }}>
                      {token.content}
                    </span>
                  ))}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
