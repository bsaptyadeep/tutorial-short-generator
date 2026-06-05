"use client";

import { cn } from "@/lib/cn";

type VideoPreviewPlaceholderProps = {
  title: string;
  languageLabel: string;
  lineCount: number;
  className?: string;
};

export function VideoPreviewPlaceholder({
  title,
  languageLabel,
  lineCount,
  className,
}: VideoPreviewPlaceholderProps) {
  const displayTitle = title.trim() || "Untitled Short";

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-base font-semibold text-white">Video preview</h2>
        <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-400">
          9:16
        </span>
      </div>

      <div className="relative mx-auto w-full max-w-[220px] sm:max-w-none">
        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl border border-zinc-700/60 bg-gradient-to-b from-zinc-900 to-zinc-950 shadow-2xl shadow-black/40">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-violet-500/10 via-transparent to-transparent" />

          <div className="relative flex h-full flex-col p-4">
            <div className="mb-3 flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-red-500/90" />
              <div className="h-2 w-2 rounded-full bg-amber-500/90" />
              <div className="h-2 w-2 rounded-full bg-emerald-500/90" />
            </div>

            <p className="line-clamp-2 text-xs font-semibold leading-snug text-white">
              {displayTitle}
            </p>

            <div className="mt-3 flex-1 overflow-hidden rounded-lg border border-zinc-800/80 bg-zinc-950/80 p-2.5 font-mono text-[10px] leading-relaxed text-emerald-400/90">
              <div className="space-y-1 opacity-80">
                <p className="text-zinc-600">// {languageLabel}</p>
                <p>
                  <span className="text-violet-400">function</span>{" "}
                  <span className="text-sky-300">explain</span>
                  <span className="text-zinc-500">()</span> {"{"}
                </p>
                <p className="pl-2 text-zinc-400">
                  return <span className="text-amber-300/90">&quot;…&quot;</span>;
                </p>
                <p>{"}"}</p>
              </div>
            </div>

            <div className="mt-auto pt-3">
              <div className="h-1 overflow-hidden rounded-full bg-zinc-800">
                <div className="h-full w-1/3 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500" />
              </div>
              <p className="mt-2 text-center text-[10px] text-zinc-600">
                Preview updates after generation
              </p>
            </div>
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-600">
            Lines
          </dt>
          <dd className="text-sm font-medium text-zinc-200">{lineCount}</dd>
        </div>
        <div className="rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-600">
            Format
          </dt>
          <dd className="text-sm font-medium text-zinc-200">Short</dd>
        </div>
        <div className="rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-600">
            Lang
          </dt>
          <dd className="truncate text-sm font-medium text-zinc-200">
            {languageLabel}
          </dd>
        </div>
      </dl>
    </div>
  );
}
