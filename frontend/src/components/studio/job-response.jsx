import { useState } from 'react'
import { Loader2, Download, Link2, Check, Sparkles, Clapperboard } from 'lucide-react'
import { cn } from '@/lib/utils'
import { STATUS_FLOW, STATUS_LABELS } from '@/lib/studio'

function StatusTimeline({ status }) {
  const currentIndex = STATUS_FLOW.indexOf(status)

  return (
    <div className="flex flex-col gap-2.5">
      <div className="flex items-center gap-2.5">
        <Loader2 className="size-4 animate-spin text-foreground" />
        <span className="text-sm font-medium text-foreground">
          {STATUS_LABELS[status]}
        </span>
      </div>
      <ul className="flex flex-col gap-1.5 pl-0.5">
        {STATUS_FLOW.slice(0, 3).map((step, index) => {
          const done = index < currentIndex
          const active = index === currentIndex
          return (
            <li key={step} className="flex items-center gap-2.5 text-xs">
              <span
                className={cn(
                  'flex size-4 items-center justify-center rounded-full border',
                  done && 'border-foreground bg-foreground text-background',
                  active && 'border-foreground',
                  !done && !active && 'border-border',
                )}
              >
                {done && <Check className="size-2.5" />}
                {active && (
                  <span className="size-1.5 animate-pulse rounded-full bg-foreground" />
                )}
              </span>
              <span
                className={cn(
                  'capitalize',
                  done || active ? 'text-foreground' : 'text-muted-foreground',
                )}
              >
                {step.replace(/_/g, ' ').toLowerCase()}
              </span>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

function VideoCard({ job }) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(job.shareLink)
    } catch {
      // ignore clipboard failures in restricted environments
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
        <Sparkles className="size-4" />
        {STATUS_LABELS.COMPLETED}
      </div>
      <div className="overflow-hidden rounded-xl border border-border bg-muted">
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video
          controls
          poster={job.posterUrl}
          className="aspect-video w-full bg-black"
          crossOrigin="anonymous"
        >
          <source src={job.videoUrl} type="video/mp4" />
        </video>
        <div className="flex flex-wrap items-center gap-2 p-3">
          <span className="mr-auto inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clapperboard className="size-3.5" />
            {job.settings.template} · {job.settings.duration} ·{' '}
            {job.settings.language}
          </span>
          <a
            href={job.videoUrl}
            download={`studio-video-${job.id}.mp4`}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-opacity hover:opacity-90"
          >
            <Download className="size-3.5" />
            Download MP4
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-accent"
          >
            {copied ? (
              <>
                <Check className="size-3.5" />
                Copied
              </>
            ) : (
              <>
                <Link2 className="size-3.5" />
                Copy Share Link
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export function JobResponse({ job }) {
  return (
    <div className="flex gap-3">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-border bg-card">
        <Clapperboard className="size-4 text-foreground" />
      </span>
      <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm border border-border bg-card p-4">
        {job.status === 'COMPLETED' ? (
          <VideoCard job={job} />
        ) : (
          <StatusTimeline status={job.status} />
        )}
      </div>
    </div>
  )
}
