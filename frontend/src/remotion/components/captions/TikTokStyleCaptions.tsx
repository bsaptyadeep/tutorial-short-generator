import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill } from "remotion";
import { CaptionWord } from "@/remotion/components/captions/CaptionWord";
import { CAPTION_LAYOUT } from "@/remotion/components/captions/caption-layout";
import {
  isEmphasisWord,
  splitCaptionWords,
} from "@/remotion/components/captions/split-words";

export type TikTokCaptionVariant = "center" | "lower";

export type TikTokStyleCaptionsProps = {
  /** Full caption line (animated word-by-word). */
  text: string;
  accentColor?: string;
  /** Frames between each word reveal. */
  staggerFrames?: number;
  /** Delay before the first word animates in. */
  startOffsetFrames?: number;
  /** Center of frame vs lower-third (TikTok default). */
  variant?: TikTokCaptionVariant;
  maxWidthPercent?: number;
  fontSize?: number;
  /** Extra regex for accent-colored words (default: numbers, #, @). */
  emphasizePattern?: RegExp;
  /** Optional slot behind text (e.g. gradient scrim). */
  backdrop?: ReactNode;
};

/**
 * Reusable TikTok-style captions for 1080×1920 Shorts.
 * Large stroke text, center-aligned, word-by-word spring reveal.
 */
export function TikTokStyleCaptions({
  text,
  accentColor = "#fef08a",
  staggerFrames = 4,
  startOffsetFrames = 0,
  variant = "lower",
  maxWidthPercent = CAPTION_LAYOUT.maxWidthPercent,
  fontSize = CAPTION_LAYOUT.fontSize,
  emphasizePattern,
  backdrop,
}: TikTokStyleCaptionsProps) {
  const words = splitCaptionWords(text);

  const containerStyle: CSSProperties = {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: variant === "center" ? "center" : "flex-end",
    paddingLeft: CAPTION_LAYOUT.paddingX,
    paddingRight: CAPTION_LAYOUT.paddingX,
    paddingBottom: variant === "lower" ? CAPTION_LAYOUT.lowerThirdOffset : 0,
    paddingTop: variant === "center" ? 0 : 0,
  };

  const textWrapStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    textAlign: "center",
    width: `${maxWidthPercent}%`,
    maxWidth: CAPTION_LAYOUT.width - CAPTION_LAYOUT.paddingX * 2,
    gap: "0.12em 0",
  };

  if (words.length === 0) return null;

  return (
    <AbsoluteFill style={containerStyle}>
      {backdrop}
      <div style={textWrapStyle} role="doc-subtitle" aria-label={text}>
        {words.map((word, index) => (
          <CaptionWord
            key={`${word}-${index}`}
            word={word}
            wordIndex={index}
            totalWords={words.length}
            accentColor={accentColor}
            emphasized={isEmphasisWord(word, emphasizePattern)}
            staggerFrames={staggerFrames}
            startOffsetFrames={startOffsetFrames}
            fontSize={
              words.length > 12 ? CAPTION_LAYOUT.fontSizeCompact : fontSize
            }
          />
        ))}
      </div>
    </AbsoluteFill>
  );
}
