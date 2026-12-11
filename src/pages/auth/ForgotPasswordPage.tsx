import { useState, type FormEvent } from 'react'
import { ArrowLeft, CheckCircle2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { GlassButton } from '@/components/ui/GlassButton'
import { GlassCard } from '@/components/ui/GlassCard'
import { GradientBackground } from '@/components/ui/GradientBackground'
import { useAuth } from '@/context/AuthContext'

export function ForgotPasswordPage() {
  const { sendPasswordReset } = useAuth()
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)
    try {
      await sendPasswordReset(email)
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send reset link')
    }
  }

  return (
    <GradientBackground>
      <div className="flex min-h-screen items-center justify-center p-4">
        <GlassCard padding="lg" className="w-full max-w-md">
          <Link
            to="/login"
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            <ArrowLeft size={14} strokeWidth={1.5} />
            Back to Sign In
          </Link>

          <h1 className="font-heading text-xl font-semibold text-slate-900 dark:text-slate-100">
            Reset Password
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Enter your provisioned school email address to receive password recovery instructions.
          </p>

          {sent ? (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-50/80 p-3.5 text-xs text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200">
              <CheckCircle2 size={16} strokeWidth={1.5} className="mt-0.5 shrink-0" />
              <span>
                If an active account exists for {email}, recovery instructions have been sent.
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {error && (
                <div className="rounded-xl border border-red-500/30 bg-red-50/80 p-3 text-xs text-red-700 dark:bg-red-950/30 dark:text-red-300">
                  {error}
                </div>
              )}
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="teacher@school.edu"
                className="h-10 w-full rounded-xl border border-slate-200/90 bg-white/90 px-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <GlassButton type="submit" variant="primary" size="lg" className="w-full">
                Send Recovery Link
              </GlassButton>
            </form>
          )}
        </GlassCard>
      </div>
    </GradientBackground>
  )
}
