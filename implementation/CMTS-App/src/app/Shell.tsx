import { useEffect, useState } from 'react'
import {
  ArrowUpRight, Box, Building2, Cable, ChevronDown, ChevronRight, CircleUserRound,
  ClipboardCheck, FileText, HardHat, LayoutDashboard, LogOut, Menu, NotebookPen, ShieldCheck, Wallet,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { roleLabel } from '../domain/model'
import { errorText, useSession, useWorkspace } from './workspace'
import { demoEnabled } from '../services'
import { Avatar, Busy, Button, ErrorNotice, FormFooter, Modal } from '../components/ui'

const groups: { title: string; items: { label: string; to: string; icon: LucideIcon; review?: boolean; admin?: boolean }[] }[] = [
  { title: 'Workspace', items: [
    { label: 'Overview', to: '/', icon: LayoutDashboard },
    { label: 'Meetings', to: '/meetings', icon: NotebookPen },
    { label: 'Task review', to: '/review', icon: ClipboardCheck, review: true },
    { label: 'Tasks', to: '/tasks', icon: Cable },
    { label: 'Departments', to: '/departments', icon: Building2 },
  ] },
  { title: 'Site resources', items: [
    { label: 'Materials', to: '/materials', icon: Box },
    { label: 'Workers', to: '/workers', icon: HardHat },
    { label: 'Construction budget', to: '/budget', icon: Wallet },
  ] },
  { title: 'Management', items: [
    { label: 'Reports', to: '/reports', icon: FileText },
    { label: 'Organization', to: '/organization', icon: Building2 },
    { label: 'Users & access', to: '/access', icon: ShieldCheck, admin: true },
  ] },
]

export function Brand({ dark = false }: { dark?: boolean }) {
  return <div className={`brand ${dark ? 'brand-dark' : ''}`}>
    <span className="brand-icon"><HardHat size={22} strokeWidth={2.15} aria-hidden="true" /></span>
    <span><strong>CMTS</strong><small>Construction workspace</small></span>
  </div>
}

function Navigation({ onLink }: { onLink?: () => void }) {
  const { actor, scopeData, writable } = useWorkspace()
  const pending = scopeData.meetings.filter((meeting) => meeting.extraction === 'review' && writable(meeting)).length
  return <nav aria-label="Workspace navigation" className="nav-groups">
    {groups.map((group) => <section key={group.title} className="nav-group">
      <h2>{group.title}</h2>
      {group.items.filter((item) => (!item.admin || actor.role === 'administrator') && (!item.review || actor.role !== 'viewer')).map((item) => (
        <NavLink key={item.to} to={item.to} end={item.to === '/'} onClick={onLink}>
          <item.icon size={17} strokeWidth={1.85} aria-hidden="true" /><span>{item.label}</span>
          {item.review && pending > 0 && <span className="nav-count" aria-label={`${pending} meetings in review`}>{pending}</span>}
        </NavLink>
      ))}
    </section>)}
  </nav>
}

export function Protected() {
  const { state, busy, signedOut } = useSession()
  const location = useLocation()
  if (busy) return <div className="center-state"><Busy /></div>
  return state ? <Outlet /> : <Navigate to="/login" replace state={signedOut ? undefined : { from: location.pathname + location.search }} />
}

export function Shell() {
  const { state, actor, context, choose, visible, signOut, notify } = useWorkspace()
  const [mobile, setMobile] = useState(false)
  const [account, setAccount] = useState(false)
  const location = useLocation()
  const segment = `/${location.pathname.split('/')[1] ?? ''}`
  const current = groups.flatMap((group) => group.items).find((item) => item.to === segment)
  const projects = state.projects.filter((project) => project.companyId === context.companyId)
  const departments = state.departments.filter((dept) => visible({ projectId: context.projectId, departmentId: dept.id }))
  const projectWide = ['administrator', 'manager', 'viewer'].includes(actor.role)

  useEffect(() => { window.scrollTo(0, 0) }, [location.pathname])

  async function leave() {
    try { await signOut() }
    catch (problem) { notify(errorText(problem)) }
  }

  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className="sidebar">
      <Link to="/" className="brand-link" aria-label="CMTS overview"><Brand /></Link>
      <Navigation />
      {demoEnabled && <div className="sidebar-bottom"><span className="demo-dot" /> Demo Mode</div>}
    </aside>
    {mobile && <Modal title="Navigation" onClose={() => setMobile(false)}><div className="mobile-nav"><Navigation onLink={() => setMobile(false)} /></div></Modal>}
    <div className="app-main">
      <header className="topbar">
        <div className="topbar-leading">
          <Button className="mobile-menu" variant="ghost" aria-label="Open navigation" onClick={() => setMobile(true)}><Menu size={22} /></Button>
          <div className="top-context">
            <label className="context-company"><Building2 size={16} /><span className="sr-only">Company context</span>
              <select aria-label="Company context" value={context.companyId} onChange={(event) => choose({ companyId: event.target.value, projectId: '', departmentId: 'all' })}>
                {state.companies.map((company) => <option key={company.id} value={company.id}>{company.name}</option>)}
              </select><ChevronDown size={13} className="context-caret" />
            </label>
            <ChevronRight className="context-divider" size={14} aria-hidden="true" />
            <label><span className="sr-only">Project context</span>
              <select aria-label="Project context" value={context.projectId} onChange={(event) => choose({ ...context, projectId: event.target.value, departmentId: 'all' })}>
                {!context.projectId && <option value="">No accessible projects</option>}
                {projectWide && <option value="all">All projects</option>}
                {projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}
              </select><ChevronDown size={13} className="context-caret" />
            </label>
            <label className="context-department"><span className="sr-only">Department context</span>
              <select aria-label="Department context" value={context.departmentId} disabled={context.projectId === 'all' || !context.projectId}
                onChange={(event) => choose({ ...context, departmentId: event.target.value })}>
                <option value="all">All departments</option>
                {departments.map((department) => <option key={department.id} value={department.id}>{department.name}</option>)}
              </select><ChevronDown size={13} className="context-caret" />
            </label>
          </div>
        </div>
        <div className="account-control" onKeyDown={(event) => {
          if (event.key === 'Escape' && account) {
            setAccount(false)
            event.currentTarget.querySelector('button')?.focus()
          }
        }} onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setAccount(false)
        }}>
          <button type="button" className="account-button" aria-expanded={account} aria-label="Account options" onClick={() => setAccount(!account)}>
            <Avatar name={actor.name} /><span><strong>{actor.name}</strong><small>{roleLabel[actor.role]}</small></span><ChevronDown size={14} />
          </button>
          {account && <div className="account-menu">
            <Link to="/profile" onClick={() => setAccount(false)}><CircleUserRound size={17} /> Profile <ArrowUpRight className="ml-auto" size={14} /></Link>
            <button type="button" onClick={() => void leave()}><LogOut size={17} /> Sign out</button>
          </div>}
        </div>
      </header>
      <main id="main-content" className="main-content" tabIndex={-1}>
        <nav className="breadcrumbs" aria-label="Breadcrumb"><Link to="/">Workspace</Link><ChevronRight size={13} />
          <span aria-current="page">{current?.label ?? (segment === '/profile' ? 'Profile' : 'Unavailable')}</span>
          {demoEnabled && <span className="mobile-mode">Demo Mode</span>}
        </nav>
        <Outlet />
      </main>
    </div>
  </div>
}

