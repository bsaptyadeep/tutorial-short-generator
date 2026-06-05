"""Map code size → target Short length (18–60s) and per-scene frame budgets."""

from __future__ import annotations

import re
from typing import Any

FPS = 30
TRANSITION_FRAMES = 12
MIN_DURATION_SECONDS = 18
MAX_DURATION_SECONDS = 60

SCENE_WEIGHT: dict[str, float] = {
    "hook": 1.0,
    "codeHighlight": 1.55,
    "explanation": 1.25,
    "caption": 1.1,
}


def count_code_metrics(code: str) -> dict[str, int]:
    lines = code.splitlines()
    non_empty = [line for line in lines if line.strip()]
    return {
        "total_lines": len(lines),
        "non_empty_lines": len(non_empty),
        "chars": len(code.strip()),
    }


def compute_target_duration_seconds(code: str) -> int:
    """
    Target video length from code complexity.

    Small snippets (~≤8 LOC) → ~18s; large files → up to 60s.
    """
    metrics = count_code_metrics(code)
    loc = metrics["non_empty_lines"]
    chars = metrics["chars"]

    line_score = min(1.0, max(0.0, (loc - 4) / 36))
    char_score = min(1.0, max(0.0, (chars - 80) / 1200))
    score = 0.65 * line_score + 0.35 * char_score

    target = MIN_DURATION_SECONDS + round(
        score * (MAX_DURATION_SECONDS - MIN_DURATION_SECONDS)
    )
    return max(MIN_DURATION_SECONDS, min(MAX_DURATION_SECONDS, target))


def recommended_max_highlights(code: str) -> int:
    """How many codeHighlight+explanation pairs to generate for mock storyboards."""
    loc = count_code_metrics(code)["non_empty_lines"]
    if loc <= 6:
        return 1
    if loc <= 12:
        return 2
    if loc <= 22:
        return 3
    if loc <= 35:
        return 4
    return 5


def openai_scene_count_guidance(code: str) -> str:
    loc = count_code_metrics(code)["non_empty_lines"]
    target = compute_target_duration_seconds(code)
    if loc <= 8:
        return (
            f"Target video length: ~{target} seconds. Use 3–5 scenes "
            "(hook + 1–2 code/explanation pairs)."
        )
    if loc <= 20:
        return (
            f"Target video length: ~{target} seconds. Use 5–8 scenes "
            "(hook + several code/explanation pairs)."
        )
    return (
        f"Target video length: up to {target} seconds. Use 8–12 scenes "
        "to cover the file without rushing."
    )


def distribute_scene_durations(
    scenes: list[dict[str, Any]],
    target_total_frames: int,
    *,
    fps: int = FPS,
) -> list[int]:
    """
    Split timeline budget across scenes (weights by type).

    Accounts for transition overlaps: sum(durations) - (n-1)*overlap = target.
    """
    n = len(scenes)
    if n == 0:
        return []

    sum_durations = target_total_frames + max(0, n - 1) * TRANSITION_FRAMES
    weights = [SCENE_WEIGHT.get(str(s.get("type")), 1.2) for s in scenes]
    total_weight = sum(weights) or 1.0

    durations = [
        max(fps, int(round((w / total_weight) * sum_durations)))
        for w in weights
    ]

    diff = sum_durations - sum(durations)
    idx = 0
    guard = 0
    while diff != 0 and guard < n * 200:
        i = idx % n
        if diff > 0:
            durations[i] += 1
            diff -= 1
        elif durations[i] > fps:
            durations[i] -= 1
            diff += 1
        idx += 1
        guard += 1

    return durations


def timeline_total_frames(scenes: list[dict[str, Any]]) -> int:
    if not scenes:
        return 0
    last = scenes[-1]
    return int(last.get("startFrame", 0)) + int(last.get("durationInFrames", 0))
