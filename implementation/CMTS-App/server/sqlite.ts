import { mkdirSync, readFileSync, readdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { emptyRecords } from '../src/services/storage'
import type { Records, Storage } from '../src/services/storage'
import type { MaterialTransaction, Report, Scope } from '../src/domain/model'

/* eslint @typescript-eslint/no-unused-vars: ["error", { "ignoreRestSiblings": true }] */

const mainTables = {
  companies: 'companies', users: 'users', departments: 'departments', projects: 'projects',
  credentials: 'credentials', sessions: 'sessions', meetings: 'meetings', proposals: 'proposals',
  tasks: 'tasks', materials: 'materials', workers: 'workers', assignments: 'assignments',
  budget: 'budget_lines', reports: 'reports',
} as const
const linkedTables = ['project_departments', 'company_users', 'project_users', 'memberships',
  'access_grants', 'material_transactions', 'report_history', 'report_comments'] as const
const tables = [...Object.values(mainTables), ...linkedTables]
type Row = { id: string }
type LinkedRow = Row & { projectId: string; companyId: string; departmentId: string; userId: string }
type Table = typeof tables[number]
type Rows = Map<Table, Row[]>

function relations(data: Records): Rows {
  const companyOfProject = new Map(data.projects.map((project) => [project.id, project.companyId]))
  const projectLink = (projectId: string, userId: string) => ({ projectId, userId, companyId: companyOfProject.get(projectId) })
  const accessLink = ({ projectId, departmentId }: Scope, userId: string) => ({
    ...projectLink(projectId, userId), departmentId, id: `${userId}/${projectId}/${departmentId}`,
  })
  const rows: Rows = new Map(Object.entries(mainTables).map(([name, table]) => [table, data[name as keyof typeof mainTables]]))
  rows.set('projects', data.projects.map(({ departmentIds: _departmentIds, ...project }) => project))
  rows.set('users', data.users.map(({ companyIds: _companyIds, projectIds: _projectIds, memberships: _memberships, grants: _grants, ...user }) => user))
  rows.set('materials', data.materials.map(({ transactions: _transactions, ...item }) => item))
  rows.set('reports', data.reports.map(({ history: _history, comments: _comments, ...report }) => report))
  rows.set('proposals', data.proposals.map((proposal) => ({
    ...proposal, projectId: data.meetings.find((meeting) => meeting.id === proposal.meetingId)?.projectId,
  })))
  rows.set('assignments', data.assignments.map((entry) => ({ ...entry, companyId: companyOfProject.get(entry.projectId) })))
  rows.set('project_departments', data.projects.flatMap((project) => project.departmentIds.map((departmentId) => ({
    id: `${project.id}/${departmentId}`, projectId: project.id, companyId: project.companyId, departmentId,
  }))))
  rows.set('company_users', data.users.flatMap((user) => user.companyIds.map((companyId) => ({
    id: `${user.id}/${companyId}`, userId: user.id, companyId,
  }))))
  rows.set('project_users', data.users.flatMap((user) => user.projectIds.map((projectId) => ({
    id: `${user.id}/${projectId}`, ...projectLink(projectId, user.id),
  }))))
  rows.set('memberships', data.users.flatMap((user) => user.memberships.map((scope) => accessLink(scope, user.id))))
  rows.set('access_grants', data.users.flatMap((user) => user.grants.map((scope) => accessLink(scope, user.id))))
  rows.set('material_transactions', data.materials.flatMap((material) => material.transactions.map((item) => ({ ...item, materialId: material.id }))))
  rows.set('report_history', data.reports.flatMap((report) => (report.history ?? []).map((entry, index) => ({
    ...entry, id: `${report.id}/${index}`, reportId: report.id,
  }))))
  rows.set('report_comments', data.reports.flatMap((report) => report.comments.map((entry, index) => ({
    ...entry, id: `${report.id}/${index}`, reportId: report.id,
  }))))
  return rows
}

export function openSqlite(path: string) {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true })
  const db = new DatabaseSync(path, { enableForeignKeyConstraints: true, timeout: 5000 })
  db.exec('PRAGMA journal_mode = WAL')

  function transaction<T>(operation: () => T, write = false): T {
    db.exec(write ? 'BEGIN IMMEDIATE' : 'BEGIN')
    try {
      if (write) db.exec('PRAGMA defer_foreign_keys = ON')
      const result = operation()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }

  try {
    const migrations = new URL('./migrations/', import.meta.url)
    transaction(() => {
      db.exec('CREATE TABLE IF NOT EXISTS schema_migrations (version TEXT PRIMARY KEY, applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT')
      const applied = db.prepare('SELECT version FROM schema_migrations WHERE version = ?')
      const record = db.prepare('INSERT INTO schema_migrations(version) VALUES (?)')
      for (const filename of readdirSync(migrations).filter((name) => /^\d+-.+\.sql$/.test(name)).sort()) {
        if (applied.get(filename)) continue
        db.exec(readFileSync(new URL(filename, migrations), 'utf8'))
        record.run(filename)
      }
    }, true)
  } catch (error) {
    db.close()
    throw error
  }

  const statements = new Map(tables.map((table) => [table, {
    read: db.prepare(`SELECT id, payload FROM ${table} ORDER BY rowid`),
    remove: db.prepare(`DELETE FROM ${table} WHERE id = ?`),
    put: db.prepare(`INSERT INTO ${table}(id,payload) VALUES (?,?)
      ON CONFLICT(id) DO UPDATE SET payload = excluded.payload, updated_at = CURRENT_TIMESTAMP`),
  }]))
  function readRows() {
    return new Map(tables.map((table) => [table, new Map(statements.get(table)!.read.all().map((row) => [String(row.id), String(row.payload)]))]))
  }

  function read(rows: ReturnType<typeof readRows>) {
    const records = emptyRecords()
    const entries = <T>(table: Table): T[] => [...rows.get(table)!.values()].map((payload) => JSON.parse(payload) as T)
    for (const [key, table] of Object.entries(mainTables)) Object.assign(records, { [key]: entries(table) })
    const links = (table: Table) => entries<LinkedRow>(table)
    const departments = links('project_departments')
    for (const project of records.projects) project.departmentIds = departments.filter((link) => link.projectId === project.id).map((link) => link.departmentId)
    const companies = links('company_users')
    const projects = links('project_users')
    const memberships = links('memberships')
    const grants = links('access_grants')
    const scopes = (items: LinkedRow[], id: string) => items.filter((item) => item.userId === id).map(({ projectId, departmentId }) => ({ projectId, departmentId }))
    for (const user of records.users) {
      user.companyIds = companies.filter((link) => link.userId === user.id).map((link) => link.companyId)
      user.projectIds = projects.filter((link) => link.userId === user.id).map((link) => link.projectId)
      user.memberships = scopes(memberships, user.id)
      user.grants = scopes(grants, user.id)
    }
    const transactions = entries<MaterialTransaction & { materialId: string }>('material_transactions')
    for (const item of records.materials) item.transactions = transactions.filter((entry) => entry.materialId === item.id).map(({ materialId: _id, ...entry }) => entry)
    const history = entries<NonNullable<Report['history']>[number] & { reportId: string; id: string }>('report_history')
    const comments = entries<Report['comments'][number] & { reportId: string; id: string }>('report_comments')
    for (const report of records.reports) {
      report.history = history.filter((entry) => entry.reportId === report.id).map(({ reportId: _reportId, id: _id, ...entry }) => entry)
      report.comments = comments.filter((entry) => entry.reportId === report.id).map(({ reportId: _reportId, id: _id, ...entry }) => entry)
    }
    records.proposals = entries<Records['proposals'][number] & { projectId: string }>('proposals').map(({ projectId: _projectId, ...entry }) => entry)
    records.assignments = entries<Records['assignments'][number] & { companyId: string }>('assignments').map(({ companyId: _companyId, ...entry }) => entry)
    records.seeded = Boolean(db.prepare("SELECT value FROM metadata WHERE key = 'seeded'").get())
    return records
  }

  const store: Storage = {
    async read() { return transaction(() => read(readRows())) },
    async change(update) {
      return transaction(() => {
        const previous = readRows()
        const data = read(previous)
        const result = update(data)
        const next = relations(data)
        for (const [table, rows] of next) {
          const old = previous.get(table)!
          const ids = new Set(rows.map((entry) => entry.id))
          const statementsForTable = statements.get(table)!
          for (const id of old.keys()) if (!ids.has(id)) statementsForTable.remove.run(id)
          for (const entry of rows) {
            const payload = JSON.stringify(entry)
            if (old.get(entry.id) !== payload) statementsForTable.put.run(entry.id, payload)
          }
        }
        if (data.seeded) db.exec("INSERT OR IGNORE INTO metadata VALUES ('seeded','1')")
        return result
      }, true)
    },
  }
  return { store, close: () => db.close() }
}
