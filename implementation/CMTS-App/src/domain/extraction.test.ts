import { describe, expect, it } from 'vitest'
import type { Meeting } from './model'
import { createSeed } from '../services/seed'
import { ruleBasedExtractor } from './extraction'

const seed = createSeed('2027-03-01')
const meeting: Meeting = { ...seed.meetings[0], date: '2027-03-01' }
const context = {
  departments: seed.departments.filter((department) => department.companyId === 'northstar'),
  owners: seed.users.filter((user) => user.memberships.length).map((user) => ({
    user, departmentIds: user.memberships.filter((scope) => scope.projectId === 'harbor').map((scope) => scope.departmentId),
  })),
}

describe('shared rule-based extraction', () => {
  it('extracts independent clauses, preserves the exact sentence and resolves dated work', () => {
    const line = 'Omar must inspect the 2.5 m beam by March 5 urgent; Maya will order the anchors within two weeks.'
    const proposals = ruleBasedExtractor.extract({ ...meeting, transcript: `${line}\n${line}` }, context)
    expect(proposals).toHaveLength(2)
    expect(proposals).toMatchObject([
      { source: line, deadline: '2027-03-05', ownerId: 'omar', departmentId: 'site', priority: 'High', origin: 'rules' },
      { source: line, deadline: '2027-03-15', ownerId: 'maya', departmentId: 'procurement', priority: '' },
    ])
  })

  it('normalizes Egyptian Arabic and leaves missing and ambiguous fields for review', () => {
    const transcript = 'هيراجع عُمَر حصر الحديد بكرة. لازم نجهز الملف. هتسلم مايا أمر الشراء يوم ٢٠٢٧-٠٣-٠٦.'
    const proposals = ruleBasedExtractor.extract({ ...meeting, transcript }, context)
    expect(proposals).toMatchObject([
      { source: 'هيراجع عُمَر حصر الحديد بكرة.', ownerId: 'omar', departmentId: 'site', deadline: '2027-03-02', priority: '' },
      { source: 'لازم نجهز الملف.', ownerId: '', departmentId: '', deadline: '', priority: '' },
      { ownerId: 'maya', deadline: '2027-03-06' },
    ])
    const duplicate = { user: { ...context.owners.find(({ user }) => user.id === 'omar')!.user, id: 'other' }, departmentIds: ['site'] }
    expect(ruleBasedExtractor.extract({ ...meeting, transcript }, { ...context, owners: [...context.owners, duplicate] })[0].ownerId).toBe('')
  })

  it('ignores completed, negative and discussion-only sentences', () => {
    const transcript = "Omar already inspected the slab. Samir will not order anchors. We discussed the weather. Can we review the crane? تم فحص السقالات. مش هيراجع الحصر."
    expect(ruleBasedExtractor.extract({ ...meeting, transcript }, context)).toEqual([])
  })
  it('extracts named calendar dates and removes due phrases without changing the source', () => {
    const english = 'Omar must photograph the reinforcement bars by 15 December 2026, priority: high.'
    const arabic = 'لازم عمر يصور حديد التسليح قبل ١٦ ديسمبر ٢٠٢٦، الأولوية منخفضة.'
    const results = ruleBasedExtractor.extract({ ...meeting, date: '2026-12-12', transcript: english + ' ' + arabic }, context)
    expect(results).toMatchObject([
      { title: 'Photograph the reinforcement bars priority: high', deadline: '2026-12-15', priority: 'High', source: english, ownerId: 'omar', departmentId: 'site' },
      { deadline: '2026-12-16', priority: 'Low', source: arabic, ownerId: 'omar', departmentId: 'site' },
    ])
    expect(results[1].title).not.toContain('ديسمبر')
  })

  it('rejects generic meeting prompts and leaves ambiguous evidence unresolved', () => {
    const transcript = "Review progress at the next meeting. Omar must inspect the rebar and safety guardrail on 15 December 2026 or 16 December 2026. Document the entry in today's log. Prepare the packet, priority: normal."
    const results = ruleBasedExtractor.extract({ ...meeting, date: '2026-12-12', transcript }, context)
    expect(results).toMatchObject([
      { departmentId: '', deadline: '', priority: '' },
      { ownerId: '', departmentId: '', deadline: '', priority: '' },
      { ownerId: '', departmentId: '', deadline: '', priority: 'Medium' },
    ])
  })
})
