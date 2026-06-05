/**
 * Transition applied at scene boundaries. Rendered as overlapping sequences
 * or `@remotion/transitions` presets in the Remotion package.
 */
export type TransitionKind =
  | "none"
  | "fade"
  | "slide"
  | "wipe"
  | "zoom";

export type TransitionDirection = "left" | "right" | "up" | "down";

export type TransitionEasing =
  | "linear"
  | "ease-in"
  | "ease-out"
  | "ease-in-out";

export interface Transition {
  kind: TransitionKind;
  /** Overlap length in frames (Remotion transition duration). */
  durationInFrames: number;
  direction?: TransitionDirection;
  easing?: TransitionEasing;
}

/** Transition into the next scene (outro of current / intro overlap). */
export interface SceneTransitionIn {
  transition: Transition;
}

/** Transition out of the current scene. */
export interface SceneTransitionOut {
  transition: Transition;
}

/** Overlap frames for crossfade / slide transitions (`kind: "none"` → 0). */
export function getTransitionOverlapFrames(
  transition: Transition | undefined,
): number {
  if (!transition || transition.kind === "none") return 0;
  return Math.max(0, transition.durationInFrames);
}
