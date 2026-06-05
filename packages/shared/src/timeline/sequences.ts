import type { Scene } from "../scenes";
import type { RemotionTimelineSequence } from "./types";
import {
  getSceneTransitionInFrames,
  getSceneTransitionOutFrames,
} from "./transitions";

export function scenesToRemotionSequences(
  scenes: Scene[],
): RemotionTimelineSequence[] {
  return scenes.map((scene) => {
    const from = scene.startFrame;
    const durationInFrames = scene.durationInFrames;

    return {
      key: scene.id,
      from,
      durationInFrames,
      name: scene.label ?? scene.type,
      sceneId: scene.id,
      type: scene.type,
      endFrame: from + durationInFrames,
      transitionInFrames: getSceneTransitionInFrames(scene.transitionIn),
      transitionOutFrames: getSceneTransitionOutFrames(scene.transitionOut),
      scene,
    };
  });
}

export function calculateTimelineDuration(
  sequences: RemotionTimelineSequence[],
): number {
  if (sequences.length === 0) return 1;

  let maxEnd = 0;

  for (const seq of sequences) {
    const end = seq.endFrame + seq.transitionOutFrames;
    maxEnd = Math.max(maxEnd, end);
  }

  return Math.max(1, maxEnd);
}
