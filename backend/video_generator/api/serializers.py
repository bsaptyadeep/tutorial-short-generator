from rest_framework import serializers

SUPPORTED_LANGUAGES = ("javascript", "python", "cpp")


class StoryboardRequestSerializer(serializers.Serializer):
    code = serializers.CharField(allow_blank=False, trim_whitespace=False)
    language = serializers.ChoiceField(choices=SUPPORTED_LANGUAGES)

    def validate_code(self, value: str) -> str:
        if not value.strip():
            raise serializers.ValidationError("Code cannot be empty.")
        return value


class TransitionSerializer(serializers.Serializer):
    kind = serializers.CharField()
    durationInFrames = serializers.IntegerField(min_value=0)


class SceneTransitionSerializer(serializers.Serializer):
    transition = TransitionSerializer()


class SceneSerializer(serializers.Serializer):
    """Validates outgoing scene shape (read-only in responses)."""

    id = serializers.CharField()
    type = serializers.CharField()
    startFrame = serializers.IntegerField(min_value=0)
    durationInFrames = serializers.IntegerField(min_value=1)
    label = serializers.CharField(required=False, allow_null=True)

    # Optional fields per scene type — passthrough from service
    headline = serializers.CharField(required=False)
    subtext = serializers.CharField(required=False)
    text = serializers.CharField(required=False)
    lineStart = serializers.IntegerField(required=False)
    lineEnd = serializers.IntegerField(required=False)
    focusLine = serializers.IntegerField(required=False)
    scrollToFocus = serializers.BooleanField(required=False)
    narration = serializers.CharField(required=False)
    transitionIn = SceneTransitionSerializer(required=False)
    transitionOut = SceneTransitionSerializer(required=False, allow_null=True)


class AudioTrackSerializer(serializers.Serializer):
    id = serializers.CharField()
    sceneId = serializers.CharField()
    src = serializers.CharField()
    startFrame = serializers.IntegerField(min_value=0)
    durationInFrames = serializers.IntegerField(min_value=1)


class StoryboardResponseSerializer(serializers.Serializer):
    scenes = SceneSerializer(many=True)
    audioTracks = AudioTrackSerializer(many=True, required=False)
