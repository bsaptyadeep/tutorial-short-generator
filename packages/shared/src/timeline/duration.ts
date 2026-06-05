import type { CaptionScene, ExplanationScene, SceneType } from "../scenes";
import type { TimelineSceneInput } from "./types";

/** Default scene lengths in seconds (30fps Shorts pacing). */
export const DEFAULT_SCENE_DURATION_SECONDS: Record<SceneType, number> = {
  hook: 3,
  explanation: 3,
  codeHighlight: 4.5,
  caption: 3,
};

/**
 * Resolves how long a scene plays. Swap implementations for AI-driven pacing.
 */
export interface SceneDurationResolver {
  resolve(
    scene: TimelineSceneInput,
    fps: number,
    defaults: Record<SceneType, number>,
  ): number;
}

export class DefaultSceneDurationResolver implements SceneDurationResolver {
  resolve(
    scene: TimelineSceneInput,
    fps: number,
    defaults: Record<SceneType, number>,
  ): number {
    if (
      scene.durationInFrames != null &&
      scene.durationInFrames > 0
    ) {
      return Math.round(scene.durationInFrames);
    }

    const seconds = defaults[scene.type] ?? 3;
    return Math.max(1, Math.round(seconds * fps));
  }
}

export function resolveSceneDuration(
  scene: TimelineSceneInput,
  fps: number,
  options: {
    minFrames: number;
    defaultSeconds: Record<SceneType, number>;
    resolver?: SceneDurationResolver;
  },
): number {
  const resolver = options.resolver ?? new DefaultSceneDurationResolver();
  const raw = resolver.resolve(scene, fps, options.defaultSeconds);
  return Math.max(options.minFrames, raw);
}

/** Word-count heuristic for caption/explanation length adjustments. */
export function estimateDurationFromText(
  text: string,
  fps: number,
  secondsPerWord = 0.35,
  minSeconds = 2,
  maxSeconds = 8,
): number {
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  const seconds = Math.min(
    maxSeconds,
    Math.max(minSeconds, words * secondsPerWord),
  );
  return Math.max(1, Math.round(seconds * fps));
}

export function enrichDurationFromContent(
  scene: TimelineSceneInput,
  fps = 30,
): TimelineSceneInput {
  if (scene.durationInFrames != null && scene.durationInFrames > 0) {
    return scene;
  }

  if (scene.type === "explanation") {
    const explanation = scene as ExplanationScene & TimelineSceneInput;
    if (explanation.text) {
      return {
        ...scene,
        durationInFrames: estimateDurationFromText(explanation.text, fps),
      };
    }
  }

  if (scene.type === "caption") {
    const caption = scene as CaptionScene & TimelineSceneInput;
    if (caption.text) {
      return {
        ...scene,
        durationInFrames: estimateDurationFromText(
          caption.text,
          fps,
          0.3,
          1.5,
          5,
        ),
      };
    }
  }

  return scene;
}
