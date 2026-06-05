import re

from django.http import FileResponse, Http404
from rest_framework.views import APIView

from video_generator.services.audio_builder import narration_cache_dir
from video_generator.services.job_store import job_dir

_CACHE_FILE_RE = re.compile(r"^[a-f0-9]{64}\.mp3$")
_JOB_AUDIO_RE = re.compile(r"^[a-zA-Z0-9_-]+\.mp3$")


class NarrationFileView(APIView):
    """GET /api/narration/<filename> — cached TTS MP3 for preview player."""

    def get(self, request, filename: str) -> FileResponse:
        if not _CACHE_FILE_RE.match(filename):
            raise Http404("Invalid narration file.")

        path = narration_cache_dir() / filename
        if not path.is_file():
            raise Http404("Narration file not found.")

        response = FileResponse(
            open(path, "rb"),
            content_type="audio/mpeg",
        )
        response["Cache-Control"] = "public, max-age=86400"
        response["Accept-Ranges"] = "bytes"
        return response


class RenderJobAudioView(APIView):
    """GET /api/jobs/<id>/audio/<filename> — TTS clip for headless Remotion render."""

    def get(self, request, job_id, filename: str) -> FileResponse:
        if not _JOB_AUDIO_RE.match(filename):
            raise Http404("Invalid audio file.")

        path = job_dir(str(job_id)) / "audio" / filename
        if not path.is_file():
            raise Http404("Job audio file not found.")

        response = FileResponse(
            open(path, "rb"),
            content_type="audio/mpeg",
        )
        response["Cache-Control"] = "private, max-age=3600"
        response["Accept-Ranges"] = "bytes"
        return response
