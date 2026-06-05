"use client";

import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { cn } from "@/lib/cn";
import { LanguageSelector } from "@/components/editor/LanguageSelector";
import { EditorThemeSelector } from "@/components/editor/EditorThemeSelector";

type EditorToolbarProps = {
  language: EditorLanguageId;
  theme: EditorThemeId;
  onLanguageChange: (language: EditorLanguageId) => void;
  onThemeChange: (theme: EditorThemeId) => void;
  className?: string;
};

export function EditorToolbar({
  language,
  theme,
  onLanguageChange,
  onThemeChange,
  className,
}: EditorToolbarProps) {
  return (
    <div
      className={cn("grid gap-4 sm:grid-cols-2", className)}
      role="toolbar"
      aria-label="Editor settings"
    >
      <LanguageSelector value={language} onChange={onLanguageChange} />
      <EditorThemeSelector value={theme} onChange={onThemeChange} />
    </div>
  );
}
