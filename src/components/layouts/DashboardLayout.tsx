import type { ReactNode } from 'react'
import { GradientBackground } from '@/components/ui/GradientBackground'

export function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <GradientBackground>
      <div className="min-h-screen w-full">
        <main className="mx-auto w-full max-w-5xl px-4 py-5 pb-8 sm:px-6 sm:py-8">
          {children}
        </main>
      </div>
    </GradientBackground>
  )
}
