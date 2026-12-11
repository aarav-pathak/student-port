import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import teacherSignature from '@/assets/teacher-signature.png?inline'
import JSZip from 'jszip'
import { buildPortfolioFilename, formatDateShort } from '@/lib/utils'
import {
  OFFICIAL_BEHAVIOUR_PARAMETERS,
  OFFICIAL_EXAMS,
  OFFICIAL_GRADED_SUBJECTS,
  OFFICIAL_MONTHS,
  OFFICIAL_SECTIONS,
  OFFICIAL_SKILLS,
  OFFICIAL_SUBJECTS,
  SKILL_CATEGORIES,
  type SkillRating,
  type StudentPortfolio,
} from '@/types/domain'

export interface OfficialPortfolioReportModel {
  isBlankTemplate: boolean
  personalInfo: Array<{ label: string; value: string }>
  academicRows: string[][]
  monthlyRows: string[][]
  skillRows: Array<{
    skillName: string
    selected: SkillRating | null
  }>
  behaviourRows: string[][]
  strengths: [string, string, string]
  improvementAreas: [string, string, string]
  monthlyRemarks: Array<{ monthName: string; remark: string }>
  parentFeedbackText: string
  overallProgress: {
    beginningOfSession: string
    midSessionProgress: string
    endOfSessionProgress: string
  }
}

export function buildOfficialPortfolioModel(
  portfolio: StudentPortfolio | null,
  options?: { className?: string; classTeacherName?: string }
): OfficialPortfolioReportModel {
  const isBlank = portfolio === null
  const blankLine = '_______________________'

  const personalInfo = [
    { label: 'Student’s Name', value: portfolio?.studentName || blankLine },
    { label: 'Father’s/Mother’s Name', value: portfolio?.parentName || blankLine },
    { label: 'Admission No.', value: portfolio?.admissionNo || blankLine },
    { label: 'Class', value: portfolio?.className || options?.className || blankLine },
    ...(portfolio?.sectionName ? [{ label: 'Section', value: portfolio.sectionName }] : []),
    { label: 'Roll No.', value: portfolio?.rollNo || blankLine },
    {
      label: 'Date of Birth',
      value: portfolio?.dateOfBirth ? formatDateShort(portfolio.dateOfBirth) : blankLine,
    },
    {
      label: 'Class Teacher',
      value: portfolio?.classTeacherName || options?.classTeacherName || 'Sulochana Tripathi',
    },
  ]

  const numericAcademicRows = OFFICIAL_SUBJECTS.map((subject) => {
    const cells = OFFICIAL_EXAMS.map((exam) => {
      if (!portfolio) return ''
      const found = portfolio.academicMarks.find(
        (m) => m.subjectCode === subject.code && m.examCode === exam.code
      )
      if (!found) return ''
      if (found.status === 'absent') return 'AB'
      if (found.status === 'not_applicable') return 'N/A'
      if (found.marksObtained === null) return ''
      return String(found.marksObtained)
    })
    return [subject.name, ...cells]
  })
  const gradedAcademicRows = OFFICIAL_GRADED_SUBJECTS.map((subject) => [
    `${subject.name} (grade)`,
    ...OFFICIAL_EXAMS.map((exam) => {
      if (!portfolio) return ''
      return portfolio.academicGrades?.find(
        (entry) => entry.subjectCode === subject.code && entry.examCode === exam.code
      )?.gradeObtained ?? ''
    }),
  ])
  const academicRows = [...numericAcademicRows, ...gradedAcademicRows]

  const monthlyRows = OFFICIAL_MONTHS.map((month) => {
    if (!portfolio) return [month.name, '', '']
    const found = portfolio.monthlyProgress.find((m) => m.monthCode === month.code)
    return [month.name, found?.academicProgress ?? '', found?.remarks ?? '']
  })

  const skillRows = OFFICIAL_SKILLS.map((skill) => {
    if (!portfolio) return { skillName: skill.name, selected: null }
    const found = portfolio.skills.find((s) => s.skillCode === skill.code)
    return { skillName: skill.name, selected: found?.rating ?? null }
  })

  const behaviourRows = OFFICIAL_BEHAVIOUR_PARAMETERS.map((param) => {
    if (!portfolio) return [param.name, '']
    const found = portfolio.behaviour.find((b) => b.parameterCode === param.code)
    return [param.name, found?.rating !== null && found?.rating !== undefined ? `${found.rating}/10` : '']
  })

  const strengths: [string, string, string] = portfolio
    ? portfolio.strengths
    : ['', '', '']
  const improvementAreas: [string, string, string] = portfolio
    ? portfolio.improvementAreas
    : ['', '', '']

  const monthlyRemarks = OFFICIAL_MONTHS.map((month) => {
    const found = portfolio?.teacherMonthlyRemarks.find((r) => r.monthCode === month.code)
    return { monthName: month.name, remark: found?.remark ?? '' }
  }).filter((r) => r.remark.trim().length > 0)

  const parentFeedbackText = portfolio?.parentFeedback.feedbackText ?? ''
  const overallProgress = {
    beginningOfSession: portfolio?.overallProgress.beginningOfSession ?? '',
    midSessionProgress: portfolio?.overallProgress.midSessionProgress ?? '',
    endOfSessionProgress: portfolio?.overallProgress.endOfSessionProgress ?? '',
  }

  return {
    isBlankTemplate: isBlank,
    personalInfo,
    academicRows,
    monthlyRows,
    skillRows,
    behaviourRows,
    strengths,
    improvementAreas,
    monthlyRemarks,
    parentFeedbackText,
    overallProgress,
  }
}

