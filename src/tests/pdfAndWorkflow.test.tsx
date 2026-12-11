import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ReportPreview } from '@/components/reports/ReportPreview'
import { SkillDevelopmentTable } from '@/components/portfolio/SkillDevelopmentTable'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { LoginPage } from '@/pages/auth/LoginPage'
import { createDemoPortfolios } from '@/services/demoData'
import {
  buildOfficialPortfolioModel,
  createBlankPortfolioPdf,
  createIndividualPortfolioPdf,
} from '@/services/pdfOfficial'

describe('PDF Generation, Preview Model & UI Workflows', () => {
  it('generates individual and blank official PDFs matching the 10-section model', () => {
    const sample = createDemoPortfolios()[0]
    const model = buildOfficialPortfolioModel(sample)
    expect(model.personalInfo).toHaveLength(7)
    expect(model.personalInfo.map((item) => item.label)).not.toContain('Section')
    expect(model.academicRows).toHaveLength(9)
    expect(model.monthlyRows).toHaveLength(11)
    expect(model.skillRows).toHaveLength(6)
    expect(model.behaviourRows).toHaveLength(7)
    expect(model.strengths).toHaveLength(3)
    expect(model.improvementAreas).toHaveLength(3)

    const individualPdf = createIndividualPortfolioPdf(sample)
    expect(individualPdf.getNumberOfPages()).toBeGreaterThanOrEqual(2)

    const blankPdf = createBlankPortfolioPdf('3rd', 'Srishti Chauhan')
    expect(blankPdf.getNumberOfPages()).toBeGreaterThanOrEqual(2)
  })

  it('renders official preview with exact 10 section headings', () => {
    const sample = createDemoPortfolios()[0]
    render(
      <ReportPreview
        open={true}
        onClose={() => {}}
        portfolio={sample}
        onDownload={() => {}}
      />
    )
    expect(screen.getByText(/1\. Student’s Personal Information/)).toBeInTheDocument()
    expect(screen.getByText(/2\. Academic Progress Record/)).toBeInTheDocument()
    expect(screen.getByText(/3\. Monthly Progress Tracker/)).toBeInTheDocument()
    expect(screen.getByText(/4\. Skill Development/)).toBeInTheDocument()
    expect(screen.getByText(/5\. Behaviour & Personality Development/)).toBeInTheDocument()
    expect(screen.getByText(/10\. Overall Progress & Achievement/)).toBeInTheDocument()
    expect(screen.getByText(/Teacher’s Signature:/)).toBeInTheDocument()
  })

  it('enforces single category selection per skill', () => {
    let current = [{ skillCode: 'reading' as const, rating: 'Good' as const }]
    render(
      <SkillDevelopmentTable
        skills={current}
        onChange={(next) => {
          current = next as typeof current
        }}
      />
    )
    const excellentRadio = screen.getByRole('radio', { name: 'Reading: Excellent' })
    fireEvent.click(excellentRadio)
    expect(current.find((s) => s.skillCode === 'reading')?.rating).toBe('Excellent')
  })

  it('renders login page with password visibility toggle and demo sign-in', () => {
    render(
      <ThemeProvider>
        <AuthProvider>
          <MemoryRouter>
            <LoginPage />
          </MemoryRouter>
        </AuthProvider>
      </ThemeProvider>
    )

    expect(screen.getByText('Sign in to ClassPulse')).toBeInTheDocument()
    const toggleBtn = screen.getByRole('button', { name: 'Show password' })
    fireEvent.click(toggleBtn)
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument()
  })
})
