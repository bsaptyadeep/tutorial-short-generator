import { DEFAULT_VIDEO_FORMAT, projectId } from "./base";
import { createSceneId } from "./scenes";
import type { VideoProject } from "./video-project";
import { VIDEO_PROJECT_VERSION } from "./base";

/** Reference project for Remotion preview and API contract tests. */
export const EXAMPLE_VIDEO_PROJECT: VideoProject = {
  version: VIDEO_PROJECT_VERSION,
  id: projectId("example-project"),
  format: DEFAULT_VIDEO_FORMAT,
  source: {
    language: "javascript",
    code: `function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}`,
    filename: "fib.ts",
  },
  style: {
    editorTheme: "vs-dark",
    fontSize: 28,
    showLineNumbers: true,
    accentColor: "#8b5cf6",
  },
  scenes: [
    {
      id: createSceneId("hook"),
      type: "hook",
      startFrame: 0,
      durationInFrames: 90,
      label: "Hook",
      headline: "Fibonacci in 60 seconds",
      subtext: "Recursive vs iterative — quick walkthrough",
      transitionOut: {
        transition: { kind: "fade", durationInFrames: 15 },
      },
    },
    {
      id: createSceneId("code"),
      type: "codeHighlight",
      startFrame: 75,
      durationInFrames: 150,
      label: "Base case",
      lineStart: 1,
      lineEnd: 3,
      focusLine: 2,
      scrollToFocus: true,
      narration: "Stop when n is 0 or 1",
      transitionIn: {
        transition: { kind: "fade", durationInFrames: 15 },
      },
    },
    {
      id: createSceneId("caption"),
      type: "caption",
      startFrame: 210,
      durationInFrames: 90,
      label: "Recap",
      text: "Each call splits into two smaller calls until the base case.",
      position: "bottom",
      maxWidthPercent: 90,
    },
  ],
  metadata: {
    title: "Fibonacci explained — YouTube Short",
    tags: ["javascript", "algorithms", "shorts"],
  },
};
