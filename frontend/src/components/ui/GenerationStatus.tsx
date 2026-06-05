"use client";

import { cn } from "@/lib/cn";

type GenerationStatusProps = {
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
};

export function GenerationStatus({
  isLoading = false,
  error = null,
  onRetry,
  className,
  compact = false,
}: GenerationStatusProps) {
  if (!isLoading && !error) return null;

  if (isLoading) {
    return (
      <div
        className={cn(
          "flex items-center gap-2 rounded-lg border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-sm text-violet-200",
          className,
        )}
        role="status"
        aria-live="polite"
      >
        <span
          className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-violet-300/30 border-t-violet-200"
          aria-hidden
        />
        Generating storyboard…
      </div>
    );
  }

  return (
    <div
      className={cn(
        "rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2.5",
        compact ? "text-xs" : "text-sm",
        className,
      )}
      role="alert"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-red-200">{error}</p>
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="shrink-0 rounded-md border border-red-400/40 bg-red-500/20 px-3 py-1.5 text-xs font-semibold text-red-100 transition-colors hover:bg-red-500/30"
          >
            Retry
          </button>
        ) : null}
      </div>
    </div>
  );
}
