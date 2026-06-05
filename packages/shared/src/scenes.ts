import type { FrameTiming, Identifiable, SceneId } from "./base";
import type { SceneTransitionIn, SceneTransitionOut } from "./transitions";

/** All built-in scene type literals. Extend via SceneRegistry when adding variants. */
export type BuiltinSceneType =
  | "hook"
  | "explanation"
  | "codeHighlight"
  | "caption";

/**
 * Registry pattern: augment this interface in downstream packages to add scene types
 * without editing the union manually.
 *
 * @example
 * declare module "@tutorial-generator/shared" {
 *   interface SceneRegistry { diagram: DiagramScene; }
 * }
 */
// eslint-disable-next-line @typescript-eslint/no-empty-object-type
export interface SceneRegistry {
  hook: HookScene;
  explanation: ExplanationScene;
  codeHighlight: CodeHighlightScene;
  caption: CaptionScene;
}

export type SceneType = keyof SceneRegistry;

/** Common fields for every timeline scene. */
export interface BaseScene extends Identifiable, FrameTiming {
  readonly type: SceneType;
  /** Human-readable label for storyboard UI. */
  label?: string;
  transitionIn?: SceneTransitionIn;
  transitionOut?: SceneTransitionOut;
}

/** Opening beat: title hook before code walkthrough. */
export interface HookScene extends BaseScene {
  readonly type: "hook";
  headline: string;
  subtext?: string;
  /** Optional full-bleed background override (CSS color or image URL). */
  background?: string;
}

/** Narration beat between or after code highlights. */
export interface ExplanationScene extends BaseScene {
  readonly type: "explanation";
  text: string;
  /** Optional line range this explanation refers to (1-based). */
  lineStart?: number;
  lineEnd?: number;
}

/** Line-focused code explanation segment. */
export interface CodeHighlightScene extends BaseScene {
  readonly type: "codeHighlight";
  /** 1-based inclusive start line in `CodeSource.code`. */
  lineStart: number;
  /** 1-based inclusive end line. */
  lineEnd: number;
  /** Line to emphasize with gutter / arrow (defaults to lineStart). */
  focusLine?: number;
  /** Scroll animation: pan code so focus line is centered. */
  scrollToFocus?: boolean;
  /** Optional narration shown above/below the editor chrome. */
  narration?: string;
}

export type CaptionPosition = "top" | "bottom" | "center";

/** Text overlay synced to voiceover or TTS. */
export interface CaptionScene extends BaseScene {
  readonly type: "caption";
  text: string;
  position?: CaptionPosition;
  /** Max width as percentage of frame width (0–100). */
  maxWidthPercent?: number;
}

export type Scene = SceneRegistry[SceneType];

/** Narrows Scene to a specific variant. */
export type SceneOf<T extends SceneType> = Extract<Scene, { type: T }>;

export function isHookScene(scene: Scene): scene is HookScene {
  return scene.type === "hook";
}

export function isExplanationScene(scene: Scene): scene is ExplanationScene {
  return scene.type === "explanation";
}

export function isCodeHighlightScene(scene: Scene): scene is CodeHighlightScene {
  return scene.type === "codeHighlight";
}

export function isCaptionScene(scene: Scene): scene is CaptionScene {
  return scene.type === "caption";
}

export function isSceneOfType<T extends SceneType>(
  scene: Scene,
  type: T,
): scene is SceneOf<T> {
  return scene.type === type;
}

/** Factory helper for new scenes with stable ids. */
export function createSceneId(prefix = "scene"): SceneId {
  const suffix =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
  return `${prefix}_${suffix}` as SceneId;
}
