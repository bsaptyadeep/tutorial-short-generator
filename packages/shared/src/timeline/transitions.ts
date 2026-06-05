import type { SceneTransitionIn, SceneTransitionOut } from "../transitions";
import { getTransitionOverlapFrames } from "../transitions";

export function getSceneTransitionInFrames(
  transition?: SceneTransitionIn,
): number {
  return getTransitionOverlapFrames(transition?.transition);
}

export function getSceneTransitionOutFrames(
  transition?: SceneTransitionOut,
): number {
  return getTransitionOverlapFrames(transition?.transition);
}

/** Overlap applied when chaining the next scene after this one. */
export function getChainOverlapFrames(
  currentOut?: SceneTransitionOut,
  nextIn?: SceneTransitionIn,
): number {
  const out = getSceneTransitionOutFrames(currentOut);
  const inn = getSceneTransitionInFrames(nextIn);
  return Math.max(out, inn);
}
