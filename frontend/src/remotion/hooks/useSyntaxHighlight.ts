import { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import type { CodeLanguageId } from "@tutorial-generator/shared";
import {
  highlightCodeToLines,
  type TokenLine,
} from "@/remotion/lib/shiki-highlighter";

export function useSyntaxHighlight(
  code: string,
  language: CodeLanguageId,
  editorTheme: "vs-dark" | "vs-light" | "hc-black",
): TokenLine[] | null {
  const [lines, setLines] = useState<TokenLine[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    const handle = delayRender("Syntax highlighting");

    highlightCodeToLines(code, language, editorTheme)
      .then((result) => {
        if (!cancelled) setLines(result);
      })
      .catch(() => {
        if (!cancelled) {
          setLines(
            code.split("\n").map((line) => [
              { content: line || " ", color: "#d4d4d4" },
            ]),
          );
        }
      })
      .finally(() => {
        continueRender(handle);
      });

    return () => {
      cancelled = true;
    };
  }, [code, language, editorTheme]);

  return lines;
}
