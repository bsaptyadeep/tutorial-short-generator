from pathlib import Path
from unittest.mock import patch

from django.test import SimpleTestCase, override_settings

from video_generator.services.audio_builder import build_audio_tracks, build_storyboard_audio
from video_generator.services.speech_text import scene_speech_text

SCENES = [
    {
        "id": "hook_1",
        "type": "hook",
        "startFrame": 0,
        "durationInFrames": 90,
        "headline": "Hello world",
        "subtext": None,
    },
    {
        "id": "hl_1",
        "type": "codeHighlight",
        "startFrame": 78,
        "durationInFrames": 120,
        "lineStart": 1,
        "lineEnd": 2,
        "narration": "Look at this line",
    },
]


class SpeechTextTests(SimpleTestCase):
    def test_hook_and_highlight(self) -> None:
        self.assertEqual(scene_speech_text(SCENES[0]), "Hello world")
        self.assertEqual(scene_speech_text(SCENES[1]), "Look at this line")


class AudioBuilderTests(SimpleTestCase):
    @override_settings(OPENAI_API_KEY="")
    def test_storyboard_audio_disabled_without_key(self) -> None:
        self.assertEqual(build_storyboard_audio(SCENES), [])

    @override_settings(
        OPENAI_API_KEY="test",
        API_PUBLIC_URL="http://testserver",
        NARRATION_CACHE_ROOT=Path("/tmp/narration-test"),
    )
    @patch("video_generator.services.audio_builder.synthesize_speech_to_file")
    @patch("video_generator.services.audio_builder.get_audio_duration_seconds", return_value=2.5)
    def test_build_audio_tracks_returns_urls(self, _dur, _tts) -> None:
        import tempfile

        with tempfile.TemporaryDirectory() as tmp:
            with self.settings(NARRATION_CACHE_ROOT=Path(tmp)):
                tracks = build_audio_tracks(SCENES, fps=30)
        self.assertEqual(len(tracks), 2)
        self.assertTrue(tracks[0]["src"].startswith("/api/narration/"))
        self.assertEqual(tracks[0]["startFrame"], 0)
