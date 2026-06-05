import type { Scene } from "@tutorial-generator/shared";

export const SCENE_TYPE_LABELS: Record<Scene["type"], string> = {
  hook: "Hook",
  explanation: "Explanation",
  codeHighlight: "Code highlight",
  caption: "Caption",
};

export const SCENE_TYPE_STYLES: Record<
  Scene["type"],
  { badge: string; accent: string; icon: string }
> = {
  hook: {
    badge: "bg-violet-500/15 text-violet-300 ring-violet-500/25",
    accent: "border-l-violet-500",
    icon: "text-violet-400",
  },
  explanation: {
    badge: "bg-sky-500/15 text-sky-300 ring-sky-500/25",
    accent: "border-l-sky-500",
    icon: "text-sky-400",
  },
  codeHighlight: {
    badge: "bg-emerald-500/15 text-emerald-300 ring-emerald-500/25",
    accent: "border-l-emerald-500",
    icon: "text-emerald-400",
  },
  caption: {
    badge: "bg-amber-500/15 text-amber-300 ring-amber-500/25",
    accent: "border-l-amber-500",
    icon: "text-amber-400",
  },
};
