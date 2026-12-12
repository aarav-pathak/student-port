import { beforeEach, describe, expect, it } from 'vitest'
import { dataService, resetDemoStore } from '@/services/dataService'
import { demoProfiles } from '@/services/demoData'

describe('DataService Authorization, Roll Uniqueness & Bulk Import', () => {
  beforeEach(() => {
    localStorage.clear()
    resetDemoStore()
  })

  it('does not populate local storage with student data', async () => {
    const sulochana = demoProfiles[0]
    const portfolios = await dataService.getAuthorizedPortfolios(sulochana)
    expect(portfolios).toEqual([])
    expect(await dataService.getSections()).toHaveLength(0)
    expect(await dataService.getAssignments(sulochana.id)).toMatchObject([
      { className: '8', sectionId: null, sectionName: '', teacherName: 'Sulochana Tripathi' },
    ])
  })

  it('prevents cross-class access for another teacher', async () => {
    const sulochana = demoProfiles[0]
    const otherTeacher = { ...demoProfiles[0], id: 'other-teacher', fullName: 'Another Teacher' }
    const student = await dataService.createStudentPortfolio(
      { studentName: 'Test Student', parentName: 'Test Parent', rollNo: '41', dateOfBirth: '' },
      sulochana
    )
    const otherPortfolios = await dataService.getAuthorizedPortfolios(otherTeacher)

    expect(otherPortfolios).toHaveLength(0)
    await expect(dataService.savePortfolio(student, otherTeacher)).rejects.toThrow(/Unauthorized/)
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
        { studentName: 'New Student 1', parentName: 'Parent 1', rollNo: '42', dateOfBirth: '2018-02-02', admissionNo: '2026/500' },
        { studentName: 'Duplicate Roll 1', parentName: 'Parent 2', rollNo: '42', dateOfBirth: '2018-02-02' },
      ],
      srishti
    )
    expect(res.imported).toBe(1)
    expect(res.skipped).toHaveLength(1)
    const list = await dataService.getAuthorizedPortfolios(srishti)
    expect(list[0].admissionNo).toBe('2026/500')
  })

  it('allows only superadministrator to add and update existing profile fields', async () => {
    const admin = demoProfiles[1]
    const superadmin = demoProfiles[2]

    await expect(
      dataService.addTeacherProfile('New Teacher', 'new@dwps.edu', 'class_teacher', admin)
    ).rejects.toThrow(/Only Super Admin/)

    const created = await dataService.addTeacherProfile(
      'New Teacher',
      'new@dwps.edu',
      'class_teacher',
      superadmin
    )
    expect(created.fullName).toBe('New Teacher')
    expect(created.role).toBe('class_teacher')
    expect(created.isActive).toBe(true)

    await expect(
      dataService.updateProfile(created.id, { fullName: 'Blocked' }, admin)
    ).rejects.toThrow(/Only Super Admin/)

    const updated = await dataService.updateProfile(
      created.id,
      { fullName: 'Updated Teacher', role: 'administrator', isActive: false },
      superadmin
    )
    expect(updated.fullName).toBe('Updated Teacher')
    expect(updated.role).toBe('administrator')
    expect(updated.isActive).toBe(false)
  })
})
