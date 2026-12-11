import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { cn } from '@/lib/utils'

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  children: ReactNode
}

export function GlassButton({
  variant = 'secondary',
  size = 'md',
  className,
  children,
  type = 'button',
  ...props
}: GlassButtonProps) {
  const sizeClass =
    size === 'sm'
      ? 'h-8 px-3 text-xs gap-1.5 rounded-lg'
      : size === 'lg'
        ? 'h-10 px-5 text-sm gap-2 rounded-lg'
        : 'h-9 px-3.5 text-sm gap-2 rounded-lg'

  const variantClass =
    variant === 'primary'
      ? 'bg-indigo-600 text-white hover:bg-indigo-700 dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white border border-transparent'
      : variant === 'danger'
        ? 'bg-red-600 text-white hover:bg-red-700 border border-transparent'
        : variant === 'ghost'
          ? 'bg-transparent text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/5 dark:hover:text-white border border-transparent'
          : 'bg-white text-slate-800 hover:bg-slate-50 border border-slate-200 dark:bg-slate-800/80 dark:text-slate-100 dark:border-slate-700 dark:hover:bg-slate-800'

  return (
    <button
      type={type}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none cursor-pointer',
        sizeClass,
        variantClass,
        className
      )}
      {...props}
    >
      {children}
    </button>
  )
}
