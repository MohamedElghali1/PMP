import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CalendarPlus, GitBranch, LayoutGrid, List, Pencil, Plus, Search } from 'lucide-react'
import { useAction, useWorkspace } from '../app/workspace'
import { Avatar, Badge, Button, Denied, Empty, ErrorNotice, Field, FormFooter, Modal, PageHeading, Panel, Progress, Table, value, values } from '../components/ui'
import { OwnerPicker, ScopePicker, useScopeOptions } from '../components/scope'
import type { Priority, Scope, Task } from '../domain/model'
import { priorities } from '../domain/model'
import { canAssign, canUpdateTask } from '../domain/permissions'
import { dateKey, formatDay, money, recordReference, shiftDay, taskStatus } from '../domain/rules'
import { MeetingForm } from './Meetings'

const statuses = ['On track', 'At risk', 'Overdue'] as const

export function TaskForm({ onClose, parent, fixedScope, existing }: {
  onClose: () => void; parent?: Task; fixedScope?: Scope; existing?: Task
}) {
  const { actor, state } = useWorkspace()
  const { initial } = useScopeOptions(true, true)
  const [scope, setScope] = useState<Scope>(existing ?? parent ?? fixedScope ?? initial)
  const { run, pending, error } = useAction()
  const navigate = useNavigate()
  return <Modal title={existing ? 'Edit task assignment' : parent ? 'Create sub-task' : 'New task'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const data = { title: value(form, 'title'), ownerId: value(form, 'owner'), deadline: value(form, 'deadline'), priority: value(form, 'priority') as Priority }
      const result = await run<string | void>((api) => existing ? api.updateTask(actor.id, existing.id, data)
        : api.createTask(actor.id, { ...scope, ...data, parentId: parent?.id }), existing ? 'Task assignment updated.' : 'Task created.')
      if (result.ok) {
        onClose()
        if (!parent && !existing && result.result) navigate(`/tasks/${result.result}`)
      }
    }}>
      <ScopePicker scope={scope} setScope={setScope} locked={Boolean(parent || fixedScope || existing)} assign />
      {parent && <>
        <p className="scope-note" dir="auto">Parent · {parent.title}</p>
        {!state.parentTaskIds.includes(parent.id) && <p className="notice">Adding the first sub-task replaces the parent's manual progress with the average of its sub-tasks.</p>}
      </>}
      <Field label="Task title"><input name="title" dir="auto" required maxLength={160} defaultValue={existing?.title} /></Field>
      <OwnerPicker scope={scope} current={existing?.ownerId} />
      <div className="form-grid">
        <Field label="Deadline"><input name="deadline" type="date" required min={existing?.assignedOn ?? dateKey()} defaultValue={existing?.deadline ?? shiftDay(dateKey(), 3)} /></Field>
        <Field label="Priority"><select name="priority" defaultValue={existing?.priority ?? 'Medium'}>{priorities.map((priority) => <option key={priority}>{priority}</option>)}</select></Field>
      </div>
      <ErrorNotice message={error} /><FormFooter onClose={onClose} pending={pending} label={existing ? 'Save changes' : parent ? 'Create sub-task' : 'Create task'} />
    </form>
  </Modal>
}

export function TaskTable({ tasks }: { tasks: Task[] }) {
  const { state, deptName, userName } = useWorkspace()
  if (!tasks.length) return <Empty title="No matching tasks" />
  return <Table columns={['Task', 'Owner', 'Deadline', 'Priority', 'Progress', 'Status']} label="Task register">{tasks.map((task) => {
    const progress = state.progress[task.id] ?? task.progress
    return <tr key={task.id}>
      <td><Link className="record-link" dir="auto" to={`/tasks/${task.id}`}>{task.title}</Link><small className="cell-note">{recordReference(task.id)} · {deptName(task.departmentId)}{task.parentId ? ' · Sub-task' : ''}</small></td>
      <td><span className="person"><Avatar name={userName(task.ownerId)} small />{userName(task.ownerId)}</span></td>
      <td>{formatDay(task.deadline)}</td><td><Badge>{task.priority}</Badge></td><td><Progress value={progress} /></td>
      <td><Badge>{taskStatus({ ...task, progress })}</Badge></td>
    </tr>
  })}</Table>
}

