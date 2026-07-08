from django.contrib.auth import get_user_model
from rest_framework import generics, mixins, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .grok_client import GrokAPIError, call_grok
from .models import VideoJob
from .serializers import (
    CustomTokenObtainPairSerializer,
    GenerateVideoSerializer,
    RegisterSerializer,
    UserSerializer,
    VideoJobSerializer,
)
from .tasks import render_video_task

User = get_user_model()


# ---------------------------------------------------------------------------
# Auth: register + JWT login/refresh
# ---------------------------------------------------------------------------

class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/  -> creates the user (no auto-login)."""

    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]


class LoginView(TokenObtainPairView):
    """
    POST /api/auth/login/  {username, password}
    -> {access, refresh, user}
    The frontend stores access/refresh and redirects to /dashboard on success.
    """

    serializer_class = CustomTokenObtainPairSerializer
    permission_classes = [permissions.AllowAny]


class RefreshView(TokenRefreshView):
    """POST /api/auth/refresh/  {refresh} -> {access}"""

    permission_classes = [permissions.AllowAny]


class MeView(APIView):
    """GET /api/auth/me/ -> current user profile (feedback, video_url, ...)."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        # Used by the Feedback & Support page to persist `feedback`.
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


# ---------------------------------------------------------------------------
# Core pipeline: POST /api/generate-video/
# ---------------------------------------------------------------------------

class GenerateVideoView(APIView):
    """
    POST /api/generate-video/   (Authenticated)
    body: {prompt, template?, duration?, language?, attachments?}

    Flow:
      1. Validate input.
      2. Call Grok synchronously to turn the prompt into Remotion props JSON.
         (Fast text completion - a couple seconds - so it's fine to do this
         in-request. If you'd rather never block the request thread, move
         this call inside render_video_task and pass the raw prompt instead.)
      3. Persist a VideoJob row (status=PENDING) with the Grok props attached.
      4. Enqueue the Celery task that does the actual Remotion render + upload.
      5. Return the job immediately so the frontend can start polling it.
    """

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = GenerateVideoSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        payload = serializer.validated_data

        try:
            remotion_props = call_grok(
                prompt=payload["prompt"],
                template=payload["template"],
                duration=payload["duration"],
            )
        except GrokAPIError as exc:
            return Response(
                {"detail": f"Grok generation failed: {exc}"},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        job = VideoJob.objects.create(
            user=request.user,
            prompt=payload["prompt"],
            template=payload["template"],
            duration=payload["duration"],
            language=payload["language"],
            attachments=payload["attachments"],
            remotion_props=remotion_props,
            status=VideoJob.Status.PENDING,
        )

        # Fire-and-forget: the Celery worker picks this up via Redis.
        render_video_task.delay(str(job.id))

        return Response(
            VideoJobSerializer(job).data, status=status.HTTP_201_CREATED
        )


class VideoJobViewSet(
    mixins.ListModelMixin,
    mixins.RetrieveModelMixin,
    viewsets.GenericViewSet,
):
    """
    list:   GET /api/jobs/          - the current user's videos
    detail: GET /api/jobs/{id}/     - used by the frontend to poll status
    """

    serializer_class = VideoJobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return VideoJob.objects.filter(user=self.request.user)