export function Profile() {
  const { actor, state, projectName, deptName, signOut, resetDemo } = useWorkspace()
  const [reset, setReset] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  return <>
    <div className="page-heading"><div><h1>Profile</h1><p>Account details and workspace access.</p></div></div>
    <section className="panel profile-panel">
      <Avatar name={actor.name} />
      <div><h2>{actor.name}</h2><p>{actor.position}</p></div>
      <dl className="detail-grid">
        <div><dt>Email</dt><dd>{actor.email}</dd></div>
        <div><dt>Application role</dt><dd>{roleLabel[actor.role]}</dd></div>
        <div><dt>Companies</dt><dd>{state.companies.map((company) => company.name).join(', ')}</dd></div>
        <div><dt>Department memberships</dt><dd>{actor.memberships.map((scope) => `${projectName(scope.projectId)} / ${deptName(scope.departmentId)}`).join(', ') || '—'}</dd></div>
        <div><dt>Read-only department grants</dt><dd>{actor.grants.map((scope) => `${projectName(scope.projectId)} / ${deptName(scope.departmentId)}`).join(', ') || '—'}</dd></div>
      </dl>
      <div className="row-actions">
        <Button onClick={() => void signOut().catch((problem) => setError(errorText(problem)))}><LogOut size={16} /> Sign out</Button>
        {demoEnabled && <Button onClick={() => { setError(''); setReset(true) }}>Reset Demo Data</Button>}
      </div>
      {!reset && <ErrorNotice message={error} />}
    </section>
    {reset && <Modal title="Reset Demo Data?" busy={pending} onClose={() => setReset(false)}>
      <form className="form-stack" onSubmit={async (event) => {
        event.preventDefault()
        setPending(true)
        setError('')
        try { await resetDemo() }
        catch (problem) { setError(errorText(problem)) }
        finally { setPending(false) }
      }}>
        <p>This removes accounts and changes made in this browser and restores the fictional sample workspace.</p>
        <ErrorNotice message={error} />
        <FormFooter pending={pending} onClose={() => setReset(false)} label="Reset Demo Data" />
      </form>
    </Modal>}
  </>
}
