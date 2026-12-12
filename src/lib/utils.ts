import { clsx, type ClassValue } from 'clsx'
import { format, isValid, parseISO } from 'date-fns'
import { twMerge } from 'tailwind-merge'
import type { StudentPortfolio } from '@/types/domain'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

export function formatClassLabel(className: string, sectionName?: string | null): string {
  return sectionName ? `Class ${className} · Section ${sectionName}` : `Class ${className}`
}

export function joinPortfolioNotes(values: readonly string[]): string {
  if (values.slice(1).every((value) => !value.trim())) return values[0] ?? ''
  return values.filter((value) => value.trim()).join('\n')
}

export function findPortfolioRouteIndex(portfolios: StudentPortfolio[], routeId?: string): number {
  if (!routeId) return -1
  const index = portfolios.findIndex((record) => record.id === routeId || record.studentId === routeId)
  if (index !== -1) return index

  // Old offline Class 8 links used the roll number in place of the live record ID.
  const rollNo = /^(?:portfolio|student)-class8-(\d+)$/.exec(routeId)?.[1]
  return rollNo
    ? portfolios.findIndex((record) => record.className === '8' && record.rollNo === rollNo)
    : -1
}

export function formatDateDisplay(isoDate: string | null | undefined): string {
  if (!isoDate) return '—'
  const parsed = parseISO(isoDate)
  if (!isValid(parsed)) return isoDate
  return format(parsed, 'dd MMM yyyy')
}

export function formatDateShort(isoDate: string | null | undefined): string {
  if (!isoDate) return ''
  const parsed = parseISO(isoDate)
  if (!isValid(parsed)) return isoDate
  return format(parsed, 'dd/MM/yyyy')
}

export function sanitizeText(value: string): string {
  return value.replace(/[<>]/g, '').trim()
}

export function buildPortfolioFilename(
  studentName: string,
  className: string,
  sectionName: string,
  rollNo: string,
  sessionName: string
): string {
  const clean = (s: string) => s.trim().replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '')
  return `${[studentName, className, sectionName, rollNo, sessionName].map(clean).filter(Boolean).join('_')}_Portfolio.pdf`
}

export function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function writeStoredJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Ignore storage quota errors in restricted environments
  }
}
