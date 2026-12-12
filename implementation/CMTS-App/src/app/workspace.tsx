import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ZodError } from 'zod'
import { canSeeScope, canWorkIn, contextIncludes, effectiveContext } from '../domain/permissions'
import type { Context, Scope } from '../domain/model'
import type { CMTSService, Workspace } from '../services/contracts'
import { services } from '../services'
import type { LoginInput } from '../services/auth'
const initial = { companyId: '', projectId: '', departmentId: 'all' }
const contextKey = (userId: string) => `cmts.context.${userId}`

interface SessionValue {
  state: Workspace | null; busy: boolean; error: string; signedOut: boolean
  preferred: Context; choose: (next: Context) => void
  signIn: (input: LoginInput) => Promise<void>; signOut: () => Promise<void>; refresh: () => Promise<void>; resetDemo: () => Promise<void>
  notify: (message: string) => void
}

const Session = createContext<SessionValue | null>(null)

function restoreContext(userId: string): Context {
  try { return JSON.parse(window.localStorage.getItem(contextKey(userId)) ?? 'null') ?? initial }
  catch { return initial }
}

export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<Workspace | null>(null)
  const [busy, setBusy] = useState(true)
  const [signedOut, setSignedOut] = useState(false)
  const [error, setError] = useState('')
  const [preferred, setPreferred] = useState<Context>(initial)
  const [message, setMessage] = useState('')
  const notify = useCallback((value: string) => setMessage(value), [])

  useEffect(() => {
    let active = true
    async function restore() {
      try {
        const userId = await services.auth.session()
        if (!userId) return
        const data = await services.cmts.workspace(userId)
        if (active) {
          setState(data)
          setPreferred(restoreContext(userId))
        }
      } catch (problem) {
        if (active) setError(errorText(problem))
      } finally {
        if (active) setBusy(false)
      }
    }
    void restore()
    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!message) return
    const timer = setTimeout(() => setMessage(''), 4000)
    return () => clearTimeout(timer)
  }, [message])

  async function signIn(input: LoginInput) {
    const id = await services.auth.signIn(input)
    setState(await services.cmts.workspace(id))
    setSignedOut(false)
    setPreferred(restoreContext(id))
    setError('')
  }

  async function signOut() {
    await services.auth.signOut()
    setSignedOut(true)
    setState(null)
    setPreferred(initial)
    setMessage('')
  }

  async function resetDemo() {
    await services.auth.reset?.()
    setSignedOut(true)
    setState(null)
    setPreferred(initial)
    setMessage('')
    setError('')
  }

  const refresh = useCallback(async () => {
    if (state?.actor.id) setState(await services.cmts.workspace(state.actor.id))
  }, [state?.actor.id])

  function choose(next: Context) {
    try { if (state) window.localStorage.setItem(contextKey(state.actor.id), JSON.stringify(next)) }
    catch { /* The selector still works when preference storage is unavailable. */ }
    setPreferred(next)
  }

  return (
    <Session.Provider value={{ state, busy, error, signedOut, preferred, choose, signIn, signOut, refresh, notify, resetDemo }}>
      {children}
      {message && <div className="toast" role="status">{message}<button type="button" aria-label="Dismiss notification" onClick={() => setMessage('')}>×</button></div>}
    </Session.Provider>
  )
}

export function useSession() {
  const session = useContext(Session)
  if (!session) throw new Error('Workspace provider is missing.')
  return session
}

export function useWorkspace() {
  const session = useSession()
  const { state, preferred } = session
  if (!state) throw new Error('Sign in to open the workspace.')
  const { actor, projects, departments } = state
  const context = effectiveContext(actor, preferred, projects, departments)
  const inContext = (entry: Scope) => contextIncludes(entry, context, projects)
  const scopeData = {
    tasks: state.tasks.filter(inContext), meetings: state.meetings.filter(inContext),
    materials: state.materials.filter(inContext), assignments: state.assignments.filter(inContext),
    budget: state.budget.filter(inContext), reports: state.reports.filter(inContext),
  }
  return { ...session, state, actor, context, scopeData, api: services.cmts,
    writable: (scope: Scope) => canWorkIn(actor, scope, projects),
    visible: (scope: Scope) => canSeeScope(actor, scope, projects),
    deptName: (id: string) => departments.find((department) => department.id === id)?.name ?? 'Department',
    projectName: (id: string) => projects.find((project) => project.id === id)?.name ?? 'Project',
    userName: (id: string) => state.users.find((user) => user.id === id)?.name ?? (id ? 'Team member' : 'Unassigned'),
  }
}

export function useAction() {
  const { refresh, notify } = useSession()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  async function run<T>(perform: (api: CMTSService) => Promise<T>, message?: string) {
    setPending(true)
    setError('')
    try {
      const result = await perform(services.cmts)
      await refresh()
      if (message) notify(message)
      return { ok: true as const, result }
    } catch (problem) {
      setError(errorText(problem))
      return { ok: false as const }
    } finally {
      setPending(false)
    }
  }
  return { run, pending, error, clear: () => setError('') }
}

export function errorText(problem: unknown) {
  if (problem instanceof ZodError) return problem.issues[0]?.message ?? 'Check the submitted fields.'
  return problem instanceof Error ? problem.message : 'Something went wrong. Please try again.'
}
