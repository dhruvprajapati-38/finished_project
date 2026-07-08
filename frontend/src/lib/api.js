// ---------------------------------------------------------------------------
// API client: JWT auth + AI video generation pipeline
// ---------------------------------------------------------------------------
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

const ACCESS_TOKEN_KEY = 'studio_access_token'
const REFRESH_TOKEN_KEY = 'studio_refresh_token'

// --- token storage -----------------------------------------------------
export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

function setTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_TOKEN_KEY, access)
  if (refresh) localStorage.setItem(REFRESH_TOKEN_KEY, refresh)
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
}

// --- low level fetch wrapper --------------------------------------------
async function request(path, options = {}, { auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  const token = getAccessToken()
  if (auth && token) headers.Authorization = `Bearer ${token}`

  let res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })

  // Access token expired -> try one silent refresh, then retry once.
  if (res.status === 401 && auth) {
    const refreshed = await tryRefreshToken()
    if (refreshed) {
      headers.Authorization = `Bearer ${getAccessToken()}`
      res = await fetch(`${API_BASE_URL}${path}`, { ...options, headers })
    }
  }

  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`API ${res.status}: ${text || res.statusText}`)
  }
  if (res.status === 204) return null
  return res.json()
}

async function tryRefreshToken() {
  const refresh = localStorage.getItem(REFRESH_TOKEN_KEY)
  if (!refresh) return false
  try {
    const data = await request(
      '/auth/refresh/',
      { method: 'POST', body: JSON.stringify({ refresh }) },
      { auth: false },
    )
    setTokens({ access: data.access })
    return true
  } catch {
    clearTokens()
    return false
  }
}

// ---------------------------------------------------------------------------
// Auth: register / login / logout
// ---------------------------------------------------------------------------

export async function registerUser({ username, email, password }) {
  return request(
    '/auth/register/',
    { method: 'POST', body: JSON.stringify({ username, email, password }) },
    { auth: false },
  )
}

export async function loginUser({ username, password }) {
  const data = await request(
    '/auth/login/',
    { method: 'POST', body: JSON.stringify({ username, password }) },
    { auth: false },
  )
  setTokens({ access: data.access, refresh: data.refresh })
  return data.user
}

export function logoutUser() {
  clearTokens()
}

export async function fetchMe() {
  return request('/auth/me/')
}

export async function submitFeedback(feedback) {
  return request('/auth/me/', { method: 'PATCH', body: JSON.stringify({ feedback }) })
}

// ---------------------------------------------------------------------------
// Video generation pipeline
// ---------------------------------------------------------------------------

function toFrontendJob(job) {
  return {
    id: job.id,
    prompt: job.prompt,
    status: job.status,
    errorMessage: job.error_message,
    createdAt: new Date(job.created_at).getTime(),
    settings: {
      template: job.template,
      duration: job.duration,
      language: job.language,
    },
    attachments: job.attachments,
    posterUrl: job.poster_url || undefined,
    videoUrl: job.video_url || undefined,
    shareLink: job.share_link || undefined,
  }
}

export async function fetchJobs() {
  const data = await request('/jobs/')
  const results = Array.isArray(data) ? data : data.results
  return results.map(toFrontendJob)
}

export async function fetchJob(id) {
  const data = await request(`/jobs/${id}/`)
  return toFrontendJob(data)
}

/**
 * POST /generate-video/  — kicks off the Grok -> Celery -> Remotion pipeline.
 * Returns the freshly created job (status: PENDING).
 */
export async function generateVideo({ prompt, settings, attachments }) {
  const data = await request('/generate-video/', {
    method: 'POST',
    body: JSON.stringify({
      prompt,
      template: settings.template,
      duration: settings.duration,
      language: settings.language,
      attachments,
    }),
  })
  return toFrontendJob(data)
}

/**
 * Simple polling helper: hits GET /api/jobs/{id}/ every `intervalMs` until
 * the job reaches COMPLETED or FAILED (i.e. `video_url` is populated or the
 * pipeline errored out), calling `onUpdate` on every tick.
 *
 * Usage:
 *   const stop = pollVideoStatus(job.id, {
 *     onUpdate: (job) => setJobs((prev) => prev.map((j) => j.id === job.id ? job : j)),
 *     onDone: (job) => console.log('video ready:', job.videoUrl),
 *   })
 *   // later: stop()
 */
export function pollVideoStatus(jobId, { onUpdate, onDone, onError, intervalMs = 2500 } = {}) {
  let cancelled = false

  const tick = async () => {
    if (cancelled) return
    try {
      const job = await fetchJob(jobId)
      onUpdate?.(job)

      if (job.status === 'COMPLETED' || job.videoUrl) {
        onDone?.(job)
        return // stop polling
      }
      if (job.status === 'FAILED') {
        onError?.(job)
        return // stop polling
      }
      setTimeout(tick, intervalMs)
    } catch (err) {
      onError?.(err)
      setTimeout(tick, intervalMs) // keep trying through transient network errors
    }
  }

  tick()
  return () => {
    cancelled = true
  }
}
