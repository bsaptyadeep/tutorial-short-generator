import type { Scene } from "../scenes";
import type { TimelineSceneInput } from "./types";
import { getChainOverlapFrames } from "./transitions";
import { resolveSceneDuration, type SceneDurationResolver } from "./duration";
import type { SceneType } from "../scenes";

export interface LayoutContext {
  fps: number;
  minSceneDurationFrames: number;
  defaultDurationSeconds: Record<SceneType, number>;
  durationResolver?: SceneDurationResolver;
}

/**
 * Pluggable layout strategy. Default: sequential timeline with transition overlaps.
 */
export interface TimelineLayoutStrategy {
  layout(inputs: TimelineSceneInput[], context: LayoutContext): Scene[];
}

export class SequentialOverlapLayoutStrategy implements TimelineLayoutStrategy {
  layout(inputs: TimelineSceneInput[], context: LayoutContext): Scene[] {
    const laidOut: Scene[] = [];
    let playhead = 0;

    for (let i = 0; i < inputs.length; i++) {
      const input = inputs[i]!;
      const prev = laidOut[i - 1];
      const next = inputs[i + 1];

      const durationInFrames = resolveSceneDuration(input, context.fps, {
        minFrames: context.minSceneDurationFrames,
        defaultSeconds: context.defaultDurationSeconds,
        resolver: context.durationResolver,
      });

      const overlapIn =
        i === 0
          ? 0
          : getChainOverlapFrames(prev?.transitionOut, input.transitionIn);

      const startFrame = Math.max(0, playhead - overlapIn);

      const scene = {
        ...input,
        startFrame,
        durationInFrames,
      } as Scene;

      laidOut.push(scene);

      const overlapOut = getChainOverlapFrames(
        input.transitionOut,
        next?.transitionIn,
      );

      playhead = startFrame + durationInFrames - overlapOut;
    }

    return laidOut;
  }
}

export class PreserveTimingLayoutStrategy implements TimelineLayoutStrategy {
  layout(inputs: TimelineSceneInput[], context: LayoutContext): Scene[] {
    return inputs.map((input, index) => {
      const durationInFrames = resolveSceneDuration(input, context.fps, {
        minFrames: context.minSceneDurationFrames,
        defaultSeconds: context.defaultDurationSeconds,
        resolver: context.durationResolver,
      });

      const startFrame =
        input.startFrame ??
        (index === 0
          ? 0
          : laidOutStartFallback(inputs, index, context));

      return {
        ...input,
        startFrame,
        durationInFrames,
      } as Scene;
    });
  }
}

function laidOutStartFallback(
  inputs: TimelineSceneInput[],
  index: number,
  context: LayoutContext,
): number {
  const prev = inputs[index - 1];
  if (!prev) return 0;

  const prevStart = prev.startFrame ?? 0;
  const prevDuration = resolveSceneDuration(prev, context.fps, {
    minFrames: context.minSceneDurationFrames,
    defaultSeconds: context.defaultDurationSeconds,
    resolver: context.durationResolver,
  });

  const overlap = getChainOverlapFrames(
    prev.transitionOut,
    inputs[index]?.transitionIn,
  );

  return prevStart + prevDuration - overlap;
}
