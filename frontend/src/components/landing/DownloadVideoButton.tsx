"use client";

import { GenerationStatus } from "@/components/ui/GenerationStatus";
import { cn } from "@/lib/cn";

export type DownloadVideoButtonProps = {
  onClick?: () => void;
  onRetry?: () => void;
  disabled?: boolean;
  isRendering?: boolean;
  progress?: number;
  stage?: string;
  isCompleted?: boolean;
  error?: string | null;
  variant?: "default" | "compact";
  className?: string;
};

function DownloadIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2}
      aria-hidden
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
      />
    </svg>
  );
}

export function DownloadVideoButton({
  onClick,
  onRetry,
  disabled = false,
  isRendering = false,
  progress = 0,
  stage = "",
  isCompleted = false,
  error = null,
  variant = "default",
  className,
}: DownloadVideoButtonProps) {
  const isCompact = variant === "compact";

  const progressLabel =
    isRendering && progress > 0
      ? `${Math.round(progress * 100)}%`
      : isRendering
        ? stage || "Rendering…"
        : isCompleted
          ? ".mp4 again"
          : ".mp4";

  const ariaLabel = isRendering
    ? `Rendering MP4, ${progressLabel}`
    : isCompleted
      ? "Download MP4 again"
      : "Download MP4";

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {error && !isCompact ? (
        <GenerationStatus error={error} onRetry={onRetry} />
      ) : null}

      <button
        type="button"
        onClick={onClick}
        disabled={disabled || isRendering}
        aria-label={ariaLabel}
        title={isRendering ? `Rendering… ${progressLabel}` : "Download as MP4"}
        className={cn(
          "inline-flex items-center justify-center gap-1.5 font-semibold transition-all",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
          "disabled:cursor-not-allowed disabled:opacity-50",
          isCompact
            ? cn(
                "rounded-md border border-zinc-700 bg-zinc-800/80 px-2.5 py-1 text-xs text-zinc-200",
                "hover:border-zinc-600 hover:bg-zinc-800",
              )
            : cn(
                "w-full rounded-xl border border-zinc-700 bg-zinc-900 px-6 py-3.5 text-sm text-zinc-100 sm:w-auto sm:min-w-[200px]",
                "hover:border-zinc-600 hover:bg-zinc-800",
              ),
        )}
      >
        {isRendering ? (
          <>
            <span
              className={cn(
                "animate-spin rounded-full border-2 border-zinc-500 border-t-zinc-200",
                isCompact ? "h-3 w-3" : "h-4 w-4",
              )}
              aria-hidden
            />
            {isCompact ? (
              <span className="tabular-nums">{progressLabel}</span>
            ) : (
              <>
                Rendering…{" "}
                {progress > 0 ? (
                  <span className="tabular-nums">{Math.round(progress * 100)}%</span>
                ) : stage ? (
                  <span className="font-normal text-zinc-400">({stage})</span>
                ) : null}
              </>
            )}
          </>
        ) : (
          <>
            <DownloadIcon className={isCompact ? "h-3.5 w-3.5" : "h-5 w-5"} />
            {isCompact ? (
              <span>
                <span className="sr-only">Download </span>
                {progressLabel}
              </span>
            ) : (
              <>
                Download <span className="font-mono text-zinc-400">.mp4</span>
                {isCompleted ? " again" : null}
              </>
            )}
          </>
        )}
      </button>

      {error && isCompact ? (
        <p className="text-xs text-red-400" role="alert">
          {error}
          {onRetry ? (
            <>
              {" "}
              <button
                type="button"
                onClick={onRetry}
                className="underline hover:text-red-300"
              >
                Retry
              </button>
            </>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}
