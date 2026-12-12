import { z } from 'zod'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_MONTHS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  SKILL_CATEGORIES,
} from '@/types/domain'

export const studentPersonalInfoSchema = z.object({
  studentName: z.string().trim().min(1, 'Student’s Name is required').max(120),
  parentName: z.string().trim().max(120).optional().default(''),
  admissionNo: z.string().trim().max(40).optional().default(''),
  sectionId: z.string().optional().default(''),
  rollNo: z.string().trim().min(1, 'Roll No. is required').max(20),
  dateOfBirth: z
    .string()
    .refine((val) => {
      if (!val) return true
      const d = new Date(val)
      if (Number.isNaN(d.getTime())) return false
      const today = new Date()
      today.setHours(23, 59, 59, 999)
      return d <= today
    }, 'Date of Birth cannot be in the future'),
})

export const csvStudentRowSchema = z.object({
  studentName: z.string().trim().min(1, 'Student’s Name is required'),
  parentName: z.string().trim().optional().default(''),
  rollNo: z.string().trim().min(1, 'Roll No. is required'),
  dateOfBirth: z
    .string()
    .trim()
    .optional()
    .default('')
    .refine((val) => {
      if (!val) return true
      const d = new Date(val)
      return !Number.isNaN(d.getTime()) && d <= new Date()
    }, 'Invalid or future Date of Birth'),
  admissionNo: z.string().trim().max(40).optional().default(''),
})

export function validateMarkValue(
  value: number | null,
  maxMarks: number
): { valid: boolean; error?: string } {
  if (value === null) return { valid: true }
  if (Number.isNaN(value) || value < 0) {
    return { valid: false, error: 'Marks cannot be negative' }
  }
  if (value > maxMarks) {
    return { valid: false, error: `Marks cannot exceed ${maxMarks}` }
  }
  return { valid: true }
}

export function validateBehaviourRating(rating: number | null): boolean {
  if (rating === null) return true
  return Number.isInteger(rating) && rating >= 1 && rating <= 10
}

export function validateSkillRating(rating: string | null): boolean {
  if (rating === null) return true
  return (SKILL_CATEGORIES as readonly string[]).includes(rating)
}

export function isValidSubjectCode(code: string): boolean {
  return OFFICIAL_SUBJECTS.some((s) => s.code === code)
}

export function isValidExamCode(code: string): boolean {
  return OFFICIAL_EXAMS.some((e) => e.code === code)
}

export function isValidMonthCode(code: string): boolean {
  return OFFICIAL_MONTHS.some((m) => m.code === code)
}

export function isValidSkillCode(code: string): boolean {
  return OFFICIAL_SKILLS.some((s) => s.code === code)
}

export function isValidBehaviourCode(code: string): boolean {
  return OFFICIAL_BEHAVIOUR_PARAMETERS.some((b) => b.code === code)
}
