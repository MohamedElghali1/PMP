import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Check, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react'
import { useAction, useWorkspace } from '../app/workspace'
import { ActionLink, Badge, Button, Denied, Empty, ErrorNotice, Field, FormFooter, Modal, PageHeading, Panel, Table, value, values } from '../components/ui'
import { OwnerPicker, useScopeOptions } from '../components/scope'
import type { Meeting, Priority, Proposal } from '../domain/model'
import { priorities } from '../domain/model'
import { formatDay, isArabic } from '../domain/rules'

function ProposalForm({ meeting, proposal, onClose }: { meeting: Meeting; proposal?: Proposal; onClose: () => void }) {
  const { actor } = useWorkspace()
  const { departments } = useScopeOptions()
  const [departmentId, setDepartment] = useState(proposal ? proposal.departmentId : meeting.departmentId)
  const { pending, error, run } = useAction()
  return <Modal title={proposal ? 'Edit proposal' : 'Add a missing task'} onClose={onClose} busy={pending}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const result = await run((api) => api.saveProposal(actor.id, meeting.id, {
        title: value(form, 'title'), ownerId: value(form, 'owner'), departmentId,
        deadline: value(form, 'deadline'), priority: value(form, 'priority') as Priority | '',
      }, proposal?.id), 'Proposal saved for review.')
      if (result.ok) onClose()
    }}>
      <Field label="Task wording"><textarea name="title" dir="auto" rows={2} defaultValue={proposal?.title} required maxLength={160} /></Field>
      <Field label="Assigned department"><select value={departmentId} onChange={(event) => setDepartment(event.target.value)} required>
        <option value="">Select department</option>
        {departments(meeting.projectId).filter((dept) => !meeting.parentId || dept.id === meeting.departmentId).map((dept) => <option key={dept.id} value={dept.id}>{dept.name}</option>)}
      </select></Field>
      <OwnerPicker scope={{ projectId: meeting.projectId, departmentId }} current={departmentId === proposal?.departmentId ? proposal?.ownerId : ''} />
      <div className="form-grid">
        <Field label="Deadline"><input type="date" name="deadline" required min={meeting.date} defaultValue={proposal?.deadline ?? ''} /></Field>
        <Field label="Priority"><select name="priority" required defaultValue={proposal?.priority ?? ''}><option value="">Select priority</option>{priorities.map((item) => <option key={item}>{item}</option>)}</select></Field>
      </div>
      {proposal?.source && <blockquote className="source-sentence" dir={isArabic(proposal.source) ? 'rtl' : 'ltr'}>{proposal.source}</blockquote>}
      <ErrorNotice message={error} /><FormFooter onClose={onClose} pending={pending} label="Save proposal" />
    </form>
  </Modal>
}

