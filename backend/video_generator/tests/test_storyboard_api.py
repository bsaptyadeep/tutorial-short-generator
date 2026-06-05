from django.test import SimpleTestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from unittest.mock import patch

from video_generator.services.storyboard_service import StoryboardService
from video_generator.tests.test_openai_storyboard import SAMPLE_AI_PAYLOAD


class StoryboardServiceTests(SimpleTestCase):
    @patch("video_generator.services.storyboard_service.build_storyboard_audio", return_value=[])
    @patch(
        "video_generator.services.storyboard_service.generate_openai_storyboard",
    )
    def test_generate_returns_scenes(self, mock_openai, _mock_audio) -> None:
        mock_openai.return_value = [
            {
                "id": "hook_test",
                "type": "hook",
                "startFrame": 0,
                "durationInFrames": 90,
                "headline": "Test",
            }
        ]
        service = StoryboardService(provider="openai")
        result = service.generate(
            code="function add(a, b) {\n  return a + b;\n}",
            language="javascript",
        )
        self.assertIn("scenes", result)
        self.assertGreater(len(result["scenes"]), 0)
        self.assertEqual(result["scenes"][0]["type"], "hook")


class StoryboardAPITests(SimpleTestCase):
    def setUp(self) -> None:
        self.client = APIClient()

    @patch("video_generator.services.storyboard_service.build_storyboard_audio", return_value=[])
    @patch(
        "video_generator.services.storyboard_service.generate_openai_storyboard",
        return_value=[
            {
                "id": "hook_1",
                "type": "hook",
                "label": "Hook",
                "startFrame": 0,
                "durationInFrames": 90,
                "headline": "Test hook",
            }
        ],
    )
    def test_post_storyboard_without_trailing_slash(self, _mock_openai, _mock_audio) -> None:
        url = reverse("storyboard-no-slash")
        payload = {
            "code": "print('hi')",
            "language": "python",
        }
        response = self.client.post(url, payload, format="json")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    @patch("video_generator.services.storyboard_service.build_storyboard_audio", return_value=[])
    @patch(
        "video_generator.services.storyboard_service.generate_openai_storyboard",
        return_value=[
            {
                "id": "hook_1",
                "type": "hook",
                "label": "Hook",
                "startFrame": 0,
                "durationInFrames": 90,
                "headline": SAMPLE_AI_PAYLOAD["scenes"][0]["headline"],
                "subtext": "Quick walkthrough",
            },
            {
                "id": "hl_1",
                "type": "codeHighlight",
                "label": "Highlight",
                "startFrame": 78,
                "durationInFrames": 135,
                "lineStart": 1,
                "lineEnd": 2,
                "focusLine": 1,
                "scrollToFocus": True,
                "narration": "The base case",
            },
        ],
    )
    def test_post_storyboard_success(self, _mock_openai, _mock_audio) -> None:
        url = reverse("storyboard")
        payload = {
            "code": "def greet(name):\n    return f'Hello, {name}'",
            "language": "python",
        }
        response = self.client.post(url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("scenes", response.data)
        self.assertIsInstance(response.data["scenes"], list)
        self.assertGreater(len(response.data["scenes"]), 0)

    def test_post_storyboard_invalid_language(self) -> None:
        url = reverse("storyboard")
        response = self.client.post(
            url,
            {"code": "print('hi')", "language": "ruby"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_post_storyboard_empty_code(self) -> None:
        url = reverse("storyboard")
        response = self.client.post(
            url,
            {"code": "   ", "language": "javascript"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
