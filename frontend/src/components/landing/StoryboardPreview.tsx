"use client";

import type { Scene } from "@tutorial-generator/shared";
import { StoryboardPanel } from "@/components/storyboard/StoryboardPanel";
import { cn } from "@/lib/cn";

type StoryboardPreviewProps = {
  scenes: Scene[];
  isLoading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  hasGenerated?: boolean;
  className?: string;
};

export function StoryboardPreview({
  scenes,
  isLoading,
  error,
  onRetry,
  hasGenerated,
  className,
}: StoryboardPreviewProps) {
  return (
    <StoryboardPanel
      scenes={scenes}
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      hasGenerated={hasGenerated}
      className={className}
    />
  );
}
