import { createSceneId, type Scene } from "../scenes";
import type { CodeLanguageId } from "../source";

const FPS = 30;
const TRANSITION_FRAMES = 12;

const LANGUAGE_LABELS: Record<CodeLanguageId, string> = {
  javascript: "JavaScript",
  python: "Python",
  cpp: "C++",
};

const HOOK_COPY: Record<
  CodeLanguageId,
  { headline: (name: string) => string; subtext: string }
> = {
  javascript: {
    headline: (name) => `${name} — explained in 60 seconds`,
    subtext: "We’ll walk through the logic line by line.",
  },
  python: {
    headline: (name) => `Python: ${name} breakdown`,
    subtext: "Readable, practical, Shorts-ready.",
  },
  cpp: {
    headline: (name) => `C++ ${name} walkthrough`,
    subtext: "Memory, control flow, and what each line does.",
  },
};

export interface MockStoryboardInput {
  code: string;
  language: CodeLanguageId;
  /** Override detected symbol name in the hook headline. */
  subjectName?: string;
}

export interface MockStoryboardOptions {
  fps?: number;
  maxHighlights?: number;
  maxLinesPerHighlight?: number;
}

interface LineChunk {
  lineStart: number;
  lineEnd: number;
  lines: string[];
}

function detectSubjectName(code: string, language: CodeLanguageId): string {
  const patterns: Record<CodeLanguageId, RegExp[]> = {
    javascript: [
      /function\s+(\w+)/,
      /const\s+(\w+)\s*=/,
      /class\s+(\w+)/,
    ],
    python: [/def\s+(\w+)/, /class\s+(\w+)/],
    cpp: [
      /(?:int|void|auto|bool)\s+(\w+)\s*\(/,
      /class\s+(\w+)/,
      /struct\s+(\w+)/,
    ],
  };

  for (const pattern of patterns[language]) {
    const match = code.match(pattern);
    if (match?.[1]) return match[1];
  }

  return "this snippet";
}

function chunkCodeLines(
  code: string,
  maxLinesPerHighlight: number,
  maxHighlights: number,
): LineChunk[] {
  const rawLines = code.split("\n");
  const chunks: LineChunk[] = [];
  let i = 0;

  while (i < rawLines.length && chunks.length < maxHighlights) {
    while (i < rawLines.length && rawLines[i]?.trim() === "") i++;
    if (i >= rawLines.length) break;

    const startIndex = i;
    const lines: string[] = [];

    while (
      i < rawLines.length &&
      lines.length < maxLinesPerHighlight &&
      (lines.length === 0 || rawLines[i]?.trim() !== "")
    ) {
      lines.push(rawLines[i] ?? "");
      i++;
    }

    if (lines.length > 0) {
      chunks.push({
        lineStart: startIndex + 1,
        lineEnd: startIndex + lines.length,
        lines,
      });
    }
  }

  if (chunks.length === 0 && code.trim().length > 0) {
    chunks.push({
      lineStart: 1,
      lineEnd: rawLines.length,
      lines: rawLines,
    });
  }

  return chunks;
}

function buildExplanationText(
  chunk: LineChunk,
  language: CodeLanguageId,
  index: number,
  total: number,
): string {
  const joined = chunk.lines.join(" ").toLowerCase();
  const lang = LANGUAGE_LABELS[language];

  if (/\b(class|struct)\b/.test(joined)) {
    return `This block defines a type in ${lang}. Focus on fields, constructors, and how instances are used.`;
  }
  if (/\b(function|def|fn)\b/.test(joined) || /\)\s*\{/.test(joined)) {
    return `Here we define a callable unit. Trace the parameters first, then follow the return path.`;
  }
  if (/\breturn\b/.test(joined)) {
    return `The return value is produced on these lines — pause and verify what gets passed back to the caller.`;
  }
  if (/\b(if|else|elif|switch|case)\b/.test(joined)) {
    return `Conditional logic branches execution. Walk through each branch with a concrete example input.`;
  }
  if (/\b(for|while|foreach|loop)\b/.test(joined)) {
    return `This loop controls repetition. Count how many iterations run and what changes each pass.`;
  }
  if (/#include|import |using /.test(joined)) {
    return `Dependencies are pulled in here. They enable the APIs used later in the file.`;
  }
  if (index === total - 1) {
    return `Final segment ties the snippet together — recap inputs, output, and one real-world use case.`;
  }
  if (index === 0) {
    return `Opening section sets up the problem. Name inputs, expected output, and why this approach fits.`;
  }
  return `Lines ${chunk.lineStart}–${chunk.lineEnd}: read slowly, relate each statement to the previous beat.`;
}

function buildHighlightNarration(chunk: LineChunk): string {
  const first = chunk.lines.find((l) => l.trim().length > 0)?.trim() ?? "";
  const preview =
    first.length > 52 ? `${first.slice(0, 52).trimEnd()}…` : first;
  return preview
    ? `Watch lines ${chunk.lineStart}–${chunk.lineEnd}: ${preview}`
    : `Lines ${chunk.lineStart}–${chunk.lineEnd}`;
}

function fadeTransition() {
  return {
    transition: {
      kind: "fade" as const,
      durationInFrames: TRANSITION_FRAMES,
    },
  };
}

/**
 * Deterministic mock storyboard for MVP demos — no AI.
 * Produces hook → (code-highlight ↔ explanation)* timeline.
 */
export function generateMockStoryboard(
  input: MockStoryboardInput,
  options: MockStoryboardOptions = {},
): Scene[] {
  const fps = options.fps ?? FPS;
  const maxHighlights = options.maxHighlights ?? 4;
  const maxLinesPerHighlight = options.maxLinesPerHighlight ?? 4;

  const subject =
    input.subjectName ?? detectSubjectName(input.code, input.language);
  const hookCopy = HOOK_COPY[input.language];
  const chunks = chunkCodeLines(
    input.code,
    maxLinesPerHighlight,
    maxHighlights,
  );

  const scenes: Scene[] = [];
  let cursor = 0;

  const hookDuration = 3 * fps;
  scenes.push({
    id: createSceneId("hook"),
    type: "hook",
    label: "Hook",
    startFrame: cursor,
    durationInFrames: hookDuration,
    headline: hookCopy.headline(subject),
    subtext: hookCopy.subtext,
    transitionOut: fadeTransition(),
  });
  cursor += hookDuration - TRANSITION_FRAMES;

  chunks.forEach((chunk, index) => {
    const highlightDuration = Math.round(4.5 * fps);
    const explanationDuration = Math.round(3 * fps);
    const isFirst = index === 0;

    scenes.push({
      id: createSceneId("highlight"),
      type: "codeHighlight",
      label: `Code highlight ${index + 1}`,
      startFrame: cursor,
      durationInFrames: highlightDuration,
      lineStart: chunk.lineStart,
      lineEnd: chunk.lineEnd,
      focusLine: chunk.lineStart,
      scrollToFocus: true,
      narration: buildHighlightNarration(chunk),
      transitionIn: isFirst ? fadeTransition() : fadeTransition(),
      transitionOut: fadeTransition(),
    });
    cursor += highlightDuration - TRANSITION_FRAMES;

    scenes.push({
      id: createSceneId("explain"),
      type: "explanation",
      label: `Explanation ${index + 1}`,
      startFrame: cursor,
      durationInFrames: explanationDuration,
      text: buildExplanationText(
        chunk,
        input.language,
        index,
        chunks.length,
      ),
      lineStart: chunk.lineStart,
      lineEnd: chunk.lineEnd,
      transitionIn: fadeTransition(),
      transitionOut:
        index < chunks.length - 1 ? fadeTransition() : undefined,
    });
    cursor += explanationDuration - TRANSITION_FRAMES;
  });

  if (chunks.length === 0) {
    const fallbackDuration = 4 * fps;
    scenes.push({
      id: createSceneId("explain"),
      type: "explanation",
      label: "Explanation",
      startFrame: cursor,
      durationInFrames: fallbackDuration,
      text: `Paste ${LANGUAGE_LABELS[input.language]} code to generate highlights. This beat would explain your approach and expected output.`,
    });
  }

  return scenes;
}

/** Formats frame range as M:SS for storyboard UI. */
export function formatSceneDuration(
  startFrame: number,
  durationInFrames: number,
  fps: number = FPS,
): string {
  const startSec = Math.floor(startFrame / fps);
  const endSec = Math.floor((startFrame + durationInFrames) / fps);
  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };
  return `${fmt(startSec)} – ${fmt(endSec)}`;
}

