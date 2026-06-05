"""Build VideoProject JSON for Remotion from API input."""

from __future__ import annotations

from typing import Any

from video_generator.services.mock_storyboard import CodeLanguageId


def build_video_project(
    *,
    code: str,
    language: CodeLanguageId,
    title: str,
    scenes: list[dict[str, Any]],
    editor_theme: str = "vs-dark",
    font_size: int = 28,
    show_line_numbers: bool = True,
    accent_color: str = "#8b5cf6",
) -> dict[str, Any]:
    return {
        "version": 1,
        "id": "render-job",
        "format": {
            "width": 1080,
            "height": 1920,
            "fps": 30,
        },
        "source": {
            "language": language,
            "code": code,
        },
        "style": {
            "editorTheme": editor_theme,
            "fontSize": font_size,
            "showLineNumbers": show_line_numbers,
            "accentColor": accent_color,
        },
        "scenes": scenes,
        "metadata": {
            "title": title.strip() or "Untitled Short",
        },
    }
