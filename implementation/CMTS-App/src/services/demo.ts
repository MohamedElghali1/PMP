import { createAuth, demoPassword, hashSession, seedRecords } from './auth'
import type { AppServices, CMTSService } from './contracts'
import { openBrowserStore } from './indexeddb'
import { ServiceError } from './storage'
import { createWorkspaceService } from './workspace'

export function createDemoServices(open = openBrowserStore): AppServices {
  // Open lazily so the sign-in screen can display storage initialization errors.
  let browser: ReturnType<typeof openBrowserStore> | undefined
  let ready: Promise<void> | undefined
  async function init() {
    browser ??= open()
    const db = browser
    ready ??= seedRecords(db.store)
    await ready
    return { db, auth: createAuth(db.store) }
  }

  async function withSession<K extends keyof CMTSService>(method: K, args: Parameters<CMTSService[K]>): Promise<Awaited<ReturnType<CMTSService[K]>>> {
    const { db } = await init()
    const token = await db.token()
    const key = token ? await hashSession(token) : undefined
    const ops = createWorkspaceService(db.store, {
      authorize(records, actorId) {
        if (!records.sessions.some((entry) => entry.id === key && entry.userId === actorId && entry.expires > Date.now())) {
          throw new ServiceError('Sign in to continue.', 401)
        }
      },
    })
    const operation = ops[method] as (...params: Parameters<CMTSService[K]>) => ReturnType<CMTSService[K]>
    return await operation(...args) as Awaited<ReturnType<CMTSService[K]>>
  }

  const cmts: CMTSService = {
    workspace: (...args) => withSession('workspace', args),
    saveProject: (...args) => withSession('saveProject', args),
    saveDepartment: (...args) => withSession('saveDepartment', args),
    saveUser: (...args) => withSession('saveUser', args),
    saveMeeting: (...args) => withSession('saveMeeting', args),
    extract: (...args) => withSession('extract', args),
    saveProposal: (...args) => withSession('saveProposal', args),
    removeProposal: (...args) => withSession('removeProposal', args),
    confirmProposals: (...args) => withSession('confirmProposals', args),
    createTask: (...args) => withSession('createTask', args),
    updateTask: (...args) => withSession('updateTask', args),
    saveMaterial: (...args) => withSession('saveMaterial', args),
    saveMaterialTransaction: (...args) => withSession('saveMaterialTransaction', args),
    saveWorker: (...args) => withSession('saveWorker', args),
    saveAssignment: (...args) => withSession('saveAssignment', args),
    saveBudget: (...args) => withSession('saveBudget', args),
    generateReport: (...args) => withSession('generateReport', args),
    editReport: (...args) => withSession('editReport', args),
    transitionReport: (...args) => withSession('transitionReport', args),
  }

  return {
    cmts,
    auth: {
      async listAccounts() { return (await init()).auth.listAccounts() },
      async register(input) { await (await init()).auth.register(input) },
      async signIn(input) {
        const { db, auth } = await init()
        const session = await auth.signIn(input, await db.token())
        await db.setToken(session.token)
        return session.userId
      },
      async signOut() {
        const { db, auth } = await init()
        await auth.signOut(await db.token())
        await db.setToken()
      },
      async session() {
        const { db, auth } = await init()
        return auth.session(await db.token())
      },
      async reset() {
        const { db } = await init()
        await seedRecords(db.store, true)
        await db.setToken()
      },
    },
    demoPassword,
  }
}
