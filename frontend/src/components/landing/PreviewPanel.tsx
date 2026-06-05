"use client";

import type { AudioTrack, Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { RemotionPreviewPlayer } from "@/components/preview/RemotionPreviewPlayer";
import { StoryboardPanel } from "@/components/storyboard/StoryboardPanel";
import { cn } from "@/lib/cn";

type PreviewPanelProps = {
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

export function PreviewPanel({
  code,
  language,
  theme,
  title,
  scenes,
  audioTracks = [],
  isLoading,
  error,
  onRetry,
  hasGenerated,
  className,
}: PreviewPanelProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/30 lg:sticky lg:top-6 lg:max-h-[calc(100vh-7rem)]",
        className,
      )}
      aria-label="Preview and storyboard"
    >
      <div className="shrink-0 border-b border-zinc-800/50 bg-gradient-to-b from-zinc-900/80 to-zinc-950/40 px-5 py-8">
        <RemotionPreviewPlayer
          code={code}
          language={language}
          theme={theme}
          title={title}
          scenes={scenes}
          audioTracks={audioTracks}
          isLoading={isLoading}
          error={error}
          onRetry={onRetry}
          hasGenerated={hasGenerated}
        />
      </div>

      <StoryboardPanel
        scenes={scenes}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        hasGenerated={hasGenerated}
        variant="embedded"
        className="min-h-[220px] flex-1 border-0 bg-transparent shadow-none"
      />
    </section>
  );
}
