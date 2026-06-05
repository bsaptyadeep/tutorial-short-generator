import tempfile
from pathlib import Path
from unittest.mock import patch

from django.test import SimpleTestCase, override_settings
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from video_generator.services.job_store import (
    JobStatus,
    create_job,
    get_job,
    job_dir,
    update_job_status,
)

SAMPLE_SCENES = [
    {
        "id": "hook_1",
        "type": "hook",
        "startFrame": 0,
        "durationInFrames": 90,
        "headline": "Test hook",
    },
    {
        "id": "hl_1",
        "type": "codeHighlight",
        "startFrame": 90,
        "durationInFrames": 120,
        "lineStart": 1,
        "lineEnd": 3,
        "focusLine": 2,
    },
]

SAMPLE_PROJECT = {
    "version": 1,
    "format": {"width": 1080, "height": 1920, "fps": 30},
    "source": {"language": "python", "code": "print('hi')"},
    "style": {
        "editorTheme": "vs-dark",
        "fontSize": 28,
        "showLineNumbers": True,
        "accentColor": "#8b5cf6",
    },
    "scenes": SAMPLE_SCENES,
    "metadata": {"title": "Test"},
}


class JobStoreTests(SimpleTestCase):
    def setUp(self) -> None:
        self._tmpdir = tempfile.TemporaryDirectory()
        self.settings = override_settings(
            MEDIA_ROOT=Path(self._tmpdir.name),
            RENDER_JOBS_ROOT=Path(self._tmpdir.name) / "jobs",
            API_PUBLIC_URL="http://testserver",
        )
        self.settings.enable()

    def tearDown(self) -> None:
        self.settings.disable()
        self._tmpdir.cleanup()

    def test_create_and_get_job(self) -> None:
        record = create_job(SAMPLE_PROJECT)
        self.assertEqual(record.status, JobStatus.QUEUED)
        loaded = get_job(record.id)
        assert loaded is not None
        self.assertEqual(loaded.id, record.id)
        self.assertTrue((job_dir(record.id) / "project.json").exists())

    def test_update_and_download_url(self) -> None:
        record = create_job(SAMPLE_PROJECT)
        update_job_status(
            record.id,
            status=JobStatus.COMPLETED,
            progress=1.0,
            stage="completed",
        )
        loaded = get_job(record.id)
        assert loaded is not None
        data = loaded.to_dict()
        self.assertIn("/api/jobs/", data["output_url"])
        self.assertTrue(data["output_url"].endswith("/download/"))


class RenderAPITests(SimpleTestCase):
    def setUp(self) -> None:
        self._tmpdir = tempfile.TemporaryDirectory()
        self.settings = override_settings(
            MEDIA_ROOT=Path(self._tmpdir.name),
            RENDER_JOBS_ROOT=Path(self._tmpdir.name) / "jobs",
            API_PUBLIC_URL="http://testserver",
            CELERY_BROKER_URL="",
        )
        self.settings.enable()
        self.client = APIClient()

    def tearDown(self) -> None:
        self.settings.disable()
        self._tmpdir.cleanup()

    @patch("video_generator.services.render_service.dispatch_render")
    def test_create_job_returns_202(self, mock_dispatch) -> None:
        url = reverse("job-create")
        payload = {
            "code": "print('hello')",
            "language": "python",
            "title": "My Short",
            "scenes": SAMPLE_SCENES,
        }
        response = self.client.post(url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        self.assertIn("id", response.data)
        self.assertEqual(response.data["status"], "queued")
        self.assertIn("output_url", response.data)
        mock_dispatch.assert_called_once()

    def test_get_job_not_found(self) -> None:
        url = reverse("job-detail", kwargs={"job_id": "00000000-0000-0000-0000-000000000099"})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_download_not_ready(self) -> None:
        record = create_job(SAMPLE_PROJECT)
        url = reverse("job-download", kwargs={"job_id": record.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

    def test_download_completed(self) -> None:
        record = create_job(SAMPLE_PROJECT)
        out = job_dir(record.id) / "output.mp4"
        out.write_bytes(b"\x00\x00\x00\x00")
        update_job_status(
            record.id,
            status=JobStatus.COMPLETED,
            progress=1.0,
            stage="completed",
        )

        url = reverse("job-download", kwargs={"job_id": record.id})
        response = self.client.get(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response["Content-Type"], "video/mp4")
        response.close()
