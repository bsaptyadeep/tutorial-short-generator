"use client";

import { type Scene } from "@tutorial-generator/shared";
import { StoryboardCard } from "@/components/storyboard/StoryboardCard";
import { GenerationStatus } from "@/components/ui/GenerationStatus";
import { cn } from "@/lib/cn";

type StoryboardPanelProps = {
  scenes: Scene[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasGenerated?: boolean;
  variant?: "default" | "embedded";
  className?: string;
};

export function StoryboardPanel({
  scenes,
  isLoading = false,
  error = null,
  onRetry,
  hasGenerated = false,
  variant = "default",
  className,
}: StoryboardPanelProps) {
  const isEmbedded = variant === "embedded";
  const showEmpty = !isLoading && !error && scenes.length === 0;

  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden",
        !isEmbedded &&
          "rounded-2xl border border-zinc-800/80 bg-zinc-900/40 shadow-xl shadow-black/10",
        className,
      )}
      aria-label="Storyboard"
      aria-busy={isLoading}
    >
      <header
        className={cn(
          "shrink-0 px-4 py-3 sm:px-5",
          isEmbedded ? "border-b border-zinc-800/40" : "border-b border-zinc-800/80 px-4 py-4",
        )}
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-sm font-medium text-zinc-300">Storyboard</h2>
          {scenes.length > 0 && !isLoading && !isEmbedded ? (
            <span className="text-xs tabular-nums text-zinc-500">
              {scenes.length} scenes
            </span>
          ) : null}
        </div>
        {(isLoading || error) && (
          <div className="mt-2">
            <GenerationStatus
              isLoading={isLoading}
              error={error}
              onRetry={onRetry}
              compact
            />
          </div>
        )}
      </header>

      <div className="storyboard-scroll min-h-0 flex-1 overflow-y-auto px-4 py-3 sm:px-5 sm:py-4">
        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-zinc-800/40"
                aria-hidden
              />
            ))}
          </div>
        ) : showEmpty ? (
          <div className="flex min-h-[140px] flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800/80 px-4 py-6 text-center">
            <p className="text-xs text-zinc-500">
              {hasGenerated
                ? "No scenes returned"
                : "Scenes appear here after you generate"}
            </p>
          </div>
        ) : error && scenes.length === 0 ? (
          <p className="py-8 text-center text-xs text-zinc-500">
            Unavailable — retry from the toolbar below.
          </p>
        ) : (
          <div className="space-y-2">
            {scenes.map((scene, index) => (
              <StoryboardCard
                key={scene.id}
                scene={scene}
                sceneNumber={index + 1}
                compact={isEmbedded}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
