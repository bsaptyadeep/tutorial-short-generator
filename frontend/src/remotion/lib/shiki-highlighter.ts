import type { CodeLanguageId } from "@tutorial-generator/shared";
import { createHighlighter, type Highlighter } from "shiki";

export type ColoredToken = {
  content: string;
  color: string;
};

export type TokenLine = ColoredToken[];

const SHIKI_LANG: Record<CodeLanguageId, string> = {
  javascript: "javascript",
  python: "python",
  cpp: "cpp",
};

const SHIKI_THEME: Record<
  "vs-dark" | "vs-light" | "hc-black",
  string
> = {
  "vs-dark": "github-dark",
  "vs-light": "github-light",
  "hc-black": "dark-plus",
};

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighter({
      themes: ["github-dark", "github-light", "dark-plus"],
      langs: ["javascript", "python", "cpp"],
    });
  }
  return highlighterPromise;
}

function tokensToLines(
  tokens: { content: string; color?: string }[][],
  fallbackColor: string,
): TokenLine[] {
  return tokens.map((line) =>
    line.map((token) => ({
      content: token.content,
      color: token.color ?? fallbackColor,
    })),
  );
}

export async function highlightCodeToLines(
  code: string,
  language: CodeLanguageId,
  editorTheme: "vs-dark" | "vs-light" | "hc-black",
): Promise<TokenLine[]> {
  const highlighter = await getHighlighter();
  const shikiLang = SHIKI_LANG[language];
  const shikiTheme = SHIKI_THEME[editorTheme];

  const tokens = highlighter.codeToTokens(code, {
    lang: shikiLang as "javascript" | "python" | "cpp",
    theme: shikiTheme as "github-dark" | "github-light" | "dark-plus",
  });

  const fallback =
    editorTheme === "vs-light" ? "#24292e" : "#d4d4d4";

  const lines = Array.isArray(tokens)
    ? tokens
    : (tokens as { tokens: { content: string; color?: string }[][] }).tokens;

  return tokensToLines(lines, fallback);
}
