import uuid

from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """
    Custom user model (AUTH_USER_MODEL = 'core.User').

    Extra fields requested by the integration spec:
      - feedback:   free-text feedback submitted from the Feedback & Support page.
      - video_url:  convenience pointer to the user's most recently generated
                     video (kept in sync by the Celery render task). The full
                     history lives in VideoJob, this is just a fast "latest" lookup.
    """

    feedback = models.TextField(blank=True, default="")
    video_url = models.URLField(blank=True, default="")

    def __str__(self):
        return self.username


class VideoJob(models.Model):
    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending"
        GENERATING_SCRIPT = "GENERATING_SCRIPT", "Generating script"
        RENDERING = "RENDERING", "Rendering"
        COMPLETED = "COMPLETED", "Completed"
        FAILED = "FAILED", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        User, on_delete=models.CASCADE, related_name="videos", null=True, blank=True
    )

    prompt = models.TextField()
    template = models.CharField(max_length=32, default="cinematic")
    duration = models.CharField(max_length=8, default="30s")
    language = models.CharField(max_length=8, default="EN")
    attachments = models.PositiveIntegerField(default=0)

    # Raw JSON returned by Grok, fed straight into `npx remotion render --props`.
    remotion_props = models.JSONField(null=True, blank=True)

    status = models.CharField(
        max_length=32, choices=Status.choices, default=Status.PENDING
    )
    error_message = models.TextField(blank=True, default="")

    poster_url = models.URLField(blank=True, default="")
    video_url = models.URLField(blank=True, default="")
    share_link = models.URLField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.id} ({self.status})"
