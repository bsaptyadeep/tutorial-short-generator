"""Build TTS audio tracks for storyboard preview and render jobs."""

from __future__ import annotations

import hashlib
import json
import logging
import math
import shutil
from pathlib import Path
from typing import Any

from django.conf import settings

from video_generator.services.job_store import job_dir, project_path
from video_generator.services.speech_text import scene_speech_text
from video_generator.services.tts_service import (
    TTSConfigurationError,
    TTSError,
    get_audio_duration_seconds,
    synthesize_speech_to_file,
)

logger = logging.getLogger(__name__)


def narration_enabled() -> bool:
    if not getattr(settings, "ENABLE_NARRATION_AUDIO", True):
        return False
    return bool(getattr(settings, "OPENAI_API_KEY", ""))


def narration_cache_dir() -> Path:
    root = Path(getattr(settings, "NARRATION_CACHE_ROOT", settings.MEDIA_ROOT / "narration"))
    root.mkdir(parents=True, exist_ok=True)
    return root


def _cache_key(text: str) -> str:
    model = getattr(settings, "OPENAI_TTS_MODEL", "tts-1")
    voice = getattr(settings, "OPENAI_TTS_VOICE", "onyx")
    digest = hashlib.sha256(f"{model}:{voice}:{text}".encode("utf-8")).hexdigest()
    return digest


def cache_path_for_text(text: str) -> Path:
    return narration_cache_dir() / f"{_cache_key(text)}.mp3"


def public_narration_url(cache_filename: str) -> str:
    """Relative URL so Next.js dev proxy and Django direct access both work."""
    return f"/api/narration/{cache_filename}"


def render_job_audio_url(job_id: str, scene_id: str) -> str:
    """Absolute HTTP URL for Remotion headless render (requires http/https)."""
    base = getattr(settings, "API_PUBLIC_URL", "http://127.0.0.1:8000").rstrip("/")
    return f"{base}/api/jobs/{job_id}/audio/{scene_id}.mp3"


def _ensure_cached_mp3(text: str) -> Path:
    path = cache_path_for_text(text)
    if not path.exists():
        synthesize_speech_to_file(text, path)
    return path


def build_audio_tracks(
    scenes: list[dict[str, Any]],
    *,
    fps: int = 30,
    job_id: str | None = None,
) -> list[dict[str, Any]]:
    """
    Synthesize (or reuse cached) MP3 per scene and return Remotion audio track metadata.

    When job_id is set, copies clips into the job folder and uses absolute paths for render.
    Otherwise returns HTTP URLs for browser preview.
    """
    tracks: list[dict[str, Any]] = []
    directory = job_dir(job_id) if job_id else None

    if directory:
        (directory / "audio").mkdir(parents=True, exist_ok=True)

    for scene in scenes:
        text = scene_speech_text(scene)
        if not text:
            continue

        scene_id = str(scene.get("id") or f"scene_{len(tracks)}")
        cached = _ensure_cached_mp3(text)

        if directory:
            rel = f"audio/{scene_id}.mp3"
            dest = directory / rel
            shutil.copy2(cached, dest)
            assert job_id is not None
            src = render_job_audio_url(job_id, scene_id)
        else:
            src = public_narration_url(cached.name)

        duration_sec = get_audio_duration_seconds(cached)
        audio_frames = max(1, int(math.ceil(duration_sec * fps)))
        scene_frames = int(scene.get("durationInFrames") or audio_frames)

        tracks.append(
            {
                "id": f"audio_{scene_id}",
                "sceneId": scene_id,
                "src": src,
                "startFrame": int(scene.get("startFrame") or 0),
                "durationInFrames": min(audio_frames, scene_frames),
            }
        )

    return tracks


def attach_audio_to_render_job(job_id: str) -> list[dict[str, Any]]:
    """Update project.json on disk with audioTracks for the Remotion worker."""
    path = project_path(job_id)
    project = json.loads(path.read_text(encoding="utf-8"))
    fps = int(project.get("format", {}).get("fps", 30))
    scenes = project.get("scenes") or []

    tracks = build_audio_tracks(scenes, fps=fps, job_id=job_id)
    project["audioTracks"] = tracks
    path.write_text(json.dumps(project, indent=0), encoding="utf-8")
    return tracks


def build_storyboard_audio(scenes: list[dict[str, Any]], *, fps: int = 30) -> list[dict[str, Any]]:
    """TTS for preview; uses cached files + public URLs."""
    if not narration_enabled():
        return []
    try:
        return build_audio_tracks(scenes, fps=fps)
    except (TTSConfigurationError, TTSError) as exc:
        logger.warning("Storyboard narration skipped: %s", exc)
        return []
