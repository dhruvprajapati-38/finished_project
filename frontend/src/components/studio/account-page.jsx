import { useState } from 'react'
import { Mail, Lock, UserRound, Eye, EyeOff, Clapperboard } from 'lucide-react'
import { cn } from '@/lib/utils'
import { loginUser, registerUser } from '@/lib/api'

export function AccountPage({ onAuthenticate }) {
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const isRegister = mode === 'register'

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)

    if (isRegister && name.trim().length < 2) {
      setError('Please enter your full name.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    // The backend's JWT auth uses `username`; derive one from the email
    // since this UI only collects email + password.
    const username = email.trim().split('@')[0]

    setSubmitting(true)
    try {
      if (isRegister) {
        await registerUser({ username, email: email.trim(), password })
      }
      const user = await loginUser({ username, password })

      // On success, hand off to the app shell and move the URL to
      // /dashboard (the SPA renders the dashboard once `user` is set).
      onAuthenticate(user)
      window.history.pushState({}, '', '/dashboard')
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.')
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
            <Clapperboard className="size-6" />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="text-xl font-semibold text-foreground">
              {isRegister ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {isRegister
                ? 'Start generating videos in minutes.'
                : 'Sign in to access your Studio.'}
            </p>
          </div>
        </div>

        {/* Animated mode toggle */}
        <div className="relative mt-6 grid grid-cols-2 rounded-full border border-border bg-background/60 p-1">
          <span
            className={cn(
              'absolute inset-y-1 w-[calc(50%-0.25rem)] rounded-full bg-primary transition-transform duration-300 ease-out',
              isRegister ? 'translate-x-[calc(100%+0.5rem)]' : 'translate-x-0',
            )}
            aria-hidden
          />
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={cn(
              'relative z-10 rounded-full py-2 text-sm font-medium transition-colors',
              !isRegister ? 'text-primary-foreground' : 'text-muted-foreground',
            )}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className={cn(
              'relative z-10 rounded-full py-2 text-sm font-medium transition-colors',
              isRegister ? 'text-primary-foreground' : 'text-muted-foreground',
            )}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-3">
          <div
            className={cn(
              'grid transition-all duration-300 ease-out',
              isRegister
                ? 'grid-rows-[1fr] opacity-100'
                : 'grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="overflow-hidden">
              <Field
                icon={UserRound}
                type="text"
                placeholder="Full name"
                value={name}
                onChange={setName}
                autoComplete="name"
              />
            </div>
          </div>

          <Field
            icon={Mail}
            type="email"
            placeholder="Email address"
            value={email}
            onChange={setEmail}
            autoComplete="email"
          />

          <div className="relative">
            <Field
              icon={Lock}
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={password}
              onChange={setPassword}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <EyeOff className="size-4" />
              ) : (
                <Eye className="size-4" />
              )}
            </button>
          </div>

          {error && (
            <p className="text-xs font-medium text-destructive">{error}</p>
          )}

          <button
            type="submit"
            className="mt-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            {isRegister ? 'Create Account' : 'Sign In'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          {isRegister ? 'Already have an account?' : 'New to Studio?'}{' '}
          <button
            type="button"
            onClick={() => setMode(isRegister ? 'signin' : 'register')}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            {isRegister ? 'Sign in' : 'Create one'}
          </button>
        </p>
      </div>
    </div>
  )
}

function Field({ icon: Icon, type, placeholder, value, onChange, autoComplete }) {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        autoComplete={autoComplete}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-xl border border-border bg-background/70 py-2.5 pl-10 pr-4 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring"
      />
    </div>
  )
}
