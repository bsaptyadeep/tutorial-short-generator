import type { CSSProperties } from "react";
import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { CodeSource, ExplanationScene, VideoStyle } from "@tutorial-generator/shared";
import { TikTokStyleCaptions } from "@/remotion/components/captions";
import { ShortsFrame } from "@/remotion/components/ShortsFrame";

type ExplanationSceneViewProps = {
  scene: ExplanationScene;
  source: CodeSource;
  style: VideoStyle;
};

export function ExplanationSceneView({
  scene,
  source,
  style,
}: ExplanationSceneViewProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const metaOpacity = interpolate(frame, [0, fps * 0.5], [0, 0.85], {
    extrapolateRight: "clamp",
  });

  const metaStyle: CSSProperties = {
    position: "absolute",
    bottom: 120,
    left: 0,
    right: 0,
    textAlign: "center",
    opacity: metaOpacity,
    fontSize: 24,
    color: "#71717a",
    fontFamily: "monospace",
    zIndex: 0,
  };

  const rangeLabel =
    scene.lineStart != null && scene.lineEnd != null
      ? `${source.language} · lines ${scene.lineStart}–${scene.lineEnd}`
      : source.language;

  const scrim = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background:
          "radial-gradient(ellipse 80% 50% at 50% 55%, rgba(0,0,0,0.55) 0%, transparent 70%)",
        pointerEvents: "none",
      }}
    />
  );

  return (
    <ShortsFrame style={style}>
      <TikTokStyleCaptions
        text={scene.text}
        accentColor={style.accentColor ?? "#fef08a"}
        variant="center"
        backdrop={scrim}
        staggerFrames={3}
      />
      <p style={metaStyle}>{rangeLabel}</p>
    </ShortsFrame>
  );
}
