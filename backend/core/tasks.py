import json
import logging
import os
import subprocess
import uuid

import boto3
from celery import shared_task
from django.conf import settings

logger = logging.getLogger(__name__)


def _upload_to_s3(local_path: str, filename: str) -> str:
    s3 = boto3.client(
        "s3",
        region_name=settings.AWS_S3_REGION_NAME,
        aws_access_key_id=settings.AWS_ACCESS_KEY_ID,
        aws_secret_access_key=settings.AWS_SECRET_ACCESS_KEY,
    )
    key = f"videos/{filename}"
    s3.upload_file(
        local_path,
        settings.AWS_STORAGE_BUCKET_NAME,
        key,
        ExtraArgs={"ContentType": "video/mp4", "ACL": "public-read"},
    )
    return f"https://{settings.AWS_STORAGE_BUCKET_NAME}.s3.{settings.AWS_S3_REGION_NAME}.amazonaws.com/{key}"


def _store_locally(local_path: str, filename: str) -> str:
    """
    Dev fallback: the rendered file already lives on the shared
    `video_storage` Docker volume (mounted at settings.VIDEO_OUTPUT_DIR for
    both celery_worker and backend). We just expose it through Django's
    media URL so the frontend can play it directly.
    """
    dest_dir = os.path.join(settings.MEDIA_ROOT, "videos")
    os.makedirs(dest_dir, exist_ok=True)
    dest_path = os.path.join(dest_dir, filename)
    if os.path.abspath(local_path) != os.path.abspath(dest_path):
        os.replace(local_path, dest_path)
    return f"{settings.MEDIA_URL}videos/{filename}"


@shared_task(bind=True, max_retries=2)
def render_video_task(self, job_id):
    """
    Celery worker step of the pipeline:
      1. Load the VideoJob (already has `remotion_props` from Grok).
      2. Write props to a temp JSON file.
      3. Shell out to `npx remotion render` inside the Remotion project.
      4. Upload the resulting .mp4 to S3 (prod) or the shared volume (dev).
      5. Persist the final URL on VideoJob + User.video_url, mark COMPLETED.
    """
    from .models import VideoJob  # local import avoids app-loading issues

    try:
        job = VideoJob.objects.get(id=job_id)
    except VideoJob.DoesNotExist:
        logger.error("VideoJob %s not found", job_id)
        return

    try:
        job.status = VideoJob.Status.GENERATING_SCRIPT
        job.save(update_fields=["status", "updated_at"])

        # 1. Write the Grok-generated props next to the Remotion project.
        os.makedirs(settings.REMOTION_OUTPUT_DIR, exist_ok=True)
        props_path = os.path.join(settings.REMOTION_OUTPUT_DIR, f"{job.id}.props.json")
        with open(props_path, "w") as f:
            json.dump(job.remotion_props or {}, f)

        filename = f"{job.id}.mp4"
        output_path = os.path.join(settings.REMOTION_OUTPUT_DIR, filename)

        job.status = VideoJob.Status.RENDERING
        job.save(update_fields=["status", "updated_at"])

        # 2. Trigger the Remotion Node.js render.
        cmd = [
            "npx",
            "remotion",
            "render",
            settings.REMOTION_ENTRY_POINT,   # e.g. "src/index.ts"
            settings.REMOTION_COMPOSITION_ID,  # e.g. "MainVideo"
            output_path,
            f"--props={props_path}",
        ]
        result = subprocess.run(
            cmd,
            cwd=settings.REMOTION_PROJECT_DIR,
            capture_output=True,
            text=True,
            timeout=settings.REMOTION_RENDER_TIMEOUT,
        )
        if result.returncode != 0:
            raise RuntimeError(f"Remotion render failed: {result.stderr[-2000:]}")

        # 3. Upload / expose the rendered file.
        if settings.USE_S3:
            final_url = _upload_to_s3(output_path, filename)
        else:
            final_url = _store_locally(output_path, filename)

        # 4. Persist results.
        job.video_url = final_url
        job.poster_url = job.poster_url or ""
        job.share_link = f"{settings.FRONTEND_BASE_URL}/v/{job.id}"
        job.status = VideoJob.Status.COMPLETED
        job.save(
            update_fields=[
                "video_url",
                "poster_url",
                "share_link",
                "status",
                "updated_at",
            ]
        )

        if job.user_id:
            job.user.video_url = final_url
            job.user.save(update_fields=["video_url"])

    except Exception as exc:  # noqa: BLE001
        logger.exception("render_video_task failed for job %s", job_id)
        job.status = VideoJob.Status.FAILED
        job.error_message = str(exc)[:2000]
        job.save(update_fields=["status", "error_message", "updated_at"])
        raise
    finally:
        try:
            os.remove(props_path)
        except (OSError, NameError):
            pass
