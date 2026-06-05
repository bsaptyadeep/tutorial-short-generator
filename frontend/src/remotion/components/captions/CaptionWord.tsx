import type { CSSProperties } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import {
  getActiveWordScale,
  getWordReveal,
} from "@/remotion/components/captions/caption-animations";
import { CAPTION_LAYOUT } from "@/remotion/components/captions/caption-layout";

type CaptionWordProps = {
  word: string;
  wordIndex: number;
  totalWords: number;
  accentColor: string;
  emphasized: boolean;
  staggerFrames: number;
  startOffsetFrames: number;
  fontSize: number;
};

export function CaptionWord({
  word,
  wordIndex,
  totalWords,
  accentColor,
  emphasized,
  staggerFrames,
  startOffsetFrames,
  fontSize,
}: CaptionWordProps) {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const reveal = getWordReveal(
    frame,
    fps,
    wordIndex,
    staggerFrames,
    startOffsetFrames,
  );
  const activeScale = getActiveWordScale(
    frame,
    fps,
    wordIndex,
    totalWords,
    staggerFrames,
    startOffsetFrames,
  );

  const style: CSSProperties = {
    display: "inline-block",
    marginRight: "0.28em",
    fontSize,
    fontWeight: CAPTION_LAYOUT.fontWeight,
    letterSpacing: CAPTION_LAYOUT.letterSpacing,
    lineHeight: CAPTION_LAYOUT.lineHeight,
    color: emphasized ? accentColor : "#ffffff",
    opacity: reveal.opacity,
    transform: `translateY(${reveal.translateY}px) scale(${reveal.scale * activeScale})`,
    WebkitTextStroke: `${CAPTION_LAYOUT.strokeWidth}px #000000`,
    paintOrder: "stroke fill",
    textShadow:
      "0 2px 8px rgba(0,0,0,0.85), 0 0 24px rgba(0,0,0,0.45)",
  };

  return <span style={style}>{word}</span>;
}
