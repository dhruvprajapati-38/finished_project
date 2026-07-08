from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import User, VideoJob


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    fieldsets = UserAdmin.fieldsets + (
        ("Studio data", {"fields": ("feedback", "video_url")}),
    )


@admin.register(VideoJob)
class VideoJobAdmin(admin.ModelAdmin):
    list_display = ("id", "user", "prompt", "status", "template", "duration", "created_at")
    list_filter = ("status", "template")
    search_fields = ("prompt", "user__username")
