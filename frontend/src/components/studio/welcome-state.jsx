import { Clapperboard, ArrowUpRight } from 'lucide-react'
import { STARTER_PROMPTS } from '@/lib/studio'

export function WelcomeState({ onSelectPrompt }) {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-8 text-center">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
        <Clapperboard className="size-7" />
      </span>
      <h1 className="mt-6 text-pretty text-2xl font-semibold text-foreground sm:text-3xl">
        What kind of video are we creating today?
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Pick a starting point or describe your idea below.
      </p>

      <div className="mt-8 grid w-full grid-cols-1 gap-3 sm:grid-cols-2">
        {STARTER_PROMPTS.map((prompt) => (
          <button
            key={prompt.title}
            type="button"
            onClick={() => onSelectPrompt(prompt.title)}
            className="group flex flex-col gap-1 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-accent"
          >
            <span className="flex items-start justify-between gap-2">
              <span className="text-sm font-medium text-foreground">
                {prompt.title}
              </span>
              <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
            <span className="text-xs text-muted-foreground">
              {prompt.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
