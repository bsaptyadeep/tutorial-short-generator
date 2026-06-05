"use client";

import { useCallback, useState } from "react";
import {
  DEFAULT_EDITOR_CODE,
  DEFAULT_EDITOR_LANGUAGE,
  DEFAULT_EDITOR_THEME,
  type EditorLanguageId,
  type EditorThemeId,
} from "@/lib/editor/constants";

export type EditorState = {
  code: string;
  language: EditorLanguageId;
  theme: EditorThemeId;
};

export type UseEditorStateReturn = EditorState & {
  setCode: (code: string) => void;
  setLanguage: (language: EditorLanguageId) => void;
  setTheme: (theme: EditorThemeId) => void;
  handleLanguageChange: (language: EditorLanguageId) => void;
};

export function useEditorState(
  initial?: Partial<EditorState>,
): UseEditorStateReturn {
  const initialLanguage = initial?.language ?? DEFAULT_EDITOR_LANGUAGE;

  const [code, setCode] = useState(
    initial?.code ?? DEFAULT_EDITOR_CODE[initialLanguage],
  );
  const [language, setLanguage] = useState<EditorLanguageId>(initialLanguage);
  const [theme, setTheme] = useState<EditorThemeId>(
    initial?.theme ?? DEFAULT_EDITOR_THEME,
  );

  const handleLanguageChange = useCallback((next: EditorLanguageId) => {
    setLanguage(next);
    setCode(DEFAULT_EDITOR_CODE[next]);
  }, []);

  return {
    code,
    language,
    theme,
    setCode,
    setLanguage,
    setTheme,
    handleLanguageChange,
  };
}
