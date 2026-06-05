import { interpolate, spring, type SpringConfig } from "remotion";
import { CODE_HIGHLIGHT_LAYOUT } from "@/remotion/components/scenes/code-highlight-layout";

const ZOOM_SPRING: SpringConfig = {
  damping: 20,
  stiffness: 90,
  mass: 0.9,
  overshootClamping: true,
};

export function getPanelEntrance(
  frame: number,
  fps: number,
): { opacity: number; translateY: number } {
  const opacity = interpolate(frame, [0, fps * 0.35], [0, 1], {
    extrapolateRight: "clamp",
  });
  const translateY = interpolate(frame, [0, fps * 0.45], [32, 0], {
    extrapolateRight: "clamp",
  });
  return { opacity, translateY };
}

export function getNarrationEntrance(
  frame: number,
  fps: number,
): { opacity: number } {
  return {
    opacity: interpolate(frame, [0, fps * 0.3], [0, 1], {
      extrapolateRight: "clamp",
    }),
  };
}

/** Zoom + vertical pan so highlighted lines sit in the focal zone. */
export function getCodeZoomTransform(
  frame: number,
  fps: number,
  focusLineOffsetPx: number,
): { scale: number; translateY: number } {
  const progress = spring({
    frame,
    fps,
    config: ZOOM_SPRING,
  });

  const scale = interpolate(progress, [0, 1], [
    1,
    CODE_HIGHLIGHT_LAYOUT.zoomEndScale,
  ]);
  const translateY = interpolate(progress, [0, 1], [0, -focusLineOffsetPx]);

  return { scale, translateY };
}

/** Pulsing focus ring on the primary highlighted line. */
export function getFocusPulse(frame: number, fps: number): number {
  const cycle = fps * 1.2;
  const t = (frame % cycle) / cycle;
  return interpolate(t, [0, 0.5, 1], [0.55, 1, 0.55]);
}

export function getDimmedLineOpacity(isHighlighted: boolean): number {
  return isHighlighted ? 1 : 0.42;
}
