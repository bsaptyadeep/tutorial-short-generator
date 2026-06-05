import json
from unittest.mock import MagicMock, patch

from django.test import SimpleTestCase, override_settings

from video_generator.services.openai_storyboard import (
    OpenAIConfigurationError,
    OpenAIInvalidResponseError,
    _build_response_schema,
    generate_openai_storyboard,
)
from video_generator.services.scene_builder import (
    SceneValidationError,
    apply_timeline_layout,
    normalize_ai_scenes,
)
from video_generator.services.storyboard_service import StoryboardService


SAMPLE_AI_PAYLOAD = {
    "scenes": [
        {
            "type": "hook",
            "label": "Hook",
            "headline": "99% of developers miss this trick",
            "subtext": "Quick walkthrough",
        },
        {
            "type": "codeHighlight",
            "label": "Highlight",
            "lineStart": 1,
            "lineEnd": 2,
            "narration": "The base case",
        },
        {
            "type": "explanation",
            "label": "Explain",
            "text": "This stops the recursion early.",
            "lineStart": 1,
            "lineEnd": 2,
        },
    ]
}

CODE = """function fib(n) {
  if (n <= 1) return n;
  return fib(n - 1) + fib(n - 2);
}"""


class SceneBuilderTests(SimpleTestCase):
    def test_normalize_accepts_code_highlight_alias(self) -> None:
        raw = [
            {
                "type": "code-highlight",
                "label": "H",
                "lineStart": 1,
                "lineEnd": 1,
                "narration": "line one",
            },
        ]
        with self.assertRaises(SceneValidationError):
            normalize_ai_scenes(
                [{"type": "explanation", "label": "E", "text": "x"}],
                CODE,
            )

        hook_first = [
            {"type": "hook", "label": "Hook", "headline": "Title"},
            *raw,
            {"type": "explanation", "label": "E", "text": "Explained."},
        ]
        scenes = normalize_ai_scenes(hook_first, CODE)
        self.assertEqual(scenes[1]["type"], "codeHighlight")

    def test_apply_timeline_layout_assigns_frames(self) -> None:
        normalized = normalize_ai_scenes(SAMPLE_AI_PAYLOAD["scenes"], CODE)
        timed = apply_timeline_layout(normalized, code=CODE)
        self.assertEqual(timed[0]["startFrame"], 0)
        self.assertGreater(timed[0]["durationInFrames"], 0)
        self.assertIn("id", timed[0])


class OpenAIResponseSchemaTests(SimpleTestCase):
    def test_strict_schema_required_matches_properties(self) -> None:
        schema = _build_response_schema()
        items = schema["properties"]["scenes"]["items"]["anyOf"]

        for variant in items:
            props = set(variant["properties"].keys())
            required = set(variant["required"])
            self.assertEqual(
                props,
                required,
                msg=f"strict schema mismatch for {variant['properties']['type'].get('const')}",
            )


class OpenAIStoryboardTests(SimpleTestCase):
    @override_settings(OPENAI_API_KEY="")
    def test_missing_api_key_raises(self) -> None:
        with self.assertRaises(OpenAIConfigurationError):
            generate_openai_storyboard(CODE, "javascript")

    @override_settings(OPENAI_API_KEY="test-key", OPENAI_MODEL="gpt-4o-mini")
    @patch("video_generator.services.openai_storyboard._get_client")
    def test_generate_parses_structured_response(self, mock_get_client: MagicMock) -> None:
        mock_message = MagicMock()
        mock_message.content = json.dumps(SAMPLE_AI_PAYLOAD)

        mock_choice = MagicMock()
        mock_choice.message = mock_message

        mock_completion = MagicMock()
        mock_completion.choices = [mock_choice]

        mock_client = MagicMock()
        mock_client.chat.completions.create.return_value = mock_completion
        mock_get_client.return_value = mock_client

        scenes = generate_openai_storyboard(CODE, "javascript")

        self.assertGreaterEqual(len(scenes), 3)
        self.assertEqual(scenes[0]["type"], "hook")
        self.assertEqual(scenes[0]["headline"], "99% of developers miss this trick")
        self.assertIn("startFrame", scenes[0])

    @override_settings(OPENAI_API_KEY="test-key")
    @patch("video_generator.services.openai_storyboard._get_client")
    def test_invalid_json_raises(self, mock_get_client: MagicMock) -> None:
        mock_message = MagicMock()
        mock_message.content = '{"scenes": []}'

        mock_choice = MagicMock()
        mock_choice.message = mock_message

        mock_client = MagicMock()
        mock_client.chat.completions.create.return_value = MagicMock(
            choices=[mock_choice]
        )
        mock_get_client.return_value = mock_client

        with self.assertRaises(OpenAIInvalidResponseError):
            generate_openai_storyboard(CODE, "javascript")


class StoryboardServiceProviderTests(SimpleTestCase):
    @patch("video_generator.services.storyboard_service.build_storyboard_audio", return_value=[])
    @patch(
        "video_generator.services.storyboard_service.generate_openai_storyboard",
        return_value=SAMPLE_AI_PAYLOAD["scenes"],
    )
    def test_openai_provider(self, _mock_openai: MagicMock, _mock_audio: MagicMock) -> None:
        service = StoryboardService(provider="openai")
        result = service.generate(CODE, "javascript")
        self.assertIn("scenes", result)

    def test_mock_provider(self) -> None:
        service = StoryboardService(provider="mock")
        result = service.generate(CODE, "javascript")
        self.assertEqual(result["scenes"][0]["type"], "hook")