interface PdfWithAutoTable extends jsPDF {
  lastAutoTable?: { finalY: number }
}

function ensureSpace(pdf: PdfWithAutoTable, y: number, neededHeight: number): number {
  const pageHeight = pdf.internal.pageSize.getHeight()
  if (y + neededHeight > pageHeight - 16) {
    pdf.addPage()
    return 18
  }
  return y
}

function drawSectionHeading(pdf: PdfWithAutoTable, num: number, title: string, y: number): number {
  const nextY = ensureSpace(pdf, y, 12)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(12)
  pdf.setTextColor(17, 24, 39)
  pdf.text(`${num}. ${title}`, 16, nextY)
  return nextY + 5
}

export function renderOfficialPortfolioToDoc(
  pdf: PdfWithAutoTable,
  portfolio: StudentPortfolio | null,
  options?: { startOnNewPage?: boolean; className?: string; classTeacherName?: string }
): void {
  if (options?.startOnNewPage) {
    pdf.addPage()
  }

  const model = buildOfficialPortfolioModel(portfolio, options)
  const pageWidth = pdf.internal.pageSize.getWidth()
  const marginX = 16
  const contentWidth = pageWidth - marginX * 2

  let y = 18

  // SECTION 1 — Student's Personal Information
  y = drawSectionHeading(pdf, 1, OFFICIAL_SECTIONS[0].title, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(10)
  pdf.setTextColor(17, 24, 39)

  for (const item of model.personalInfo) {
    y = ensureSpace(pdf, y, 6)
    pdf.text(`•  ${item.label}: ${item.value}`, marginX + 2, y)
    y += 5.5
  }

  y += 2
  pdf.setDrawColor(220, 224, 230)
  pdf.line(marginX, y, pageWidth - marginX, y)
  y += 7

  // SECTION 2 — Academic Progress Record
  y = drawSectionHeading(pdf, 2, OFFICIAL_SECTIONS[1].title, y)
  autoTable(pdf, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Subject', ...OFFICIAL_EXAMS.map((e) => e.name)]],
    body: model.academicRows,
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      textColor: [17, 24, 39],
      cellPadding: { top: 2.5, bottom: 2.5, left: 2, right: 2 },
      lineColor: [226, 232, 240],
      lineWidth: { bottom: 0.2 },
    },
    headStyles: {
      fontStyle: 'bold',
      textColor: [17, 24, 39],
      fillColor: [255, 255, 255],
      lineWidth: { bottom: 0.4 },
      lineColor: [180, 186, 196],
    },
    columnStyles: {
      0: { cellWidth: 48 },
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'center' },
    },
  })
  y = (pdf.lastAutoTable?.finalY ?? y + 40) + 7

  // SECTION 3 — Monthly Progress Tracker
  y = drawSectionHeading(pdf, 3, OFFICIAL_SECTIONS[2].title, y)
  autoTable(pdf, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Month', 'Academic Progress', 'Remarks']],
    body: model.monthlyRows,
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      textColor: [17, 24, 39],
      cellPadding: { top: 2.5, bottom: 2.5, left: 2, right: 2 },
      lineColor: [226, 232, 240],
      lineWidth: { bottom: 0.2 },
      overflow: 'linebreak',
      minCellHeight: 7,
    },
    headStyles: {
      fontStyle: 'bold',
      textColor: [17, 24, 39],
      fillColor: [255, 255, 255],
      lineWidth: { bottom: 0.4 },
      lineColor: [180, 186, 196],
    },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold' },
      1: { cellWidth: 74 },
      2: { cellWidth: 72 },
    },
  })
  y = (pdf.lastAutoTable?.finalY ?? y + 60) + 8

  // SECTION 4 — Skill Development
  y = drawSectionHeading(pdf, 4, OFFICIAL_SECTIONS[3].title, y)
  autoTable(pdf, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Skills', 'Excellent', 'Good', 'Needs Improvement']],
    body: model.skillRows.map((row) => [row.skillName, '', '', '']),
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      textColor: [17, 24, 39],
      cellPadding: { top: 3, bottom: 3, left: 2, right: 2 },
      lineColor: [226, 232, 240],
      lineWidth: { bottom: 0.2 },
    },
    headStyles: {
      fontStyle: 'bold',
      textColor: [17, 24, 39],
      fillColor: [255, 255, 255],
      lineWidth: { bottom: 0.4 },
      lineColor: [180, 186, 196],
      halign: 'center',
    },
    columnStyles: {
      0: { cellWidth: 66, halign: 'left' },
      1: { cellWidth: 34, halign: 'center' },
      2: { cellWidth: 34, halign: 'center' },
      3: { cellWidth: 44, halign: 'center' },
    },
    didDrawCell: (data) => {
      if (data.section === 'body' && data.column.index >= 1) {
        const skillRow = model.skillRows[data.row.index]
        const category = SKILL_CATEGORIES[data.column.index - 1]
        const isChecked = skillRow?.selected === category
        const boxSize = 3.6
        const bx = data.cell.x + data.cell.width / 2 - boxSize / 2
        const by = data.cell.y + data.cell.height / 2 - boxSize / 2
        pdf.setDrawColor(31, 41, 55)
        pdf.setLineWidth(0.3)
        pdf.rect(bx, by, boxSize, boxSize)
        if (isChecked) {
          pdf.setLineWidth(0.5)
          pdf.line(bx + 0.7, by + boxSize * 0.55, bx + boxSize * 0.42, by + boxSize - 0.7)
          pdf.line(bx + boxSize * 0.42, by + boxSize - 0.7, bx + boxSize - 0.6, by + 0.7)
        }
      }
    },
  })
  y = (pdf.lastAutoTable?.finalY ?? y + 45) + 8

  // SECTION 5 — Behaviour & Personality Development
  y = drawSectionHeading(pdf, 5, OFFICIAL_SECTIONS[4].title, y)
  autoTable(pdf, {
    startY: y,
    margin: { left: marginX, right: marginX },
    head: [['Parameters', 'Rating']],
    body: model.behaviourRows,
    theme: 'plain',
    styles: {
      font: 'helvetica',
      fontSize: 9.5,
      textColor: [17, 24, 39],
      cellPadding: { top: 2.5, bottom: 2.5, left: 2, right: 2 },
      lineColor: [226, 232, 240],
      lineWidth: { bottom: 0.2 },
    },
    headStyles: {
      fontStyle: 'bold',
      textColor: [17, 24, 39],
      fillColor: [255, 255, 255],
      lineWidth: { bottom: 0.4 },
      lineColor: [180, 186, 196],
    },
    columnStyles: {
      0: { cellWidth: 134 },
      1: { cellWidth: 44, halign: 'right' },
    },
  })
  y = (pdf.lastAutoTable?.finalY ?? y + 48) + 8

  // SECTION 6 — Student's Strengths
  y = ensureSpace(pdf, y, 22)
  y = drawSectionHeading(pdf, 6, OFFICIAL_SECTIONS[5].title, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  for (const point of model.strengths) {
    const text = point.trim()
    if (text) {
      const wrapped = pdf.splitTextToSize(text, contentWidth - 8) as string[]
      y = ensureSpace(pdf, y, wrapped.length * 4.8 + 2)
      pdf.text('•', marginX + 2, y)
      pdf.text(wrapped, marginX + 7, y)
      y += wrapped.length * 4.8 + 1.5
    } else {
      y = ensureSpace(pdf, y, 7)
      pdf.text('•', marginX + 2, y)
      pdf.setDrawColor(215, 220, 226)
      pdf.line(marginX + 7, y + 0.5, pageWidth - marginX, y + 0.5)
      y += 6.5
    }
  }
  y += 4

  // SECTION 7 — Areas Requiring Improvement
  y = ensureSpace(pdf, y, 22)
  y = drawSectionHeading(pdf, 7, OFFICIAL_SECTIONS[6].title, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  for (const point of model.improvementAreas) {
    const text = point.trim()
    if (text) {
      const wrapped = pdf.splitTextToSize(text, contentWidth - 8) as string[]
      y = ensureSpace(pdf, y, wrapped.length * 4.8 + 2)
      pdf.text('•', marginX + 2, y)
      pdf.text(wrapped, marginX + 7, y)
      y += wrapped.length * 4.8 + 1.5
    } else {
      y = ensureSpace(pdf, y, 7)
      pdf.text('•', marginX + 2, y)
      pdf.setDrawColor(215, 220, 226)
      pdf.line(marginX + 7, y + 0.5, pageWidth - marginX, y + 0.5)
      y += 6.5
    }
  }
  y += 4

  // SECTION 8 — Teacher's Monthly Remarks
  y = ensureSpace(pdf, y, 24)
  y = drawSectionHeading(pdf, 8, OFFICIAL_SECTIONS[7].title, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  if (model.monthlyRemarks.length > 0) {
    for (const item of model.monthlyRemarks) {
      const line = `${item.monthName}: ${item.remark}`
      const wrapped = pdf.splitTextToSize(line, contentWidth - 4) as string[]
      y = ensureSpace(pdf, y, wrapped.length * 4.8 + 2)
      pdf.text(wrapped, marginX + 2, y)
      y += wrapped.length * 4.8 + 1.5
    }
  } else {
    y = ensureSpace(pdf, y, 14)
    pdf.setDrawColor(215, 220, 226)
    pdf.line(marginX + 2, y + 3, pageWidth - marginX, y + 3)
    pdf.line(marginX + 2, y + 9.5, pageWidth - marginX, y + 9.5)
    y += 13
  }
  y += 4

  // SECTION 9 — Parent's Feedback
  y = ensureSpace(pdf, y, 24)
  y = drawSectionHeading(pdf, 9, OFFICIAL_SECTIONS[8].title, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  if (model.parentFeedbackText.trim()) {
    const wrapped = pdf.splitTextToSize(model.parentFeedbackText.trim(), contentWidth - 4) as string[]
    y = ensureSpace(pdf, y, wrapped.length * 4.8 + 2)
    pdf.text(wrapped, marginX + 2, y)
    y += wrapped.length * 4.8 + 2
  } else {
    y = ensureSpace(pdf, y, 14)
    pdf.setDrawColor(215, 220, 226)
    pdf.line(marginX + 2, y + 3, pageWidth - marginX, y + 3)
    pdf.line(marginX + 2, y + 9.5, pageWidth - marginX, y + 9.5)
    y += 13
  }
  y += 4

  // SECTION 10 — Overall Progress & Achievement
  y = ensureSpace(pdf, y, 28)
  y = drawSectionHeading(pdf, 10, OFFICIAL_SECTIONS[9].title, y)
  pdf.setFont('helvetica', 'normal')
  pdf.setFontSize(9.5)
  const overallFields = [
    { label: 'Beginning of Session', value: model.overallProgress.beginningOfSession },
    { label: 'Mid-Session Progress', value: model.overallProgress.midSessionProgress },
    { label: 'End of Session Progress', value: model.overallProgress.endOfSessionProgress },
  ]
  for (const field of overallFields) {
    const text = field.value.trim()
      ? `•  ${field.label}: ${field.value.trim()}`
      : `•  ${field.label}: ____________________________`
    const wrapped = pdf.splitTextToSize(text, contentWidth - 4) as string[]
    y = ensureSpace(pdf, y, wrapped.length * 4.8 + 2)
    pdf.text(wrapped, marginX + 2, y)
    y += wrapped.length * 4.8 + 1.8
  }

  y = ensureSpace(pdf, y + 4, 28)
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(10)
  pdf.text('Teacher’s Signature:', marginX + 2, y + 12)
  pdf.setDrawColor(55, 65, 81)
  pdf.setLineWidth(0.35)
  pdf.line(marginX + 40, y + 12.5, marginX + 82, y + 12.5)
  if (!model.isBlankTemplate) {
    try {
      pdf.addImage(teacherSignature, 'PNG', marginX + 44, y - 2, 28, 15.7)
    } catch {
      // Fallback to blank signature line if image fails to decode
    }
  }
  pdf.setFont('helvetica', 'bold')
  pdf.text('Parent’s Signature:', pageWidth - marginX - 78, y + 12)
  pdf.line(pageWidth - marginX - 42, y + 12.5, pageWidth - marginX, y + 12.5)
}

export function createIndividualPortfolioPdf(portfolio: StudentPortfolio): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable
  renderOfficialPortfolioToDoc(pdf, portfolio)
  return pdf
}

export function downloadIndividualPortfolioPdf(
  portfolio: StudentPortfolio,
  sessionName: string
): jsPDF {
  const pdf = createIndividualPortfolioPdf(portfolio)
  const filename = buildPortfolioFilename(
    portfolio.studentName,
    portfolio.className,
    portfolio.sectionName,
    portfolio.rollNo,
    sessionName
  )
  pdf.save(filename)
  return pdf
}

export function createBlankPortfolioPdf(className?: string, classTeacherName?: string): jsPDF {
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable
  renderOfficialPortfolioToDoc(pdf, null, { className, classTeacherName })
  return pdf
}

export function downloadBlankPortfolioTemplate(
  className?: string,
  classTeacherName?: string
): jsPDF {
  const pdf = createBlankPortfolioPdf(className, classTeacherName)
  const suffix = className ? `Class_${className}` : 'Blank'
  pdf.save(`ClassPulse_${suffix}_Portfolio_Template.pdf`)
  return pdf
}

export async function downloadBulkPortfoliosZip(
  portfolios: StudentPortfolio[],
  sessionName: string,
  onProgress?: (completed: number, total: number) => void
): Promise<Blob> {
  const sorted = [...portfolios].sort((a, b) =>
    a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  )
  const zip = new JSZip()

  for (let i = 0; i < sorted.length; i++) {
    const p = sorted[i]
    const pdf = createIndividualPortfolioPdf(p)
    const buffer = pdf.output('arraybuffer')
    const filename = buildPortfolioFilename(
      p.studentName,
      p.className,
      p.sectionName,
      p.rollNo,
      sessionName
    )
    zip.file(filename, buffer)
    onProgress?.(i + 1, sorted.length)
    // Yield to browser event loop in batches so UI stays responsive
    if (i % 5 === 4) {
      await new Promise((r) => setTimeout(r, 0))
    }
  }

  const blob = await zip.generateAsync({ type: 'blob' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `ClassPulse_Portfolios_${sessionName.replace(/[^a-zA-Z0-9]+/g, '_')}.zip`
  a.click()
  URL.revokeObjectURL(url)
  return blob
}

export async function downloadCombinedPortfoliosPdf(
  portfolios: StudentPortfolio[],
  className: string,
  sectionName: string,
  sessionName: string,
  onProgress?: (completed: number, total: number) => void
): Promise<jsPDF> {
  const sorted = [...portfolios].sort((a, b) =>
    a.rollNo.localeCompare(b.rollNo, undefined, { numeric: true })
  )
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' }) as PdfWithAutoTable

  for (let i = 0; i < sorted.length; i++) {
    renderOfficialPortfolioToDoc(pdf, sorted[i], { startOnNewPage: i > 0 })
    onProgress?.(i + 1, sorted.length)
    if (i % 5 === 4) {
      await new Promise((r) => setTimeout(r, 0))
    }
  }

  const classParts = [className, sectionName].filter(Boolean).join('_')
  pdf.save(`ClassPulse_Class_${classParts}_${sessionName.replace(/[^a-zA-Z0-9]+/g, '_')}_All_Portfolios.pdf`)
  return pdf
}
