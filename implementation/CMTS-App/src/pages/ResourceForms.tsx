import { useState } from 'react'
import { AlertTriangle } from 'lucide-react'
import { useAction, useWorkspace } from '../app/workspace'
import { ErrorNotice, Field, FormFooter, Modal, value, values } from '../components/ui'
import { ScopePicker, TaskPicker, useScopeOptions } from '../components/scope'
import type { Assignment, BudgetLine, Data, Material, MaterialKind, MaterialTransaction, Scope } from '../domain/model'
import { materialKinds } from '../domain/model'
import { budgetVariance, dateKey, formatDay, money, overBudget, workerConflicts } from '../domain/rules'

type Close = { onClose: () => void }

function useResourceForm(record?: Scope) {
  const { initial } = useScopeOptions()
  const [scope, setScope] = useState<Scope>(record ? { projectId: record.projectId, departmentId: record.departmentId } : initial)
  const { actor } = useWorkspace()
  return { scope, setScope, actor, ...useAction() }
}

export function MaterialForm({ record, onClose }: Close & { record?: Material }) {
  const { scope, setScope, actor, pending, error, run } = useResourceForm(record)
  return <Modal title={record ? 'Edit material' : 'Add material'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const result = await run((api) => api.saveMaterial(actor.id, { ...scope, id: record?.id,
        name: value(form, 'name'), unit: value(form, 'unit'), taskId: value(form, 'task') }), 'Material record saved.')
      if (result.ok) onClose()
    }}>
      <ScopePicker scope={scope} setScope={setScope} locked={Boolean(record)} />
      <div className="form-grid"><Field label="Material name"><input name="name" defaultValue={record?.name} required maxLength={160} /></Field>
        <Field label="Unit of measurement"><input name="unit" defaultValue={record?.unit} placeholder="e.g. m³, t, pcs" required maxLength={20} /></Field></div>
      <TaskPicker scope={scope} current={record?.taskId} />
      <ErrorNotice message={error} /><FormFooter label="Save material" pending={pending} onClose={onClose} />
    </form>
  </Modal>
}

export function TransactionForm({ material, transaction, onClose }: Close & { material: Material; transaction?: MaterialTransaction }) {
  const { actor } = useWorkspace()
  const { run, pending, error } = useAction()
  return <Modal title={transaction ? 'Edit quantity entry' : 'Record material quantity'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const result = await run((api) => api.saveMaterialTransaction(actor.id, material.id, {
        id: transaction?.id, kind: value(form, 'kind') as MaterialKind, day: value(form, 'day'),
        quantity: Number(value(form, 'quantity')), note: value(form, 'note'),
      }), 'Material quantities updated.')
      if (result.ok) onClose()
    }}>
      <p className="scope-note">{material.name} · {material.unit}</p>
      <Field label="Transaction type"><select name="kind" defaultValue={transaction?.kind}>{materialKinds.map((item) => <option key={item}>{item}</option>)}</select></Field>
      <div className="form-grid"><Field label={`Quantity (${material.unit})`}><input name="quantity" type="number" min="0.0001" step="0.0001" required defaultValue={transaction?.quantity} /></Field>
        <Field label="Record date"><input type="date" name="day" required defaultValue={transaction?.day ?? dateKey()} /></Field></div>
      <Field label="Note (optional)"><textarea name="note" rows={2} defaultValue={transaction?.note} maxLength={500} /></Field>
      <ErrorNotice message={error} /><FormFooter label="Save quantity" pending={pending} onClose={onClose} />
    </form>
  </Modal>
}

export function WorkerForm({ record, onClose }: Close & { record?: Data['workers'][number] }) {
  const { state, writable } = useWorkspace()
  const project = record && state.projects.find((item) => item.companyId === record.companyId
    && writable({ projectId: item.id, departmentId: record.departmentId }))
  const { scope, setScope, actor, pending, error, run } = useResourceForm(project && record ? { projectId: project.id, departmentId: record.departmentId } : undefined)
  return <Modal title={record ? 'Edit worker' : 'Register worker'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const companyId = state.projects.find((item) => item.id === scope.projectId)?.companyId ?? ''
      const result = await run((api) => api.saveWorker(actor.id, { ...scope, id: record?.id, companyId, name: value(form, 'name'), trade: value(form, 'trade') }), 'Worker saved.')
      if (result.ok) onClose()
    }}>
      <ScopePicker scope={scope} setScope={setScope} locked={Boolean(record)} />
      <Field label="Worker name"><input name="name" required defaultValue={record?.name} /></Field>
      <Field label="Trade or specialization"><input name="trade" required defaultValue={record?.trade} placeholder="e.g. Steel fixer" /></Field>
      <ErrorNotice message={error} /><FormFooter pending={pending} onClose={onClose} label="Save worker" />
    </form>
  </Modal>
}

