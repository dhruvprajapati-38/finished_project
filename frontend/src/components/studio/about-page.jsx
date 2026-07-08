import { useState } from 'react'
import {
  Info,
  MessageSquare,
  Server,
  ListChecks,
  Sparkles,
  Film,
  Cloud,
  Database,
  Zap,
  Cpu,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const PIPELINE = [
  {
    title: 'Enter Video Details',
    icon: MessageSquare,
    detail:
      'Add your video prompt, select platform, duration, and target audience.Tell us what you want to create.',
  },
  {
    title: 'Upload Brand Assets (Optional)',
    icon: Server,
    detail:
      'Upload your logo, images, or brand colors to personalize your video. This helps Al match your brand style.',
  },
  {
    title: 'Al Understands Your Input',
    icon: ListChecks,
    detail:
      'Our Al analyzes your input and assets to understand the goal, audience, tone, and style.',
  },
  {
    title: 'Al Generates Content',
    icon: Sparkles,
    detail:
      'We generate script, scenes, voiceover, captions, hashtags, music suggestions and more.',
  },
  {
    title: 'Review & Edit',
    icon: Film,
    detail:
      'Preview all generated content. Edit, refine or regenerate until everything is perfect.',
  },
  {
    title: 'Export & Use',
    icon: Cloud,
    detail:
      'Download your complete video package and start creating your video.',
  },
]

const TECH = [
  { label: 'Django', icon: Server },
  { label: 'PostgreSQL', icon: Database },
  { label: 'Celery', icon: ListChecks },
  { label: 'Redis', icon: Zap },
  { label: 'Groq AI', icon: Cpu },
  { label: 'Remotion', icon: Film },
]

export function AboutPage() {
  const [active, setActive] = useState(0)

  return (
    <div className="flex-1 overflow-y-auto">
      <div className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6">
        <header className="flex flex-col gap-2">
          <span className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <Info className="size-4" />
            How PromptMotion Works
          </span>
          <h1 className="text-balance text-2xl font-semibold text-foreground sm:text-3xl">
            The automation engine behind every video
          </h1>
          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-muted-foreground">
            Studio turns a single sentence into a finished, shareable video.
            Behind the minimalist interface sits a resilient, queue-driven
            pipeline that scales rendering independently from the API.
          </p>
        </header>

        <section className="mt-10">
          <h2 className="text-sm font-semibold text-foreground">
            The rendering pipeline
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Select a stage to see what happens under the hood.
          </p>

          <ol className="mt-6 flex flex-col gap-3">
            {PIPELINE.map((step, index) => {
              const Icon = step.icon
              const isActive = index === active
              return (
                <li key={step.title} className="relative">
                  <button
                    type="button"
                    onClick={() => setActive(index)}
                    className={cn(
                      'flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-colors',
                      isActive
                        ? 'border-ring bg-card'
                        : 'border-border bg-card/40 hover:bg-card',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-10 shrink-0 items-center justify-center rounded-xl border transition-colors',
                        isActive
                          ? 'border-transparent bg-primary text-primary-foreground'
                          : 'border-border bg-background text-muted-foreground',
                      )}
                    >
                      <Icon className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="flex items-center gap-2">
                        <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
                          0{index + 1}
                        </span>
                        <span className="text-sm font-medium text-foreground">
                          {step.title}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'overflow-hidden text-xs leading-relaxed text-muted-foreground transition-all duration-300',
                          isActive
                            ? 'max-h-32 opacity-100'
                            : 'max-h-0 opacity-0',
                        )}
                      >
                        {step.detail}
                      </span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="text-sm font-semibold text-foreground">
            Built on a modern stack
          </h2>
          <ul className="mt-4 flex flex-wrap gap-2.5">
            {TECH.map((tech) => {
              const Icon = tech.icon
              return (
                <li key={tech.label}>
                  <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground">
                    <Icon className="size-4 text-muted-foreground" />
                    {tech.label}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      </div>
    </div>
  )
}
