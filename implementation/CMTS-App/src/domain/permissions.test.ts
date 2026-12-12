import { describe, expect, it } from 'vitest'
import { createSeed } from '../services/seed'
import {
  canAssign, canEditReport, canOpenProject, canReviewReport, canSeeReport, canSeeScope, canUpdateTask, canWorkIn,
  contextIncludes, effectiveContext,
} from './permissions'

const seed = createSeed('2027-03-01')
const account = (id: string) => seed.users.find((user) => user.id === id)!
const site = { projectId: 'harbor', departmentId: 'site' }
const safety = { ...site, departmentId: 'safety' }
const procurement = { ...site, departmentId: 'procurement' }

describe('AC1 centralized permissions', () => {
  it('grants explicit read access across departments and keeps it read-only', () => {
    expect(canSeeScope(account('omar'), site, seed.projects)).toBe(true)
    expect(canSeeScope(account('omar'), procurement, seed.projects)).toBe(false)
    expect(canSeeScope(account('omar'), safety, seed.projects)).toBe(true)
    expect(canWorkIn(account('omar'), safety, seed.projects)).toBe(false)
    expect(canAssign(account('omar'), site, seed.projects)).toBe(false)
    expect(canUpdateTask(account('omar'), seed.tasks[1], seed.projects)).toBe(true)
    expect(canUpdateTask(account('omar'), seed.tasks[0], seed.projects)).toBe(false)
  })

  it('scopes heads to membership and managers and viewers to assigned projects', () => {
    expect(canAssign(account('samir'), site, seed.projects)).toBe(true)
    expect(canReviewReport(account('samir'), procurement, seed.projects)).toBe(false)
    expect(canAssign(account('alex'), procurement, seed.projects)).toBe(true)
    expect(canSeeScope(account('helen'), procurement, seed.projects)).toBe(true)
    expect(canWorkIn(account('helen'), procurement, seed.projects)).toBe(false)
    expect(canOpenProject(account('alex'), seed.projects[2])).toBe(false)
    expect(canOpenProject(account('nadia'), seed.projects[2])).toBe(true)
  })

  it('sanitizes an unavailable project or department in context', () => {
    const preferred = { companyId: 'atlas', projectId: 'cedar', departmentId: 'procurement' }
    expect(effectiveContext(account('omar'), preferred, seed.projects, seed.departments)).toEqual({ companyId: 'northstar', projectId: 'harbor', departmentId: 'all' })
    expect(contextIncludes(site, { companyId: 'atlas', projectId: 'all', departmentId: 'all' }, seed.projects)).toBe(false)
  })

  it('routes approved reports to the named manager and keeps approved content read-only', () => {
    const approved = seed.reports[0]
    const submitted = seed.reports[1]
    expect(canSeeReport(account('alex'), approved, seed.projects)).toBe(true)
    expect(canSeeReport(account('alex'), submitted, seed.projects)).toBe(false)
    expect(canSeeReport(account('helen'), approved, seed.projects)).toBe(true)
    expect(canEditReport(account('samir'), approved, seed.projects)).toBe(false)
    expect(canEditReport(account('samir'), submitted, seed.projects)).toBe(true)
  })
})
