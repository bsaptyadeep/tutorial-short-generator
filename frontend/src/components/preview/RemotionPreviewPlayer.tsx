"use client";

import { Player } from "@remotion/player";
import { useMemo, type ReactNode } from "react";
import type { AudioTrack, Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { CodeShortVideo } from "@/remotion/compositions/CodeShortVideo";
import { buildCompositionInput } from "@/remotion/lib/build-composition-input";
import { PhoneMockup } from "@/components/preview/PhoneMockup";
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
  className?: string;
};

function PreviewPlaceholder({
  children,
  aspectWidth,
  aspectHeight,
}: {
  children: ReactNode;
  aspectWidth: number;
  aspectHeight: number;
}) {
  return (
    <div
      className="flex aspect-[9/16] w-full flex-col items-center justify-center bg-zinc-950 px-5 text-center"
      style={{ aspectRatio: `${aspectWidth} / ${aspectHeight}` }}
    >
      {children}
    </div>
  );
}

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
  const durationSec = Math.ceil(preview.durationInFrames / preview.fps);

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <PhoneMockup>
        {isLoading ? (
          <PreviewPlaceholder aspectWidth={preview.width} aspectHeight={preview.height}>
            <span
              className="h-7 w-7 animate-spin rounded-full border-2 border-zinc-700 border-t-violet-400"
              aria-hidden
            />
            <p className="mt-3 text-xs text-zinc-500" role="status" aria-live="polite">
              Building preview…
            </p>
          </PreviewPlaceholder>
        ) : hasScenes ? (
          <Player
            key={`${scenes.map((s) => s.id).join("-")}-${audioTracks.map((t) => t.id).join("-")}`}
            component={CodeShortVideo}
            inputProps={preview.props as unknown as Record<string, unknown>}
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
          <PreviewPlaceholder aspectWidth={preview.width} aspectHeight={preview.height}>
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-900 ring-1 ring-zinc-800">
              <svg
                className="h-5 w-5 text-zinc-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
                aria-hidden
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
            </div>
            <p className="text-xs text-zinc-500">
              {error ? "Preview unavailable" : "Generate to see your Short"}
            </p>
            {error && onRetry ? (
              <button
                type="button"
                onClick={onRetry}
                className="mt-3 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:bg-zinc-700"
              >
                Retry
              </button>
            ) : null}
          </PreviewPlaceholder>
        )}
      </PhoneMockup>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
        <span className="rounded-full bg-zinc-800/80 px-3 py-1 text-xs font-medium text-zinc-400 ring-1 ring-zinc-700/50">
          9:16
        </span>
        {hasGenerated && !isLoading ? (
          <>
            <span className="rounded-full bg-zinc-800/80 px-3 py-1 text-xs font-medium tabular-nums text-zinc-300 ring-1 ring-zinc-700/50">
              {scenes.length} scenes
            </span>
            <span className="rounded-full bg-zinc-800/80 px-3 py-1 text-xs font-medium tabular-nums text-zinc-300 ring-1 ring-zinc-700/50">
              {durationSec}s
            </span>
          </>
        ) : (
          <span className="text-xs text-zinc-600">
            {isLoading ? "Syncing storyboard…" : "1080 × 1920"}
          </span>
        )}
      </div>
    </div>
  );
}
