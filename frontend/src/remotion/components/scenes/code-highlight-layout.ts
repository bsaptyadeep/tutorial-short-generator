/** Layout for code highlight scenes on 1080×1920 Shorts. */
export const CODE_HIGHLIGHT_LAYOUT = {
  width: 1080,
  height: 1920,
  paddingX: 48,
  paddingTop: 56,
  narrationFontSize: 30,
  codeFontSize: 26,
  lineHeight: 1.55,
  lineNumberWidth: 44,
  panelRadius: 18,
  /** Lines of context above/below the highlighted range. */
  contextLines: 2,
  maxVisibleLines: 14,
  zoomEndScale: 1.14,
} as const;
