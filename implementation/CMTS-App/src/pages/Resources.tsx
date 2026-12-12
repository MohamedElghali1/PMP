import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, HardHat, Plus } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useWorkspace } from '../app/workspace'
import { Badge, Button, Denied, Empty, Modal, PageHeading, Panel, Table } from '../components/ui'
import { useScopeOptions } from '../components/scope'
import type { Assignment, BudgetLine, Data, MaterialTransaction } from '../domain/model'
import { materialKinds } from '../domain/model'
import { recordReference, budgetVariance, formatDay, materialQuantities, money, overBudget, summarize } from '../domain/rules'
import { AssignmentForm, BudgetForm, ConflictList, MaterialForm, TransactionForm, WorkerForm } from './ResourceForms'

function Materials() {
  const { state, scopeData, deptName, projectName, writable } = useWorkspace()
  const { initial } = useScopeOptions()
  const [params, setParams] = useSearchParams()
  const recordId = params.get('record')
  const selected = state.materials.find((item) => item.id === recordId)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState<'new' | 'edit' | 'transaction' | MaterialTransaction | null>(null)
  if (recordId && !selected) return <Denied />
  const items = scopeData.materials.filter((item) => `${item.name} ${item.unit}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <PageHeading title="Materials" description="Track needed, ordered, delivered and used quantities against site tasks.">
      {initial.projectId && <Button variant="primary" onClick={() => setForm('new')}><Plus size={16} /> Add material</Button>}
    </PageHeading>
    <Panel title="Materials register" action={<input className="compact-search" type="search" aria-label="Search materials" placeholder="Search materials" value={search} onChange={(event) => setSearch(event.target.value)} />}>
      {items.length ? <Table columns={['Material', 'Department', ...materialKinds]} label="Materials register">{items.map((item) => {
        const amounts = materialQuantities(item)
        return <tr key={item.id}>
          <td><button type="button" className="record-link" onClick={() => setParams({ record: item.id })}>{item.name}</button><small className="cell-note">{item.unit} · {recordReference(item.id)}</small></td>
          <td>{deptName(item.departmentId)}<small className="cell-note">{projectName(item.projectId)}</small></td>
          {materialKinds.map((kind) => <td key={kind}>{amounts[kind].toLocaleString()} {item.unit}</td>)}
        </tr>
      })}</Table> : <Empty title="No matching material records" />}
    </Panel>
    {selected && !form && <Modal title={selected.name} onClose={() => setParams({})} wide>
      <div className="form-stack">
        <p className="scope-note">{projectName(selected.projectId)} / {deptName(selected.departmentId)}</p>
        <Link className="record-link" to={`/tasks/${selected.taskId}`}>{state.tasks.find((task) => task.id === selected.taskId)?.title ?? 'Linked task'}</Link>
        <dl className="detail-grid">{materialKinds.map((kind) => <div key={kind}><dt>{kind}</dt><dd>{materialQuantities(selected)[kind]} {selected.unit}</dd></div>)}</dl>
        {writable(selected) && <div className="row-actions"><Button onClick={() => setForm('edit')}>Edit material</Button>
          <Button variant="primary" onClick={() => setForm('transaction')}><Plus size={15} /> Record quantity</Button></div>}
        <h3>Quantity history</h3>
        {selected.transactions.length ? <Table label="Material transactions" columns={['Date', 'Type', 'Quantity', 'Note', ...(writable(selected) ? ['Action'] : [])]}>{[...selected.transactions].sort((a, b) => b.day.localeCompare(a.day)).map((item) => <tr key={item.id}>
          <td>{formatDay(item.day)}</td><td>{item.kind}</td><td>{item.quantity} {selected.unit}</td><td>{item.note || '—'}</td>
          {writable(selected) && <td><Button variant="ghost" onClick={() => setForm(item)}>Edit entry</Button></td>}
        </tr>)}</Table> : <Empty title="No quantities recorded" />}
      </div>
    </Modal>}
    {(form === 'new' || form === 'edit') && <MaterialForm record={form === 'edit' ? selected : undefined} onClose={() => setForm(null)} />}
    {selected && (form === 'transaction' || (form && typeof form === 'object')) && <TransactionForm material={selected} transaction={typeof form === 'object' ? form : undefined} onClose={() => setForm(null)} />}
  </>
}

function Workers() {
  const { state, scopeData, context, deptName, projectName, writable, visible } = useWorkspace()
  const { initial } = useScopeOptions()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState<'new worker' | 'new assignment' | 'edit assignment' | Data['workers'][number] | null>(null)
  const selected = state.assignments.find((item) => item.id === params.get('record'))
  if (params.get('record') && !selected) return <Denied />
  const workers = state.workers.filter((worker) => worker.companyId === context.companyId && state.projects.some((project) =>
    (context.projectId === 'all' || project.id === context.projectId) && (context.departmentId === 'all' || worker.departmentId === context.departmentId)
    && visible({ projectId: project.id, departmentId: worker.departmentId })))
  function workerLabel(item: Assignment) {
    return state.workers.find((worker) => worker.id === item.workerId)?.name ?? 'Worker'
  }
  return <>
    <PageHeading title="Workers" description="Organize site trades and check dated task assignments for clashes.">
      {initial.projectId && <><Button onClick={() => setForm('new worker')}><HardHat size={16} /> Register worker</Button>
        <Button variant="primary" onClick={() => setForm('new assignment')}><Plus size={16} /> Assign worker</Button></>}
    </PageHeading>
    <Panel title="Task assignments" subtitle="A warning appears when a worker is booked to different tasks on an overlapping date.">
      {scopeData.assignments.length ? <Table label="Worker assignments" columns={['Worker', 'Task', 'Department', 'Dates', 'Status']}>{scopeData.assignments.map((item) => {
        const conflict = state.assignmentConflictCounts[item.id] > 0
        return <tr key={item.id}><td><button className="record-link" type="button" onClick={() => setParams({ record: item.id })}>{workerLabel(item)}</button></td>
          <td><Link className="record-link" to={`/tasks/${item.taskId}`}>{state.tasks.find((task) => task.id === item.taskId)?.title ?? 'Linked task'}</Link></td>
          <td>{deptName(item.departmentId)}</td><td>{formatDay(item.start)} – {formatDay(item.end)}</td>
          <td><Badge tone={conflict ? 'at-risk' : 'neutral'}>{conflict ? 'Date conflict' : 'Assigned'}</Badge></td></tr>
      })}</Table> : <Empty title="No worker assignments" />}
    </Panel>
    <Panel title="Worker register" subtitle="Construction workers and trade specialists">
      {workers.length ? <Table label="Worker register" columns={['Worker', 'Trade', 'Department', 'Action']}>{workers.map((item) => <tr key={item.id}>
        <td>{item.name}</td><td>{item.trade}</td><td>{deptName(item.departmentId)}</td>
        <td>{state.projects.some((project) => project.companyId === item.companyId && writable({ projectId: project.id, departmentId: item.departmentId }))
          ? <Button variant="ghost" onClick={() => setForm(item)}>Edit<span className="sr-only"> {item.name}</span></Button> : 'Read only'}</td>
      </tr>)}</Table> : <Empty title="No workers in this context" />}
    </Panel>
    {selected && !form && <Modal title="Worker assignment" onClose={() => setParams({})}>
      <div className="form-stack"><p className="scope-note">{projectName(selected.projectId)} / {deptName(selected.departmentId)}</p>
        <dl className="detail-grid"><div><dt>Worker</dt><dd>{workerLabel(selected)}</dd></div>
          <div><dt>Dates</dt><dd>{formatDay(selected.start)} – {formatDay(selected.end)}</dd></div>
          <div><dt>Task</dt><dd><Link className="record-link" to={`/tasks/${selected.taskId}`}>{state.tasks.find((item) => item.id === selected.taskId)?.title}</Link></dd></div></dl>
        <ConflictList assignment={selected} />
        {writable(selected) && <div className="row-actions"><Button onClick={() => setForm('edit assignment')}>Edit assignment</Button></div>}
      </div>
    </Modal>}
    {(form === 'new worker' || (form && typeof form === 'object')) && <WorkerForm record={typeof form === 'object' ? form : undefined} onClose={() => setForm(null)} />}
    {(form === 'new assignment' || form === 'edit assignment') && <AssignmentForm record={form === 'edit assignment' ? selected : undefined} onClose={() => setForm(null)} />}
  </>
}

function Budget() {
  const { scopeData, state, deptName, writable } = useWorkspace()
  const { initial } = useScopeOptions()
  const [params, setParams] = useSearchParams()
  const [form, setForm] = useState<'new' | 'edit' | null>(null)
  const selected = state.budget.find((item) => item.id === params.get('record'))
  if (params.get('record') && !selected) return <Denied />
  const summary = summarize(scopeData)
  const variance = budgetVariance(summary)
  const chart = state.departments.filter((dep) => scopeData.budget.some((line) => line.departmentId === dep.id)).map((dept) => {
    const totals = summarize({ budget: scopeData.budget.filter((line) => line.departmentId === dept.id), tasks: [], materials: [], assignments: [] })
    return { name: dept.code, Planned: totals.planned, Actual: totals.actual }
  })
  const budgetStatus = (line: BudgetLine) => <Badge tone={overBudget(line) ? 'overdue' : 'neutral'}>{overBudget(line) ? 'Over budget' : 'Within plan'}</Badge>
  return <>
    <PageHeading title="Construction budget" description="Compare site expenditure against planned construction costs.">
      {initial.projectId && <Button variant="primary" onClick={() => setForm('new')}><Plus size={16} /> Add budget line</Button>}
    </PageHeading>
    <div className="simple-grid">
      <div className="metric-card"><span>Planned cost</span><strong>{money(summary.planned)}</strong></div>
      <div className="metric-card"><span>Actual cost</span><strong>{money(summary.actual)}</strong></div>
      <div className="metric-card"><span>Variance (actual − planned)</span><strong className={variance > 0 ? 'negative' : ''}>{money(variance)}</strong></div>
      <div className="metric-card"><span>Over-budget lines</span><strong>{scopeData.budget.filter(overBudget).length}</strong></div>
    </div>
    <Panel title="Construction cost ledger">
      {scopeData.budget.length ? <Table label="Construction cost ledger" columns={['Budget line', 'Department', 'Planned', 'Actual', 'Variance', 'Status']}>{scopeData.budget.map((line) => <tr key={line.id}>
        <td><button className="record-link" type="button" onClick={() => setParams({ record: line.id })}>{line.title}</button><small className="cell-note">{formatDay(line.day)}</small></td>
        <td>{deptName(line.departmentId)}</td><td>{money(line.planned)}</td><td>{money(line.actual)}</td>
        <td className={overBudget(line) ? 'negative' : ''}>{money(budgetVariance(line))}</td><td>{budgetStatus(line)}</td>
      </tr>)}</Table> : <Empty title="No budget lines in this context" />}
    </Panel>
    {chart.length > 0 && <Panel title="Cost by department" subtitle="USD · planned and actual">
      <div className="chart-legend"><span className="legend-plan">Planned</span><span className="legend-risk">Actual</span></div>
      <div className="chart" role="img" aria-label={chart.map((item) => `${item.name} planned ${money(item.Planned)} and actual ${money(item.Actual)}`).join('. ')}>
        <ResponsiveContainer width="100%" height="100%"><BarChart data={chart} barSize={26} margin={{ left: 9 }}>
          <CartesianGrid vertical={false} stroke="#e8edf1" /><XAxis dataKey="name" axisLine={false} tickLine={false} />
          <YAxis axisLine={false} tickLine={false} tickFormatter={(item) => `$${Math.round(item / 1000)}k`} />
          <Tooltip formatter={(item) => money(Number(item))} />
          <Bar dataKey="Planned" fill="#244762" radius={[3, 3, 0, 0]} isAnimationActive={false} />
          <Bar dataKey="Actual" fill="#d98543" radius={[3, 3, 0, 0]} isAnimationActive={false} />
        </BarChart></ResponsiveContainer>
      </div>
    </Panel>}
    {selected && !form && <Modal title={selected.title} onClose={() => setParams({})}>
      <div className="form-stack"><p className="scope-note">{deptName(selected.departmentId)} · {formatDay(selected.day, true)}</p>
        <dl className="detail-grid"><div><dt>Planned</dt><dd>{money(selected.planned)}</dd></div><div><dt>Actual</dt><dd>{money(selected.actual)}</dd></div>
          <div><dt>Variance</dt><dd>{money(budgetVariance(selected))}</dd></div></dl>
        {overBudget(selected) && <p className="notice notice-warn"><AlertTriangle size={17} /> Actual cost exceeds the plan.</p>}
        <Link className="record-link" to={`/tasks/${selected.taskId}`}>{state.tasks.find((task) => task.id === selected.taskId)?.title ?? 'Linked task'}</Link>
        {writable(selected) && <div className="row-actions"><Button onClick={() => setForm('edit')}>Edit budget line</Button></div>}
      </div>
    </Modal>}
    {form && <BudgetForm record={form === 'edit' ? selected : undefined} onClose={() => setForm(null)} />}
  </>
}

export default function Resources({ kind }: { kind: 'materials' | 'workers' | 'budget' }) {
  return kind === 'materials' ? <Materials /> : kind === 'workers' ? <Workers /> : <Budget />
}
