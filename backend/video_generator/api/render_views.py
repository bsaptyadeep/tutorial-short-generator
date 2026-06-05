from django.http import FileResponse, Http404
from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from video_generator.api.render_serializers import (
    JobStatusSerializer,
    RenderRequestSerializer,
)
from video_generator.services.job_store import JobStatus, output_path
from video_generator.services.render_service import RenderService, RenderServiceError


class RenderJobCreateView(APIView):
    """POST /api/jobs/ — queue Remotion render from storyboard + code."""

    def __init__(self, **kwargs) -> None:
        super().__init__(**kwargs)
        self.render_service = RenderService()

    def post(self, request: Request) -> Response:
        serializer = RenderRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        try:
            record = self.render_service.create_render_job(
                code=data["code"],
                language=data["language"],
                title=data.get("title", "Untitled Short"),
                scenes=data["scenes"],
                editor_theme=data.get("editor_theme", "vs-dark"),
                font_size=data.get("font_size", 28),
                show_line_numbers=data.get("show_line_numbers", True),
                accent_color=data.get("accent_color", "#8b5cf6"),
            )
        except RenderServiceError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        out = JobStatusSerializer(data=record.to_dict())
        out.is_valid(raise_exception=True)
        return Response(out.data, status=status.HTTP_202_ACCEPTED)


class RenderJobDetailView(APIView):
    """GET /api/jobs/<id>/ — progress and status."""

    def __init__(self, **kwargs) -> None:
        super().__init__(**kwargs)
        self.render_service = RenderService()

    def get(self, request: Request, job_id) -> Response:
        job_key = str(job_id)
        record = self.render_service.get_status(job_key)
        if not record:
            raise Http404("Job not found.")

        out = JobStatusSerializer(data=record.to_dict())
        out.is_valid(raise_exception=True)
        return Response(out.data)


class RenderJobDownloadView(APIView):
    """GET /api/jobs/<id>/download/ — MP4 file."""

    def get(self, request: Request, job_id) -> Response:
        from video_generator.services.render_service import RenderService

        job_key = str(job_id)
        record = RenderService().get_status(job_key)
        if not record:
            raise Http404("Job not found.")

        if record.status != JobStatus.COMPLETED:
            return Response(
                {
                    "detail": "Video is not ready yet.",
                    "status": record.status.value,
                    "progress": record.progress,
                },
                status=status.HTTP_409_CONFLICT,
            )

        path = output_path(job_key)
        if not path.exists():
            raise Http404("Output file not found.")

        response = FileResponse(
            open(path, "rb"),
            content_type="video/mp4",
            as_attachment=True,
            filename=record.output_filename or "short.mp4",
        )
        response["Cache-Control"] = "private, max-age=3600"
        return response
