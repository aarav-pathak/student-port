import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  subtle?: boolean
  padding?: 'none' | 'sm' | 'md' | 'lg'
}

export function GlassCard({
  children,
  className,
  subtle = false,
  padding = 'md',
  ...props
}: GlassCardProps) {
  const padClass =
    padding === 'none'
      ? ''
      : padding === 'sm'
        ? 'p-4'
        : padding === 'lg'
          ? 'p-6'
          : 'p-5'

  return (
    <div
      className={cn(
        subtle ? 'glass-subtle' : 'glass-panel',
        'rounded-2xl transition-colors duration-150',
        padClass,
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}
