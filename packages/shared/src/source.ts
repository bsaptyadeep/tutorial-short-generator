/** Languages aligned with the editor and highlighter pipeline. */
export type CodeLanguageId = "javascript" | "python" | "cpp";

export interface CodeSource {
  language: CodeLanguageId;
  /** Full source text rendered in code scenes. */
  code: string;
  /** Optional display filename shown in the editor chrome. */
  filename?: string;
}

export interface VideoStyle {
  /** Shiki / Monaco theme id for syntax highlighting in renders. */
  editorTheme: "vs-dark" | "vs-light" | "hc-black";
  fontSize: number;
  showLineNumbers: boolean;
  /** Hex or CSS color for accent elements (progress, highlights). */
  accentColor?: string;
}

export interface VideoMetadata {
  title: string;
  description?: string;
  tags?: string[];
}
