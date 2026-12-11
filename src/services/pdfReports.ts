import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_MONTHS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  type ExamCode,
  type ExamConfiguration,
  type Institution,
  type MonthCode,
  type StudentPortfolio,
  type SubjectCode,
} from '@/types/domain'
import {
  calculateBehaviourAverage,
  calculateClassAnalytics,
  calculateExamPercentage,
  calculatePortfolioCompletion,
  calculateStudentAcademicAverage,
  calculateSubjectPercentage,
} from '@/utils/calculations'
import { generateClassSummary, generateStudentSummary } from '@/utils/summaries'

function classLabel(className: string, sectionName: string) {
  return sectionName ? `Class ${className} (${sectionName})` : `Class ${className}`
}

function classFileName(className: string, sectionName: string, suffix: string) {
  const classPart = [className, sectionName].filter(Boolean).join('_')
  return `ClassPulse_Class_${classPart}_${suffix}.pdf`
}

interface PdfWithAutoTable extends jsPDF {
  lastAutoTable?: { finalY: number }
}

function addReportHeader(pdf: jsPDF, title: string, subtitle: string) {
  pdf.setFillColor(15, 23, 42)
  pdf.rect(0, 0, 210, 26, 'F')
  pdf.setTextColor(248, 250, 252)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(9)
  pdf.text('CLASSPULSE ANALYTICAL REPORT', 16, 10)
  pdf.setFontSize(15)
  pdf.text(title, 16, 18)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  pdf.setTextColor(71, 85, 105)
  pdf.text(subtitle, 16, 33)
}

// Report 2 — Individual Student Analytics Summary
export function downloadIndividualAnalyticsReport(
  portfolio: StudentPortfolio,
  examConfigs: ExamConfiguration[],
  sessionName: string
): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable
  addReportHeader(
    pdf,
    `Individual Student Analytics — ${portfolio.studentName}`,
    `${classLabel(portfolio.className, portfolio.sectionName)} · Roll No. ${portfolio.rollNo} · Session ${sessionName} · Analytical Summary (Not Official Portfolio)`
  )

  let y = 42
  const avg = calculateStudentAcademicAverage(portfolio, examConfigs)
  const behaviour = calculateBehaviourAverage(portfolio)
  const summaryLines = generateStudentSummary(portfolio, examConfigs)

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(11)
  pdf.setTextColor(15, 23, 42)
  pdf.text('Key Indicators', 16, y)
  y += 4

  autoTable(pdf, {
    startY: y,
    margin: { left: 16, right: 16 },
    head: [['Academic Average', 'Behaviour Average', 'UT-1 %', 'Half Yearly %', 'UT-2 %', 'Annual %']],
    body: [[
      avg !== null ? `${avg.toFixed(1)}%` : '—',
      behaviour.average !== null ? `${behaviour.average.toFixed(1)}/10` : '—',
      ...OFFICIAL_EXAMS.map((e) => {
        const res = calculateExamPercentage(portfolio, e.code as ExamCode, examConfigs)
        return res.percentage !== null ? `${res.percentage.toFixed(1)}%` : '—'
      }),
    ]],
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 9, halign: 'center' },
  })
  y = (pdf.lastAutoTable?.finalY ?? y + 20) + 8

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(11)
  pdf.text('Subject-wise Normalized Performance', 16, y)
  autoTable(pdf, {
    startY: y + 3,
    margin: { left: 16, right: 16 },
    head: [['Subject', 'Normalized Average', 'Recorded Exams']],
    body: OFFICIAL_SUBJECTS.map((sub) => {
      const s = calculateSubjectPercentage(portfolio, sub.code as SubjectCode, examConfigs)
      return [sub.name, s.percentage !== null ? `${s.percentage.toFixed(1)}%` : '—', `${s.examCount}/4`]
    }),
    theme: 'striped',
    headStyles: { fillColor: [79, 70, 229], textColor: [255, 255, 255], fontSize: 9 },
    styles: { fontSize: 9 },
  })
  y = (pdf.lastAutoTable?.finalY ?? y + 40) + 8

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(11)
  pdf.text('Factual Progress Summary', 16, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  y += 6
  for (const line of summaryLines) {
    const wrapped = pdf.splitTextToSize(line, 178) as string[]
    pdf.text(wrapped, 16, y)
    y += wrapped.length * 4.8 + 1.5
  }

  pdf.save(`ClassPulse_Analytics_${portfolio.studentName.replace(/\s+/g, '_')}.pdf`)
  return pdf
}

