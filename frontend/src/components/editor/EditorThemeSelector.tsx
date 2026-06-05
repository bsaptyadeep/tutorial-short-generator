"use client";

import { EDITOR_THEMES, type EditorThemeId } from "@/lib/editor/constants";
import { cn } from "@/lib/cn";
import { FieldLabel } from "@/components/ui/FieldLabel";

type EditorThemeSelectorProps = {
  value: EditorThemeId;
  onChange: (theme: EditorThemeId) => void;
  className?: string;
  id?: string;
};

export function EditorThemeSelector({
  value,
  onChange,
  className,
  id = "editor-theme",
}: EditorThemeSelectorProps) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <FieldLabel htmlFor={id}>Editor theme</FieldLabel>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value as EditorThemeId)}
          className="w-full appearance-none rounded-lg border border-zinc-700/80 bg-zinc-900/90 px-3 py-2.5 pr-10 text-sm text-zinc-100 outline-none transition-colors hover:border-zinc-600 focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
        >
          {EDITOR_THEMES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
          aria-hidden
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </div>
    </div>
  );
}
