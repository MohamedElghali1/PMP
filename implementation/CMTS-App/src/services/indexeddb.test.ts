import { IDBFactory } from 'fake-indexeddb'
import { describe, expect, it } from 'vitest'
import { demoPassword } from './auth'
import { createDemoServices } from './demo'
import { openBrowserStore } from './indexeddb'

describe('IndexedDB Demo Mode', () => {
  it('initializes once, isolates registration, persists accounts and sessions across connections, and resets explicitly', async () => {
    const factory = new IDBFactory()
    const open = () => openBrowserStore('isolated-test', factory)
    const first = open()
    const app = createDemoServices(() => first)
    expect(await app.auth.listAccounts()).toHaveLength(5)
    const user = { name: 'Taylor Reed', company: 'Temporary Works', email: 'taylor@temporary.example', password: 'Temporary-Works-2027!' }
    await app.auth.register(user)
    await expect(app.auth.register({ ...user, email: user.email.toUpperCase() })).rejects.toThrow(/already used/)
    const actor = await app.auth.signIn(user)
    expect((await app.cmts.workspace(actor)).companies.map((company) => company.name)).toEqual(['Temporary Works'])
    await expect(app.cmts.workspace('nadia')).rejects.toThrow(/sign in/i)
    expect(JSON.stringify(await first.store.read())).not.toContain(user.password)
    await first.close()

    const second = open()
    const reopened = createDemoServices(() => second)
    expect(await reopened.auth.session()).toBe(actor)
    expect((await reopened.cmts.workspace(actor)).projects).toEqual([])
    await reopened.auth.signOut()
    expect(await reopened.auth.session()).toBeNull()
    await reopened.auth.reset?.()
    await expect(reopened.auth.signIn(user)).rejects.toThrow(/incorrect/i)
    expect(await reopened.auth.listAccounts()).toHaveLength(5)
    await second.close()
  }, 15_000)

  it('confirms a proposal once across two open connections', async () => {
    const factory = new IDBFactory()
    const first = openBrowserStore('concurrent', factory)
    const second = openBrowserStore('concurrent', factory)
    const app = createDemoServices(() => first)
    const other = createDemoServices(() => second)
    try {
      const actor = await app.auth.signIn({ email: 'alex@northstar.example', password: demoPassword })
      const meeting = await app.cmts.saveMeeting(actor, {
        projectId: 'harbor', departmentId: 'site', title: 'Anchors site meeting', date: '2027-03-01',
        transcript: 'Omar must check the rebar tomorrow, urgent.',
      })
      expect(await app.cmts.extract(actor, meeting)).toBe(1)
      const results = await Promise.allSettled([app.cmts.confirmProposals(actor, meeting), other.cmts.confirmProposals(actor, meeting)])
      expect(results.map((result) => result.status).sort()).toEqual(['fulfilled', 'rejected'])
      expect((await other.cmts.workspace(actor)).tasks.filter((task) => task.meetingId === meeting)).toHaveLength(1)
    } finally {
      await first.close()
      await second.close()
    }
  }, 15_000)
})
