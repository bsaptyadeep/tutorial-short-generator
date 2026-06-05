"use client";

import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { cn } from "@/lib/cn";
import { CodeEditor, EditorToolbar } from "@/components/editor";
import { VideoTitleInput } from "@/components/landing/VideoTitleInput";

type EditorPanelProps = {
  code: string;
  language: EditorLanguageId;
  theme: EditorThemeId;
  title: string;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: EditorLanguageId) => void;
  onThemeChange: (theme: EditorThemeId) => void;
  onTitleChange: (title: string) => void;
  className?: string;
};

export function EditorPanel({
  code,
  language,
  theme,
  title,
  onCodeChange,
  onLanguageChange,
  onThemeChange,
  onTitleChange,
  className,
}: EditorPanelProps) {
  return (
    <section
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-2xl border border-zinc-800/60 bg-zinc-900/30",
        className,
      )}
      aria-label="Code editor"
    >
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-zinc-800/50 px-4 py-3 sm:px-5">
        <h2 className="text-sm font-medium text-zinc-300">Source</h2>
        <EditorToolbar
          language={language}
          theme={theme}
          onLanguageChange={onLanguageChange}
          onThemeChange={onThemeChange}
          className="!flex !flex-wrap gap-2 sm:flex-row"
        />
      </div>

      <div className="shrink-0 border-b border-zinc-800/50 px-4 py-3 sm:px-5">
        <VideoTitleInput value={title} onChange={onTitleChange} />
      </div>

      <CodeEditor
        value={code}
        language={language}
        theme={theme}
        onChange={onCodeChange}
        className="min-h-0 flex-1"
      />
    </section>
  );
}
