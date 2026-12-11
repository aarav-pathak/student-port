import { beforeEach, describe, expect, it } from 'vitest'
import { dataService, resetDemoStore } from '@/services/dataService'
import { CLASS8_SHEET_SEED } from '@/services/class8SheetSeed'
import { demoProfiles } from '@/services/demoData'

describe('DataService Authorization, Roll Uniqueness & Bulk Import', () => {
  beforeEach(() => {
    localStorage.clear()
    resetDemoStore()
  })

  it('loads only the 23 sheet-listed students for Sulochana Tripathi in unsectioned Class 8', async () => {
    const sulochana = demoProfiles[0]
    const portfolios = await dataService.getAuthorizedPortfolios(sulochana)
    expect(portfolios).toHaveLength(23)
    expect(portfolios.map((portfolio) => portfolio.studentName)).toEqual(
      CLASS8_SHEET_SEED.map((student) => student.studentName)
    )
    expect(portfolios[0].className).toBe('8')
    expect(portfolios[0].sectionId).toBeNull()
    expect(portfolios[0].sectionName).toBe('')
    expect(portfolios[0].classTeacherName).toBe('Sulochana Tripathi')
    expect(portfolios[0]).toMatchObject({
      admissionNo: '2024/290',
      studentName: 'Akriti Singh',
      parentName: 'Dharmveer; Anuradha',
      dateOfBirth: '',
    })
    expect(portfolios[0].academicMarks.find((mark) => mark.examCode === 'ut2' && mark.subjectCode === 'gk')?.marksObtained).toBe(0)
    expect(portfolios[0].academicMarks.find((mark) => mark.examCode === 'half_yearly' && mark.subjectCode === 'science')).toBeUndefined()
    expect(portfolios[0].academicGrades.find((grade) => grade.examCode === 'half_yearly')?.gradeObtained).toBe('A')
    expect(portfolios.every((portfolio) => portfolio.strengths.every((item) => !item))).toBe(true)
    expect(portfolios.every((portfolio) => portfolio.improvementAreas.every((item) => !item))).toBe(true)
    expect(portfolios.every((portfolio) => portfolio.monthlyProgress.every((item) => !item.academicProgress && !item.remarks))).toBe(true)
    expect(portfolios.every((portfolio) => portfolio.academicMarks.filter((mark) => mark.examCode === 'ut1' || mark.examCode === 'annual').every((mark) => mark.marksObtained === null))).toBe(true)
    expect(await dataService.getSections()).toHaveLength(0)
    expect(await dataService.getAssignments(sulochana.id)).toMatchObject([
      { className: '8', sectionId: null, sectionName: '', teacherName: 'Sulochana Tripathi' },
    ])
  })

  it('prevents cross-class access for another teacher', async () => {
    const sulochana = demoProfiles[0]
    const otherTeacher = { ...demoProfiles[0], id: 'other-teacher', fullName: 'Another Teacher' }
    const srishtiPortfolios = await dataService.getAuthorizedPortfolios(sulochana)
    const otherPortfolios = await dataService.getAuthorizedPortfolios(otherTeacher)

    expect(otherPortfolios).toHaveLength(0)
    await expect(
      dataService.savePortfolio(srishtiPortfolios[0], otherTeacher)
    ).rejects.toThrow(/Unauthorized/)
  })

  it('creates a student and rejects duplicate roll numbers in the same class and section', async () => {
    const srishti = demoProfiles[0]
    const created = await dataService.createStudentPortfolio(
      {
        studentName: 'Kabir Verma',
        parentName: 'Suresh Verma',
        rollNo: '41',
        dateOfBirth: '2018-06-15',
      },
      srishti
    )
    expect(created.rollNo).toBe('41')

    await expect(
      dataService.createStudentPortfolio(
        {
          studentName: 'Duplicate Student',
          parentName: 'Parent',
          rollNo: '41',
          dateOfBirth: '2018-07-01',
        },
        srishti
      )
    ).rejects.toThrow(/already exists/)
  })

  it('supports bulk CSV student import and skips duplicates', async () => {
    const srishti = demoProfiles[0]
    const res = await dataService.bulkImportStudents(
      [
        { studentName: 'New Student 1', parentName: 'Parent 1', rollNo: '42', dateOfBirth: '2018-02-02' },
        { studentName: 'Duplicate Roll 1', parentName: 'Parent 2', rollNo: '1', dateOfBirth: '2018-02-02' },
      ],
      srishti
    )
    expect(res.imported).toBe(1)
    expect(res.skipped).toHaveLength(1)
  })
})
