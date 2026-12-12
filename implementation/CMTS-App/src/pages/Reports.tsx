import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { CheckCircle2, FileText, MessageSquare, Pencil, Plus, Send } from 'lucide-react'
import { useAction, useWorkspace } from '../app/workspace'
import { Badge, Button, Denied, Empty, ErrorNotice, Field, FormFooter, Modal, PageHeading, Panel, Table, value, values } from '../components/ui'
import { ScopePicker, useScopeOptions } from '../components/scope'
import { canEditReport, canReviewReport } from '../domain/permissions'
import type { Report } from '../domain/model'
import { budgetVariance, dateKey, formatDay, money, recordReference, shiftDay } from '../domain/rules'
import type { ReportAction } from '../services/contracts'

function ReportForm({ onClose }: { onClose: () => void }) {
  const { actor } = useWorkspace()
  const { initial } = useScopeOptions()
  const [scope, setScope] = useState(initial)
  const [cadence, setCadence] = useState<Report['cadence']>('Weekly')
  const [start, setStart] = useState(shiftDay(dateKey(), -6))
  const { run, error, pending } = useAction()
  const end = start && cadence === 'Weekly' ? shiftDay(start, 6) : start
  const navigate = useNavigate()
  return <Modal title="Generate report draft" onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      event.preventDefault()
      const result = await run((api) => api.generateReport(actor.id, { ...scope, cadence, start, end }), 'Report draft generated from site records.')
      if (result.ok) { onClose(); navigate(`/reports/${result.result}`) }
    }}>
      <ScopePicker scope={scope} setScope={setScope} />
      <Field label="Report frequency"><select value={cadence} onChange={(event) => {
        const next = event.target.value as Report['cadence']
        setCadence(next)
        setStart(next === 'Weekly' ? shiftDay(dateKey(), -6) : dateKey())
      }}><option>Daily</option><option>Weekly</option></select></Field>
      <div className="form-grid"><Field label="Reporting period starts"><input type="date" value={start} required onChange={(event) => setStart(event.target.value)} /></Field>
        <Field label="Reporting period ends"><input type="date" value={end} readOnly /></Field></div>
      <p className="notice"><FileText size={16} /> This report captures task and resource figures for the selected department and period.</p>
      <ErrorNotice message={error} /><FormFooter label="Generate draft" pending={pending} onClose={onClose} />
    </form>
  </Modal>
}