function TaskDetail({ task }: { task: Task }) {
  const { state, actor, deptName, projectName, userName } = useWorkspace()
  const [modal, setModal] = useState<'edit' | 'child' | 'progress' | 'meeting' | null>(null)
  const { run, pending, error, clear } = useAction()
  const childTasks = state.tasks.filter((item) => item.parentId === task.id)
  const rollsUp = state.parentTaskIds.includes(task.id)
  const progress = state.progress[task.id] ?? task.progress
  const canEdit = canAssign(actor, task, state.projects)
  const parent = state.tasks.find((item) => item.id === task.parentId)
  const meeting = state.meetings.find((item) => item.id === task.meetingId)
  const followUps = state.meetings.filter((item) => item.parentId === task.id)
  const materials = state.materials.filter((item) => item.taskId === task.id)
  const budget = state.budget.filter((item) => item.taskId === task.id)
  const assignments = state.assignments.filter((item) => item.taskId === task.id)
  const close = () => { setModal(null); clear() }
  return <>
    <PageHeading title={task.title} description={`${recordReference(task.id)} · ${projectName(task.projectId)} · ${deptName(task.departmentId)}`} back={{ to: '/tasks', label: 'Tasks' }}>
      {canEdit && <Button onClick={() => setModal('edit')}><Pencil size={16} /> Edit assignment</Button>}
      {canUpdateTask(actor, task, state.projects) && <Button disabled={rollsUp} variant="primary" onClick={() => setModal('progress')}>Update progress</Button>}
    </PageHeading>
    <Panel title="Task details">
      <div className="panel-body">
        <div className="row-actions"><Badge>{taskStatus({ ...task, progress })}</Badge><Badge>{task.priority}</Badge>
          {task.confirmed && <Badge tone="approved">Human confirmed</Badge>}{task.origin === 'manual' ? <Badge tone="neutral">Added manually</Badge> : task.edited && <Badge tone="neutral">Edited in review</Badge>}</div>
        <dl className="detail-grid">
          <div><dt>Assigned owner</dt><dd>{userName(task.ownerId)}</dd></div>
          <div><dt>Assignment date</dt><dd>{formatDay(task.assignedOn, true)}</dd></div>
          <div><dt>Deadline</dt><dd>{formatDay(task.deadline, true)}</dd></div>
          <div><dt>Progress</dt><dd><Progress value={progress} /></dd></div>
          {parent && <div><dt>Parent task</dt><dd><Link className="record-link" to={`/tasks/${parent.id}`}>{parent.title}</Link></dd></div>}
          {meeting && <div><dt>Source meeting</dt><dd><Link className="record-link" to={`/meetings/${meeting.id}`}>{meeting.title}</Link></dd></div>}
        </dl>
        {task.source && <blockquote className="source-sentence" dir="auto">{task.source}</blockquote>}
        {rollsUp && <p className="muted">Parent progress is the arithmetic average of its sub-tasks.</p>}
      </div>
    </Panel>
    <Panel title="Sub-tasks" action={canEdit ? <Button onClick={() => setModal('child')}><GitBranch size={16} /> Add sub-task</Button> : undefined}>
      <TaskTable tasks={childTasks} />
    </Panel>
    <div className="dashboard-grid">
      <Panel title="Follow-up meetings" action={canEdit ? <Button onClick={() => setModal('meeting')}><CalendarPlus size={16} /> Record follow-up</Button> : undefined}>
        {followUps.length ? <div className="panel-body link-list">{followUps.map((item) => <Link key={item.id} className="record-link" to={`/meetings/${item.id}`} dir="auto">{item.title}</Link>)}</div>
          : <Empty title="No follow-up meetings" />}
      </Panel>
      <Panel title="Linked resources">
        {materials.length + budget.length + assignments.length ? <div className="panel-body link-list">
          {materials.map((item) => <Link className="record-link" to={`/materials?record=${item.id}`} key={item.id}>{item.name} · {item.unit}</Link>)}
          {assignments.map((item) => <Link className="record-link" to={`/workers?record=${item.id}`} key={item.id}>{state.workers.find((worker) => worker.id === item.workerId)?.name ?? 'Worker'} · {formatDay(item.start)}–{formatDay(item.end)}</Link>)}
          {budget.map((item) => <Link className="record-link" to={`/budget?record=${item.id}`} key={item.id}>{item.title} · {money(item.actual)} actual</Link>)}
        </div> : <Empty title="No linked resources" />}
      </Panel>
    </div>
    {modal === 'edit' && <TaskForm existing={task} onClose={close} />}
    {modal === 'child' && <TaskForm parent={task} onClose={close} />}
    {modal === 'meeting' && <MeetingForm parent={task} onClose={close} />}
    {modal === 'progress' && <Modal title="Update progress" onClose={close} busy={pending}><form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const result = await run((api) => api.updateTask(actor.id, task.id, { progress: Number(value(form, 'progress')) }), 'Progress updated.')
      if (result.ok) close()
    }}>
      <Field label="Completion percentage" hint="Enter a value between 0 and 100."><input type="number" name="progress" required min={0} max={100} step="0.1" defaultValue={task.progress} /></Field>
      <ErrorNotice message={error} /><FormFooter pending={pending} onClose={close} label="Save progress" />
    </form></Modal>}
  </>
}

