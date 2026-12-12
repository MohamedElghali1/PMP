import type { Assignment, BudgetLine, Data, Material, MaterialKind, Period, Summary, Task, TaskStatus } from './model'

export function recordReference(id: string) {
  return id.replace(/^([A-Z]+)-([a-f\d]{8})-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{4}-[a-f\d]{12}$/iu,
    (_, prefix: string, suffix: string) => `${prefix}-${suffix.toUpperCase()}`)
}

const DAY_MS = 86_400_000
export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-')
}

export function dayNumber(value: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return NaN
  const time = Date.parse(`${value}T00:00:00Z`)
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value ? time / DAY_MS : NaN
}

export function shiftDay(day: string, offset: number) {
  return new Date((dayNumber(day) + offset) * DAY_MS).toISOString().slice(0, 10)
}

export function formatDay(day: string, withYear = false) {
  if (!Number.isFinite(dayNumber(day))) return '—'
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'UTC', month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}),
  }).format(new Date(`${day}T00:00:00Z`))
}

export const clampProgress = (value: number) => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0

export function taskStatus(task: Pick<Task, 'assignedOn' | 'deadline' | 'progress'>, today = dateKey()): TaskStatus {
  const progress = clampProgress(task.progress)
  if (progress === 100) return 'On track'
  const start = dayNumber(task.assignedOn)
  const end = dayNumber(task.deadline)
  const now = dayNumber(today)
  if (!Number.isFinite(end) || !Number.isFinite(now)) return 'On track'
  if (now > end) return 'Overdue'
  if (!Number.isFinite(start) || start > end || now < start) return 'On track'
  if (end === start) return 100 - progress > 20 ? 'At risk' : 'On track'
  const elapsed = 100 * (now - start)
  const threshold = (progress + 20) * (end - start)
  // Ignore floating-point noise from averages at the exact 20-point boundary.
  const tolerance = Math.max(elapsed, threshold) * Number.EPSILON * 4
  return elapsed - threshold > tolerance ? 'At risk' : 'On track'
}

export function taskProgress(task: Task, tasks: Task[]): number {
  const children = tasks.filter((child) => child.parentId === task.id)
  if (!children.length) return clampProgress(task.progress)
  return children.reduce((sum, child) => sum + taskProgress(child, tasks), 0) / children.length
}

export function wordCount(value: string) {
  return value.trim() ? value.trim().split(/\s+/u).length : 0
}

export function transcriptError(value: string) {
  if (!value.trim()) return 'Enter or upload a transcript.'
  // eslint-disable-next-line no-control-regex -- plain text may contain tabs and line breaks
  if (/[\x00-\x08\x0B\x0C\x0E-\x1F]/u.test(value)) return 'Enter UTF-8 plain text without binary control characters.'
  if (new TextEncoder().encode(value).length > 2_000_000) return 'The transcript exceeds the 2 MB limit.'
  return wordCount(value) > 10_000 ? 'The transcript exceeds the 10,000-word limit.' : undefined
}

export const isArabic = (value: string) => /\p{Script=Arabic}/u.test(value)

export function overlaps(a: Period, b: Period) {
  return a.start <= b.end && b.start <= a.end
}

export function workerConflicts(assignments: Assignment[], assignment: Assignment) {
  return assignments.filter((other) => other.id !== assignment.id && other.workerId === assignment.workerId
    && other.taskId !== assignment.taskId && overlaps(other, assignment))
}

export const cents = (amount: number) => Math.round(amount * 100)
export const budgetVariance = (line: Pick<BudgetLine, 'planned' | 'actual'>) => (cents(line.actual) - cents(line.planned)) / 100
export const overBudget = (line: Pick<BudgetLine, 'planned' | 'actual'>) => budgetVariance(line) > 0

export const inPeriod = (day: string, period?: Period) => !period || (day >= period.start && day <= period.end)

export function materialQuantities(material: Material, period?: Period): Record<MaterialKind, number> {
  return material.transactions.reduce((total, entry) => {
    if (inPeriod(entry.day, period)) total[entry.kind] = Number((total[entry.kind] + entry.quantity).toFixed(4))
    return total
  }, { Needed: 0, Ordered: 0, Delivered: 0, Used: 0 })
}

export function summarize(data: Pick<Data, 'tasks' | 'materials' | 'assignments' | 'budget'>, today = dateKey(), period?: Period, progress?: Record<string, number>): Summary {
  const cutoff = period && period.end < today ? period.end : today
  const tasks = data.tasks.filter((task) => !period || (task.assignedOn <= period.end && (!task.completedOn || task.completedOn >= period.start)))
  const assignments = data.assignments.filter((item) => !period || overlaps(item, period))
  const budget = data.budget.filter((line) => inPeriod(line.day, period))
  const values = tasks.map((task) => ({ ...task, progress: progress?.[task.id] ?? taskProgress(task, data.tasks) }))
  const statuses = values.map((task) => taskStatus(task, cutoff))
  const materials = new Map<string, Summary['materials'][number]>()
  for (const material of data.materials) {
    if (period && !material.transactions.some((entry) => inPeriod(entry.day, period))) continue
    const key = JSON.stringify([material.name.toLowerCase(), material.unit.toLowerCase()])
    const quantities = materialQuantities(material, period)
    const group = materials.get(key)
    if (group) {
      for (const kind of Object.keys(quantities) as MaterialKind[]) {
        group.quantities[kind] = Number((group.quantities[kind] + quantities[kind]).toFixed(4))
      }
    } else {
      materials.set(key, { name: material.name, unit: material.unit, quantities })
    }
  }
  return {
    total: values.length,
    onTrack: statuses.filter((status) => status === 'On track').length,
    atRisk: statuses.filter((status) => status === 'At risk').length,
    overdue: statuses.filter((status) => status === 'Overdue').length,
    progress: values.length ? Math.round(values.reduce((sum, task) => sum + task.progress, 0) / values.length) : 0,
    materials: [...materials.values()], workers: new Set(assignments.map((item) => item.workerId)).size,
    assignments: assignments.length,
    planned: budget.reduce((sum, line) => sum + cents(line.planned), 0) / 100,
    actual: budget.reduce((sum, line) => sum + cents(line.actual), 0) / 100,
  }
}

export const money = (amount: number) => new Intl.NumberFormat('en-US', {
  style: 'currency', currency: 'USD', maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
}).format(amount)
