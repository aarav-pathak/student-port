import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { isSupabaseConfigured, supabase } from '@/lib/supabase'
import { dataService } from '@/services/dataService'
import { demoProfiles } from '@/services/demoData'
import type { UserProfile } from '@/types/domain'

interface AuthContextValue {
  user: UserProfile | null
  loading: boolean
  isDemoUser: boolean
  signInWithPassword: (email: string, password: string, remember?: boolean) => Promise<void>
  sendPasswordReset: (email: string) => Promise<void>
  refreshUser: (updated: UserProfile) => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)
const DEMO_USER_KEY = 'classpulse_demo_session_v1'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem(DEMO_USER_KEY)
      return saved ? (JSON.parse(saved) as UserProfile) : null
    } catch {
      return null
    }
  })
  const [loading, setLoading] = useState<boolean>(isSupabaseConfigured)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false)
      return
    }

    supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (data.session?.user) {
          const { data: profile } = await supabase!
            .from('profiles')
            .select('*')
            .eq('id', data.session.user.id)
            .maybeSingle()
          if (profile && profile.is_active) {
            setUser({
              id: profile.id,
              institutionId: profile.institution_id,
              email: profile.email,
              fullName: profile.full_name,
              role: profile.role,
              isActive: profile.is_active,
            })
          }
        }
      })
      .catch(() => {
        // Offline or unreachable Supabase: keep local/demo session
      })
      .finally(() => {
        setLoading(false)
      })

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        try {
          const savedDemo = localStorage.getItem(DEMO_USER_KEY)
          if (!savedDemo) setUser(null)
        } catch {
          setUser(null)
        }
      }
    })
    return () => sub.subscription.unsubscribe()
  }, [])

  const signInWithPassword = async (email: string, password: string) => {
    const trimmed = email.trim().toLowerCase()

    // Exact local/offline credentials check first
    const localPasswords: Record<string, string> = {
      'admin@gmail.com': 'admin@123',
      'superadmin@gmail.com': 'superadmin@123',
    }
    if (trimmed in localPasswords) {
      if (password !== localPasswords[trimmed]) {
        throw new Error('Invalid email or password.')
      }
      const liveProfiles = await dataService.getProfiles()
      const matched =
        liveProfiles.find((p) => p.email.toLowerCase() === trimmed) ??
        demoProfiles.find((p) => p.email.toLowerCase() === trimmed)
      if (!matched || !matched.isActive) {
        throw new Error('Account is inactive or not found.')
      }
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(matched))
      setUser(matched)
      return
    }

    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error || !data.user) {
        throw new Error(error?.message ?? 'Invalid email or password.')
      }
      const { data: profile, error: profErr } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle()
      if (profErr || !profile || !profile.is_active) {
        await supabase.auth.signOut()
        throw new Error('Your account is not provisioned or active. Contact your Super Admin.')
      }
      localStorage.removeItem(DEMO_USER_KEY)
      setUser({
        id: profile.id,
        institutionId: profile.institution_id,
        email: profile.email,
        fullName: profile.full_name,
        role: profile.role,
        isActive: profile.is_active,
      })
      return
    }

    throw new Error('Invalid email or password.')
  }

  const sendPasswordReset = async (email: string) => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      })
      if (error) throw new Error(error.message)
      return
    }
    if (!email.includes('@')) throw new Error('Enter a valid email address.')
  }

  const refreshUser = (updated: UserProfile) => {
    setUser(updated)
    if (localStorage.getItem(DEMO_USER_KEY)) {
      localStorage.setItem(DEMO_USER_KEY, JSON.stringify(updated))
    }
  }

  const signOut = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut()
    }
    localStorage.removeItem(DEMO_USER_KEY)
    setUser(null)
  }

  const isDemoUser = Boolean(
    user && demoProfiles.some((p) => p.id === user.id)
  )

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isDemoUser,
        signInWithPassword,
        sendPasswordReset,
        refreshUser,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider')
  return ctx
}
