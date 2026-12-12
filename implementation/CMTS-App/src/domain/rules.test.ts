import { describe, expect, it } from 'vitest'
import type { Assignment, Task } from './model'
import {
  budgetVariance, dateKey, dayNumber, materialQuantities, overBudget, summarize, taskProgress,
  taskStatus, transcriptError, wordCount, workerConflicts,
} from './rules'
import { createSeed } from '../services/seed'

const base = { assignedOn: '2027-01-01', deadline: '2027-01-11', progress: 30 }

describe('AC7 task status and progress', () => {
  it('treats exactly 20 percentage points below elapsed time as on track', () => {
    expect(taskStatus(base, '2027-01-06')).toBe('On track')
    expect(taskStatus({ ...base, progress: 29.9 }, '2027-01-06')).toBe('At risk')
    expect(taskStatus({ ...base, progress: 30.1 }, '2027-01-06')).toBe('On track')
    expect(taskStatus({ ...base, deadline: '2027-01-04', progress: 100 / 3 - 20 }, '2027-01-02')).toBe('On track')
  })

  it('uses the calendar day as inclusive and requires an incomplete task to be overdue', () => {
    expect(taskStatus(base, '2027-01-11')).toBe('At risk')
    expect(taskStatus(base, '2027-01-12')).toBe('Overdue')
    expect(taskStatus({ ...base, progress: 100 }, '2027-01-12')).toBe('On track')
    expect(taskStatus({ ...base, progress: 80 }, '2027-01-11')).toBe('On track')
    expect(taskStatus(base, '2026-12-31')).toBe('On track')
  })

  it('handles same-day and invalid dates deterministically', () => {
    expect(taskStatus({ ...base, assignedOn: base.deadline }, base.deadline)).toBe('At risk')
    expect(taskStatus({ ...base, assignedOn: base.deadline }, '2027-01-10')).toBe('On track')
    expect(taskStatus({ ...base, assignedOn: '2027-01-12' }, base.deadline)).toBe('On track')
    expect(taskStatus({ ...base, assignedOn: 'invalid' }, '2027-01-12')).toBe('Overdue')
    expect(taskStatus({ ...base, deadline: '2027-02-30' }, '2027-03-01')).toBe('On track')
    expect(dayNumber('2027-04-31')).toBeNaN()
    expect(dateKey(new Date(2027, 0, 1, 1))).toBe('2027-01-01')
  })

  it('averages direct children without deadline or priority weights', () => {
    const seed = createSeed('2027-03-01')
    const parent = seed.tasks.find((task) => task.id === 'T-101')!
    expect(taskProgress(parent, seed.tasks)).toBe(55)
    const newTask: Task = { ...parent, id: 'T-200', parentId: parent.id, progress: 100, priority: 'Low' }
    expect(taskProgress(parent, [...seed.tasks, newTask])).toBe(70)
  })
})

describe('AC3 transcript boundary', () => {
  it('counts English and Egyptian Arabic on Unicode whitespace and rejects empty text', () => {
    expect(wordCount('  first\n  تاني\u00a0ثالث\t fourth  ')).toBe(4)
    expect(transcriptError(' \n ')).toMatch(/enter/i)
  })
  it('accepts exactly 10,000 words and rejects 10,001', () => {
    const end = 'موقع '.repeat(10_000)
    expect(transcriptError(end)).toBeUndefined()
    expect(transcriptError(end + 'زيادة')).toMatch(/10,000/)
  })
})

describe('AC8 construction records', () => {
  const a: Assignment = { id: 'a', projectId: 'p', departmentId: 'd', workerId: 'w', taskId: 'one', start: '2027-02-01', end: '2027-02-03' }
  it('finds a conflicting assignment on an inclusive date, across projects', () => {
    const b = { ...a, projectId: 'other', id: 'b', taskId: 'two', start: '2027-02-03', end: '2027-02-04' }
    expect(workerConflicts([a, b], a)).toEqual([b])
  })
  it('ignores a different worker, the same task and non-overlapping dates', () => {
    expect(workerConflicts([a, { ...a, id: 'b' }, { ...a, id: 'c', workerId: 'other', taskId: 'two' },
      { ...a, id: 'd', taskId: 'two', start: '2027-02-04', end: '2027-02-04' }], a)).toEqual([])
  })
  it('warns on one cent over plan, with no warning at equality or below', () => {
    expect(overBudget({ planned: 0.3, actual: 0.1 + 0.2 })).toBe(false)
    expect(budgetVariance({ planned: 10.10, actual: 10.11 })).toBe(.01)
    expect(overBudget({ planned: 9, actual: 9.01 })).toBe(true)
    expect(overBudget({ planned: 9, actual: 8 })).toBe(false)
  })
})

describe('AC9 aggregation', () => {
  const now = '2027-03-01'
  const seed = createSeed(now)
  const inSite = (item: { projectId: string; departmentId: string }) => item.projectId === 'harbor' && item.departmentId === 'site'

  it('reconciles all metrics from selected department records', () => {
    const summary = summarize({
      tasks: seed.tasks.filter(inSite), materials: seed.materials.filter(inSite),
      assignments: seed.assignments.filter(inSite), budget: seed.budget.filter(inSite),
    }, now)
    expect(summary).toMatchObject({ total: 6, onTrack: 4, atRisk: 1, overdue: 1, workers: 3, assignments: 4, planned: 42000, actual: 36800 })
    expect(summary.materials.map((record) => record.unit).sort()).toEqual(['pcs', 't'])
  })

  it('filters dated resources to the report period without combining different units', () => {
    const material = seed.materials[0]
    expect(materialQuantities(material, { start: now, end: now })).toEqual({ Needed: 0, Ordered: 0, Delivered: 0, Used: 96 })
    const second = { ...material, id: 'distinct', unit: 't' }
    const summary = summarize({ ...seed, materials: [material, second] }, now, { start: now, end: now })
    expect(summary.materials).toHaveLength(2)
    expect(summary).toMatchObject({ planned: 14500, actual: 11950, workers: 3, assignments: 3 })
  })
})