function ReviewDetail({ meeting }: { meeting: Meeting }) {
  const { state, actor, deptName, userName } = useWorkspace()
  const [form, setForm] = useState<Proposal | 'new' | null>(null)
  const [remove, setRemove] = useState<Proposal | null>(null)
  const [confirm, setConfirm] = useState(false)
  const { run, error, pending, clear } = useAction()
  const navigate = useNavigate()
  const proposals = state.proposals.filter((item) => item.meetingId === meeting.id)
  const canConfirm = state.confirmableMeetingIds.includes(meeting.id)
  const closeAction = () => { clear(); setRemove(null); setConfirm(false) }
  return <>
    <PageHeading title="Review task proposals" description={meeting.title} back={{ to: '/review', label: 'Review queue' }}>
      <ActionLink to={`/meetings/${meeting.id}`}>View transcript</ActionLink>
      <Button onClick={() => setForm('new')}><Plus size={16} /> Add missing task</Button>
      <Button variant="primary" disabled={!proposals.length || !canConfirm} onClick={() => setConfirm(true)}><Check size={17} /> Confirm and save</Button>
    </PageHeading>
    <p className="notice"><Sparkles size={17} /> Review each proposal against its source. Set any missing department, deadline or priority before confirming.</p>
    {!canConfirm && <p className="notice notice-warn">A reviewer with write access to every assigned department must confirm this batch.</p>}
    {proposals.length ? <div className="proposal-list">{proposals.map((proposal, index) => <Panel key={proposal.id} className="proposal">
      <header className="proposal-heading"><span className="record-id">Proposal {index + 1}</span>
        <div className="flex flex-wrap items-center gap-2"><Badge>{proposal.priority || 'Priority pending'}</Badge>{proposal.edited && <Badge tone="neutral">{proposal.origin === 'manual' ? 'Added manually' : 'Edited'}</Badge>}</div>
      </header>
      <h2 dir="auto">{proposal.title}</h2>
      <dl className="detail-grid"><div><dt>Owner</dt><dd>{userName(proposal.ownerId)}</dd></div><div><dt>Department</dt><dd>{proposal.departmentId ? deptName(proposal.departmentId) : 'Unresolved'}</dd></div><div><dt>Deadline</dt><dd>{formatDay(proposal.deadline, true)}</dd></div></dl>
      {proposal.source && <><span className="field-caption">Source sentence</span><blockquote className="source-sentence" dir={isArabic(proposal.source) ? 'rtl' : 'ltr'} lang={isArabic(proposal.source) ? 'ar' : 'en'}>{proposal.source}</blockquote></>}
      <div className="row-actions"><Button onClick={() => setForm(proposal)}><Pencil size={15} /> Edit<span className="sr-only"> proposal {index + 1}</span></Button>
        <Button variant="ghost" onClick={() => setRemove(proposal)}><Trash2 size={15} /> Remove<span className="sr-only"> proposal {index + 1}</span></Button></div>
    </Panel>)}</div> : <Panel><Empty title="No proposals yet">Add a missing task manually to continue reviewing this transcript.</Empty></Panel>}
    {form && <ProposalForm meeting={meeting} proposal={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    {remove && <Modal title="Remove proposal?" busy={pending} onClose={closeAction}>
      <form onSubmit={async (event) => { event.preventDefault(); const result = await run((api) => api.removeProposal(actor.id, remove.id), 'Proposal removed.'); if (result.ok) closeAction() }}>
        <p dir="auto" className="muted">{remove.title}</p><ErrorNotice message={error} /><FormFooter pending={pending} onClose={closeAction} label="Remove proposal" />
      </form>
    </Modal>}
    {confirm && <Modal title="Confirm reviewed tasks?" busy={pending} onClose={closeAction}>
      <form onSubmit={async (event) => {
        event.preventDefault()
        const result = await run((api) => api.confirmProposals(actor.id, meeting.id), 'Reviewed tasks saved to their departments.')
        if (result.ok) { closeAction(); navigate(`/meetings/${meeting.id}`) }
      }}>
        <p className="muted">Save {proposals.length} {proposals.length === 1 ? 'task' : 'tasks'} as human-confirmed work. This will close the proposal review.</p>
        <ErrorNotice message={error} /><FormFooter pending={pending} onClose={closeAction} label="Confirm tasks" />
      </form>
    </Modal>}
  </>
}

export default function Review() {
  const { meetingId } = useParams()
  const { actor, state, scopeData, writable, deptName } = useWorkspace()
  if (actor.role === 'viewer') return <Denied />
  const meeting = state.meetings.find((item) => item.id === meetingId && writable(item))
  if (meetingId) {
    if (!meeting) return <Denied />
    if (meeting.extraction !== 'review') return <><PageHeading title="Review closed" description="This meeting has no open proposal review." /><ActionLink to={`/meetings/${meeting.id}`}>Open meeting</ActionLink></>
    return <ReviewDetail key={meeting.id} meeting={meeting} />
  }
  const queue = scopeData.meetings.filter((item) => item.extraction === 'review' && writable(item))
  return <>
    <PageHeading title="Task review" description="Review extracted proposals before they become department tasks." />
    <Panel title="Awaiting human review">
      {queue.length ? <Table columns={['Meeting', 'Department', 'Date', 'Proposals']} label="Review queue">{queue.map((item) => <tr key={item.id}>
        <td><Link className="record-link" to={`/review/${item.id}`} dir="auto">{item.title}</Link></td><td>{deptName(item.departmentId)}</td>
        <td>{formatDay(item.date)}</td><td>{state.proposals.filter((proposal) => proposal.meetingId === item.id).length}</td>
      </tr>)}</Table> : <Empty title="The review queue is clear">Open a meeting and extract tasks to start a review.</Empty>}
    </Panel>
  </>
}
