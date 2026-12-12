import '@testing-library/jest-dom/vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { ReportPreview } from '@/components/reports/ReportPreview'
import { SkillDevelopmentTable } from '@/components/portfolio/SkillDevelopmentTable'
import { AuthProvider } from '@/context/AuthContext'
import { ThemeProvider } from '@/context/ThemeContext'
import { LoginPage } from '@/pages/auth/LoginPage'
import { DEMO_CLASS_ID, DEMO_INSTITUTION_ID, DEMO_SESSION_ID } from '@/services/demoData'
import { createEmptyPortfolio } from '@/services/dataService'
import {
  buildOfficialPortfolioModel,
  createBlankPortfolioPdf,
  createIndividualPortfolioPdf,
} from '@/services/pdfOfficial'

function testPortfolio() {
  return createEmptyPortfolio({
    studentName: 'Test Student',
    parentName: 'Test Parent',
    rollNo: '1',
    dateOfBirth: '',
    classId: DEMO_CLASS_ID,
    className: '8',
    sectionId: null,
    sectionName: '',
    classTeacherName: 'Test Teacher',
    academicSessionId: DEMO_SESSION_ID,
    institutionId: DEMO_INSTITUTION_ID,
  })
}

describe('PDF Generation, Preview Model & UI Workflows', () => {
  it('generates individual and blank official PDFs matching the 10-section model', () => {
    const sample = testPortfolio()
    sample.strengths = ['Active listening', 'Team collaboration', '']
    const model = buildOfficialPortfolioModel(sample)
    expect(model.personalInfo).toHaveLength(7)
    expect(model.personalInfo.map((item) => item.label)).not.toContain('Section')
    expect(model.academicRows).toHaveLength(9)
    expect(model.monthlyRows.map(([month]) => month)).toEqual(['November', 'December', 'January', 'February', 'March'])
    expect(model.skillRows).toHaveLength(6)
    expect(model.behaviourRows).toHaveLength(7)
    expect(model.strengths).toEqual(['Active listening\nTeam collaboration'])
    expect(model.improvementAreas).toHaveLength(1)

    const individualPdf = createIndividualPortfolioPdf(sample)
    expect(individualPdf.getNumberOfPages()).toBeGreaterThanOrEqual(2)

    const blankPdf = createBlankPortfolioPdf('3rd', 'Srishti Chauhan')
    expect(blankPdf.getNumberOfPages()).toBeGreaterThanOrEqual(2)
  })

  it('renders official preview with exact 10 section headings', () => {
    const sample = testPortfolio()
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

  it('renders email sign-in with password visibility toggle', () => {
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
    expect(screen.queryByText(/Quick Access/)).not.toBeInTheDocument()
    const toggleBtn = screen.getByRole('button', { name: 'Show password' })
    fireEvent.click(toggleBtn)
    expect(screen.getByRole('button', { name: 'Hide password' })).toBeInTheDocument()
  })
})
