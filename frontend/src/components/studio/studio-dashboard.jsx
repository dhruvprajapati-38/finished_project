import { useEffect, useRef, useState } from 'react'
import {
  Menu,
  Clapperboard,
  Paperclip,
  LayoutGrid,
  Info,
  MessageSquare,
} from 'lucide-react'
import { Sidebar } from './sidebar'
import { Composer } from './composer'
import { WelcomeState } from './welcome-state'
import { JobResponse } from './job-response'
import { TemplateLibraryPage } from './template-library-page'
import { AboutPage } from './about-page'
import { AccountPage } from './account-page'
import { FeedbackPage } from './feedback-page'
import { ToastProvider } from './toast'
import {
  fetchJobs,
  generateVideo,
  pollVideoStatus,
  fetchMe,
  getAccessToken,
  logoutUser,
} from '@/lib/api'

const POLL_INTERVAL_MS = 1800

const DEFAULT_SETTINGS = {
  template: 'cinematic',
  duration: '30s',
  language: 'EN',
}

const VIEW_META = {
  studio: { label: 'Video Studio', icon: Clapperboard },
  templates: { label: 'Template Library', icon: LayoutGrid },
  about: { label: 'How PromptMotion Works', icon: Info },
  feedback: { label: 'Feedback & Support', icon: MessageSquare },
}

export function StudioDashboard() {
  const [jobs, setJobs] = useState([])
  const [activeJobId, setActiveJobId] = useState(null)
  const [draft, setDraft] = useState('')
  const [settings, setSettings] = useState(DEFAULT_SETTINGS)
  const [attachments, setAttachments] = useState(0)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [view, setView] = useState('studio')
  const [user, setUser] = useState(null)
  const streamEndRef = useRef(null)

  const activeJob = jobs.find((j) => j.id === activeJobId) ?? null

  // Restore the session on page load/refresh if a JWT is already stored
  // (e.g. after the /dashboard redirect from AccountPage).
  useEffect(() => {
    if (user) return
    const token = getAccessToken()
    if (!token) return
    fetchMe()
      .then(setUser)
      .catch(() => {}) // stale/expired token - fall back to the login screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Load existing jobs from the backend once the user is signed in.
  useEffect(() => {
    if (!user) return
    fetchJobs()
      .then(setJobs)
      .catch((err) => console.error('Failed to load jobs:', err))
  }, [user])

  useEffect(() => {
    if (view === 'studio') {
      streamEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [activeJob?.status, activeJobId, view])

  // Poll the backend for the active job's status while it's still processing.
  // pollVideoStatus stops itself automatically once status is COMPLETED/FAILED.
  useEffect(() => {
    if (!activeJob || activeJob.status === 'COMPLETED' || activeJob.status === 'FAILED') return

    const stopPolling = pollVideoStatus(activeJob.id, {
      intervalMs: POLL_INTERVAL_MS,
      onUpdate: (updated) => {
        setJobs((prev) => prev.map((job) => (job.id === updated.id ? updated : job)))
      },
      onError: (err) => console.error('Failed to poll job status:', err),
    })

    return () => stopPolling()
  }, [activeJob?.id, activeJob?.status])

  const handleSubmit = async () => {
    const prompt = draft.trim()
    if (!prompt) return
    setDraft('')
    try {
      // POST /api/generate-video/: Grok turns the prompt into Remotion
      // props synchronously, then a Celery task is queued for the render.
      const newJob = await generateVideo({ prompt, settings, attachments })
      setJobs((prev) => [newJob, ...prev])
      setActiveJobId(newJob.id)
    } catch (err) {
      console.error('Failed to generate video:', err)
      setDraft(prompt)
      return
    }
    setAttachments(0)
    setSidebarOpen(false)
  }

  const handleNewVideo = () => {
    setView('studio')
    setActiveJobId(null)
    setDraft('')
    setAttachments(0)
    setSidebarOpen(false)
  }

  const handleSelectJob = (id) => {
    setView('studio')
    setActiveJobId(id)
    setSidebarOpen(false)
  }

  const handleNavigate = (next) => {
    setView(next)
    setSidebarOpen(false)
  }

  const handleAuthenticate = (authUser) => {
    setUser(authUser)
    setView('studio')
  }

  const handleLogout = () => {
    logoutUser()
    setUser(null)
    window.history.pushState({}, '', '/')
  }

  const ViewIcon = VIEW_META[view].icon

  // Gate the entire dashboard behind login — nothing below this renders
  // until a user is authenticated.
  if (!user) {
    return <AccountPage onAuthenticate={handleAuthenticate} />
  }

  return (
    <ToastProvider>
      <div className="flex h-dvh w-full overflow-hidden bg-background">
        {/* Desktop sidebar */}
        <aside className="hidden w-72 shrink-0 border-r border-sidebar-border md:block">
          <Sidebar
            jobs={jobs}
            activeJobId={activeJobId}
            currentView={view}
            user={user}
            onSelectJob={handleSelectJob}
            onNewVideo={handleNewVideo}
            onNavigate={handleNavigate}
            onLogout={handleLogout}
          />
        </aside>

        {/* Mobile slide-out sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <button
              type="button"
              aria-label="Close sidebar overlay"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-foreground/40"
            />
            <div className="absolute inset-y-0 left-0 w-72 max-w-[85%] border-r border-sidebar-border shadow-xl">
              <Sidebar
                jobs={jobs}
                activeJobId={activeJobId}
                currentView={view}
                user={user}
                onSelectJob={handleSelectJob}
                onNewVideo={handleNewVideo}
                onNavigate={handleNavigate}
                onLogout={handleLogout}
                onClose={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center gap-3 border-b border-border px-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="size-5" />
            </button>
            <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
              <ViewIcon className="size-4" />
              {VIEW_META[view].label}
            </span>
          </header>

          <main className="flex min-h-0 flex-1 flex-col">
            <div
              key={view}
              className="flex min-h-0 flex-1 flex-col duration-300 animate-in"
            >
              {view === 'studio' && (
                <>
                  {activeJob ? (
                    <div className="flex-1 overflow-y-auto">
                      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-8">
                        <div className="flex justify-end">
                          <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-primary px-4 py-2.5 text-sm text-primary-foreground">
                            {activeJob.attachments > 0 && (
                              <span className="mb-1.5 inline-flex items-center gap-1 text-xs opacity-80">
                                <Paperclip className="size-3" />
                                {activeJob.attachments} attachment
                                {activeJob.attachments > 1 ? 's' : ''}
                              </span>
                            )}
                            <p className="text-pretty">{activeJob.prompt}</p>
                          </div>
                        </div>
                        <JobResponse job={activeJob} />
                        <div ref={streamEndRef} />
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-1 items-center justify-center overflow-y-auto">
                      <WelcomeState onSelectPrompt={setDraft} />
                    </div>
                  )}

                  <Composer
                    value={draft}
                    onValueChange={setDraft}
                    settings={settings}
                    onSettingsChange={setSettings}
                    attachments={attachments}
                    onAttachmentsChange={setAttachments}
                    onSubmit={handleSubmit}
                    disabled={activeJob != null && activeJob.status !== 'COMPLETED'}
                  />
                </>
              )}

              {view === 'templates' && (
                <TemplateLibraryPage
                  onUsePrompt={(template) => {
                    setView('studio')
                    setActiveJobId(null)
                    setDraft(template.prompt)
                  }}
                />
              )}

              {view === 'about' && <AboutPage />}

              {view === 'feedback' && <FeedbackPage />}
            </div>
          </main>
        </div>
      </div>
    </ToastProvider>
  )
}
