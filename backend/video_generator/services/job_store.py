"""Filesystem-backed render jobs (no database)."""

from __future__ import annotations

import json
import threading
import uuid
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from enum import Enum
from pathlib import Path
from typing import Any

from django.conf import settings


class JobStatus(str, Enum):
    QUEUED = "queued"
    RENDERING = "rendering"
    COMPLETED = "completed"
    FAILED = "failed"


@dataclass
class JobRecord:
    id: str
    status: JobStatus
    progress: float
    stage: str
    created_at: str
    updated_at: str
    error: str | None = None
    output_filename: str = "output.mp4"
    rendered_frames: int | None = None
    total_frames: int | None = None

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        data["status"] = self.status.value
        data["output_url"] = build_download_url(self.id)
        return data


_lock = threading.Lock()


def jobs_root() -> Path:
    root = Path(getattr(settings, "RENDER_JOBS_ROOT", settings.MEDIA_ROOT / "jobs"))
    root.mkdir(parents=True, exist_ok=True)
    return root


def job_dir(job_id: str) -> Path:
    path = jobs_root() / str(job_id)
    path.mkdir(parents=True, exist_ok=True)
    return path


def project_path(job_id: str) -> Path:
    return job_dir(job_id) / "project.json"


def output_path(job_id: str) -> Path:
    return job_dir(job_id) / "output.mp4"


def status_path(job_id: str) -> Path:
    return job_dir(job_id) / "status.json"


def progress_path(job_id: str) -> Path:
    return job_dir(job_id) / "progress.json"


def build_download_url(job_id: str) -> str:
    base = getattr(settings, "API_PUBLIC_URL", "http://127.0.0.1:8000").rstrip("/")
    return f"{base}/api/jobs/{job_id}/download/"


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _read_json(path: Path) -> dict[str, Any] | None:
    if not path.exists():
        return None
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        return None


def _write_json(path: Path, data: dict[str, Any]) -> None:
    path.write_text(json.dumps(data, indent=0), encoding="utf-8")


def create_job(project: dict[str, Any]) -> JobRecord:
    job_id = str(uuid.uuid4())
    now = _utc_now()

    with _lock:
        directory = job_dir(job_id)
        _write_json(directory / "project.json", project)

        record = JobRecord(
            id=job_id,
            status=JobStatus.QUEUED,
            progress=0.0,
            stage="queued",
            created_at=now,
            updated_at=now,
        )
        _write_json(status_path(job_id), _serialize_status(record))
        return record


def _serialize_status(record: JobRecord) -> dict[str, Any]:
    return {
        "id": record.id,
        "status": record.status.value,
        "progress": record.progress,
        "stage": record.stage,
        "created_at": record.created_at,
        "updated_at": record.updated_at,
        "error": record.error,
        "output_filename": record.output_filename,
        "rendered_frames": record.rendered_frames,
        "total_frames": record.total_frames,
    }


def get_job(job_id: str) -> JobRecord | None:
    with _lock:
        status_data = _read_json(status_path(job_id))
        if not status_data:
            return None

        progress_data = _read_json(progress_path(job_id))
        record = _status_from_dict(status_data)

        if progress_data:
            record.progress = float(progress_data.get("progress", record.progress))
            record.stage = str(progress_data.get("stage", record.stage))
            if progress_data.get("error"):
                record.error = str(progress_data["error"])
            if progress_data.get("renderedFrames") is not None:
                record.rendered_frames = int(progress_data["renderedFrames"])
            if progress_data.get("totalFrames") is not None:
                record.total_frames = int(progress_data["totalFrames"])
            if record.stage == "failed" and progress_data.get("error"):
                record.status = JobStatus.FAILED

        if record.status == JobStatus.RENDERING and output_path(job_id).exists():
            if record.progress >= 0.99:
                record.status = JobStatus.COMPLETED
                record.progress = 1.0
                record.stage = "completed"

        return record


def _status_from_dict(data: dict[str, Any]) -> JobRecord:
    return JobRecord(
        id=data["id"],
        status=JobStatus(data["status"]),
        progress=float(data.get("progress", 0)),
        stage=str(data.get("stage", "queued")),
        created_at=data["created_at"],
        updated_at=data.get("updated_at", data["created_at"]),
        error=data.get("error"),
        output_filename=data.get("output_filename", "output.mp4"),
        rendered_frames=data.get("rendered_frames"),
        total_frames=data.get("total_frames"),
    )


def update_job_status(
    job_id: str,
    *,
    status: JobStatus | None = None,
    progress: float | None = None,
    stage: str | None = None,
    error: str | None = None,
    rendered_frames: int | None = None,
    total_frames: int | None = None,
) -> JobRecord | None:
    with _lock:
        status_data = _read_json(status_path(job_id))
        if not status_data:
            return None

        record = _status_from_dict(status_data)
        if status is not None:
            record.status = status
        if progress is not None:
            record.progress = max(0.0, min(1.0, progress))
        if stage is not None:
            record.stage = stage
        if error is not None:
            record.error = error
        if rendered_frames is not None:
            record.rendered_frames = rendered_frames
        if total_frames is not None:
            record.total_frames = total_frames
        record.updated_at = _utc_now()

        _write_json(status_path(job_id), _serialize_status(record))
        return record


def sync_progress_from_renderer(job_id: str) -> JobRecord | None:
    """Merge progress.json written by the Node render worker."""
    progress_data = _read_json(progress_path(job_id))
    if not progress_data:
        return get_job(job_id)

    stage = str(progress_data.get("stage", "rendering"))
    progress = float(progress_data.get("progress", 0))
    error = progress_data.get("error")

    status = JobStatus.RENDERING
    if stage == "completed" or progress >= 1:
        status = JobStatus.COMPLETED
        progress = 1.0
        stage = "completed"
    elif stage == "failed":
        status = JobStatus.FAILED

    return update_job_status(
        job_id,
        status=status,
        progress=progress,
        stage=stage,
        error=str(error) if error else None,
        rendered_frames=progress_data.get("renderedFrames"),
        total_frames=progress_data.get("totalFrames"),
    )


def delete_job(job_id: str) -> bool:
    import shutil

    with _lock:
        directory = job_dir(job_id)
        if not directory.exists():
            return False
        shutil.rmtree(directory, ignore_errors=True)
        return True
