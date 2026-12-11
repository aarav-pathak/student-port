import { useState, type FormEvent } from 'react'
import { Eye, EyeOff, Loader2, Lock, Mail } from 'lucide-react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { GradientBackground } from '@/components/ui/GradientBackground'
import { useAuth } from '@/context/AuthContext'

export function LoginPage() {
  const { user, signInWithPassword } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberSession, setRememberSession] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) {
    return (
      <Navigate
        to={user.role === 'class_teacher' ? '/teacher/dashboard' : '/admin/dashboard'}
        replace
      />
    )
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    setSubmitting(true)
    try {
      await signInWithPassword(email, password, rememberSession)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <GradientBackground>
      <div className="flex min-h-screen flex-col justify-between p-4 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 font-heading text-sm font-semibold text-white">
              CP
            </div>
            <div>
              <div className="font-heading text-sm font-semibold text-slate-900 dark:text-slate-100">
                ClassPulse
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                Class 8 · Sulochana Tripathi
              </div>
            </div>
          </div>
        </div>

        <div className="mx-auto w-full max-w-md py-8">
          <GlassCard padding="lg">
            <div className="mb-6">
              <h1 className="font-heading text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Sign in to ClassPulse
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Student Portfolio &amp; Academic Progress Management System
              </p>
              <p className="mt-1 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Every Student. Every Milestone.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-500/30 bg-red-50/80 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:bg-red-950/30 dark:text-red-300"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Institution Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    strokeWidth={1.5}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="School email"
                    className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Password
                </label>
                <div className="relative">
                  <Lock
                    size={16}
                    strokeWidth={1.5}
                    className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 pr-10 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} strokeWidth={1.5} /> : <Eye size={16} strokeWidth={1.5} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs">
                <label className="flex cursor-pointer items-center gap-2 text-slate-600 dark:text-slate-400">
                  <input
                    type="checkbox"
                    checked={rememberSession}
                    onChange={(e) => setRememberSession(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-indigo-600"
                  />
                  Remember session
                </label>
                <Link
                  to="/forgot-password"
                  className="font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Forgot password?
                </Link>
              </div>

              <GlassButton
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={submitting}
              >
                {submitting && <Loader2 size={16} strokeWidth={1.5} className="animate-spin" />}
                Sign In
              </GlassButton>
            </form>

          </GlassCard>
        </div>

        <footer className="text-center text-xs text-slate-500 dark:text-slate-400">
          Authorized school personnel only · Student portfolios are private and class-scoped
        </footer>
      </div>
    </GradientBackground>
  )
}
