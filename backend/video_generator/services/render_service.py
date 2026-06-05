"""Orchestrates render job creation and status."""

from __future__ import annotations

from typing import Any

from video_generator.services.job_store import (
    JobRecord,
    JobStatus,
    create_job,
    get_job,
)
from video_generator.services.project_builder import build_video_project
from video_generator.services.render_dispatcher import dispatch_render


class RenderServiceError(Exception):
    pass


class RenderService:
    def create_render_job(
        self,
        *,
        code: str,
        language: str,
        title: str,
        scenes: list[dict[str, Any]],
        editor_theme: str = "vs-dark",
        font_size: int = 28,
        show_line_numbers: bool = True,
        accent_color: str = "#8b5cf6",
    ) -> JobRecord:
        if not scenes:
            raise RenderServiceError("At least one scene is required to render.")

        lang = language.strip().lower()
        if lang not in ("javascript", "python", "cpp"):
            raise RenderServiceError(f"Unsupported language: {language}")

        project = build_video_project(
            code=code,
            language=lang,  # type: ignore[arg-type]
            title=title,
            scenes=scenes,
            editor_theme=editor_theme,
            font_size=font_size,
            show_line_numbers=show_line_numbers,
            accent_color=accent_color,
        )

        record = create_job(project)
        dispatch_render(record.id)
        return record

    def get_status(self, job_id: str) -> JobRecord | None:
        from video_generator.services.job_store import sync_progress_from_renderer

        job = get_job(job_id)
        if job and job.status == JobStatus.RENDERING:
            return sync_progress_from_renderer(job_id) or job
        return job
