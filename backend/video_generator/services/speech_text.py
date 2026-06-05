"""Derive TTS script text from storyboard scenes."""

from __future__ import annotations

from typing import Any


def scene_speech_text(scene: dict[str, Any]) -> str | None:
    scene_type = scene.get("type")
    if scene_type == "hook":
        headline = str(scene.get("headline") or scene.get("text") or "").strip()
        if not headline:
            return None
        subtext = str(scene.get("subtext") or "").strip()
        return f"{headline}. {subtext}" if subtext else headline

    if scene_type == "explanation":
        text = str(scene.get("text") or scene.get("narration") or "").strip()
        return text or None

    if scene_type == "codeHighlight":
        narration = scene.get("narration")
        if narration is None:
            return None
        text = str(narration).strip()
        return text or None

    return None
