from rest_framework import status
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework.views import APIView

from video_generator.api.serializers import (
    StoryboardRequestSerializer,
    StoryboardResponseSerializer,
)
from video_generator.services.storyboard_service import (
    OpenAIConfigurationError,
    OpenAIInvalidResponseError,
    OpenAIRequestError,
    StoryboardService,
    UnsupportedLanguageError,
)


class StoryboardView(APIView):
    """POST /api/storyboard — generate scene timeline from code via OpenAI."""

    def __init__(self, **kwargs) -> None:
        super().__init__(**kwargs)
        self.storyboard_service = StoryboardService()

    def post(self, request: Request) -> Response:
        serializer = StoryboardRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        code = serializer.validated_data["code"]
        language = serializer.validated_data["language"]

        try:
            result = self.storyboard_service.generate(code=code, language=language)
        except UnsupportedLanguageError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        except OpenAIConfigurationError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except OpenAIInvalidResponseError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        except OpenAIRequestError as exc:
            code_status = exc.status_code or status.HTTP_502_BAD_GATEWAY
            if code_status not in (
                status.HTTP_429_TOO_MANY_REQUESTS,
                status.HTTP_502_BAD_GATEWAY,
                status.HTTP_503_SERVICE_UNAVAILABLE,
            ):
                code_status = status.HTTP_502_BAD_GATEWAY
            return Response({"detail": str(exc)}, status=code_status)

        response_serializer = StoryboardResponseSerializer(data=result)
        response_serializer.is_valid(raise_exception=True)

        return Response(response_serializer.data, status=status.HTTP_200_OK)
