import type { ReactNode } from 'react'

export function GradientBackground({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-bg-light text-slate-900 dark:bg-bg-dark dark:text-slate-100">
      {children}
    </div>
  )
}
