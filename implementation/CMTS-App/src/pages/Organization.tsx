import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import type { z } from 'zod'
import { ArrowUpRight, Building2, MapPin, Plus } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAction, useWorkspace } from '../app/workspace'
import { ActionLink, Button, Denied, Empty, ErrorNotice, Field, FormFooter, Modal, PageHeading, Panel, Table, value, values } from '../components/ui'
import type { Department, Project } from '../domain/model'
import { projectFields } from '../domain/validation'

function ProjectForm({ project, onClose }: { project?: Project; onClose: () => void }) {
  const { actor, state, context, choose } = useWorkspace()
  const { run, error, pending } = useAction()
  const navigate = useNavigate()
  const companyId = project?.companyId ?? context.companyId
  const departments = state.departments.filter((item) => item.companyId === companyId)
  const managers = state.users.filter((item) => item.role === 'manager' && item.companyIds.includes(companyId))
  const staff = state.users.filter((item) => ['head', 'member'].includes(item.role) && item.companyIds.includes(companyId))
  const [assignees, setAssignees] = useState<Record<string, string>>({})
  const { register, handleSubmit, watch, formState: { errors } } = useForm<z.infer<typeof projectFields>>({
    resolver: zodResolver(projectFields), defaultValues: project ?? {
      name: '', code: '', location: '', description: '', managerId: managers[0]?.id ?? '', departmentIds: [],
    },
  })
  const selected = watch('departmentIds')

  return <Modal title={project ? 'Edit project' : 'Create project'} onClose={onClose} wide busy={pending}>
    <form className="form-stack" onSubmit={handleSubmit(async (fields) => {
      const result = await run((api) => api.saveProject(actor.id, {
        ...fields, id: project?.id, companyId, assignees: Object.fromEntries(Object.entries(assignees).filter(([key]) => fields.departmentIds.includes(key))),
      }), project ? 'Project updated.' : 'Project and department assignments created.')
      if (result.ok) {
        if (!project) choose({ companyId, projectId: result.result, departmentId: 'all' })
        onClose()
        navigate(`/organization/${result.result}`)
      }
    })}>
      <div className="form-grid"><Field label="Project name"><input {...register('name')} required maxLength={100} /></Field>
        <Field label="Project code"><input {...register('code')} required maxLength={20} /></Field>
        <Field label="Location"><input {...register('location')} required maxLength={100} /></Field>
        <Field label="Project manager"><select {...register('managerId')} required><option value="">Select manager</option>{managers.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
      </div>
      {!managers.length && <p className="notice">Add a Project Manager under Users &amp; access before saving this project.</p>}
      {!departments.length && <p className="notice">Add a department in Organization before linking it to this project.</p>}
      <Field label="Project description"><textarea {...register('description')} rows={2} required maxLength={500} /></Field>
      <fieldset className="checkbox-list"><legend>Departments and initial membership</legend>
        <p className="muted">Select existing departments and optionally assign a member or head to each. A department can serve several projects.</p>
        {departments.map((item) => <div key={item.id} className="assignment-option">
          <label><input type="checkbox" value={item.id} {...register('departmentIds')} /><span>{item.name}</span></label>
          {selected?.includes(item.id) && <select aria-label={`Assign user to ${item.name}`} value={assignees[item.id] ?? ''} onChange={(event) => setAssignees({ ...assignees, [item.id]: event.target.value })}>
            <option value="">Assign later</option>{staff.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
          </select>}
        </div>)}
      </fieldset>
      <ErrorNotice message={error || Object.values(errors).find((item) => item?.message)?.message || ''} />
      <FormFooter pending={pending} onClose={onClose} label={project ? 'Save project' : 'Create project'} />
    </form>
  </Modal>
}

function DepartmentForm({ department, onClose }: { department?: Department; onClose: () => void }) {
  const { actor, context } = useWorkspace()
  const { run, error, pending } = useAction()
  return <Modal title={department ? 'Edit department' : 'Add department'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const result = await run((api) => api.saveDepartment(actor.id, { id: department?.id,
        companyId: department?.companyId ?? context.companyId, name: value(form, 'name'), code: value(form, 'code'), description: value(form, 'description'),
      }), 'Department saved.')
      if (result.ok) onClose()
    }}>
      <Field label="Department name"><input name="name" required maxLength={100} defaultValue={department?.name} /></Field>
      <Field label="Short code"><input name="code" required maxLength={20} defaultValue={department?.code} /></Field>
      <Field label="Description"><textarea name="description" rows={3} required maxLength={500} defaultValue={department?.description} /></Field>
      <ErrorNotice message={error} /><FormFooter label="Save department" pending={pending} onClose={onClose} />
    </form>
  </Modal>
}

export default function Organization() {
  const { projectId } = useParams()
  const { state, context, actor, visible, userName } = useWorkspace()
  const [projectForm, setProjectForm] = useState<Project | 'new' | null>(null)
  const [departmentForm, setDepartmentForm] = useState<Department | 'new' | null>(null)
  const editable = actor.role === 'administrator'
  const project = state.projects.find((item) => item.id === projectId)
  const company = state.companies.find((item) => item.id === (project?.companyId ?? context.companyId))
  const projects = state.projects.filter((item) => item.companyId === company?.id)
  const departments = state.departments.filter((item) => item.companyId === company?.id
    && (!project || visible({ projectId: project.id, departmentId: item.id })))
  const needsManager = !state.users.some((user) => user.role === 'manager' && user.companyIds.includes(company?.id ?? ''))
  const location = project?.location ?? company?.location
  if (projectId && !project) return <Denied />
  return <>
    <PageHeading title={project?.name ?? 'Organization'} description={project ? `${project.code} · ${project.location}` : 'Company, projects and shared departments.'}
      back={project ? { to: '/organization', label: 'All projects' } : undefined}>
      {editable && (project || (!needsManager && departments.length > 0)) && <Button variant="primary" onClick={() => setProjectForm(project ?? 'new')}>{!project && <Plus size={17} />}{project ? 'Edit project' : 'New project'}</Button>}
    </PageHeading>
    <section className="panel org-summary">
      <span className="org-icon"><Building2 size={24} /></span>
      <div><h2>{project ? 'Project details' : company?.name ?? 'Company'}</h2><p>{project?.description ?? company?.description}</p>
        {location && <span className="muted inline-flex items-center gap-2"><MapPin size={15} />{location}</span>}
        {project && <p><b>Project manager</b> · {userName(project.managerId)}</p>}</div>
    </section>
    {!project && editable && !projects.length && <Panel title="Set up your company">
      <div className="panel-body">
        <ol className="list-decimal pl-5 mb-3"><li>Create a Project Manager account.</li><li>Add the departments that will work on the project.</li><li>Create the project and link its departments.</li></ol>
        {needsManager ? <ActionLink to="/access?new=manager" primary>Create a Project Manager</ActionLink>
          : !departments.length ? <Button variant="primary" onClick={() => setDepartmentForm('new')}>Add your first department</Button>
          : <Button variant="primary" onClick={() => setProjectForm('new')}>Create your first project</Button>}
      </div>
    </Panel>}
    {!project && <Panel title="Projects" subtitle={`${projects.length} projects in this company`}>
      {projects.length ? <Table columns={['Project', 'Location', 'Project manager', 'Departments']} label="Projects">{projects.map((item) => <tr key={item.id}>
        <td><Link className="record-link" to={`/organization/${item.id}`}>{item.name}</Link><small className="cell-note">{item.code}</small></td>
        <td>{item.location}</td><td>{userName(item.managerId)}</td><td>{item.departmentIds.filter((departmentId) => visible({ projectId: item.id, departmentId })).length}</td>
      </tr>)}</Table> : <Empty title="No projects in this company">{editable ? 'Use the setup steps above to create your first project.' : 'Ask a company administrator for project access.'}</Empty>}
    </Panel>}
    <Panel title="Departments" subtitle={project ? 'Departments linked to this project' : 'Departments can be linked to several projects'}
      action={!project && editable ? <Button onClick={() => setDepartmentForm('new')}><Plus size={16} /> Add department</Button> : undefined}>
      {departments.length ? <Table columns={['Department', 'Description', project ? 'Workspace' : 'Projects', ...(editable ? ['Action'] : [])]} label="Departments">{departments.map((item) => <tr key={item.id}>
        <td><strong>{item.name}</strong><small className="cell-note">{item.code}</small></td><td>{item.description}</td>
        <td>{project ? <Link className="text-link" to={`/departments/${project.id}/${item.id}`}>Open workspace <ArrowUpRight size={14} /></Link>
          : projects.filter((entry) => entry.departmentIds.includes(item.id) && visible({ projectId: entry.id, departmentId: item.id })).map((entry) => entry.code).join(', ') || 'Unassigned'}</td>
        {editable && <td><Button variant="ghost" onClick={() => setDepartmentForm(item)}>Edit<span className="sr-only"> {item.name}</span></Button></td>}
      </tr>)}</Table> : <Empty title="No departments in this context">{editable && !project ? 'Add a department to make it available for project setup.' : undefined}</Empty>}
    </Panel>
    {projectForm && <ProjectForm project={projectForm === 'new' ? undefined : projectForm} onClose={() => setProjectForm(null)} />}
    {departmentForm && <DepartmentForm department={departmentForm === 'new' ? undefined : departmentForm} onClose={() => setDepartmentForm(null)} />}
  </>
}
