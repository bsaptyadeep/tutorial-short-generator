import { interpolate, spring, type SpringConfig } from "remotion";

const WORD_SPRING: SpringConfig = {
  damping: 14,
  stiffness: 220,
  mass: 0.5,
  overshootClamping: false,
};

export function getWordReveal(
  frame: number,
  fps: number,
  wordIndex: number,
  staggerFrames = 4,
  startOffsetFrames = 0,
): { opacity: number; scale: number; translateY: number } {
  const localFrame = Math.max(0, frame - startOffsetFrames - wordIndex * staggerFrames);

  const springProgress = spring({
    frame: localFrame,
    fps,
    config: WORD_SPRING,
  });

  const opacity = interpolate(localFrame, [0, fps * 0.12], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = interpolate(springProgress, [0, 1], [0.72, 1]);
  const translateY = interpolate(springProgress, [0, 1], [18, 0]);

  return { opacity, scale, translateY };
}

/** Subtle pop on the active (latest visible) word. */
export function getActiveWordScale(
  frame: number,
  fps: number,
  wordIndex: number,
  totalWords: number,
  staggerFrames: number,
  startOffsetFrames: number,
): number {
  const revealFrame =
    startOffsetFrames + wordIndex * staggerFrames + Math.round(fps * 0.15);
  const isLast = wordIndex === totalWords - 1;
  if (!isLast || frame < revealFrame) return 1;

  const pulse = spring({
    frame: frame - revealFrame,
    fps,
    config: { ...WORD_SPRING, stiffness: 280 },
  });

  return interpolate(pulse, [0, 1], [1.08, 1]);
}
