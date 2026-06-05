"""Celery tasks for async video rendering."""

from __future__ import annotations

from celery import shared_task


@shared_task(bind=True, name="video_generator.render_video", max_retries=0)
def render_video_task(self, job_id: str) -> str:
    from video_generator.services.render_worker import run_render

    run_render(job_id)
    return job_id
