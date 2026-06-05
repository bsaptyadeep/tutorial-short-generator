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
        "sticky bottom-0 z-10 border-t border-zinc-800/60 bg-zinc-950/95 px-4 py-3 backdrop-blur-lg sm:px-6 lg:px-8",
        className,
      )}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2">
        {error ? (
          <GenerationStatus error={error} onRetry={onRetry} />
        ) : null}

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end sm:gap-3">
          {actions}
          <button
            type="button"
            onClick={onClick}
            disabled={disabled || isLoading}
            className={cn(
              "inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all sm:w-auto sm:min-w-[200px]",
              "bg-violet-600 hover:bg-violet-500",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/50 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950",
              "disabled:cursor-not-allowed disabled:opacity-50",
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
              "Generate Video"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
