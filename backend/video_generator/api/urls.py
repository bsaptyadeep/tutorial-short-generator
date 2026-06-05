from django.urls import path

from video_generator.api.audio_views import NarrationFileView, RenderJobAudioView
from video_generator.api.render_views import (
    RenderJobCreateView,
    RenderJobDetailView,
    RenderJobDownloadView,
)
from video_generator.api.views import StoryboardView

urlpatterns = [
    path(
        "narration/<str:filename>",
        NarrationFileView.as_view(),
        name="narration-file",
    ),
    path("storyboard/", StoryboardView.as_view(), name="storyboard"),
    path("storyboard", StoryboardView.as_view(), name="storyboard-no-slash"),
    path("jobs/", RenderJobCreateView.as_view(), name="job-create"),
    path("jobs", RenderJobCreateView.as_view(), name="job-create-no-slash"),
    path("jobs/<uuid:job_id>/", RenderJobDetailView.as_view(), name="job-detail"),
    path("jobs/<uuid:job_id>", RenderJobDetailView.as_view(), name="job-detail-no-slash"),
    path(
        "jobs/<uuid:job_id>/audio/<str:filename>",
        RenderJobAudioView.as_view(),
        name="job-audio",
    ),
    path(
        "jobs/<uuid:job_id>/download/",
        RenderJobDownloadView.as_view(),
        name="job-download",
    ),
    path(
        "jobs/<uuid:job_id>/download",
        RenderJobDownloadView.as_view(),
        name="job-download-no-slash",
    ),
]
