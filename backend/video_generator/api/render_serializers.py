from rest_framework import serializers

from video_generator.api.serializers import SceneSerializer, SUPPORTED_LANGUAGES


class RenderRequestSerializer(serializers.Serializer):
    code = serializers.CharField(allow_blank=False, trim_whitespace=False)
    language = serializers.ChoiceField(choices=SUPPORTED_LANGUAGES)
    title = serializers.CharField(max_length=200, default="Untitled Short")
    scenes = SceneSerializer(many=True)

    editor_theme = serializers.ChoiceField(
        choices=("vs-dark", "vs-light", "hc-black"),
        default="vs-dark",
        required=False,
    )
    font_size = serializers.IntegerField(default=28, min_value=12, max_value=48, required=False)
    show_line_numbers = serializers.BooleanField(default=True, required=False)
    accent_color = serializers.CharField(max_length=32, default="#8b5cf6", required=False)

    def validate_code(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Code cannot be empty.")
        return value

    def validate_scenes(self, value: list) -> list:
        if not value:
            raise serializers.ValidationError("Scenes cannot be empty.")
        return value


class JobStatusSerializer(serializers.Serializer):
    id = serializers.CharField()
    status = serializers.CharField()
    progress = serializers.FloatField()
    stage = serializers.CharField()
    created_at = serializers.CharField()
    updated_at = serializers.CharField()
    output_url = serializers.CharField(allow_null=True)
    error = serializers.CharField(allow_null=True, required=False)
    output_filename = serializers.CharField(required=False)
    rendered_frames = serializers.IntegerField(required=False, allow_null=True)
    total_frames = serializers.IntegerField(required=False, allow_null=True)
