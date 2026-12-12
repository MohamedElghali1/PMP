import { describe, expect, it } from 'vitest'
import { summarize } from '../domain/rules'
import { createWorkspaceService } from './workspace'
import { emptyRecords } from './storage'
import type { Storage } from './storage'
import { arabicTranscript, englishTranscript, createSeed } from './seed'

const today = () => '2027-03-01'
function make() {
  let data = { ...emptyRecords(), ...createSeed(today()) }
  const store: Storage = {
    async read() { return structuredClone(data) },
    async change(update) {
      const draft = structuredClone(data)
      const result = update(draft)
      data = draft
      return result
    },
  }
  return createWorkspaceService(store, { today })
}
const scope = { projectId: 'harbor', departmentId: 'site' }

describe('Shared workspace workflows', () => {
  it('creates a project and assigns four department users in one transaction', async () => {
    const api = make()
    const users = { site: 'omar', procurement: 'maya', cost: 'karim', safety: 'layla' }
    const input = { companyId: 'northstar', name: 'Dock expansion', code: 'DX-01', location: 'North quay', description: 'Expand the quayside.', managerId: 'alex', departmentIds: Object.keys(users), assignees: users }
    await expect(api.saveProject('alex', input)).rejects.toThrow(/administration/i)
    await expect(api.saveProject('nadia', { ...input, assignees: { ...users, safety: 'unknown' } })).rejects.toThrow(/unavailable/i)
    expect((await api.workspace('nadia')).projects.some((item) => item.code === 'DX-01')).toBe(false)
    const id = await api.saveProject('nadia', input)
    const manager = await api.workspace('alex')
    expect(manager.projects.find((item) => item.id === id)?.departmentIds).toEqual(Object.keys(users))
    for (const [departmentId, userId] of Object.entries(users)) {
      expect((await api.workspace(userId)).actor.memberships).toContainEqual({ projectId: id, departmentId })
    }
  })

  it('preserves source sentences, isolates proposals and confirms edited and manual tasks atomically', async () => {
    const api = make()
    const meetingId = await api.saveMeeting('alex', { ...scope, title: 'English sample', date: today(), transcript: englishTranscript })
    expect(await api.extract('alex', meetingId)).toBe(3)
    const before = await api.workspace('alex')
    const drafts = before.proposals.filter((item) => item.meetingId === meetingId)
    expect(drafts.every((item) => item.source && englishTranscript.includes(item.source))).toBe(true)
    expect(before.tasks.some((item) => item.meetingId === meetingId)).toBe(false)
    await expect(api.saveProposal('alex', meetingId, { ...drafts[0], departmentId: 'procurement', ownerId: 'omar' }, drafts[0].id)).rejects.toThrow(/owner assigned/i)
    await api.saveProposal('alex', meetingId, { ...drafts[0], title: 'Review revised formwork delivery', departmentId: 'procurement', ownerId: 'maya', deadline: '2027-03-04', priority: 'High' }, drafts[0].id)
    await api.removeProposal('alex', drafts[1].id)
    await expect(api.confirmProposals('alex', meetingId)).rejects.toThrow(/set a department/i)
    await api.saveProposal('alex', meetingId, { ...drafts[2], deadline: today(), priority: 'Medium' }, drafts[2].id)
    await api.saveProposal('alex', meetingId, { ...scope, title: 'Add missed snag list', ownerId: 'omar', deadline: '2027-03-03', priority: 'Medium' })
    const ids = await api.confirmProposals('alex', meetingId)
    expect(ids).toHaveLength(3)
    await expect(api.confirmProposals('alex', meetingId)).rejects.toThrow(/no open/i)
    const saved = await api.workspace('alex')
    expect(saved.proposals.filter((item) => item.meetingId === meetingId)).toHaveLength(0)
    expect(saved.tasks.find((item) => item.title === 'Review revised formwork delivery')).toMatchObject({ confirmed: true, edited: true, departmentId: 'procurement', ownerId: 'maya', meetingId })
    expect(saved.tasks.find((item) => item.title === 'Add missed snag list')).toMatchObject({ confirmed: true, edited: true, source: undefined })
  })

  it('handles Arabic follow-ups and recomputes the parent across confirmed sub-tasks', async () => {
    const api = make()
    const meetingId = await api.saveMeeting('samir', { ...scope, title: 'Arabic follow-up', date: today(), transcript: arabicTranscript, parentId: 'T-101' })
    expect(await api.extract('samir', meetingId)).toBe(3)
    const list = (await api.workspace('samir')).proposals.filter((item) => item.meetingId === meetingId)
    expect(list.every((item) => item.source && arabicTranscript.includes(item.source))).toBe(true)
    for (const proposal of list) {
      await api.saveProposal('samir', meetingId, { ...proposal, departmentId: 'site', deadline: today(), priority: 'Medium' }, proposal.id)
    }
    const ids = await api.confirmProposals('samir', meetingId)
    const after = await api.workspace('samir')
    expect(after.meetings.find((item) => item.id === meetingId)).toMatchObject({ language: 'ar', parentId: 'T-101' })
    expect(after.tasks.filter((item) => ids.includes(item.id)).every((item) => item.parentId === 'T-101')).toBe(true)
    expect(after.progress['T-101']).toBe(22)
    await expect(api.updateTask('samir', 'T-101', { progress: 90 })).rejects.toThrow(/sub-tasks/)
  })

  it('supports empty extraction and manual review without pretending to detect tasks', async () => {
    const api = make()
    const meetingId = await api.saveMeeting('samir', { ...scope, title: 'Notes only', date: today(), transcript: 'The sky was clear throughout the morning.' })
    expect(await api.extract('samir', meetingId)).toBe(0)
    await expect(api.confirmProposals('samir', meetingId)).rejects.toThrow(/at least one/i)
  })

  it('rejects a forged cross-department edit at the workspace service boundary', async () => {
    const api = make()
    const member = await api.workspace('omar')
    expect(member.tasks.some((item) => item.id === 'T-105')).toBe(false)
    expect(member.tasks.some((item) => item.id === 'T-107')).toBe(true)
    await expect(api.updateTask('omar', 'T-107', { progress: 90 })).rejects.toThrow(/cannot update/i)
    await api.updateTask('omar', 'T-102', { progress: 82 })
    expect((await api.workspace('omar')).progress['T-101']).toBe(78.5)
  })

  it('uses the same aggregated records for drafts and supports return, revision and routing', async () => {
    const api = make()
    const before = await api.workspace('omar')
    const period = { start: '2027-02-23', end: today() }
    const records = <T extends { projectId: string; departmentId: string }>(items: T[]) => items.filter((item) => item.projectId === scope.projectId && item.departmentId === scope.departmentId)
    const expected = summarize({
      tasks: records(before.tasks), materials: records(before.materials), budget: records(before.budget), assignments: records(before.assignments),
    }, today(), period, before.progress)
    const reportId = await api.generateReport('omar', { ...scope, ...period, cadence: 'Weekly' })
    expect((await api.workspace('omar')).reports.find((item) => item.id === reportId)?.summary).toEqual(expected)
    await expect(api.transitionReport('omar', reportId, 'approve')).rejects.toThrow(/department head/)
    await api.transitionReport('omar', reportId, 'submit')
    expect((await api.workspace('alex')).reports.some((item) => item.id === reportId)).toBe(false)
    await expect(api.transitionReport('samir', reportId, 'return', ' ')).rejects.toThrow()
    await api.transitionReport('samir', reportId, 'return', 'Explain the field check.')
    await api.editReport('omar', reportId, 'The field check is complete.')
    await api.transitionReport('omar', reportId, 'submit')
    await api.transitionReport('samir', reportId, 'approve')
    const approved = (await api.workspace('alex')).reports.find((item) => item.id === reportId)
    expect(approved).toMatchObject({ status: 'Approved', recipientId: 'alex', content: 'The field check is complete.' })
    expect(approved?.history?.map((entry) => entry.action)).toEqual(['submit', 'return', 'submit', 'approve'])
    expect(approved?.comments[0]?.text).toBe('Explain the field check.')
    await expect(api.editReport('samir', reportId, 'Try edit')).rejects.toThrow(/read-only/)
  })

  it('allows recording a conflicting assignment and an overspent cost', async () => {
    const api = make()
    const assignmentId = await api.saveAssignment('samir', { ...scope, workerId: 'W-01', taskId: 'T-104', start: today(), end: today() })
    const budgetId = await api.saveBudget('samir', { ...scope, taskId: 'T-104', day: today(), title: 'Weekend rigging', planned: 200, actual: 220 })
    const state = await api.workspace('samir')
    expect(state.assignments.some((entry) => entry.id === assignmentId)).toBe(true)
    expect(state.budget.find((entry) => entry.id === budgetId)?.actual).toBe(220)
  })
})