// Report 3 — Consolidated Class Academic Report
export function downloadConsolidatedAcademicReport(
  portfolios: StudentPortfolio[],
  examConfigs: ExamConfiguration[],
  className: string,
  sectionName: string,
  teacherName: string,
  sessionName: string
): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'landscape' }) as PdfWithAutoTable
  pdf.setFillColor(15, 23, 42)
  pdf.rect(0, 0, 297, 24, 'F')
  pdf.setTextColor(248, 250, 252)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(14)
  pdf.text(`Consolidated Class Academic Report — ${classLabel(className, sectionName)}`, 14, 15)
  pdf.setFontSize(9)
  pdf.setTextColor(71, 85, 105)
  pdf.text(`Class Teacher: ${teacherName} · Session: ${sessionName} · Students: ${portfolios.length}`, 14, 30)

  const sorted = [...portfolios].sort((a, b) =>
    a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  )

  autoTable(pdf, {
    startY: 35,
    margin: { left: 14, right: 14 },
    head: [['Roll No.', 'Student Name', ...OFFICIAL_SUBJECTS.map((s) => `${s.name} (%)`), 'Overall Avg (%)']],
    body: sorted.map((p) => {
      const overall = calculateStudentAcademicAverage(p, examConfigs)
      return [
        p.rollNo,
        p.studentName,
        ...OFFICIAL_SUBJECTS.map((sub) => {
          const s = calculateSubjectPercentage(p, sub.code as SubjectCode, examConfigs)
          return s.percentage !== null ? `${s.percentage.toFixed(1)}%` : '—'
        }),
        overall !== null ? `${overall.toFixed(1)}%` : '—',
      ]
    }),
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8.5 },
  })

  pdf.save(classFileName(className, sectionName, 'Academic_Report'))
  return pdf
}

// Report 4 — Class Skill & Behaviour Report
export function downloadClassSkillBehaviourReport(
  portfolios: StudentPortfolio[],
  className: string,
  sectionName: string,
  teacherName: string,
  sessionName: string
): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable
  addReportHeader(
    pdf,
    `Class Skill & Behaviour Report — ${classLabel(className, sectionName)}`,
    `Class Teacher: ${teacherName} · Session: ${sessionName} · Students: ${portfolios.length}`
  )

  const analytics = calculateClassAnalytics(portfolios, [])
  autoTable(pdf, {
    startY: 40,
    margin: { left: 16, right: 16 },
    head: [['Skill', 'Excellent', 'Good', 'Needs Improvement', 'Not Assessed']],
    body: analytics.skillStats.map((s) => [
      s.skill.name,
      String(s.excellent),
      String(s.good),
      String(s.needsImprovement),
      String(s.unassessed),
    ]),
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255] },
    styles: { fontSize: 9 },
  })

  const nextY = (pdf.lastAutoTable?.finalY ?? 100) + 8
  autoTable(pdf, {
    startY: nextY,
    margin: { left: 16, right: 16 },
    head: [['Behaviour Parameter', 'Class Average (out of 10)', 'Assessed Students']],
    body: analytics.behaviourStats.map((b) => [
      b.parameter.name,
      b.average !== null ? `${b.average.toFixed(1)}/10` : '—',
      `${b.assessedCount}/${portfolios.length}`,
    ]),
    theme: 'grid',
    headStyles: { fillColor: [6, 182, 212], textColor: [255, 255, 255] },
    styles: { fontSize: 9 },
  })

  pdf.save(classFileName(className, sectionName, 'Skill_Behaviour_Report'))
  return pdf
}

