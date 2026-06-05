"use client";

import {
  formatSceneDuration,
  getSceneDisplayText,
  type Scene,
} from "@tutorial-generator/shared";
import { cn } from "@/lib/cn";
import {
  SCENE_TYPE_LABELS,
  SCENE_TYPE_STYLES,
} from "@/components/storyboard/scene-type-styles";

type StoryboardCardProps = {
  scene: Scene;
  sceneNumber: number;
};

function SceneTypeIcon({ type }: { type: Scene["type"] }) {
  const className = cn("h-4 w-4", SCENE_TYPE_STYLES[type].icon);

  switch (type) {
    case "hook":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      );
    case "explanation":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      );
    case "codeHighlight":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
        </svg>
      );
    case "caption":
      return (
        <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
      );
    default:
      return null;
  }
}

export function StoryboardCard({ scene, sceneNumber }: StoryboardCardProps) {
  const styles = SCENE_TYPE_STYLES[scene.type];
  const { text, subtext } = getSceneDisplayText(scene);
  const duration = formatSceneDuration(
    scene.startFrame,
    scene.durationInFrames,
  );

  return (
    <article
      className={cn(
        "rounded-xl border border-zinc-800/70 bg-zinc-950/60 p-4 shadow-sm transition-all",
        "hover:border-zinc-700/90 hover:bg-zinc-950/90 hover:shadow-md hover:shadow-black/20",
        "border-l-[3px]",
        styles.accent,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-zinc-800/90 text-sm font-bold tabular-nums text-white"
            aria-label={`Scene ${sceneNumber}`}
          >
            {sceneNumber}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium ring-1 ring-inset",
              styles.badge,
            )}
          >
            <SceneTypeIcon type={scene.type} />
            {SCENE_TYPE_LABELS[scene.type]}
          </span>
        </div>
        <time
          className="shrink-0 rounded-md bg-zinc-900 px-2 py-1 font-mono text-[11px] text-zinc-400 ring-1 ring-zinc-800"
          dateTime={`PT${Math.floor(scene.durationInFrames / 30)}S`}
        >
          {duration}
        </time>
      </div>

      <div className="mt-3 space-y-1.5">
        <p className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">
          Text
        </p>
        <p className="text-sm leading-relaxed text-zinc-200">{text}</p>
        {subtext ? (
          <p className="text-xs leading-relaxed text-zinc-500">{subtext}</p>
        ) : null}
      </div>
    </article>
  );
}
