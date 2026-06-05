"""Normalize and validate AI storyboard scenes for the Remotion pipeline."""

from __future__ import annotations

import re
from typing import Any, Literal

from video_generator.services.duration_planner import (
    FPS,
    TRANSITION_FRAMES,
    compute_target_duration_seconds,
    distribute_scene_durations,
)
from video_generator.services.mock_storyboard import (
    create_scene_id,
    fade_transition,
)

SceneType = Literal["hook", "explanation", "codeHighlight"]

TYPE_ALIASES: dict[str, SceneType] = {
    "hook": "hook",
    "explanation": "explanation",
    "codehighlight": "codeHighlight",
    "code_highlight": "codeHighlight",
    "code-highlight": "codeHighlight",
    "code highlight": "codeHighlight",
    "highlight": "codeHighlight",
}


class SceneValidationError(ValueError):
    pass


def _normalize_type(raw: str) -> SceneType:
    key = raw.strip().lower().replace(" ", "")
    if key in TYPE_ALIASES:
        return TYPE_ALIASES[key]
    key_spaced = raw.strip().lower()
    if key_spaced in TYPE_ALIASES:
        return TYPE_ALIASES[key_spaced]
    raise SceneValidationError(f"Invalid scene type: {raw!r}")


def _line_count(code: str) -> int:
    return max(1, len(code.split("\n")))


def _clamp_line(value: int, total_lines: int) -> int:
    return max(1, min(int(value), total_lines))


def _validate_hook(scene: dict[str, Any], index: int) -> dict[str, Any]:
    headline = scene.get("headline") or scene.get("text") or scene.get("title")
    if not headline or not str(headline).strip():
        raise SceneValidationError(f"Scene {index}: hook requires headline.")
    result: dict[str, Any] = {
        "id": scene.get("id") or create_scene_id("hook"),
        "type": "hook",
        "label": scene.get("label") or "Hook",
        "headline": str(headline).strip(),
    }
    if scene.get("subtext"):
        result["subtext"] = str(scene["subtext"]).strip()
    return result


def _validate_code_highlight(
    scene: dict[str, Any],
    index: int,
    total_lines: int,
) -> dict[str, Any]:
    line_start = scene.get("lineStart") or scene.get("line_start") or 1
    line_end = scene.get("lineEnd") or scene.get("line_end") or line_start

    start = _clamp_line(line_start, total_lines)
    end = _clamp_line(line_end, total_lines)
    if end < start:
        start, end = end, start

    focus = scene.get("focusLine") or scene.get("focus_line") or start
    focus_line = _clamp_line(focus, total_lines)
    if focus_line < start or focus_line > end:
        focus_line = start

    narration = scene.get("narration") or scene.get("text")
    result: dict[str, Any] = {
        "id": scene.get("id") or create_scene_id("highlight"),
        "type": "codeHighlight",
        "label": scene.get("label") or "Code highlight",
        "lineStart": start,
        "lineEnd": end,
        "focusLine": focus_line,
        "scrollToFocus": bool(scene.get("scrollToFocus", True)),
    }
    if narration:
        result["narration"] = str(narration).strip()
    return result


def _validate_explanation(
    scene: dict[str, Any],
    index: int,
    total_lines: int,
) -> dict[str, Any]:
    text = scene.get("text") or scene.get("narration")
    if not text or not str(text).strip():
        raise SceneValidationError(f"Scene {index}: explanation requires text.")
    result: dict[str, Any] = {
        "id": scene.get("id") or create_scene_id("explain"),
        "type": "explanation",
        "label": scene.get("label") or "Explanation",
        "text": str(text).strip(),
    }
    if scene.get("lineStart") is not None or scene.get("line_start") is not None:
        start = scene.get("lineStart") or scene.get("line_start")
        result["lineStart"] = _clamp_line(start, total_lines)
    if scene.get("lineEnd") is not None or scene.get("line_end") is not None:
        end = scene.get("lineEnd") or scene.get("line_end")
        result["lineEnd"] = _clamp_line(end, total_lines)
    return result


