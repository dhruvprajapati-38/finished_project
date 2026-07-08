import { useState } from 'react'
import {
  Plus,
  Clapperboard,
  Settings,
  LogOut,
  ChevronUp,
  X,
  Clapperboard as StudioIcon,
  LayoutGrid,
  Info,
  MessageSquare,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { groupJobsByDate, truncate } from '@/lib/studio'

const NAV_ITEMS = [
  { view: 'studio', label: 'Video Studio', icon: StudioIcon },
  { view: 'templates', label: 'Template Library', icon: LayoutGrid },
  { view: 'about', label: 'How PromptMotion Works', icon: Info },
  { view: 'feedback', label: 'Feedback & Support', icon: MessageSquare },
]

function initials(name) {
  if (!name) return ''
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')
}

export function Sidebar({
  jobs,
  activeJobId,
  currentView,
  user,
  onSelectJob,
  onNewVideo,
  onNavigate,
  onLogout,
  onClose,
}) {
  const [menuOpen, setMenuOpen] = useState(false)
  const groups = groupJobsByDate(jobs)

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between gap-2 p-3">
        <button
          type="button"
          onClick={onNewVideo}
          className="flex flex-1 items-center gap-2 rounded-xl border border-sidebar-border bg-sidebar px-3 py-2.5 text-sm font-medium transition-colors hover:bg-sidebar-accent"
        >
          <Plus className="size-4" />
          New Video
        </button>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="flex size-9 items-center justify-center rounded-xl text-sidebar-foreground/70 transition-colors hover:bg-sidebar-accent md:hidden"
            aria-label="Close sidebar"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="px-2">
        <h3 className="px-3 py-1.5 text-xs font-medium text-sidebar-foreground/50">
          Navigation
        </h3>
        <ul className="flex flex-col gap-0.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = currentView === item.view
            return (
              <li key={item.view}>
                <button
                  type="button"
                  onClick={() => onNavigate(item.view)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-sidebar-accent',
                    active
                      ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                      : 'text-sidebar-foreground/80',
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="mx-3 my-2 border-t border-sidebar-border" />

      <nav className="flex-1 overflow-y-auto px-2 pb-2">
        {groups.length === 0 && (
          <p className="px-3 py-6 text-center text-xs text-sidebar-foreground/50">
            No videos yet. Start by creating one.
          </p>
        )}
        {groups.map((group) => (
          <div key={group.label} className="mb-3">
            <h3 className="px-3 py-1.5 text-xs font-medium text-sidebar-foreground/50">
              {group.label}
            </h3>
            <ul className="flex flex-col gap-0.5">
              {group.jobs.map((job) => (
                <li key={job.id}>
                  <button
                    type="button"
                    onClick={() => onSelectJob(job.id)}
                    className={cn(
                      'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-sidebar-accent',
                      currentView === 'studio' &&
                        activeJobId === job.id &&
                        'bg-sidebar-accent font-medium text-sidebar-accent-foreground',
                    )}
                    title={job.prompt}
                  >
                    <Clapperboard className="size-4 shrink-0 text-sidebar-foreground/60" />
                    <span className="truncate">{truncate(job.prompt, 26)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <div className="relative border-t border-sidebar-border p-2">
        {user && (
          <>
            {menuOpen && (
              <div className="absolute bottom-full left-2 right-2 mb-1 overflow-hidden rounded-xl border border-sidebar-border bg-popover p-1 text-popover-foreground shadow-lg">
                <button
                  type="button"
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors hover:bg-accent"
                >
                  <Settings className="size-4" />
                  Settings
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false)
                    onLogout()
                  }}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-destructive transition-colors hover:bg-accent"
                >
                  <LogOut className="size-4" />
                  Log out
                </button>
              </div>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              className="flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-sidebar-accent"
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials(user.username) || 'U'}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">
                  {user.username}
                </span>
                <span className="truncate text-xs text-sidebar-foreground/50">
                  {user.email}
                </span>
              </span>
              <ChevronUp
                className={cn(
                  'size-4 text-sidebar-foreground/50 transition-transform',
                  menuOpen && 'rotate-180',
                )}
              />
            </button>
          </>
        )}
      </div>
    </div>
  )
}
