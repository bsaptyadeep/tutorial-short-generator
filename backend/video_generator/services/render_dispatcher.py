"""Dispatch renders to Celery (production) or background thread (development)."""

from __future__ import annotations

import logging

from django.conf import settings

logger = logging.getLogger(__name__)


def dispatch_render(job_id: str) -> None:
    broker = getattr(settings, "CELERY_BROKER_URL", "") or ""

    if broker:
        from video_generator.tasks import render_video_task

        render_video_task.delay(job_id)
        logger.info("Dispatched render job %s to Celery", job_id)
        return

    from video_generator.services.render_worker import enqueue_render

    enqueue_render(job_id)
    logger.info("Dispatched render job %s to background thread", job_id)