def parse_raw_scenes_payload(payload: dict[str, Any]) -> list[dict[str, Any]]:
    """Extract scenes array from OpenAI JSON object."""
    if "scenes" not in payload:
        raise SceneValidationError('JSON must contain a "scenes" array.')
    raw_scenes = payload["scenes"]
    if not isinstance(raw_scenes, list):
        raise SceneValidationError('"scenes" must be an array.')
    if len(raw_scenes) == 0:
        raise SceneValidationError('"scenes" must not be empty.')
    if len(raw_scenes) > 20:
        raise SceneValidationError("Too many scenes (max 20).")
    return raw_scenes


def normalize_ai_scenes(
    raw_scenes: list[dict[str, Any]],
    code: str,
) -> list[dict[str, Any]]:
    """Validate scene content; timing applied separately."""
    if not all(isinstance(s, dict) for s in raw_scenes):
        raise SceneValidationError("Each scene must be an object.")

    total_lines = _line_count(code)
    normalized: list[dict[str, Any]] = []

    for index, scene in enumerate(raw_scenes):
        scene_type = scene.get("type")
        if not scene_type:
            raise SceneValidationError(f"Scene {index}: missing type.")

        canonical = _normalize_type(str(scene_type))

        if canonical == "hook":
            normalized.append(_validate_hook(scene, index))
        elif canonical == "codeHighlight":
            normalized.append(_validate_code_highlight(scene, index, total_lines))
        elif canonical == "explanation":
            normalized.append(_validate_explanation(scene, index, total_lines))

    if normalized[0]["type"] != "hook":
        raise SceneValidationError("First scene must be type hook.")

    return normalized


DEFAULT_DURATIONS_FRAMES: dict[SceneType, int] = {
    "hook": 3 * FPS,
    "codeHighlight": round(4.5 * FPS),
    "explanation": 3 * FPS,
}


def apply_timeline_layout(
    scenes: list[dict[str, Any]],
    *,
    code: str | None = None,
    fps: int = FPS,
) -> list[dict[str, Any]]:
    """Assign startFrame, durationInFrames, and fade transitions."""
    planned_durations: list[int] | None = None
    if code:
        target_frames = compute_target_duration_seconds(code) * fps
        planned_durations = distribute_scene_durations(scenes, target_frames, fps=fps)

    laid_out: list[dict[str, Any]] = []
    cursor = 0

    for i, scene in enumerate(scenes):
        scene_type: SceneType = scene["type"]
        if planned_durations is not None:
            duration = planned_durations[i]
        else:
            duration = int(
                scene.get("durationInFrames")
                or DEFAULT_DURATIONS_FRAMES.get(scene_type, 3 * FPS)
            )
            duration = max(fps, duration)

        overlap_in = TRANSITION_FRAMES if i > 0 else 0
        start_frame = max(0, cursor - overlap_in)

        built = {
            **scene,
            "startFrame": int(scene.get("startFrame", start_frame)),
            "durationInFrames": duration,
        }

        if i == 0:
            built.setdefault("transitionOut", fade_transition())
        elif i < len(scenes) - 1:
            built["transitionIn"] = fade_transition()
            built["transitionOut"] = fade_transition()
        else:
            built["transitionIn"] = fade_transition()

        laid_out.append(built)
        cursor = built["startFrame"] + duration - TRANSITION_FRAMES

    return laid_out


def extract_json_object(text: str) -> dict[str, Any]:
    """Parse JSON; tolerate markdown fences if model disobeys."""
    import json

    stripped = text.strip()
    fence = re.match(r"^```(?:json)?\s*([\s\S]*?)\s*```$", stripped, re.IGNORECASE)
    if fence:
        stripped = fence.group(1).strip()

    try:
        data = json.loads(stripped)
    except json.JSONDecodeError as exc:
        raise SceneValidationError(f"Invalid JSON from model: {exc}") from exc

    if not isinstance(data, dict):
        raise SceneValidationError("Root JSON value must be an object.")

    return data
