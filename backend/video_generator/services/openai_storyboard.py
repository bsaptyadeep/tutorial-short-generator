"""OpenAI-powered storyboard generation."""

from __future__ import annotations

import json
import logging
from typing import Any

from django.conf import settings

from video_generator.services.mock_storyboard import CodeLanguageId
from video_generator.services.duration_planner import openai_scene_count_guidance
from video_generator.services.scene_builder import (
    SceneValidationError,
    apply_timeline_layout,
    extract_json_object,
    normalize_ai_scenes,
    parse_raw_scenes_payload,
)

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are a YouTube Shorts code-education storyboard writer.
Return ONLY valid JSON (no markdown, no commentary).

Output shape:
{
  "scenes": [
    {
      "type": "hook" | "explanation" | "codeHighlight",
      "label": "short scene title",
      ...type-specific fields
    }
  ]
}

Rules:
- First scene MUST be type "hook" with "headline" (punchy, under 12 words); use null for subtext if none.
- Alternate codeHighlight and explanation beats after the hook.
- Use type "codeHighlight" (camelCase) for code walkthrough segments with:
  - lineStart, lineEnd (1-based inclusive line numbers in the user's code)
  - focusLine and narration: use null when not needed; narration is a short overlay caption when set.
- Use type "explanation" with "text" (1-2 sentences, conversational).
- lineStart/lineEnd on explanation: use null unless referring to specific lines.
- Scene count should match code size (see user message for target length).
- Line numbers must exist in the provided code.
- Do NOT include startFrame, durationInFrames, or id fields.
"""

USER_PROMPT_TEMPLATE = """Language: {language}

Code:
```
{code}
```

{duration_guidance}

Generate the storyboard JSON."""


class OpenAIStoryboardError(Exception):
    """Base error for OpenAI storyboard generation."""


class OpenAIConfigurationError(OpenAIStoryboardError):
    pass


class OpenAIRequestError(OpenAIStoryboardError):
    def __init__(self, message: str, *, status_code: int | None = None) -> None:
        super().__init__(message)
        self.status_code = status_code


class OpenAIInvalidResponseError(OpenAIStoryboardError):
    pass


def _get_client():
    try:
        from openai import OpenAI
    except ImportError as exc:
        raise OpenAIConfigurationError(
            "openai package is not installed. Run: pip install openai"
        ) from exc

    api_key = getattr(settings, "OPENAI_API_KEY", None) or ""
    if not api_key:
        raise OpenAIConfigurationError(
            "OPENAI_API_KEY is not set. Add it to your environment or .env file."
        )

    return OpenAI(api_key=api_key)


def _nullable_string() -> dict[str, Any]:
    return {"type": ["string", "null"]}


def _nullable_line() -> dict[str, Any]:
    return {"type": ["integer", "null"], "minimum": 1}


def _scene_type_const(value: str) -> dict[str, Any]:
    """OpenAI strict JSON schema requires an explicit type on every property."""
    return {"type": "string", "const": value}


def _build_response_schema() -> dict[str, Any]:
    """
    JSON schema for OpenAI structured outputs (strict mode).

    Strict mode requires every key in `properties` to appear in `required`.
    Optional fields use nullable types; scene shapes use anyOf per type.
    """
    scene_item = {
        "anyOf": [
            {
                "type": "object",
                "additionalProperties": False,
                "required": ["type", "label", "headline", "subtext"],
                "properties": {
                    "type": _scene_type_const("hook"),
                    "label": {"type": "string"},
                    "headline": {"type": "string"},
                    "subtext": _nullable_string(),
                },
            },
            {
                "type": "object",
                "additionalProperties": False,
                "required": [
                    "type",
                    "label",
                    "lineStart",
                    "lineEnd",
                    "focusLine",
                    "narration",
                ],
                "properties": {
                    "type": _scene_type_const("codeHighlight"),
                    "label": {"type": "string"},
                    "lineStart": {"type": "integer", "minimum": 1},
                    "lineEnd": {"type": "integer", "minimum": 1},
                    "focusLine": _nullable_line(),
                    "narration": _nullable_string(),
                },
            },
            {
                "type": "object",
                "additionalProperties": False,
                "required": ["type", "label", "text", "lineStart", "lineEnd"],
                "properties": {
                    "type": _scene_type_const("explanation"),
                    "label": {"type": "string"},
                    "text": {"type": "string"},
                    "lineStart": _nullable_line(),
                    "lineEnd": _nullable_line(),
                },
            },
        ]
    }

    return {
        "type": "object",
        "additionalProperties": False,
        "required": ["scenes"],
        "properties": {
            "scenes": {
                "type": "array",
                "minItems": 1,
                "maxItems": 20,
                "items": scene_item,
            }
        },
    }


def generate_openai_storyboard(
    code: str,
    language: CodeLanguageId,
) -> list[dict[str, Any]]:
    """
    Call OpenAI and return fully timed scene dicts.
    Raises OpenAIStoryboardError subclasses on failure.
    """
    client = _get_client()
    model = getattr(settings, "OPENAI_MODEL", "gpt-4o-mini")

    user_content = USER_PROMPT_TEMPLATE.format(
        language=language,
        code=code,
        duration_guidance=openai_scene_count_guidance(code),
    )

    try:
        completion = client.chat.completions.create(
            model=model,
            temperature=0.4,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_content},
            ],
            response_format={
                "type": "json_schema",
                "json_schema": {
                    "name": "storyboard",
                    "strict": True,
                    "schema": _build_response_schema(),
                },
            },
        )
    except Exception as exc:
        error_name = type(exc).__name__
        message = str(exc)
        logger.exception("OpenAI storyboard request failed")

        if "AuthenticationError" in error_name or "401" in message:
            raise OpenAIConfigurationError("Invalid OpenAI API key.") from exc
        if "RateLimitError" in error_name:
            raise OpenAIRequestError(
                "OpenAI rate limit exceeded. Try again shortly.",
                status_code=429,
            ) from exc
        if "APIConnectionError" in error_name or "Timeout" in error_name:
            raise OpenAIRequestError(
                "Could not reach OpenAI. Check your network connection.",
                status_code=503,
            ) from exc

        raise OpenAIRequestError(
            f"OpenAI request failed: {message}",
            status_code=502,
        ) from exc

    content = completion.choices[0].message.content
    if not content:
        raise OpenAIInvalidResponseError("OpenAI returned an empty response.")

    try:
        payload = json.loads(content)
    except json.JSONDecodeError:
        payload = extract_json_object(content)

    try:
        raw_scenes = parse_raw_scenes_payload(payload)
        normalized = normalize_ai_scenes(raw_scenes, code)
        return apply_timeline_layout(normalized, code=code)
    except SceneValidationError as exc:
        raise OpenAIInvalidResponseError(str(exc)) from exc
