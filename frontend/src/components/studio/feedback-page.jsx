import { useState } from 'react'
import { Mail, MessageSquare, Send } from 'lucide-react'
import { useToast } from './toast'
import { submitFeedback } from '@/lib/api'

export function FeedbackPage() {
  const { toast } = useToast()
  const [email, setEmail] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (description.trim().length < 10) {
      setError('Please add a little more detail (at least 10 characters).')
      return
    }

    setSubmitting(true)
    try {
      // Persists to User.feedback via PATCH /api/auth/me/
      await submitFeedback(`[${email.trim()}] ${description.trim()}`)
      setEmail('')
      setDescription('')
      toast("Thanks! We've received your feedback.")
    } catch (err) {
      setError(err.message || 'Could not submit feedback. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-y-auto px-4 py-10">
      {/* ambient backdrop */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-60 [background:radial-gradient(60%_50%_at_50%_0%,var(--color-accent),transparent_70%)]"
      />

      <div className="relative w-full max-w-md rounded-3xl border border-border bg-card/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <MessageSquare className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-foreground">
              Feedback & Support
            </h1>
            <p className="text-sm text-muted-foreground">
              Tell us what's working, what's not, or what you'd love to see
              next.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="email"
              value={email}
              placeholder="Email address"
              autoComplete="email"
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-border bg-background/70 py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
            />
          </div>

          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={5}
            placeholder="Tell us about your feedback, issue, or request..."
            className="w-full resize-none rounded-xl border border-border bg-background/70 px-4 py-2.5 text-sm leading-relaxed text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
          />

          {error && (
            <p className="text-xs font-medium text-destructive">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Send className="size-4" />
            {submitting ? 'Sending...' : 'Submit Feedback'}
          </button>
        </form>
      </div>
    </div>
  )
}
