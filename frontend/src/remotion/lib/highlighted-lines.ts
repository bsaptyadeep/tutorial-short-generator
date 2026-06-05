import { CODE_HIGHLIGHT_LAYOUT } from "@/remotion/components/scenes/code-highlight-layout";

export function normalizeHighlightedLines(highlightedLines: number[]): {
  start: number;
  end: number;
  focus: number;
  set: Set<number>;
} {
  if (highlightedLines.length === 0) {
    return { start: 1, end: 1, focus: 1, set: new Set([1]) };
  }

  const sorted = [...highlightedLines].sort((a, b) => a - b);
  const start = sorted[0]!;
  const end = sorted[sorted.length - 1]!;
  const focus = sorted[Math.floor(sorted.length / 2)]!;

  return { start, end, focus, set: new Set(sorted) };
}

/** Visible window with context lines, clamped to file bounds. */
export function getVisibleLineRange(
  totalLines: number,
  highlightStart: number,
  highlightEnd: number,
): { from: number; to: number } {
  const context = CODE_HIGHLIGHT_LAYOUT.contextLines;
  const maxVisible = CODE_HIGHLIGHT_LAYOUT.maxVisibleLines;

  let from = Math.max(1, highlightStart - context);
  let to = Math.min(totalLines, highlightEnd + context);

  if (to - from + 1 > maxVisible) {
    const focusCenter = Math.floor((highlightStart + highlightEnd) / 2);
    from = Math.max(1, focusCenter - Math.floor(maxVisible / 2));
    to = Math.min(totalLines, from + maxVisible - 1);
    from = Math.max(1, to - maxVisible + 1);
  }

  return { from, to };
}