function ReportDetail({ report }: { report: Report }) {
  const { state, actor, deptName, projectName, userName } = useWorkspace()
  const { run, pending, error, clear } = useAction()
  const [dialog, setDialog] = useState<ReportAction | 'edit' | null>(null)
  const edit = canEditReport(actor, report, state.projects)
  const review = canReviewReport(actor, report, state.projects) && report.status === 'In review'
  const recipient = state.projects.find((item) => item.id === report.projectId)?.managerId
  const summary = report.summary
  const close = () => { setDialog(null); clear() }
  const actionText = { edit: 'Edit report', submit: 'Submit for review', approve: 'Approve and route', return: 'Return with comment' }
  return <>
    <PageHeading title={report.title} description={`${projectName(report.projectId)} · ${deptName(report.departmentId)}`} back={{ to: '/reports', label: 'Reports' }}>
      {edit && <Button onClick={() => setDialog('edit')}><Pencil size={16} /> Edit report</Button>}
      {edit && ['Draft', 'Returned'].includes(report.status) && <Button variant="primary" onClick={() => setDialog('submit')}><Send size={16} /> Submit for review</Button>}
      {review && <><Button onClick={() => setDialog('return')}><MessageSquare size={16} /> Return with comment</Button>
        <Button variant="primary" onClick={() => setDialog('approve')}><CheckCircle2 size={17} /> Approve and route</Button></>}
    </PageHeading>
    <Panel title="Report details"><div className="panel-body">
      <dl className="detail-grid">
        <div><dt>Status</dt><dd><Badge>{report.status}</Badge></dd></div>
        <div><dt>Period</dt><dd>{formatDay(report.start, true)}{report.start !== report.end ? ` – ${formatDay(report.end, true)}` : ''}</dd></div>
        <div><dt>Frequency</dt><dd>{report.cadence}</dd></div>
        <div><dt>Prepared by</dt><dd>{userName(report.authorId)}</dd></div>
        {report.recipientId && <div><dt>Routed to</dt><dd>{userName(report.recipientId)} · Project Manager</dd></div>}
      </dl>
      <p className="transcript" dir="auto">{report.content}</p>
    </div></Panel>
    <div className="simple-grid">
      <div className="metric-card"><span>Tasks in period</span><strong>{summary.total}</strong><small>{summary.overdue} overdue · {summary.atRisk} at risk</small></div>
      <div className="metric-card"><span>Worker assignments</span><strong>{summary.assignments}</strong><small>{summary.workers} distinct workers</small></div>
      <div className="metric-card"><span>Planned construction cost</span><strong>{money(summary.planned)}</strong></div>
      <div className="metric-card"><span>Actual construction cost</span><strong>{money(summary.actual)}</strong><small>{money(budgetVariance(summary))} variance</small></div>
    </div>
    <Panel title="Material quantities" subtitle="Recorded transactions within the reporting period">
      {summary.materials.length ? <Table label="Report material quantities" columns={['Material', 'Needed', 'Ordered', 'Delivered', 'Used']}>{summary.materials.map((material) => <tr key={`${material.name}-${material.unit}`}>
        <td>{material.name}</td><td>{material.quantities.Needed} {material.unit}</td><td>{material.quantities.Ordered} {material.unit}</td>
        <td>{material.quantities.Delivered} {material.unit}</td><td>{material.quantities.Used} {material.unit}</td>
      </tr>)}</Table> : <Empty title="No material activity in this period" />}
    </Panel>
    <Panel title="Review comments">
      {report.comments.length ? <div className="panel-body link-list">{report.comments.map((item, index) => <div className="source-sentence" key={`${item.authorId}/${index}`}>
        <strong>{userName(item.authorId)} · {formatDay(item.day)}</strong><p dir="auto">{item.text}</p></div>)}</div> : <Empty title="No review comments" />}
    </Panel>
    {Boolean(report.history?.length) && <Panel title="Approval history">
      <Table label="Approval history" columns={['Action', 'Account', 'Date']}>{report.history?.map((item, index) => (
        <tr key={index}><td>{{ submit: 'Submitted', approve: 'Approved', return: 'Returned' }[item.action]}</td>
          <td>{userName(item.authorId)}</td><td>{new Date(item.at).toLocaleString()}</td></tr>
      ))}</Table>
    </Panel>}
    {dialog && <Modal title={actionText[dialog]} onClose={close} busy={pending} wide={dialog === 'edit'}>
      <form className="form-stack" onSubmit={async (event) => {
        const form = values(event)
        const result = await run((api) => dialog === 'edit'
          ? api.editReport(actor.id, report.id, value(form, 'content'))
          : api.transitionReport(actor.id, report.id, dialog, value(form, 'comment')), dialog === 'approve' ? 'Approved report routed to the project manager.' : 'Report updated.')
        if (result.ok) close()
      }}>
        {dialog === 'edit' && <Field label="Report narrative" hint="Source totals remain attached to this report."><textarea name="content" dir="auto" required maxLength={6000} rows={9} defaultValue={report.content} /></Field>}
        {dialog === 'return' && <Field label="Review comment" hint="Tell the author what needs to change."><textarea name="comment" required maxLength={600} rows={4} /></Field>}
        {dialog === 'approve' && <p>Approve this report and route it to {userName(recipient ?? '')}, the project manager.</p>}
        {dialog === 'submit' && <p>Send the report to the department head for review.</p>}
        <ErrorNotice message={error} /><FormFooter pending={pending} onClose={close} label={dialog === 'edit' ? 'Save narrative' : actionText[dialog]} />
      </form>
    </Modal>}
  </>
}

export default function Reports() {
  const { reportId } = useParams()
  const { state, scopeData, actor, deptName } = useWorkspace()
  const { initial } = useScopeOptions()
  const [newReport, setNewReport] = useState(false)
  const [status, setStatus] = useState('')
  if (reportId) {
    const record = state.reports.find((item) => item.id === reportId)
    return record ? <ReportDetail key={record.id} report={record} /> : <Denied />
  }
  const records = [...scopeData.reports].filter((item) => !status || item.status === status).sort((a, b) => b.createdOn.localeCompare(a.createdOn))
  return <>
    <PageHeading title="Reports" description={actor.role === 'manager' ? 'Approved department reports routed to you.' : 'Draft site reports, review changes and track approvals.'}>
      {initial.projectId && actor.role !== 'manager' && actor.role !== 'viewer' && <Button variant="primary" onClick={() => setNewReport(true)}><Plus size={17} /> Generate report</Button>}
    </PageHeading>
    <Panel title="Department reports" action={<select aria-label="Filter by report status" value={status} onChange={(event) => setStatus(event.target.value)}>
      <option value="">All statuses</option>{(actor.role === 'manager' || actor.role === 'viewer' ? ['Approved'] : ['Draft', 'In review', 'Returned', 'Approved']).map((item) => <option key={item}>{item}</option>)}</select>}>
      {records.length ? <Table label="Department reports" columns={['Report', 'Department', 'Period', 'Status']}>{records.map((item) => <tr key={item.id}>
        <td><Link to={`/reports/${item.id}`} className="record-link">{item.title}</Link><small className="cell-note">{item.cadence} · {recordReference(item.id)}</small></td>
        <td>{deptName(item.departmentId)}</td><td>{formatDay(item.start)} – {formatDay(item.end)}</td><td><Badge>{item.status}</Badge></td>
      </tr>)}</Table> : <Empty title="No matching reports" />}
    </Panel>
    {newReport && <ReportForm onClose={() => setNewReport(false)} />}
  </>
}
