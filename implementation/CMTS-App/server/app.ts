import express from 'express'
import type { ErrorRequestHandler, Request, Response } from 'express'
import { resolve } from 'node:path'
import { z } from 'zod'
import { materialKinds, priorities, roles } from '../src/domain/model'
import { createAuth, hashSession, loginInput, passwordInput, registerInput } from '../src/services/auth'
import { ServiceError } from '../src/services/storage'
import type { Storage } from '../src/services/storage'
import { createWorkspaceService } from '../src/services/workspace'
import type { CMTSService } from '../src/services/contracts'

const text = z.string()
const id = text.min(1).max(100)
const optionalId = id.optional()
const word = text.max(160)
const scope = { projectId: id, departmentId: id }
const scoped = z.object(scope)
const record = scoped.extend({ id: optionalId, taskId: id })
const task = z.object({
  title: word, ownerId: text.max(100), departmentId: id, deadline: text.max(10), priority: z.enum(priorities),
})
const proposal = task.extend({
  departmentId: text.max(100), priority: z.union([z.enum(priorities), z.literal('')]), proposalId: optionalId,
})
const company = { companyId: id, id: optionalId }
const organization = { ...company, name: text.max(100), code: text.max(20), description: text.max(500) }

export function createApp(store: Storage, options: { staticDir?: string; secureCookie?: boolean } = {}) {
  const app = express()
  const api = express.Router()
  const auth = createAuth(store)
  const cookieName = 'cmts_session'
  const cookie = { httpOnly: true, sameSite: 'strict' as const, secure: options.secureCookie ?? false, path: '/' }
  const token = (req: Request) => /(?:^|;\s*)cmts_session=([a-f\d]{64})(?:;|$)/.exec(req.headers.cookie ?? '')?.[1]

  app.disable('x-powered-by')
  app.use((_req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff')
    res.set('Referrer-Policy', 'no-referrer')
    next()
  })
  api.use((req, res, next) => {
    res.set('Cache-Control', 'no-store')
    const mediaType = req.get('Content-Type')?.split(';')[0].trim().toLowerCase()
    const site = req.get('Sec-Fetch-Site')
    if (!['HEAD', 'GET', 'OPTIONS'].includes(req.method) &&
      (req.get('X-CMTS-Request') !== '1' || mediaType !== 'application/json' || (site && site !== 'same-origin'))) {
      return next(new ServiceError('This request must come from the CMTS application.', 403))
    }
    next()
  })
  api.use(express.json({ limit: '12mb' }))
  const result = (res: Response, data: unknown, status = 200) => res.status(status).json({ data: data ?? null })

  let attempts = 0
  let resetAt = 0
  function limitAuth() {
    const now = Date.now()
    if (resetAt <= now) { resetAt = now + 60_000; attempts = 0 }
    if (++attempts > 60) throw new ServiceError('Too many sign-in or registration requests. Try again in a minute.', 429)
  }

  api.get('/session', async (req, res) => result(res, await auth.session(token(req))))
  api.post('/session', async (req, res) => {
    limitAuth()
    const session = await auth.signIn(loginInput.parse(req.body), token(req))
    res.cookie(cookieName, session.token, { ...cookie, maxAge: session.age })
    result(res, session.userId)
  })
  api.delete('/session', async (req, res) => {
    await auth.signOut(token(req))
    res.clearCookie(cookieName, cookie)
    result(res, null)
  })
  api.post('/register', async (req, res) => {
    limitAuth()
    await auth.register(registerInput.parse(req.body))
    result(res, null, 201)
  })

  async function protectedRoute(req: Request, res: Response, operation: (service: CMTSService, actor: string) => Promise<unknown>) {
    const raw = token(req)
    const actor = await auth.session(raw)
    if (!actor || !raw) throw new ServiceError('Sign in to continue.', 401)
    const session = await hashSession(raw)
    const service = createWorkspaceService(store, {
      authorize(records, actorId) {
        if (actor !== actorId || !records.sessions.some((entry) => entry.id === session && entry.userId === actor && entry.expires > Date.now())) {
          throw new ServiceError('Sign in to continue.', 401)
        }
      },
    })
    result(res, await operation(service, actor))
  }

  // The cookie determines the actor for every route. Input schemas strip fields the client cannot set.
  api.get('/workspace', (req, res) => protectedRoute(req, res, (svc, actor) => svc.workspace(actor)))
  api.put('/projects', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveProject(actor, z.object({
    ...organization, location: text.max(100), departmentIds: z.array(id), managerId: id, assignees: z.record(id, id).optional(),
  }).parse(req.body))))
  api.put('/departments', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveDepartment(actor, z.object(organization).parse(req.body))))
  api.put('/users', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveUser(actor, z.object({
    ...company, role: z.enum(roles), email: text.max(254), name: text.max(100), position: text.max(100), password: passwordInput.optional(),
    aliases: z.array(text.max(100)).max(10).optional(), projectIds: z.array(id), memberships: z.array(scoped), grants: z.array(scoped),
  }).parse(req.body))))
  api.post('/meetings', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveMeeting(actor, scoped.extend({
    title: word, transcript: text.max(2_000_000), date: text.max(10), parentId: optionalId,
  }).parse(req.body))))
  api.post('/meetings/:meetingId/proposals', (req, res) => protectedRoute(req, res, (svc, actor) => svc.extract(actor, req.params.meetingId)))
  api.put('/meetings/:meetingId/proposals', (req, res) => protectedRoute(req, res, (svc, actor) => {
    const { proposalId, ...fields } = proposal.parse(req.body)
    return svc.saveProposal(actor, req.params.meetingId, fields, proposalId)
  }))
  api.delete('/proposals/:proposalId', (req, res) => protectedRoute(req, res, (svc, actor) => svc.removeProposal(actor, req.params.proposalId)))
  api.post('/meetings/:meetingId/confirmation', (req, res) => protectedRoute(req, res, (svc, actor) => svc.confirmProposals(actor, req.params.meetingId)))
  api.post('/tasks', (req, res) => protectedRoute(req, res, (svc, actor) => svc.createTask(actor, task.extend({ projectId: id, parentId: optionalId }).parse(req.body))))
  api.patch('/tasks/:taskId', (req, res) => protectedRoute(req, res, (svc, actor) => svc.updateTask(actor, req.params.taskId,
    task.omit({ departmentId: true }).extend({ progress: z.number().min(0).max(100) }).partial().parse(req.body))))
  api.put('/materials', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveMaterial(actor, record.extend({
    name: word, unit: text.max(20),
  }).parse(req.body))))
  api.put('/materials/:materialId/transactions', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveMaterialTransaction(actor, req.params.materialId, z.object({
    id: optionalId, day: text.max(10), kind: z.enum(materialKinds), quantity: z.number(), note: text.max(600),
  }).parse(req.body))))
  api.put('/workers', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveWorker(actor, scoped.extend({ ...company, name: word, trade: word }).parse(req.body))))
  api.put('/assignments', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveAssignment(actor, record.extend({
    workerId: id, start: text.max(10), end: text.max(10),
  }).parse(req.body))))
  api.put('/budget', (req, res) => protectedRoute(req, res, (svc, actor) => svc.saveBudget(actor, record.extend({
    title: word, day: text.max(10), planned: z.number(), actual: z.number(),
  }).parse(req.body))))
  api.post('/reports', (req, res) => protectedRoute(req, res, (svc, actor) => svc.generateReport(actor, scoped.extend({
    start: text.max(10), end: text.max(10), cadence: z.enum(['Daily', 'Weekly']),
  }).parse(req.body))))
  api.patch('/reports/:reportId', (req, res) => protectedRoute(req, res, (svc, actor) => svc.editReport(actor, req.params.reportId,
    z.object({ content: text.max(6000) }).parse(req.body).content)))
  api.post('/reports/:reportId/transitions', (req, res) => protectedRoute(req, res, (svc, actor) => {
    const { action, comment } = z.object({ action: z.enum(['submit', 'approve', 'return']), comment: text.max(600).optional() }).parse(req.body)
    return svc.transitionReport(actor, req.params.reportId, action, comment)
  }))
  api.use((_req, res) => res.status(404).json({ error: 'This API route is unavailable.' }))
  app.use('/api', api)

  if (options.staticDir) {
    const directory = resolve(options.staticDir)
    app.use(express.static(directory))
    app.get('/{*path}', (_req, res) => res.sendFile(resolve(directory, 'index.html')))
  }

  const handleError: ErrorRequestHandler = (error: unknown, _req, res, next) => {
    if (res.headersSent) return next(error)
    if (error instanceof ServiceError) return res.status(error.status).json({ error: error.message })
    if (error instanceof z.ZodError) return res.status(400).json({ error: error.issues[0]?.message ?? 'Check the submitted input.' })
    if (error instanceof Error && 'status' in error) {
      if (error.status === 413) return res.status(413).json({ error: 'This request exceeds the supported size.' })
      if (error.status === 400) return res.status(400).json({ error: 'Send a valid JSON request.' })
    }
    console.error('CMTS request failed', error instanceof Error ? error.name : 'Unknown error')
    res.status(500).json({ error: 'CMTS could not complete this operation. Try again.' })
  }
  app.use(handleError)
  return app
}
