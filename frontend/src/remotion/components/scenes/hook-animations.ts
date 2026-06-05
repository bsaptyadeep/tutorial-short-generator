import { interpolate, spring, type SpringConfig } from "remotion";

const ENTRANCE_SPRING: SpringConfig = {
  damping: 18,
  stiffness: 160,
  mass: 0.7,
  overshootClamping: true,
};

const WORD_SPRING: SpringConfig = {
  damping: 16,
  stiffness: 200,
  mass: 0.55,
  overshootClamping: true,
};

export function getHookBackdropOpacity(
  frame: number,
  fps: number,
): number {
  return interpolate(frame, [0, fps * 0.6], [0, 1], {
    extrapolateRight: "clamp",
  });
}

/** Container fade + scale (0.88 → 1) for the headline block. */
export function getHeadlineEntrance(
  frame: number,
  fps: number,
  delayFrames = 0,
): { opacity: number; scale: number } {
  const localFrame = Math.max(0, frame - delayFrames);

  const springProgress = spring({
    frame: localFrame,
    fps,
    config: ENTRANCE_SPRING,
  });

  const opacity = interpolate(localFrame, [0, fps * 0.35], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = interpolate(springProgress, [0, 1], [0.88, 1]);

  return { opacity, scale };
}

/** Per-word stagger for punchy hook lines. */
export function getWordEntrance(
  frame: number,
  fps: number,
  wordIndex: number,
  staggerFrames = 5,
): { opacity: number; scale: number; translateY: number } {
  const delay = wordIndex * staggerFrames;
  const localFrame = Math.max(0, frame - delay);

  const springProgress = spring({
    frame: localFrame,
    fps,
    config: WORD_SPRING,
  });

  const opacity = interpolate(localFrame, [0, fps * 0.25], [0, 1], {
    extrapolateRight: "clamp",
  });

  const scale = interpolate(springProgress, [0, 1], [0.82, 1]);
  const translateY = interpolate(springProgress, [0, 1], [28, 0]);

  return { opacity, scale, translateY };
}

/** Subtext enters after the headline lands. */
export function getSubtextEntrance(
  frame: number,
  fps: number,
  delaySeconds = 0.45,
): { opacity: number; translateY: number } {
  const delay = Math.round(fps * delaySeconds);
  const localFrame = Math.max(0, frame - delay);

  const opacity = interpolate(localFrame, [0, fps * 0.4], [0, 1], {
    extrapolateRight: "clamp",
  });

  const translateY = interpolate(localFrame, [0, fps * 0.4], [16, 0], {
    extrapolateRight: "clamp",
  });

  return { opacity, translateY };
}

/** Highlights numeric tokens (e.g. "99%") for extra pop. */
export function isEmphasisToken(word: string): boolean {
  return /\d/.test(word) || /^#/.test(word);
}
