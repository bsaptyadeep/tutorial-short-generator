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
        "flex min-h-0 flex-col gap-5 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-4 shadow-xl shadow-black/20 sm:p-5",
        className,
      )}
      aria-label="Code and settings"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-white">Your code</h2>
          <p className="mt-0.5 text-sm text-zinc-500">
            Paste or edit the snippet you want explained.
          </p>
        </div>
      </div>

      <EditorToolbar
        language={language}
        theme={theme}
        onLanguageChange={onLanguageChange}
        onThemeChange={onThemeChange}
      />

      <VideoTitleInput value={title} onChange={onTitleChange} />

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
