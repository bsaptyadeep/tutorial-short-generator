"use client";

import { Player } from "@remotion/player";
import { useMemo } from "react";
import type { AudioTrack, Scene, VideoCompositionProps } from "@tutorial-generator/shared";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { CodeShortVideo } from "@/remotion/compositions/CodeShortVideo";
import { buildCompositionInput } from "@/remotion/lib/build-composition-input";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type RemotionPreviewPlayerProps = {
  code: string;
  language: EditorLanguageId;
  theme: EditorThemeId;
  title: string;
  scenes: Scene[];
  audioTracks?: AudioTrack[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasGenerated?: boolean;
  downloadAction?: ReactNode;
  className?: string;
};

export function RemotionPreviewPlayer({
  code,
  language,
  theme,
  title,
  scenes,
  audioTracks = [],
  isLoading = false,
  error = null,
  onRetry,
  hasGenerated = false,
  downloadAction,
  className,
}: RemotionPreviewPlayerProps) {
  const preview = useMemo(
    () =>
      buildCompositionInput({
        code,
        language,
        theme,
        title,
        scenes,
        audioTracks,
      }),
    [code, language, theme, title, scenes, audioTracks],
  );

  const hasScenes = scenes.length > 0 && !isLoading;
  const hasAudio = audioTracks.length > 0;

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:p-5",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-white">Video preview</h2>
          <p className="mt-0.5 text-xs text-zinc-500">
            {hasGenerated
              ? "Remotion player · synced with storyboard"
              : "Generate to load the preview"}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hasGenerated && downloadAction ? downloadAction : null}
          <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-400">
            9:16 · MP4
          </span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-[280px] overflow-hidden rounded-xl border border-zinc-700/60 bg-black shadow-2xl shadow-black/50 sm:max-w-none">
        {isLoading ? (
          <div
            className="flex aspect-[9/16] flex-col items-center justify-center gap-3 bg-zinc-950 px-6"
            style={{ aspectRatio: `${preview.width} / ${preview.height}` }}
            role="status"
            aria-live="polite"
          >
            <span
              className="h-8 w-8 animate-spin rounded-full border-2 border-zinc-600 border-t-violet-400"
              aria-hidden
            />
            <p className="text-center text-sm text-zinc-400">
              Building preview &amp; voiceover…
            </p>
          </div>
        ) : hasScenes ? (
          <Player
            key={`${scenes.map((s) => s.id).join("-")}-${audioTracks.map((t) => t.id).join("-")}`}
            component={CodeShortVideo}
            inputProps={
              preview.props as unknown as Record<string, unknown>
            }
            durationInFrames={Math.max(1, preview.durationInFrames)}
            fps={preview.fps}
            compositionWidth={preview.width}
            compositionHeight={preview.height}
            style={{
              width: "100%",
              aspectRatio: `${preview.width} / ${preview.height}`,
            }}
            controls
            loop
            initiallyMuted={!hasAudio}
            acknowledgeRemotionLicense
          />
        ) : (
          <div
            className="flex aspect-[9/16] flex-col items-center justify-center gap-2 px-6 text-center"
            style={{ aspectRatio: `${preview.width} / ${preview.height}` }}
          >
            <p className="text-sm text-zinc-500">
              {error
                ? "Preview unavailable"
                : "Generate video to preview your Short"}
            </p>
            {error && onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="rounded-md border border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-900"
              >
                Retry
              </button>
            ) : null}
          </div>
        )}
      </div>

      <dl className="grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-600">
            Scenes
          </dt>
          <dd className="text-sm font-medium tabular-nums text-zinc-200">
            {isLoading ? "…" : scenes.length}
          </dd>
        </div>
        <div className="rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-600">
            Duration
          </dt>
          <dd className="text-sm font-medium tabular-nums text-zinc-200">
            {isLoading ? "…" : `${Math.ceil(preview.durationInFrames / preview.fps)}s`}
          </dd>
        </div>
        <div className="rounded-lg border border-zinc-800/60 bg-zinc-950/50 px-2 py-2">
          <dt className="text-[10px] uppercase tracking-wide text-zinc-600">
            FPS
          </dt>
          <dd className="text-sm font-medium tabular-nums text-zinc-200">
            {preview.fps}
          </dd>
        </div>
      </dl>
    </div>
  );
}