export interface SceneDisplayContent {
  text: string;
  subtext?: string;
}

/** Primary copy shown in storyboard UI cards. */
export function getSceneDisplayText(scene: Scene): SceneDisplayContent {
  switch (scene.type) {
    case "hook":
      return { text: scene.headline, subtext: scene.subtext };
    case "explanation":
      return { text: scene.text };
    case "codeHighlight": {
      const range = `Lines ${scene.lineStart}–${scene.lineEnd}`;
      return scene.narration
        ? { text: scene.narration, subtext: range }
        : { text: range };
    }
    case "caption":
      return { text: scene.text };
    default: {
      const _exhaustive: never = scene;
      return { text: String(_exhaustive) };
    }
  }
}

/** One-line summary for storyboard list rows. */
export function getSceneSummary(scene: Scene): string {
  const { text, subtext } = getSceneDisplayText(scene);
  return subtext ? `${text} — ${subtext}` : text;
}

/** Wall-clock length of the full timeline in seconds. */
export function getStoryboardDurationSeconds(
  scenes: Scene[],
  fps: number = FPS,
): number {
  if (scenes.length === 0) return 0;
  const lastFrame = Math.max(
    ...scenes.map((s) => s.startFrame + s.durationInFrames),
  );
  return Math.ceil(lastFrame / fps);
}
