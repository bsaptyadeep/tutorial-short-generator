import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CodeSource, VideoStyle } from "@tutorial-generator/shared";

type CodePanelProps = {
  source: CodeSource;
  style: VideoStyle;
  lineStart?: number;
  lineEnd?: number;
  focusLine?: number;
};

const THEME: Record<
  VideoStyle["editorTheme"],
  { bg: string; text: string; muted: string; highlight: string; gutter: string }
> = {
  "vs-dark": {
    bg: "#1e1e1e",
    text: "#d4d4d4",
    muted: "#6a9955",
    highlight: "#264f7840",
    gutter: "#858585",
  },
  "vs-light": {
    bg: "#ffffff",
    text: "#24292e",
    muted: "#22863a",
    highlight: "#fffbdd",
    gutter: "#6a737d",
  },
  "hc-black": {
    bg: "#000000",
    text: "#ffffff",
    muted: "#00ff00",
    highlight: "#1a3a5c",
    gutter: "#aaaaaa",
  },
};

export function CodePanel({
  source,
  style,
  lineStart = 1,
  lineEnd,
  focusLine,
}: CodePanelProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const colors = THEME[style.editorTheme];
  const lines = source.code.split("\n");
  const end = lineEnd ?? lines.length;
  const focus = focusLine ?? lineStart;

  const opacity = interpolate(frame, [0, fps * 0.35], [0, 1], {
    extrapolateRight: "clamp",
  });

  const panelStyle: CSSProperties = {
    flex: 1,
    opacity,
    borderRadius: 16,
    border: `1px solid ${style.editorTheme === "vs-light" ? "#d0d7de" : "#3f3f46"}`,
    backgroundColor: colors.bg,
    overflow: "hidden",
    display: "flex",
    flexDirection: "column",
    boxShadow: "0 24px 48px rgba(0,0,0,0.45)",
  };

  const headerStyle: CSSProperties = {
    display: "flex",
    gap: 8,
    padding: "14px 18px",
    borderBottom: `1px solid ${style.editorTheme === "vs-light" ? "#e1e4e8" : "#3f3f46"}`,
  };

  const dot = (c: string): CSSProperties => ({
    width: 12,
    height: 12,
    borderRadius: "50%",
    backgroundColor: c,
  });

  return (
    <div style={panelStyle}>
      <div style={headerStyle}>
        <div style={dot("#ff5f57")} />
        <div style={dot("#febc2e")} />
        <div style={dot("#28c840")} />
        <span
          style={{
            marginLeft: 12,
            fontSize: 22,
            color: colors.gutter,
            fontFamily: "monospace",
          }}
        >
          {source.filename ?? `snippet.${source.language}`}
        </span>
      </div>
      <div style={{ flex: 1, padding: "20px 0", overflow: "hidden" }}>
        {lines.map((line, index) => {
          const lineNumber = index + 1;
          const inRange = lineNumber >= lineStart && lineNumber <= end;
          if (!inRange && lineEnd != null) return null;

          const isFocus = lineNumber === focus;
          const rowStyle: CSSProperties = {
            display: "flex",
            alignItems: "flex-start",
            padding: "6px 18px",
            backgroundColor: isFocus ? colors.highlight : "transparent",
            borderLeft: isFocus
              ? `4px solid ${style.accentColor ?? "#8b5cf6"}`
              : "4px solid transparent",
          };

          return (
            <div key={lineNumber} style={rowStyle}>
              {style.showLineNumbers ? (
                <span
                  style={{
                    width: 48,
                    flexShrink: 0,
                    textAlign: "right",
                    paddingRight: 16,
                    fontSize: style.fontSize * 0.85,
                    lineHeight: 1.5,
                    color: colors.gutter,
                    fontFamily: "monospace",
                  }}
                >
                  {lineNumber}
                </span>
              ) : null}
              <span
                style={{
                  fontSize: style.fontSize,
                  lineHeight: 1.5,
                  color: colors.text,
                  fontFamily: "monospace",
                  whiteSpace: "pre",
                }}
              >
                {line || " "}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
