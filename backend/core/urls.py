from django.urls import path
from rest_framework.routers import DefaultRouter

from .views import (
    GenerateVideoView,
    LoginView,
    MeView,
    RefreshView,
    RegisterView,
    VideoJobViewSet,
)

router = DefaultRouter()
router.register("jobs", VideoJobViewSet, basename="job")

urlpatterns = [
    # --- Auth ---
    path("auth/register/", RegisterView.as_view(), name="auth-register"),
    path("auth/login/", LoginView.as_view(), name="auth-login"),
    path("auth/refresh/", RefreshView.as_view(), name="auth-refresh"),
    path("auth/me/", MeView.as_view(), name="auth-me"),
    # --- Core video pipeline ---
    path("generate-video/", GenerateVideoView.as_view(), name="generate-video"),
] + router.urls
