from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import VideoJob

User = get_user_model()


# ---------------------------------------------------------------------------
# Auth
# ---------------------------------------------------------------------------

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["username"],
            email=validated_data.get("email", ""),
            password=validated_data["password"],
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "username", "email", "feedback", "video_url"]
        read_only_fields = ["id", "video_url"]


class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """Adds basic user info to the JWT login response body."""

    def validate(self, attrs):
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


# ---------------------------------------------------------------------------
# Video generation
# ---------------------------------------------------------------------------

class GenerateVideoSerializer(serializers.Serializer):
    """Input payload for POST /api/generate-video/"""

    prompt = serializers.CharField(allow_blank=False, trim_whitespace=True)
    template = serializers.CharField(required=False, default="cinematic")
    duration = serializers.CharField(required=False, default="30s")
    language = serializers.CharField(required=False, default="EN")
    attachments = serializers.IntegerField(required=False, default=0)


class VideoJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = VideoJob
        fields = [
            "id",
            "prompt",
            "template",
            "duration",
            "language",
            "attachments",
            "status",
            "error_message",
            "poster_url",
            "video_url",
            "share_link",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "status",
            "error_message",
            "poster_url",
            "video_url",
            "share_link",
            "created_at",
            "updated_at",
        ]
