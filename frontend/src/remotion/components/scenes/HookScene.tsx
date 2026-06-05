import type { CSSProperties } from "react";
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import type { HookScene as HookSceneData, VideoStyle } from "@tutorial-generator/shared";
import { ShortsFrame } from "@/remotion/components/ShortsFrame";
import {
  getHeadlineEntrance,
  getHookBackdropOpacity,
  getSubtextEntrance,
  getWordEntrance,
  isEmphasisToken,
} from "@/remotion/components/scenes/hook-animations";
import { HOOK_LAYOUT } from "@/remotion/components/scenes/hook-layout";

export type HookSceneProps = {
  scene: HookSceneData;
  style: VideoStyle;
};

/**
 * Opening hook for 1080×1920 Shorts.
 * Fade + spring scale, optional per-word stagger (great for lines like
 * "99% of developers miss this trick").
 */
export function HookScene({ scene, style }: HookSceneProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const accent = style.accentColor ?? "#8b5cf6";

  const backdropOpacity = getHookBackdropOpacity(frame, fps);
  const subtextAnim = getSubtextEntrance(frame, fps);
  const words = scene.headline.trim().split(/\s+/).filter(Boolean);
  const useWordStagger = words.length >= 4 && words.length <= 14;

  const contentStyle: CSSProperties = {
    flex: 1,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    paddingLeft: HOOK_LAYOUT.paddingX,
    paddingRight: HOOK_LAYOUT.paddingX,
    maxWidth: HOOK_LAYOUT.width,
    margin: "0 auto",
  };

  const accentBarStyle: CSSProperties = {
    width: 120,
    height: HOOK_LAYOUT.accentBarHeight,
    borderRadius: 999,
    background: `linear-gradient(90deg, ${accent}, #ec4899)`,
    marginBottom: 40,
    opacity: backdropOpacity,
    transform: `scaleX(${interpolate(backdropOpacity, [0, 1], [0.4, 1])})`,
  };

  return (
    <ShortsFrame style={style}>
      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          opacity: backdropOpacity,
        }}
      >
        <div style={contentStyle}>
          <div style={accentBarStyle} />

          {useWordStagger ? (
            <AnimatedHeadlineWords
              words={words}
              frame={frame}
              fps={fps}
              accent={accent}
            />
          ) : (
            <AnimatedHeadlineBlock
              headline={scene.headline}
              frame={frame}
              fps={fps}
              accent={accent}
            />
          )}

          {scene.subtext ? (
            <p
              style={{
                marginTop: 40,
                maxWidth: HOOK_LAYOUT.maxTextWidth,
                fontSize: HOOK_LAYOUT.subtextFontSize,
                lineHeight: HOOK_LAYOUT.subtextLineHeight,
                fontWeight: 500,
                color: "#a1a1aa",
                opacity: subtextAnim.opacity,
                transform: `translateY(${subtextAnim.translateY}px)`,
              }}
            >
              {scene.subtext}
            </p>
          ) : null}
        </div>
      </AbsoluteFill>
    </ShortsFrame>
  );
}

function AnimatedHeadlineBlock({
  headline,
  frame,
  fps,
  accent,
}: {
  headline: string;
  frame: number;
  fps: number;
  accent: string;
}) {
  const { opacity, scale } = getHeadlineEntrance(frame, fps);

  const style: CSSProperties = {
    margin: 0,
    maxWidth: HOOK_LAYOUT.maxTextWidth,
    fontSize: HOOK_LAYOUT.headlineFontSize,
    lineHeight: HOOK_LAYOUT.headlineLineHeight,
    fontWeight: 800,
    letterSpacing: "-0.03em",
    color: "#fafafa",
    textWrap: "balance",
    opacity,
    transform: `scale(${scale})`,
    textShadow: `0 0 60px ${accent}44`,
  };

  return <h1 style={style}>{headline}</h1>;
}

function AnimatedHeadlineWords({
  words,
  frame,
  fps,
  accent,
}: {
  words: string[];
  frame: number;
  fps: number;
  accent: string;
}) {
  const containerStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: "0.22em 0.28em",
    maxWidth: HOOK_LAYOUT.maxTextWidth,
    margin: 0,
  };

  const baseWordStyle: CSSProperties = {
    fontSize: HOOK_LAYOUT.headlineFontSize,
    lineHeight: HOOK_LAYOUT.headlineLineHeight,
    fontWeight: 800,
    letterSpacing: "-0.03em",
    display: "inline-block",
    textWrap: "balance",
  };

  return (
    <h1 style={containerStyle} aria-label={words.join(" ")}>
      {words.map((word, index) => {
        const anim = getWordEntrance(frame, fps, index);
        const emphasis = isEmphasisToken(word);

        const wordStyle: CSSProperties = {
          ...baseWordStyle,
          color: emphasis ? accent : "#fafafa",
          opacity: anim.opacity,
          transform: `translateY(${anim.translateY}px) scale(${anim.scale})`,
          textShadow: emphasis ? `0 0 48px ${accent}66` : undefined,
        };

        return (
          <span key={`${word}-${index}`} style={wordStyle}>
            {word}
          </span>
        );
      })}
    </h1>
  );
}
