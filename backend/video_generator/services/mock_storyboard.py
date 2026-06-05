"""Deterministic mock storyboard generator (parity with @tutorial-generator/shared)."""

from __future__ import annotations

import re
import uuid
from dataclasses import dataclass
from typing import Any, Literal

CodeLanguageId = Literal["javascript", "python", "cpp"]

FPS = 30
TRANSITION_FRAMES = 12

LANGUAGE_LABELS: dict[CodeLanguageId, str] = {
    "javascript": "JavaScript",
    "python": "Python",
    "cpp": "C++",
}

def hook_headline(name: str, seconds: int) -> str:
    return f"{name} — explained in {seconds} seconds"


HOOK_COPY: dict[CodeLanguageId, dict[str, Any]] = {
    "javascript": {
        "headline": hook_headline,
        "subtext": "We'll walk through the logic line by line.",
    },
    "python": {
        "headline": lambda name, seconds: f"Python: {name} breakdown",
        "subtext": "Readable, practical, Shorts-ready.",
    },
    "cpp": {
        "headline": lambda name, seconds: f"C++ {name} walkthrough",
        "subtext": "Memory, control flow, and what each line does.",
    },
}

SUBJECT_PATTERNS: dict[CodeLanguageId, list[re.Pattern[str]]] = {
    "javascript": [
        re.compile(r"function\s+(\w+)"),
        re.compile(r"const\s+(\w+)\s*="),
        re.compile(r"class\s+(\w+)"),
    ],
    "python": [
        re.compile(r"def\s+(\w+)"),
        re.compile(r"class\s+(\w+)"),
    ],
    "cpp": [
        re.compile(r"(?:int|void|auto|bool)\s+(\w+)\s*\("),
        re.compile(r"class\s+(\w+)"),
        re.compile(r"struct\s+(\w+)"),
    ],
}


@dataclass
class LineChunk:
    line_start: int
    line_end: int
    lines: list[str]


def create_scene_id(prefix: str = "scene") -> str:
    return f"{prefix}_{uuid.uuid4()}"


def fade_transition() -> dict[str, Any]:
    return {
        "transition": {
            "kind": "fade",
            "durationInFrames": TRANSITION_FRAMES,
        }
    }


def detect_subject_name(code: str, language: CodeLanguageId) -> str:
    for pattern in SUBJECT_PATTERNS[language]:
        match = pattern.search(code)
        if match:
            return match.group(1)
    return "this snippet"


def chunk_code_lines(
    code: str,
    max_lines_per_highlight: int = 4,
    max_highlights: int = 4,
) -> list[LineChunk]:
    raw_lines = code.split("\n")
    chunks: list[LineChunk] = []
    i = 0

    while i < len(raw_lines) and len(chunks) < max_highlights:
        while i < len(raw_lines) and raw_lines[i].strip() == "":
            i += 1
        if i >= len(raw_lines):
            break

        start_index = i
        lines: list[str] = []

        while (
            i < len(raw_lines)
            and len(lines) < max_lines_per_highlight
            and (len(lines) == 0 or raw_lines[i].strip() != "")
        ):
            lines.append(raw_lines[i])
            i += 1

        if lines:
            chunks.append(
                LineChunk(
                    line_start=start_index + 1,
                    line_end=start_index + len(lines),
                    lines=lines,
                )
            )

    if not chunks and code.strip():
        chunks.append(
            LineChunk(line_start=1, line_end=len(raw_lines), lines=raw_lines)
        )

    return chunks


def build_explanation_text(
    chunk: LineChunk,
    language: CodeLanguageId,
    index: int,
    total: int,
) -> str:
    joined = " ".join(chunk.lines).lower()
    lang = LANGUAGE_LABELS[language]

    if re.search(r"\b(class|struct)\b", joined):
        return (
            f"This block defines a type in {lang}. Focus on fields, "
            "constructors, and how instances are used."
        )
    if re.search(r"\b(function|def|fn)\b", joined) or re.search(r"\)\s*\{", joined):
        return (
            "Here we define a callable unit. Trace the parameters first, "
            "then follow the return path."
        )
    if re.search(r"\breturn\b", joined):
        return (
            "The return value is produced on these lines — pause and verify "
            "what gets passed back to the caller."
        )
    if re.search(r"\b(if|else|elif|switch|case)\b", joined):
        return (
            "Conditional logic branches execution. Walk through each branch "
            "with a concrete example input."
        )
    if re.search(r"\b(for|while|foreach|loop)\b", joined):
        return (
            "This loop controls repetition. Count how many iterations run "
            "and what changes each pass."
        )
    if re.search(r"#include|import |using ", joined):
        return "Dependencies are pulled in here. They enable the APIs used later in the file."
    if index == total - 1:
        return (
            "Final segment ties the snippet together — recap inputs, output, "
            "and one real-world use case."
        )
    if index == 0:
        return (
            "Opening section sets up the problem. Name inputs, expected output, "
            "and why this approach fits."
        )
    return (
        f"Lines {chunk.line_start}–{chunk.line_end}: read slowly, relate each "
        "statement to the previous beat."
    )


def build_highlight_narration(chunk: LineChunk) -> str:
    first = next((line.strip() for line in chunk.lines if line.strip()), "")
    preview = first if len(first) <= 52 else first[:52].rstrip() + "…"
    if preview:
        return f"Watch lines {chunk.line_start}–{chunk.line_end}: {preview}"
    return f"Lines {chunk.line_start}–{chunk.line_end}"


def generate_mock_storyboard(
    code: str,
    language: CodeLanguageId,
    *,
    subject_name: str | None = None,
    max_highlights: int | None = None,
    max_lines_per_highlight: int = 4,
) -> list[dict[str, Any]]:
    from video_generator.services.duration_planner import (
        compute_target_duration_seconds,
        recommended_max_highlights,
    )
    from video_generator.services.scene_builder import apply_timeline_layout

    subject = subject_name or detect_subject_name(code, language)
    hook_copy = HOOK_COPY[language]
    target_seconds = compute_target_duration_seconds(code)
    highlight_cap = max_highlights if max_highlights is not None else recommended_max_highlights(code)
    chunks = chunk_code_lines(code, max_lines_per_highlight, highlight_cap)

    scenes: list[dict[str, Any]] = [
        {
            "id": create_scene_id("hook"),
            "type": "hook",
            "label": "Hook",
            "headline": hook_copy["headline"](subject, target_seconds),
            "subtext": hook_copy["subtext"],
        }
    ]

    for index, chunk in enumerate(chunks):
        scenes.append(
            {
                "id": create_scene_id("highlight"),
                "type": "codeHighlight",
                "label": f"Code highlight {index + 1}",
                "lineStart": chunk.line_start,
                "lineEnd": chunk.line_end,
                "focusLine": chunk.line_start,
                "scrollToFocus": True,
                "narration": build_highlight_narration(chunk),
            }
        )
        scenes.append(
            {
                "id": create_scene_id("explain"),
                "type": "explanation",
                "label": f"Explanation {index + 1}",
                "text": build_explanation_text(chunk, language, index, len(chunks)),
                "lineStart": chunk.line_start,
                "lineEnd": chunk.line_end,
            }
        )

    if not chunks:
        scenes.append(
            {
                "id": create_scene_id("explain"),
                "type": "explanation",
                "label": "Explanation",
                "text": (
                    f"Paste {LANGUAGE_LABELS[language]} code to generate highlights. "
                    "This beat would explain your approach and expected output."
                ),
            }
        )

    return apply_timeline_layout(scenes, code=code)
