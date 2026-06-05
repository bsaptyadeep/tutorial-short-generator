"""OpenAI text-to-speech for scene narration."""

from __future__ import annotations

import logging
import subprocess
from pathlib import Path

from django.conf import settings

logger = logging.getLogger(__name__)


class TTSError(Exception):
    pass


class TTSConfigurationError(TTSError):
    pass


def _get_client():
    try:
        from openai import OpenAI
    except ImportError as exc:
        raise TTSConfigurationError(
            "openai package is not installed. Run: pip install openai"
        ) from exc

    api_key = getattr(settings, "OPENAI_API_KEY", None) or ""
    if not api_key:
        raise TTSConfigurationError(
            "OPENAI_API_KEY is not set. Add it to your environment or .env file."
        )

    return OpenAI(api_key=api_key)


def synthesize_speech_to_file(text: str, output_path: Path) -> None:
    """Write an MP3 file for the given narration script."""
    output_path.parent.mkdir(parents=True, exist_ok=True)

    client = _get_client()
    model = getattr(settings, "OPENAI_TTS_MODEL", "tts-1")
    voice = getattr(settings, "OPENAI_TTS_VOICE", "onyx")

    try:
        response = client.audio.speech.create(
            model=model,
            voice=voice,
            input=text,
            response_format="mp3",
        )
        response.stream_to_file(str(output_path))
    except Exception as exc:
        logger.exception("OpenAI TTS request failed")
        raise TTSError(f"TTS failed: {exc}") from exc


def get_audio_duration_seconds(path: Path) -> float:
    """Read MP3 duration via ffprobe, with a rough fallback."""
    try:
        proc = subprocess.run(
            [
                "ffprobe",
                "-v",
                "error",
                "-show_entries",
                "format=duration",
                "-of",
                "default=noprint_wrappers=1:nokey=1",
                str(path),
            ],
            capture_output=True,
            text=True,
            timeout=15,
            check=False,
        )
        if proc.returncode == 0 and proc.stdout.strip():
            return max(0.25, float(proc.stdout.strip()))
    except (FileNotFoundError, ValueError, subprocess.TimeoutExpired):
        pass

    try:
        size = path.stat().st_size
        return max(1.0, size / 16_000)
    except OSError:
        return 3.0
