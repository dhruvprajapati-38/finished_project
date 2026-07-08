"""
Thin client around the xAI (Grok) chat-completions API.

Responsibility: take a free-text video prompt from the user and return a
JSON object of "Remotion props" - i.e. the data structure your Remotion
<Composition> expects (scenes, captions, durations, colors, etc). The exact
shape is up to your Remotion project; this client just enforces that Grok
returns *valid JSON* and nothing else.
"""

import json
import logging

import requests
from django.conf import settings

logger = logging.getLogger(__name__)


class GrokAPIError(Exception):
    pass


REMOTION_SYSTEM_PROMPT = """You are a video pre-production assistant. Given a
user's description of a video they want, respond with ONLY a raw JSON object
(no markdown fences, no commentary) describing the Remotion composition
props. Use this shape:

{
  "title": string,
  "durationInFrames": number,
  "fps": 30,
  "scenes": [
    {"type": "title" | "text" | "image", "text": string, "durationInFrames": number}
  ],
  "backgroundColor": string (hex),
  "textColor": string (hex)
}

Keep total durationInFrames under 1800 (60s at 30fps). Respond with JSON only.
"""


def call_grok(prompt: str, template: str = "cinematic", duration: str = "30s") -> dict:
    """
    Calls the Grok chat completions endpoint and returns parsed JSON props.
    Raises GrokAPIError on any failure (network, non-200, bad JSON).
    """
    api_key = settings.GROK_API_KEY
    if not api_key:
        raise GrokAPIError("GROK_API_KEY is not configured")

    payload = {
        "model": settings.GROK_MODEL,
        "messages": [
            {"role": "system", "content": REMOTION_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": (
                    f"Prompt: {prompt}\n"
                    f"Style/template: {template}\n"
                    f"Target duration: {duration}"
                ),
            },
        ],
        "temperature": 0.7,
    }

    try:
        response = requests.post(
            f"{settings.GROK_API_BASE_URL}/chat/completions",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json=payload,
            timeout=60,
        )
        response.raise_for_status()
    except requests.RequestException as exc:
        logger.exception("Grok API request failed")
        raise GrokAPIError(f"Grok API request failed: {exc}") from exc

    data = response.json()
    try:
        content = data["choices"][0]["message"]["content"]
    except (KeyError, IndexError) as exc:
        raise GrokAPIError(f"Unexpected Grok response shape: {data}") from exc

    # Grok occasionally wraps JSON in ```json fences despite instructions.
    cleaned = content.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        cleaned = cleaned.split("\n", 1)[-1] if "\n" in cleaned else cleaned
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:]
        cleaned = cleaned.strip()

    try:
        props = json.loads(cleaned)
    except json.JSONDecodeError as exc:
        raise GrokAPIError(f"Grok did not return valid JSON: {content!r}") from exc

    return props