// Report 5 — Monthly Class Progress Report
export function downloadMonthlyClassProgressReport(
  portfolios: StudentPortfolio[],
  monthCode: MonthCode,
  className: string,
  sectionName: string,
  teacherName: string
): jsPDF {
  const monthName = OFFICIAL_MONTHS.find((m) => m.code === monthCode)?.name ?? monthCode
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable
  addReportHeader(
    pdf,
    `Monthly Class Progress — ${monthName}`,
    `${classLabel(className, sectionName)} · Class Teacher: ${teacherName}`
  )

  const sorted = [...portfolios].sort((a, b) =>
    a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  )

  autoTable(pdf, {
    startY: 40,
    margin: { left: 16, right: 16 },
    head: [['Roll', 'Student Name', 'Academic Progress', 'Remarks']],
    body: sorted.map((p) => {
      const m = p.monthlyProgress.find((item) => item.monthCode === monthCode)
      return [
        p.rollNo,
        p.studentName,
        m?.academicProgress.trim() || 'Pending',
        m?.remarks.trim() || '—',
      ]
    }),
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8.5, overflow: 'linebreak' },
    columnStyles: { 0: { cellWidth: 16 }, 1: { cellWidth: 40 } },
  })

  pdf.save(classFileName(className, sectionName, `${monthName}_Progress`))
  return pdf
}

// Report 6 — Complete Class Summary
export function downloadCompleteClassSummaryReport(
  portfolios: StudentPortfolio[],
  examConfigs: ExamConfiguration[],
  institution: Institution,
  className: string,
  sectionName: string,
  teacherName: string,
  sessionName: string
): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable
  addReportHeader(
    pdf,
    `Complete Class Summary — ${classLabel(className, sectionName)}`,
    `${institution.name} · Class Teacher: ${teacherName} · Session: ${sessionName}`
  )

  const analytics = calculateClassAnalytics(portfolios, examConfigs, institution)
  const summaryLines = generateClassSummary(portfolios, examConfigs, institution)

  let y = 40
  autoTable(pdf, {
    startY: y,
    margin: { left: 16, right: 16 },
    head: [['Total Students', 'Completed Portfolios', 'Class Completion', 'Class Academic Avg', 'Needs Support']],
    body: [[
      String(analytics.totalStudents),
      String(analytics.completedCount),
      `${analytics.classCompletionPct}%`,
      analytics.classAcademicAverage !== null ? `${analytics.classAcademicAverage.toFixed(1)}%` : '—',
      String(analytics.studentsRequiringSupport.length),
    ]],
    theme: 'grid',
    headStyles: { fillColor: [99, 102, 241], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 9, halign: 'center' },
  })

  y = (pdf.lastAutoTable?.finalY ?? 70) + 8
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(11)
  pdf.setTextColor(15, 23, 42)
  pdf.text('Class-Level Findings', 16, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  y += 6
  for (const line of summaryLines) {
    const wrapped = pdf.splitTextToSize(`•  ${line}`, 178) as string[]
    pdf.text(wrapped, 16, y)
    y += wrapped.length * 4.8 + 1.5
  }

  y += 4
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(11)
  pdf.text('Portfolio Completion Overview', 16, y)
  autoTable(pdf, {
    startY: y + 3,
    margin: { left: 16, right: 16 },
    head: [['Roll', 'Student Name', 'Status', 'Current Completion', 'Academic Avg']],
    body: [...portfolios]
      .sort((a, b) => a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true }))
      .map((p) => {
        const comp = calculatePortfolioCompletion(p, examConfigs, institution)
        const avg = calculateStudentAcademicAverage(p, examConfigs)
        return [
          p.rollNo,
          p.studentName,
          comp.overallStatus,
          `${comp.currentCompletionPct}%`,
          avg !== null ? `${avg.toFixed(1)}%` : '—',
        ]
      }),
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: [255, 255, 255], fontSize: 8.5 },
    styles: { fontSize: 8.5 },
  })

  pdf.save(classFileName(className, sectionName, 'Complete_Summary'))
  return pdf
}

// Keep unused reference imports clear
export { OFFICIAL_BEHAVIOUR_PARAMETERS, OFFICIAL_SKILLS }
