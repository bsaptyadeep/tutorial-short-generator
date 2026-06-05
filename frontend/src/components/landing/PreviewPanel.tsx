"use client";

import type { ReactNode } from "react";
import type { AudioTrack, Scene } from "@tutorial-generator/shared";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { RemotionPreviewPlayer } from "@/components/preview/RemotionPreviewPlayer";
import { StoryboardPreview } from "@/components/landing/StoryboardPreview";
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
  downloadAction?: ReactNode;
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
  downloadAction,
  className,
}: PreviewPanelProps) {
  return (
    <div
      className={cn("flex min-h-0 flex-col gap-5 lg:max-h-[calc(100vh-8rem)]", className)}
      aria-label="Preview"
    >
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
        downloadAction={downloadAction}
      />
      <StoryboardPreview
        scenes={scenes}
        isLoading={isLoading}
        error={error}
        onRetry={onRetry}
        hasGenerated={hasGenerated}
        className="min-h-[280px] flex-1 lg:min-h-0"
      />
    </div>
  );
}
