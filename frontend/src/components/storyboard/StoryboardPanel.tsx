"use client";

import {
  getStoryboardDurationSeconds,
  type Scene,
} from "@tutorial-generator/shared";
import { StoryboardCard } from "@/components/storyboard/StoryboardCard";
import { GenerationStatus } from "@/components/ui/GenerationStatus";
import { cn } from "@/lib/cn";

type StoryboardPanelProps = {
  scenes: Scene[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasGenerated?: boolean;
  className?: string;
};

export function StoryboardPanel({
  scenes,
  isLoading = false,
  error = null,
  onRetry,
  hasGenerated = false,
  className,
}: StoryboardPanelProps) {
  const totalSeconds = getStoryboardDurationSeconds(scenes);
  const showEmpty = !isLoading && !error && scenes.length === 0;

  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-900/40 shadow-xl shadow-black/10",
        className,
      )}
      aria-label="Storyboard preview"
      aria-busy={isLoading}
    >
      <header className="shrink-0 border-b border-zinc-800/80 px-4 py-4 sm:px-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-white">Storyboard</h2>
            <p className="mt-0.5 text-sm text-zinc-500">
              {hasGenerated
                ? "Generated from your code via the API"
                : "Click Generate Video to build the timeline"}
            </p>
          </div>
          {scenes.length > 0 && !isLoading ? (
            <dl className="flex shrink-0 gap-4 text-right">
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                  Scenes
                </dt>
                <dd className="text-sm font-semibold tabular-nums text-zinc-200">
                  {scenes.length}
                </dd>
              </div>
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-wider text-zinc-600">
                  Duration
                </dt>
                <dd className="text-sm font-semibold tabular-nums text-zinc-200">
                  ~{totalSeconds}s
                </dd>
              </div>
            </dl>
          ) : null}
        </div>
        {(isLoading || error) && (
          <div className="mt-3">
            <GenerationStatus
              isLoading={isLoading}
              error={error}
              onRetry={onRetry}
              compact
            />
          </div>
        )}
      </header>

      <div className="storyboard-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
        {isLoading ? (
          <div className="grid gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-24 animate-pulse rounded-xl border border-zinc-800/60 bg-zinc-950/60"
                aria-hidden
              />
            ))}
          </div>
        ) : showEmpty ? (
          <div className="flex h-full min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 px-6 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800/80">
              <svg
                className="h-6 w-6 text-zinc-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M7 4h10M7 4v16M7 20h10M11 9h6M11 13h6"
                />
              </svg>
            </div>
            <p className="text-sm font-medium text-zinc-400">No storyboard yet</p>
            <p className="mt-1 max-w-xs text-xs text-zinc-600">
              Press Generate Video to call the storyboard API and preview scenes
              here.
            </p>
          </div>
        ) : error && scenes.length === 0 ? (
          <div className="flex h-full min-h-[160px] items-center justify-center text-center text-sm text-zinc-500">
            Storyboard unavailable — use Retry above or generate again.
          </div>
        ) : (
          <div className="grid gap-3">
            {scenes.map((scene, index) => (
              <StoryboardCard
                key={scene.id}
                scene={scene}
                sceneNumber={index + 1}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
