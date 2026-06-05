from django.test import SimpleTestCase

from video_generator.services.duration_planner import (
    MAX_DURATION_SECONDS,
    MIN_DURATION_SECONDS,
    compute_target_duration_seconds,
    recommended_max_highlights,
)
from video_generator.services.scene_builder import apply_timeline_layout
from video_generator.services.duration_planner import FPS, timeline_total_frames


SMALL_CODE = "def add(a, b):\n    return a + b\n"

LARGE_CODE = "\n".join(
    [f"def fn_{i}(x):\n    return x + {i}" for i in range(20)]
)


class DurationPlannerTests(SimpleTestCase):
    def test_small_code_targets_short_video(self) -> None:
        seconds = compute_target_duration_seconds(SMALL_CODE)
        self.assertGreaterEqual(seconds, MIN_DURATION_SECONDS)
        self.assertLessEqual(seconds, 24)

    def test_large_code_targets_longer_video(self) -> None:
        seconds = compute_target_duration_seconds(LARGE_CODE)
        self.assertGreaterEqual(seconds, 40)
        self.assertLessEqual(seconds, MAX_DURATION_SECONDS)

    def test_recommended_highlights_scale_with_size(self) -> None:
        self.assertLessEqual(recommended_max_highlights(SMALL_CODE), 2)
        self.assertGreaterEqual(recommended_max_highlights(LARGE_CODE), 4)

    def test_timeline_hits_target_for_small_code(self) -> None:
        scenes = [
            {"type": "hook", "id": "h"},
            {"type": "codeHighlight", "id": "c"},
            {"type": "explanation", "id": "e"},
        ]
        laid_out = apply_timeline_layout(scenes, code=SMALL_CODE)
        target_frames = compute_target_duration_seconds(SMALL_CODE) * FPS
        total = timeline_total_frames(laid_out)
        self.assertAlmostEqual(total, target_frames, delta=FPS * 2)

    def test_timeline_scales_up_for_large_code(self) -> None:
        scenes = [{"type": "hook", "id": "h"}] + [
            {"type": t, "id": f"{t}_{i}"}
            for i in range(5)
            for t in ("codeHighlight", "explanation")
        ]
        small_total = timeline_total_frames(
            apply_timeline_layout(scenes, code=SMALL_CODE)
        )
        large_total = timeline_total_frames(
            apply_timeline_layout(scenes, code=LARGE_CODE)
        )
        self.assertGreater(large_total, small_total)
