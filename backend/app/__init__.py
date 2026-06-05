try:
    from app.celery import app as celery_app
except ImportError:
    celery_app = None  # type: ignore[misc, assignment]

__all__ = ("celery_app",) if celery_app is not None else ()
