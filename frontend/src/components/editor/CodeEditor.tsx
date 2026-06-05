"use client";

import Editor, { useMonaco } from "@monaco-editor/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { editor } from "monaco-editor";
import type { EditorLanguageId, EditorThemeId } from "@/lib/editor/constants";
import { cn } from "@/lib/cn";
import { FieldLabel } from "@/components/ui/FieldLabel";

const MIN_EDITOR_HEIGHT = 280;

const LOADING_SHELL_CLASS: Record<EditorThemeId, string> = {
  "vs-dark": "border-zinc-800 bg-[#1e1e1e] text-zinc-500",
  "vs-light": "border-zinc-300 bg-[#ffffff] text-zinc-600",
  "hc-black": "border-zinc-800 bg-[#000000] text-zinc-400",
};

type CodeEditorProps = {
  value: string;
  language: EditorLanguageId;
  theme: EditorThemeId;
  onChange: (code: string) => void;
  className?: string;
  label?: string;
};

function EditorLoadingShell({ theme }: { theme: EditorThemeId }) {
  return (
    <div
      className={cn(
        "flex h-full min-h-[280px] items-center justify-center rounded-lg border text-sm",
        LOADING_SHELL_CLASS[theme],
      )}
    >
      Loading editor…
    </div>
  );
}

export function CodeEditor({
  value,
  language,
  theme,
  onChange,
  className,
  label = "Source code",
}: CodeEditorProps) {
  const monaco = useMonaco();
  const containerRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null);
  const [height, setHeight] = useState(MIN_EDITOR_HEIGHT);

  useEffect(() => {
    if (monaco) {
      monaco.editor.setTheme(theme);
    }
  }, [monaco, theme]);

  const editorOptions = useMemo<editor.IStandaloneEditorConstructionOptions>(
    () => ({
      minimap: { enabled: false },
      fontSize: 14,
      lineHeight: 22,
      padding: { top: 16, bottom: 16 },
      scrollBeyondLastLine: false,
      wordWrap: "on",
      renderLineHighlight: "line",
      bracketPairColorization: { enabled: true },
      smoothScrolling: true,
      cursorBlinking: "smooth",
      tabSize: 2,
      automaticLayout: true,
    }),
    [],
  );

  const updateHeight = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const next = Math.max(MIN_EDITOR_HEIGHT, Math.floor(el.clientHeight));
    setHeight((prev) => (prev === next ? prev : next));
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    updateHeight();
    const observer = new ResizeObserver(() => updateHeight());
    observer.observe(el);
    return () => observer.disconnect();
  }, [updateHeight]);

  const handleMount = useCallback(
    (instance: editor.IStandaloneCodeEditor) => {
      editorRef.current = instance;
      updateHeight();
      requestAnimationFrame(() => instance.layout());
    },
    [updateHeight],
  );

  useEffect(() => {
    editorRef.current?.layout();
  }, [height, theme, language]);

  const borderClass =
    theme === "vs-light"
      ? "border-zinc-300/80 ring-zinc-200/50"
      : "border-zinc-700/80 ring-black/20";

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col gap-2", className)}>
      <FieldLabel>{label}</FieldLabel>
      <div
        ref={containerRef}
        data-editor-theme={theme}
        className={cn(
          "relative min-h-[280px] flex-1 overflow-hidden rounded-lg border ring-1",
          borderClass,
        )}
      >
        <Editor
          height={height}
          language={language}
          value={value}
          theme={theme}
          onChange={(v) => onChange(v ?? "")}
          onMount={handleMount}
          options={editorOptions}
          loading={<EditorLoadingShell theme={theme} />}
        />
      </div>
    </div>
  );
}
