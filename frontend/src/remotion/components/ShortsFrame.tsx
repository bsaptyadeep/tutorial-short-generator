import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import type { VideoStyle } from "@tutorial-generator/shared";

type ShortsFrameProps = {
  style: VideoStyle;
  children: ReactNode;
  variant?: "default" | "code";
};

const FRAME_BG = "#09090b";

export function ShortsFrame({
  style,
  children,
  variant = "default",
}: ShortsFrameProps) {
  const accent = style.accentColor ?? "#8b5cf6";

  const rootStyle: CSSProperties = {
    backgroundColor: FRAME_BG,
    fontFamily:
      'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
    color: "#fafafa",
  };

  const glowStyle: CSSProperties = {
    position: "absolute",
    top: 0,
    left: "50%",
    transform: "translateX(-50%)",
    width: "120%",
    height: 280,
    background: `radial-gradient(ellipse at top, ${accent}33 0%, transparent 70%)`,
    pointerEvents: "none",
  };

  return (
    <AbsoluteFill style={rootStyle}>
      <div style={glowStyle} />
      <AbsoluteFill
        style={{
          padding: variant === "code" ? "48px 40px" : "64px 48px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
}
