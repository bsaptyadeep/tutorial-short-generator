"""Storyboard business logic — no database."""

from __future__ import annotations

import os
from typing import Any

from video_generator.services.mock_storyboard import (
    CodeLanguageId,
    generate_mock_storyboard,
)
from video_generator.services.audio_builder import build_storyboard_audio
from video_generator.services.openai_storyboard import (
    OpenAIConfigurationError,
    OpenAIInvalidResponseError,
    OpenAIRequestError,
    OpenAIStoryboardError,
    generate_openai_storyboard,
)

SUPPORTED_LANGUAGES: frozenset[CodeLanguageId] = frozenset(
    {"javascript", "python", "cpp"}
)

StoryboardProvider = str  # "openai" | "mock"


class StoryboardServiceError(Exception):
    """Base error for storyboard generation."""


class UnsupportedLanguageError(StoryboardServiceError):
    def __init__(self, language: str) -> None:
        super().__init__(f"Unsupported language: {language}")
        self.language = language


def get_storyboard_provider() -> StoryboardProvider:
    from django.conf import settings

    return (
        os.environ.get("STORYBOARD_PROVIDER")
        or getattr(settings, "STORYBOARD_PROVIDER", "openai")
        or "openai"
    ).strip().lower()


class StoryboardService:
    """Generates scene timelines from editor input."""

    def __init__(self, provider: StoryboardProvider | None = None) -> None:
        self.provider = provider or get_storyboard_provider()

    def generate(self, code: str, language: str) -> dict[str, Any]:
        normalized_language = language.strip().lower()

        if normalized_language not in SUPPORTED_LANGUAGES:
            raise UnsupportedLanguageError(language)

        lang: CodeLanguageId = normalized_language  # type: ignore[assignment]

        if self.provider == "mock":
            scenes = generate_mock_storyboard(code=code, language=lang)
        else:
            scenes = generate_openai_storyboard(code=code, language=lang)

        fps = 30
        audio_tracks = build_storyboard_audio(scenes, fps=fps)
        return {"scenes": scenes, "audioTracks": audio_tracks}


# Re-export OpenAI errors for views
__all__ = [
    "StoryboardService",
    "StoryboardServiceError",
    "UnsupportedLanguageError",
    "OpenAIConfigurationError",
    "OpenAIInvalidResponseError",
    "OpenAIRequestError",
    "OpenAIStoryboardError",
]
