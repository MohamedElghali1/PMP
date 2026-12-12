import { useEffect, useState } from 'react'
import { ArrowRight, FlaskConical } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'
import { errorText, useSession } from '../app/workspace'
import { demoEnabled, services } from '../services'
import { Brand } from '../app/Shell'
import { roleLabel } from '../domain/model'
import { Avatar, Busy, Button, ErrorNotice, Field, value, values } from '../components/ui'

export default function Login() {
  const { state, busy, error: restoreError, signIn } = useSession()
  const [accounts, setAccounts] = useState<Awaited<ReturnType<typeof services.auth.listAccounts>>>([])
  const [choice, setChoice] = useState('alex')
  const [register, setRegister] = useState(false)
  const [pending, setPending] = useState(false)
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const location = useLocation()
  const intended = location.state?.from
  const destination = typeof intended === 'string' && /^\/(?![/\\])/.test(intended) ? intended : '/'

  useEffect(() => {
    if (!demoEnabled) return
    let active = true
    void services.auth.listAccounts().then((items) => { if (active) setAccounts(items) })
      .catch((problem: unknown) => { if (active) setError(errorText(problem)) })
    return () => { active = false }
  }, [])

  async function perform(action: () => Promise<void>) {
    setPending(true)
    setError('')
    setMessage('')
    try { await action() }
    catch (problem) { setError(errorText(problem)) }
    finally { setPending(false) }
  }

  async function enter(address: string, password: string) {
    await signIn({ email: address, password })
  }

  if (busy) return <div className="center-state"><Busy /></div>
  if (state) return <Navigate to={destination} replace />
  return <main className="login">
    <div className="login-image" role="img" aria-label="Concrete construction site with a tower crane">
      <div className="login-image-copy"><Brand /><p>Construction meeting-to-task system</p></div>
    </div>
    <div className="login-main">
      <div className="login-content">
        <div className="login-mobile-brand"><Brand dark /></div>
        {demoEnabled && <p className="login-note"><FlaskConical size={16} /> Demo Mode · Workspaces are stored in this browser.</p>}
        <h1>{register ? 'Create a company workspace' : 'Sign in to CMTS'}</h1>
        <ErrorNotice message={error || restoreError} />
        {message && <p className="notice" role="status">{message}</p>}
        <form className="form-stack" key={String(register)} onSubmit={(event) => {
          const form = values(event)
          const address = value(form, 'email')
          const password = String(form.get('password') ?? '')
          void perform(async () => {
            if (register) {
              await services.auth.register({ email: address, password, name: value(form, 'name'), company: value(form, 'company') })
              setEmail(address)
              setRegister(false)
              setMessage('Your company workspace is ready. Sign in to open it.')
            } else await enter(address, password)
          })
        }}>
          {register && <>
            <Field label="Full name"><input name="name" autoComplete="name" maxLength={100} required /></Field>
            <Field label="Company name"><input name="company" autoComplete="organization" maxLength={100} required /></Field>
          </>}
          <Field label="Email address"><input name="email" type="email" autoComplete="username" maxLength={254} defaultValue={email} required /></Field>
          <Field label="Password" hint={register ? 'Use at least 12 characters.' : undefined}>
            <input name="password" type="password" aria-label="Password" autoComplete={register ? 'new-password' : 'current-password'} minLength={register ? 12 : undefined} maxLength={128} required />
          </Field>
          <Button type="submit" variant="primary" className="login-submit" disabled={pending}>
            {register ? 'Create workspace' : 'Sign in'} <ArrowRight size={17} />
          </Button>
        </form>
        <Button variant="ghost" className="login-switch" disabled={pending} onClick={() => { setRegister(!register); setError(''); setMessage('') }}>
          {register ? 'Back to sign-in' : 'Register a new company'}
        </Button>
        {!register && accounts.length > 0 && <form onSubmit={(event) => {
          event.preventDefault()
          const account = accounts.find((item) => item.id === choice)
          if (account && services.demoPassword) void perform(() => enter(account.email, services.demoPassword!))
        }}>
          <fieldset className="demo-roles" disabled={pending}>
            <legend>Fictional role accounts</legend>
            {accounts.map((account) => <label className={`demo-role ${choice === account.id ? 'selected' : ''}`} key={account.id}>
              <input type="radio" name="demo-role" value={account.id} checked={choice === account.id} onChange={() => setChoice(account.id)} />
              <Avatar name={account.name} small /><span><strong>{roleLabel[account.role]}</strong><small>{account.name} · {account.position}</small></span>
            </label>)}
          </fieldset>
          <Button type="submit" className="login-submit" disabled={pending}>Continue to demo <ArrowRight size={17} /></Button>
        </form>}
      </div>
    </div>
  </main>
}
