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
  compact?: boolean;
};

export function StoryboardCard({
  scene,
  sceneNumber,
  compact = false,
}: StoryboardCardProps) {
  const styles = SCENE_TYPE_STYLES[scene.type];
  const { text, subtext } = getSceneDisplayText(scene);
  const duration = formatSceneDuration(
    scene.startFrame,
    scene.durationInFrames,
  );

  return (
    <article
      className={cn(
        "rounded-lg border border-zinc-800/60 bg-zinc-950/50 transition-colors hover:border-zinc-700/80 hover:bg-zinc-950/80",
        "border-l-2",
        styles.accent,
        compact ? "px-3 py-2.5" : "p-3.5",
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-zinc-800 text-[11px] font-semibold tabular-nums text-zinc-300"
            aria-label={`Scene ${sceneNumber}`}
          >
            {sceneNumber}
          </span>
          <span
            className={cn(
              "truncate text-[11px] font-medium",
              styles.icon,
            )}
          >
            {SCENE_TYPE_LABELS[scene.type]}
          </span>
        </div>
        <time
          className="shrink-0 font-mono text-[10px] text-zinc-500"
          dateTime={`PT${Math.floor(scene.durationInFrames / 30)}S`}
        >
          {duration}
        </time>
      </div>

      <p
        className={cn(
          "mt-1.5 line-clamp-2 text-zinc-300",
          compact ? "text-xs leading-snug" : "text-sm leading-relaxed",
        )}
      >
        {text}
      </p>
      {subtext && !compact ? (
        <p className="mt-1 line-clamp-1 text-xs text-zinc-500">{subtext}</p>
      ) : null}
    </article>
  );
}
