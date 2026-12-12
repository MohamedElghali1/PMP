import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowUpRight, Building2, Plus, Users } from 'lucide-react'
import { useWorkspace } from '../app/workspace'
import { Avatar, Badge, Button, Denied, Empty, PageHeading, Panel, Table, TextLink } from '../components/ui'
import { canAssign, contextIncludes } from '../domain/permissions'
import { dateKey, formatDay, materialQuantities, money, summarize } from '../domain/rules'
import { roleLabel } from '../domain/model'
import type { Scope } from '../domain/model'
import { TaskForm, TaskTable } from './Tasks'
import { MeetingForm } from './Meetings'

function WorkspaceDetail({ scope }: { scope: Scope }) {
  const { state, actor, deptName, projectName, writable } = useWorkspace()
  const [create, setCreate] = useState<'task' | 'meeting' | null>(null)
  const matches = (item: Scope) => item.projectId === scope.projectId && item.departmentId === scope.departmentId
  const tasks = state.tasks.filter(matches)
  const meetings = state.meetings.filter(matches)
  const materials = state.materials.filter(matches)
  const assignments = state.assignments.filter(matches)
  const budget = state.budget.filter(matches)
  const summary = summarize({ tasks, materials, assignments, budget }, dateKey(), undefined, state.progress)
  const members = state.users.filter((user) => user.memberships.some(matches))
  return <>
    <PageHeading title={deptName(scope.departmentId)} description={projectName(scope.projectId)} back={{ to: '/departments', label: 'Departments' }}>
      {writable(scope) && <Button onClick={() => setCreate('meeting')}>New department meeting</Button>}
      {canAssign(actor, scope, state.projects) && <Button variant="primary" onClick={() => setCreate('task')}><Plus size={16} /> New task</Button>}
    </PageHeading>
    {!writable(scope) && <p className="notice">You have read-only access to this department.</p>}
    <div className="simple-grid">
      <div className="metric-card"><span>Assigned tasks</span><strong>{summary.total}</strong></div>
      <div className="metric-card"><span>Average progress</span><strong>{summary.progress}%</strong></div>
      <div className="metric-card"><span>Members</span><strong>{members.length}</strong></div>
      <div className="metric-card"><span>Actual construction cost</span><strong>{money(summary.actual)}</strong></div>
    </div>
    <Panel title="Assigned tasks and sub-tasks"><TaskTable tasks={tasks} /></Panel>
    <div className="dashboard-grid">
      <Panel title="Department members">
        {members.length ? <div className="panel-body link-list">{members.map((item) => <span className="person" key={item.id}><Avatar name={item.name} small /><span>{item.name}<small className="cell-note">{roleLabel[item.role]}</small></span></span>)}</div> : <Empty title="No members assigned" />}
      </Panel>
      <Panel title="Department meetings" action={<TextLink to="/meetings">Meeting log</TextLink>}>
        {meetings.length ? <div className="panel-body link-list">{meetings.map((item) => <Link className="record-link" key={item.id} to={`/meetings/${item.id}`} dir="auto">{item.title}<small className="cell-note">{formatDay(item.date)}{item.parentId ? ' · Parent-linked follow-up' : ''}</small></Link>)}</div> : <Empty title="No department meetings" />}
      </Panel>
    </div>
    <div className="dashboard-grid">
      <Panel title="Material register">
        {materials.length ? <Table label="Department materials" columns={['Material', 'Delivered', 'Used']}>{materials.map((item) => {
          const quantities = materialQuantities(item)
          return <tr key={item.id}><td><Link className="record-link" to={`/materials?record=${item.id}`}>{item.name}</Link></td><td>{quantities.Delivered} {item.unit}</td><td>{quantities.Used} {item.unit}</td></tr>
        })}</Table> : <Empty title="No materials recorded" />}
      </Panel>
      <Panel title="Worker assignments">
        {assignments.length ? <Table label="Department workers" columns={['Worker', 'Assignment dates']}>{assignments.map((item) => <tr key={item.id}>
          <td><Link className="record-link" to={`/workers?record=${item.id}`}>{state.workers.find((worker) => worker.id === item.workerId)?.name ?? 'Worker'}</Link></td>
          <td>{formatDay(item.start)} – {formatDay(item.end)}</td></tr>)}</Table> : <Empty title="No worker assignments" />}
      </Panel>
    </div>
    <div className="dashboard-grid">
      <Panel title="Construction budget records">
        {budget.length ? <Table label="Department budget" columns={['Budget line', 'Planned', 'Actual']}>{budget.map((item) => <tr key={item.id}>
          <td><Link className="record-link" to={`/budget?record=${item.id}`}>{item.title}</Link></td><td>{money(item.planned)}</td><td>{money(item.actual)}</td>
        </tr>)}</Table> : <Empty title="No construction costs recorded" />}
      </Panel>
      <Panel title="Department reports">
        {state.reports.some(matches) ? <Table label="Department reports" columns={['Report', 'Status']}>{state.reports.filter(matches).map((item) => <tr key={item.id}>
          <td><Link className="record-link" to={`/reports/${item.id}`}>{item.title}</Link></td><td><Badge>{item.status}</Badge></td>
        </tr>)}</Table> : <Empty title="No reports visible in this department" />}
      </Panel>
    </div>
    {create === 'task' && <TaskForm fixedScope={scope} onClose={() => setCreate(null)} />}
    {create === 'meeting' && <MeetingForm fixedScope={scope} onClose={() => setCreate(null)} />}
  </>
}

export default function Departments() {
  const params = useParams()
  const { state, context, visible, deptName, projectName } = useWorkspace()
  if (params.projectId || params.departmentId) {
    const scope = { projectId: params.projectId ?? '', departmentId: params.departmentId ?? '' }
    return visible(scope) ? <WorkspaceDetail scope={scope} /> : <Denied />
  }
  const workspaces = state.projects.flatMap((project) => project.departmentIds.map((departmentId) => ({ projectId: project.id, departmentId })))
    .filter((scope) => visible(scope) && contextIncludes(scope, context, state.projects))
  return <>
    <PageHeading title="Departments" description="Open a project department to see its work, people and resources." />
    {workspaces.length ? <div className="directory-grid">{workspaces.map((scope) => {
      const taskCount = state.tasks.filter((item) => item.projectId === scope.projectId && item.departmentId === scope.departmentId).length
      const members = state.users.filter((user) => user.memberships.some((entry) => entry.projectId === scope.projectId && entry.departmentId === scope.departmentId)).length
      return <Link className="panel directory-card" to={`/departments/${scope.projectId}/${scope.departmentId}`} key={`${scope.projectId}/${scope.departmentId}`}>
        <div className="directory-top"><span className="metric-icon icon-blue"><Building2 size={20} /></span><ArrowUpRight size={18} /></div>
        <h2>{deptName(scope.departmentId)}</h2><p>{projectName(scope.projectId)}</p>
        <div className="directory-meta"><Badge tone="neutral">{taskCount} tasks</Badge><span><Users size={15} /> {members} members</span></div>
      </Link>
    })}</div> : <Panel><Empty title="No authorized departments in this context" /></Panel>}
  </>
}
