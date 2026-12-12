import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus, ShieldCheck } from 'lucide-react'
import { useAction, useWorkspace } from '../app/workspace'
import { ActionLink, Avatar, Badge, Button, Denied, Empty, ErrorNotice, Field, FormFooter, Modal, PageHeading, Panel, Table, value, values } from '../components/ui'
import { roleLabel, roles } from '../domain/model'
import type { Role, Scope, User } from '../domain/model'

function AccountForm({ account, onClose, initialRole }: { account?: User; onClose: () => void; initialRole: Role }) {
  const { state, actor, context } = useWorkspace()
  const [role, setRole] = useState<Role>(account?.role ?? initialRole)
  const { pending, error, run } = useAction()
  const projects = state.projects.filter((item) => item.companyId === context.companyId)
  const roleLocked = account?.id === actor.id || (account?.companyIds.length ?? 0) > 1
  const matches = (record: Scope, projectId: string, departmentId: string) => record.projectId === projectId && record.departmentId === departmentId

  return <Modal title={account ? 'Edit account and access' : 'Create user account'} wide onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const readScopes = (key: string) => form.getAll(key).map((item) => {
        const [projectId, departmentId] = String(item).split('/')
        return { projectId, departmentId }
      })
      const result = await run((api) => api.saveUser(actor.id, {
        id: account?.id, companyId: context.companyId, role, name: value(form, 'name'), email: value(form, 'email'),
        position: value(form, 'position'), password: String(form.get('password') ?? '') || undefined,
        aliases: value(form, 'aliases').split(',').map((alias) => alias.trim()).filter(Boolean), memberships: readScopes('membership'), grants: readScopes('grant'), projectIds: form.getAll('project').map(String),
      }), 'User access saved.')
      if (result.ok) onClose()
    }}>
      <div className="form-grid">
        <Field label="Full name"><input name="name" defaultValue={account?.name} required maxLength={100} /></Field>
        <Field label="Email address"><input type="email" name="email" defaultValue={account?.email} required /></Field>
        <Field label="Position"><input name="position" defaultValue={account?.position} required maxLength={100} /></Field>
        <Field label="Application role"><select value={role} disabled={roleLocked} onChange={(event) => setRole(event.target.value as Role)}>
          {roles.map((item) => <option value={item} key={item}>{roleLabel[item]}</option>)}
        </select></Field>
      </div>
      {!roleLocked && <Field label={account ? 'New password' : 'Initial password'} hint={account ? 'Leave blank to keep the current password.' : 'Use at least 12 characters and share the password with this user.'}>
        <input type="password" name="password" autoComplete="new-password" minLength={12} maxLength={128} required={!account} />
      </Field>}
      <Field label="Transcript aliases" hint="Separate alternative names with commas.">
        <input name="aliases" defaultValue={account?.aliases?.join(', ')} maxLength={500} />
      </Field>
      {['member', 'head'].includes(role) && <fieldset className="checkbox-list"><legend>Department access by project</legend>
        <p className="muted">Membership allows role-specific work. A read grant only allows viewing records in that department.</p>
        {projects.map((project) => <section key={project.id} className="permission-project"><h3>{project.name}</h3>
          {state.departments.filter((dept) => project.departmentIds.includes(dept.id)).map((department) => <div key={department.id} className="permission-row">
            <span>{department.name}</span>
            <label><input type="checkbox" name="membership" value={`${project.id}/${department.id}`} defaultChecked={account?.memberships.some((entry) => matches(entry, project.id, department.id))} /> Member</label>
            <label><input type="checkbox" name="grant" value={`${project.id}/${department.id}`} defaultChecked={account?.grants.some((entry) => matches(entry, project.id, department.id))} /> Read grant</label>
          </div>)}
        </section>)}
      </fieldset>}
      {['manager', 'viewer'].includes(role) && <fieldset className="checkbox-list"><legend>Project access</legend>
        {projects.map((project) => <label key={project.id}><input type="checkbox" name="project" value={project.id} defaultChecked={account?.projectIds.includes(project.id)} /> {project.name}</label>)}
      </fieldset>}
      {role === 'administrator' && <p className="notice"><ShieldCheck size={17} /> Administrators manage records across their enabled companies.</p>}
      <ErrorNotice message={error} /><FormFooter label="Save account" pending={pending} onClose={onClose} />
    </form>
  </Modal>
}

export default function Access() {
  const { actor, state, context } = useWorkspace()
  const [search, setSearch] = useState('')
  const [params, setParams] = useSearchParams()
  const creatingManager = params.get('new') === 'manager'
  const [form, setForm] = useState<User | 'new' | null>(creatingManager ? 'new' : null)
  if (actor.role !== 'administrator') return <Denied />
  const users = state.users.filter((person) => person.companyIds.includes(context.companyId)
    && `${person.name} ${person.email} ${roleLabel[person.role]}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <PageHeading title="Users & access" description="Manage application roles, project access and department membership.">
      {!state.projects.some((project) => project.companyId === context.companyId) && <ActionLink to="/organization">Company setup</ActionLink>}
      <Button variant="primary" onClick={() => setForm('new')}><Plus size={17} /> New user</Button>
    </PageHeading>
    <Panel title="Company accounts" action={<input type="search" className="compact-search" aria-label="Search accounts" placeholder="Search accounts" value={search} onChange={(event) => setSearch(event.target.value)} />}>
      {users.length ? <Table columns={['User', 'Role', 'Projects', 'Memberships', 'Read grants', 'Action']} label="Company accounts">{users.map((person) => <tr key={person.id}>
        <td><span className="person"><Avatar name={person.name} /><span><strong>{person.name}</strong><small className="cell-note">{person.email}</small></span></span></td>
        <td><Badge tone="neutral">{roleLabel[person.role]}</Badge></td>
        <td>{person.role === 'administrator' ? 'Company-wide' : person.projectIds.filter((id) => state.projects.some((item) => item.id === id && item.companyId === context.companyId)).length}</td>
        <td>{person.memberships.filter((entry) => state.projects.some((item) => item.id === entry.projectId && item.companyId === context.companyId)).length}</td>
        <td>{person.grants.filter((entry) => state.projects.some((item) => item.id === entry.projectId && item.companyId === context.companyId)).length}</td>
        <td><Button variant="ghost" onClick={() => setForm(person)}>Edit<span className="sr-only"> {person.name}</span></Button></td>
      </tr>)}</Table> : <Empty title="No matching users" />}
    </Panel>
    {form && <AccountForm account={form === 'new' ? undefined : form} initialRole={creatingManager ? 'manager' : 'member'} onClose={() => {
      setForm(null)
      if (creatingManager) setParams({}, { replace: true })
    }} />}
  </>
}
