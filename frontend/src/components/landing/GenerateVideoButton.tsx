"use client";

import type { ReactNode } from "react";
import { GenerationStatus } from "@/components/ui/GenerationStatus";
import { cn } from "@/lib/cn";

type GenerateVideoButtonProps = {
  onClick?: () => void;
  onRetry?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
  error?: string | null;
  actions?: ReactNode;
  className?: string;
};

export function GenerateVideoButton({
  onClick,
  onRetry,
  disabled = false,
  isLoading = false,
  error = null,
  actions,
  className,
}: GenerateVideoButtonProps) {
  return (
    <div
      className={cn(
        "border-t border-zinc-800/80 bg-zinc-950/90 px-4 py-4 backdrop-blur-md sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="mx-auto flex max-w-7xl flex-col gap-3">
        {error ? (
          <GenerationStatus error={error} onRetry={onRetry} />
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="hidden text-sm text-zinc-500 sm:block">
            {isLoading
              ? "Calling storyboard API…"
              : "Builds storyboard scenes, then download renders an MP4."}
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch sm:justify-end">
            {actions}
          <button
            type="button"
            onClick={onClick}
            disabled={disabled || isLoading}
            className={cn(
              "inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold text-white shadow-lg transition-all sm:w-auto sm:min-w-[220px]",
              "bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500",
              "shadow-violet-500/25 hover:shadow-violet-500/40",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
              "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
            )}
          >
            {isLoading ? (
              <>
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                  aria-hidden
                />
                Generating…
              </>
            ) : (
              <>
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                  aria-hidden
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                  />
                </svg>
                Generate Video
              </>
            )}
          </button>
          </div>
        </div>
      </div>
    </div>
  );
}
