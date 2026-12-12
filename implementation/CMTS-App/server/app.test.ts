import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import type { Server } from 'node:http'
import { describe, expect, it } from 'vitest'
import { createApp } from './app'
import { openSqlite } from './sqlite'
import { demoPassword, seedRecords } from '../src/services/auth'
import { dateKey, shiftDay } from '../src/domain/rules'
import type { Workspace } from '../src/services/contracts'

describe('Express and SQLite Local Mode', () => {
  it('migrates, enforces relationships and preserves authenticated workflows across reopen', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'cmts-api-'))
    const path = join(dir, 'test.sqlite')
    let sqlite = openSqlite(path)
    let server: Server | undefined
    const start = async () => {
      server = createApp(sqlite.store).listen(0, '127.0.0.1')
      await new Promise<void>((done) => server!.once('listening', done))
      const address = server.address()
      if (!address || typeof address === 'string') throw new Error('HTTP address unavailable')
      return `http://127.0.0.1:${address.port}/api`
    }
    async function stop() {
      if (server) await new Promise<void>((done) => server!.close(() => done()))
      server = undefined
      sqlite.close()
    }

    try {
      let base = await start()
      const request = (route: string, method = 'GET', body?: unknown, cookie = '') => fetch(base + route, {
        method, headers: { 'Content-Type': 'application/json', 'X-CMTS-Request': '1', cookie },
        body: body === undefined ? undefined : JSON.stringify(body),
      })
      const data = async <T>(response: Response): Promise<T> => {
        const payload = await response.json()
        expect(response.ok, JSON.stringify(payload)).toBe(true)
        return payload.data
      }
      const signIn = async (email: string, password = demoPassword) => {
        const response = await request('/session', 'POST', { email, password })
        const cookie = response.headers.get('set-cookie')
        expect(cookie).toMatch(/HttpOnly/i)
        expect(cookie).toMatch(/SameSite=Strict/i)
        expect(await data<string>(response)).toBeTruthy()
        return cookie!.split(';')[0]
      }

      await seedRecords(sqlite.store)
      await seedRecords(sqlite.store)
      expect((await sqlite.store.read()).companies).toHaveLength(2)
      await expect(sqlite.store.change((records) => {
        records.projects[0].departmentIds.push('atlas-field')
      })).rejects.toThrow(/FOREIGN KEY/)
      expect((await sqlite.store.read()).projects[0].departmentIds).not.toContain('atlas-field')
      expect((await request('/workspace')).status).toBe(401)
      expect((await fetch(base + '/session', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })).status).toBe(403)

      const roles = await Promise.all(['nadia', 'alex', 'samir', 'omar', 'helen'].map(async (name) => [name, await signIn(`${name}@northstar.example`)] as const))
      const cookies = Object.fromEntries(roles)
      const workspace = async (cookie: string) => data<Workspace>(await request('/workspace', 'GET', undefined, cookie))
      const member = await workspace(cookies.omar)
      expect(member.tasks.map((item) => item.id)).toContain('T-107')
      expect(member.tasks.map((item) => item.id)).not.toContain('T-105')
      expect((await request('/tasks/T-107', 'PATCH', { progress: 88 }, cookies.omar)).status).toBe(403)
      expect((await request('/tasks/T-102', 'PATCH', { progress: 88, actorId: 'nadia' }, cookies.helen)).status).toBe(403)
      await data(await request('/tasks/T-102', 'PATCH', { progress: 88 }, cookies.omar))
      expect((await workspace(cookies.samir)).progress['T-101']).toBe(81.5)
      expect((await request('/departments', 'PUT', { companyId: 'northstar', name: 'Testing', code: 'TST', description: 'Checks' }, cookies.alex)).status).toBe(403)

      const account = { name: 'Cairo Demo', company: 'Isolation Builders', email: 'admin@isolation.example', password: 'Isolation-Builders-27!' }
      expect((await request('/register', 'POST', account)).status).toBe(201)
      expect((await request('/register', 'POST', { ...account, email: account.email.toUpperCase() })).status).toBe(409)
      const isolated = await signIn(account.email, account.password)
      expect((await workspace(isolated)).projects).toEqual([])
      expect((await request('/tasks/T-102', 'PATCH', { progress: 90 }, isolated)).status).toBe(403)
      expect(JSON.stringify(await sqlite.store.read())).not.toContain(account.password)

      const source = 'Omar must inspect the rebar tomorrow, urgent.'
      const day = dateKey()
      const meetingId = await data<string>(await request('/meetings', 'POST', {
        projectId: 'harbor', departmentId: 'site', title: 'Live HTTP transcript', transcript: `  ${source}\n`, date: day,
      }, cookies.alex))
      const route = `/meetings/${meetingId}`
      expect(await data(await request(route + '/proposals', 'POST', undefined, cookies.alex))).toBe(1)
      const proposal = (await workspace(cookies.alex)).proposals.find((item) => item.meetingId === meetingId)
      expect(proposal).toMatchObject({ source, departmentId: 'site', ownerId: 'omar', priority: 'High' })
      const concurrent = await Promise.all([1, 2].map(() => request(route + '/confirmation', 'POST', undefined, cookies.alex)))
      expect(concurrent.map((item) => item.status).sort()).toEqual([200, 400])

      const scope = { projectId: 'harbor', departmentId: 'site' }
      const material = await data<string>(await request('/materials', 'PUT', {
        ...scope, name: 'Anchor plates', unit: 'pcs', taskId: 'T-102',
      }, cookies.samir))
      await data(await request(`/materials/${material}/transactions`, 'PUT', {
        day, kind: 'Delivered', quantity: 8, note: 'Counted at the east gate.',
      }, cookies.samir))
      const workerId = await data<string>(await request('/workers', 'PUT', {
        ...scope, companyId: 'northstar', name: 'Test Rigger', trade: 'Rigger',
      }, cookies.samir))
      for (const taskId of ['T-102', 'T-103']) {
        await data(await request('/assignments', 'PUT', { ...scope, workerId, taskId, start: day, end: day }, cookies.samir))
      }
      const budgetId = await data<string>(await request('/budget', 'PUT', {
        ...scope, taskId: 'T-102', title: 'Anchor plates', day, planned: 100, actual: 120,
      }, cookies.samir))
      const updated = await workspace(cookies.samir)
      for (const assignment of updated.assignments.filter((item) => item.workerId === workerId)) {
        expect(updated.assignmentConflictCounts[assignment.id]).toBe(1)
      }
      expect(updated.budget.find((item) => item.id === budgetId)).toMatchObject({ planned: 100, actual: 120 })

      const reportId = await data<string>(await request('/reports', 'POST', {
        projectId: 'harbor', departmentId: 'site', cadence: 'Weekly', start: shiftDay(day, -6), end: day,
      }, cookies.omar))
      const reportRoute = `/reports/${reportId}`
      const transition = (action: string, cookie: string, comment?: string) => request(reportRoute + '/transitions', 'POST', { action, comment }, cookie)
      await data(await transition('submit', cookies.omar))
      expect((await workspace(cookies.alex)).reports.find((item) => item.id === reportId)).toBeUndefined()
      await data(await transition('return', cookies.samir, 'Add the splice result.'))
      await data(await request(reportRoute, 'PATCH', { content: 'Splice checked.' }, cookies.omar))
      await data(await transition('submit', cookies.omar))
      await data(await transition('approve', cookies.samir))

      await stop()
      sqlite = openSqlite(path)
      base = await start()
      const restored = await workspace(cookies.alex)
      expect(restored.meetings.find((item) => item.id === meetingId)?.transcript).toBe(`  ${source}\n`)
      expect(restored.tasks.filter((item) => item.meetingId === meetingId)).toMatchObject([{ source, confirmed: true, origin: 'rules' }])
      const report = restored.reports.find((item) => item.id === reportId)
      expect(report).toMatchObject({ recipientId: 'alex', status: 'Approved', content: 'Splice checked.', summary: { planned: 42100 } })
      expect(report?.summary.materials.find((item) => item.name === 'Anchor plates')).toMatchObject({ unit: 'pcs', quantities: { Delivered: 8 } })
      expect(report?.history?.map((entry) => entry.action)).toEqual(['submit', 'return', 'submit', 'approve'])
      expect((await workspace(isolated)).actor.email).toBe(account.email)
      await data(await request('/session', 'DELETE', undefined, isolated))
      expect((await request('/workspace', 'GET', undefined, isolated)).status).toBe(401)
    } finally {
      await stop()
      rmSync(dir, { recursive: true, force: true })
    }
  }, 25_000)
})