export function ConflictList({ assignment }: { assignment: Assignment }) {
  const { state } = useWorkspace()
  const conflicts = workerConflicts(state.assignments, assignment)
  const stored = state.assignments.find((item) => item.id === assignment.id)
  const hidden = stored && stored.workerId === assignment.workerId && stored.taskId === assignment.taskId
    && stored.start === assignment.start && stored.end === assignment.end
    ? Math.max(0, state.assignmentConflictCounts[assignment.id] - conflicts.length) : 0
  if (!conflicts.length && !hidden) return null
  return <div className="notice notice-warn" role="status"><AlertTriangle size={18} /><div><strong>Worker assignment conflict</strong>
    <ul>{conflicts.map((item) => {
      const first = assignment.start > item.start ? assignment.start : item.start
      const last = assignment.end < item.end ? assignment.end : item.end
      return <li key={item.id}>{state.tasks.find((task) => task.id === item.taskId)?.title ?? 'Another task'} · {first === last ? formatDay(first) : `${formatDay(first)} to ${formatDay(last)}`}</li>
    })}{hidden > 0 && <li>{hidden} overlapping assignment{hidden === 1 ? '' : 's'} outside your current access.</li>}</ul>
    <small>The site team can resolve the clash after saving the assignment.</small></div></div>
}

export function AssignmentForm({ record, onClose }: Close & { record?: Assignment }) {
  const { state } = useWorkspace()
  const { scope, setScope, actor, pending, error, run } = useResourceForm(record)
  const [workerId, setWorker] = useState(record?.workerId ?? '')
  const [taskId, setTask] = useState(record?.taskId ?? '')
  const [start, setStart] = useState(record?.start ?? dateKey())
  const [end, setEnd] = useState(record?.end ?? dateKey())
  const project = state.projects.find((item) => item.id === scope.projectId)
  const workers = state.workers.filter((item) => item.departmentId === scope.departmentId && item.companyId === project?.companyId)
  return <Modal title={record ? 'Edit assignment' : 'Assign worker'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      event.preventDefault()
      const result = await run((api) => api.saveAssignment(actor.id, { ...scope, id: record?.id, workerId, taskId, start, end }), 'Worker assignment saved.')
      if (result.ok) onClose()
    }}>
      <ScopePicker scope={scope} setScope={(next) => { setScope(next); setWorker(''); setTask('') }} locked={Boolean(record)} />
      <Field label="Worker"><select required value={workerId} onChange={(event) => setWorker(event.target.value)}><option value="">Select a worker</option>{workers.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.trade}</option>)}</select></Field>
      <Field label="Linked task"><select required value={taskId} onChange={(event) => setTask(event.target.value)}><option value="">Select task</option>
        {state.tasks.filter((task) => task.projectId === scope.projectId && task.departmentId === scope.departmentId).map((task) => <option key={task.id} value={task.id}>{task.title}</option>)}</select></Field>
      <div className="form-grid"><Field label="Start date"><input required type="date" value={start} onChange={(event) => setStart(event.target.value)} /></Field>
        <Field label="End date"><input required type="date" value={end} min={start} onChange={(event) => setEnd(event.target.value)} /></Field></div>
      {workerId && taskId && start && end >= start && <ConflictList assignment={{ ...scope, id: record?.id ?? '', workerId, taskId, start, end }} />}
      <ErrorNotice message={error} /><FormFooter pending={pending} onClose={onClose} label="Save assignment" />
    </form>
  </Modal>
}

export function BudgetForm({ record, onClose }: Close & { record?: BudgetLine }) {
  const { scope, setScope, actor, pending, error, run } = useResourceForm(record)
  const [plannedText, setPlanned] = useState(String(record?.planned ?? ''))
  const [actualText, setActual] = useState(String(record?.actual ?? ''))
  const planned = Number(plannedText)
  const actual = Number(actualText)
  return <Modal title={record ? 'Edit budget line' : 'Add budget line'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const result = await run((api) => api.saveBudget(actor.id, {
        ...scope, id: record?.id, taskId: value(form, 'task'), title: value(form, 'title'), day: value(form, 'day'), planned, actual,
      }), 'Construction budget updated.')
      if (result.ok) onClose()
    }}>
      <ScopePicker scope={scope} setScope={setScope} locked={Boolean(record)} />
      <Field label="Budget line description"><input name="title" defaultValue={record?.title} required /></Field>
      <TaskPicker scope={scope} current={record?.taskId} />
      <Field label="Record date"><input type="date" name="day" defaultValue={record?.day ?? dateKey()} required /></Field>
      <div className="form-grid">
        <Field label="Planned cost (USD)"><input required type="number" min={0} step="0.01" value={plannedText} onChange={(event) => setPlanned(event.target.value)} /></Field>
        <Field label="Actual cost (USD)"><input required type="number" min={0} step="0.01" value={actualText} onChange={(event) => setActual(event.target.value)} /></Field>
      </div>
      {plannedText && actualText && overBudget({ planned, actual }) && <p className="notice notice-warn" role="status"><AlertTriangle size={17} /> Actual exceeds planned by {money(budgetVariance({ planned, actual }))}.</p>}
      <ErrorNotice message={error} /><FormFooter pending={pending} onClose={onClose} label="Save budget line" />
    </form>
  </Modal>
}
