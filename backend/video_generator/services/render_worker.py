"""Subprocess Remotion + FFmpeg render pipeline."""

from __future__ import annotations

import logging
import os
import subprocess
import threading
import time
from pathlib import Path

from django.conf import settings

from video_generator.services.job_store import (
    JobStatus,
    job_dir,
    output_path,
    sync_progress_from_renderer,
    update_job_status,
)

logger = logging.getLogger(__name__)

_active_jobs: set[str] = set()
_active_lock = threading.Lock()


class RenderWorkerError(Exception):
    pass


def _frontend_root() -> Path:
    configured = getattr(settings, "REMOTION_FRONTEND_ROOT", None)
    if configured:
        return Path(configured)
    repo_root = Path(settings.BASE_DIR).parent
    return repo_root / "frontend"


def _node_script() -> Path:
    return _frontend_root() / "scripts" / "render-job.mjs"


def _poll_interval() -> float:
    return float(getattr(settings, "RENDER_PROGRESS_POLL_SECONDS", 1.0))


def run_render(job_id: str) -> None:
    """Blocking render — run in a thread or Celery worker."""
    with _active_lock:
        if job_id in _active_jobs:
            logger.warning("Render already active for job %s", job_id)
            return
        _active_jobs.add(job_id)

    try:
        update_job_status(
            job_id,
            status=JobStatus.RENDERING,
            progress=0.0,
            stage="starting",
        )

        update_job_status(job_id, progress=0.02, stage="synthesizing_audio")
        try:
            from video_generator.services.audio_builder import attach_audio_to_render_job

            attach_audio_to_render_job(job_id)
        except Exception as exc:
            logger.warning("Job %s continuing without narration: %s", job_id, exc)

        script = _node_script()
        if not script.exists():
            raise RenderWorkerError(
                f"Render script not found: {script}. Run npm install in frontend/."
            )

        node = getattr(settings, "NODE_BINARY", "node")
        directory = job_dir(job_id)
        cmd = [node, str(script), f"--job-dir={directory}"]

        logger.info("Starting render job %s: %s", job_id, " ".join(cmd))

        env = os.environ.copy()
        env["NODE_ENV"] = "production"

        proc = subprocess.Popen(
            cmd,
            cwd=str(_frontend_root()),
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
            text=True,
            env=env,
        )

        while proc.poll() is None:
            sync_progress_from_renderer(job_id)
            time.sleep(_poll_interval())

        stdout, _ = proc.communicate()
        if stdout:
            logger.debug("Render job %s log tail:\n%s", job_id, stdout[-4000:])

        sync_progress_from_renderer(job_id)

        if proc.returncode != 0:
            update_job_status(
                job_id,
                status=JobStatus.FAILED,
                progress=0.0,
                stage="failed",
                error=(
                    stdout[-2000:]
                    if stdout
                    else f"Render process exited with code {proc.returncode}"
                ),
            )
            return

        if not output_path(job_id).exists():
            update_job_status(
                job_id,
                status=JobStatus.FAILED,
                stage="failed",
                error="Render finished but output.mp4 was not created.",
            )
            return

        update_job_status(
            job_id,
            status=JobStatus.COMPLETED,
            progress=1.0,
            stage="completed",
        )
        logger.info("Render job %s completed", job_id)

    except Exception as exc:
        logger.exception("Render job %s failed", job_id)
        update_job_status(
            job_id,
            status=JobStatus.FAILED,
            progress=0.0,
            stage="failed",
            error=str(exc),
        )
    finally:
        with _active_lock:
            _active_jobs.discard(job_id)


def enqueue_render(job_id: str) -> None:
    """Start render in a background daemon thread (dev / single-node)."""
    thread = threading.Thread(
        target=run_render,
        args=(job_id,),
        name=f"render-{job_id[:8]}",
        daemon=True,
    )
    thread.start()