export default function Tasks() {
  const { taskId } = useParams()
  const { state, scopeData, deptName, userName } = useWorkspace()
  const { initial } = useScopeOptions(true, true)
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const [priority, setPriority] = useState('')
  const [view, setView] = useState<'table' | 'board'>('table')
  const [create, setCreate] = useState(false)
  if (taskId) {
    const task = state.tasks.find((item) => item.id === taskId)
    return task ? <TaskDetail key={taskId} task={task} /> : <Denied />
  }
  const tasks = scopeData.tasks.filter((task) => {
    const computed = taskStatus({ ...task, progress: state.progress[task.id] ?? task.progress })
    return (!status || status === computed) && (!priority || task.priority === priority)
      && `${task.id} ${recordReference(task.id)} ${task.title} ${deptName(task.departmentId)} ${userName(task.ownerId)}`.toLowerCase().includes(search.trim().toLowerCase())
  }).sort((a, b) => a.deadline.localeCompare(b.deadline))
  return <>
    <PageHeading title="Tasks" description="Track ownership, deadlines and progress across your selected workspace.">
      {initial.projectId && <Button variant="primary" onClick={() => setCreate(true)}><Plus size={17} /> New task</Button>}
    </PageHeading>
    <div className="toolbar">
      <label className="search"><Search size={17} /><input type="search" aria-label="Search tasks" placeholder="Search tasks" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
      <select aria-label="Filter by status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{statuses.map((item) => <option key={item}>{item}</option>)}</select>
      <select aria-label="Filter by priority" value={priority} onChange={(event) => setPriority(event.target.value)}><option value="">All priorities</option>{priorities.map((item) => <option key={item}>{item}</option>)}</select>
      <div className="segmented" aria-label="Task view"><Button aria-pressed={view === 'table'} onClick={() => setView('table')}><List size={16} /> Table</Button>
        <Button aria-pressed={view === 'board'} onClick={() => setView('board')}><LayoutGrid size={16} /> Board</Button></div>
    </div>
    {view === 'table' ? <Panel title="Task register" subtitle={`${tasks.length} matching tasks`}><TaskTable tasks={tasks} /></Panel>
      : <div className="board">{statuses.map((column) => {
        const items = tasks.filter((task) => taskStatus({ ...task, progress: state.progress[task.id] ?? task.progress }) === column)
        return <section key={column}><header><Badge>{column}</Badge><span>{items.length}</span></header>
          {items.length ? items.map((task) => <Link to={`/tasks/${task.id}`} className="board-card" key={task.id}>
            <div><span className="record-id">{recordReference(task.id)}</span><Badge>{task.priority}</Badge></div><strong dir="auto">{task.title}</strong>
            <Progress value={state.progress[task.id] ?? task.progress} /><small>{userName(task.ownerId)} · {formatDay(task.deadline)}</small>
          </Link>) : <Empty title="No tasks" />}
        </section>
      })}</div>}
    {create && <TaskForm onClose={() => setCreate(false)} />}
  </>
}
