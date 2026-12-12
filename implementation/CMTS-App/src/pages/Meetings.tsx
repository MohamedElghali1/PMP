import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { FileText, Plus, Sparkles, Upload } from 'lucide-react'
import { useAction, useWorkspace } from '../app/workspace'
import { ActionLink, Badge, Button, Denied, Empty, ErrorNotice, Field, FormFooter, Modal, PageHeading, Panel, Table, value, values } from '../components/ui'
import { ScopePicker, useScopeOptions } from '../components/scope'
import type { Meeting, Task } from '../domain/model'
import { dateKey, formatDay, isArabic, transcriptError, wordCount } from '../domain/rules'
import { arabicTranscript, englishTranscript } from '../services/seed'

const extractionLabel = { ready: 'Ready to extract', review: 'Awaiting review', confirmed: 'Tasks confirmed' }

export function MeetingForm({ onClose, parent, fixedScope }: { onClose: () => void; parent?: Task; fixedScope?: { projectId: string; departmentId: string } }) {
  const { actor, state } = useWorkspace()
  const { initial } = useScopeOptions()
  const [scope, setScope] = useState(parent ?? fixedScope ?? initial)
  const [transcript, setTranscript] = useState('')
  const [problem, setProblem] = useState('')
  const [importing, setImporting] = useState(false)
  const [preview, setPreview] = useState(false)
  const { run, pending, error } = useAction()
  const navigate = useNavigate()
  const count = wordCount(transcript)

  async function upload(file?: File) {
    if (!file) return
    if (!/\.txt$/i.test(file.name) || (file.type && file.type !== 'text/plain')) {
      setProblem('Upload a UTF-8 plain text (.txt) file.')
      return
    }
    if (file.size > 2_000_000) {
      setProblem('This file is too large. Use a text file up to 2 MB and 10,000 words.')
      return
    }
    setImporting(true)
    try {
      const text = new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer())
      if (text.includes('\0')) throw new Error('Binary content')
      const validation = transcriptError(text)
      if (validation) { setProblem(validation); return }
      setTranscript(text)
      setProblem('')
    } catch { setProblem('The file could not be read as UTF-8 plain text.') }
    finally { setImporting(false) }
  }

  return <Modal title={parent ? 'Record a follow-up meeting' : 'New meeting'} onClose={onClose} wide busy={pending || importing}>
    <form className="form-stack" onSubmit={async (event) => {
      const form = values(event)
      const validation = transcriptError(transcript)
      if (validation) { setProblem(validation); return }
      const result = await run((api) => api.saveMeeting(actor.id, {
        projectId: scope.projectId, departmentId: scope.departmentId, title: value(form, 'title'),
        date: value(form, 'date'), transcript, parentId: parent?.id || value(form, 'parent') || undefined,
      }), 'Meeting and transcript saved.')
      if (result.ok) { onClose(); navigate(`/meetings/${result.result}?extract=1`) }
    }}>
      <div className="form-grid">
        <Field label="Meeting title"><input name="title" required maxLength={160} placeholder="e.g. Podium coordination meeting" /></Field>
        <Field label="Meeting date"><input name="date" type="date" defaultValue={dateKey()} required /></Field>
      </div>
      <ScopePicker scope={scope} setScope={setScope} locked={Boolean(parent || fixedScope)} />
      {parent ? <p className="scope-note">Parent task · {parent.title}</p> : <Field label="Parent task (optional)" hint="Choose a task when this is a follow-up meeting.">
        <select name="parent" key={`${scope.projectId}/${scope.departmentId}`}><option value="">No parent task</option>
          {state.tasks.filter((task) => task.projectId === scope.projectId && task.departmentId === scope.departmentId).map((task) => <option value={task.id} key={task.id}>{task.title}</option>)}
        </select>
      </Field>}
      <div className="upload-area">
        <Upload size={20} aria-hidden="true" />
        <div><strong>Upload a transcript</strong><small>UTF-8 .txt, up to 2 MB and 10,000 words</small></div>
        <label className="button button-secondary upload-button">{importing ? 'Reading…' : 'Choose file'}<input type="file" accept=".txt,text/plain" aria-label="Upload transcript file" disabled={importing} onChange={(event) => {
          void upload(event.currentTarget.files?.[0])
          event.currentTarget.value = ''
        }} /></label>
      </div>
      <Field label="Transcript text" hint="Paste English or Egyptian Arabic text.">
        <textarea autoComplete="off" rows={7} value={transcript} dir={isArabic(transcript) ? 'rtl' : 'ltr'} lang={isArabic(transcript) ? 'ar' : 'en'}
          placeholder="Paste the meeting transcript…" onChange={(event) => { setTranscript(event.target.value); setProblem('') }} />
      </Field>
      <div className="transcript-tools">
        <span className={count > 10_000 ? 'negative' : 'muted'} role="status">{count.toLocaleString()} / 10,000 words</span>
        <Button variant="ghost" onClick={() => { setTranscript(englishTranscript); setProblem('') }}>English sample</Button>
        <Button variant="ghost" onClick={() => { setTranscript(arabicTranscript); setProblem('') }}>Arabic sample</Button>
        <Button variant="ghost" disabled={!transcript.trim()} aria-expanded={preview} onClick={() => setPreview(!preview)}>{preview ? 'Hide preview' : 'Preview text'}</Button>
      </div>
      {preview && <div aria-label="Transcript preview" className="transcript" dir={isArabic(transcript) ? 'rtl' : 'ltr'} lang={isArabic(transcript) ? 'ar' : 'en'}>{transcript}</div>}
      <ErrorNotice message={problem || error || (count > 10_000 ? 'The transcript exceeds the 10,000-word limit.' : '')} />
      <FormFooter pending={pending || importing} onClose={onClose} label="Save meeting and continue" />
    </form>
  </Modal>
}

function MeetingDetail({ meeting, openExtract }: { meeting: Meeting; openExtract: boolean }) {
  const { actor, state, writable, deptName, projectName } = useWorkspace()
  const { run, pending, error } = useAction()
  const [confirm, setConfirm] = useState(openExtract)
  const navigate = useNavigate()
  const tasks = state.tasks.filter((task) => task.meetingId === meeting.id)
  const parent = state.tasks.find((task) => task.id === meeting.parentId)
  return <>
    <PageHeading title={meeting.title} description={`${projectName(meeting.projectId)} · ${deptName(meeting.departmentId)} · ${formatDay(meeting.date, true)}`} back={{ to: '/meetings', label: 'Meetings' }}>
      {writable(meeting) && meeting.extraction === 'ready' && <Button variant="primary" onClick={() => setConfirm(true)}><Sparkles size={17} /> Extract tasks</Button>}
      {writable(meeting) && meeting.extraction === 'review' && <ActionLink to={`/review/${meeting.id}`} primary><Sparkles size={17} /> Review proposals</ActionLink>}
    </PageHeading>
    <Panel title="Meeting details"><div className="panel-body"><dl className="detail-grid">
      <div><dt>Department</dt><dd>{deptName(meeting.departmentId)}</dd></div>
      <div><dt>Extraction</dt><dd><Badge tone={meeting.extraction === 'confirmed' ? 'approved' : 'neutral'}>{extractionLabel[meeting.extraction]}</Badge></dd></div>
      <div><dt>Language</dt><dd>{meeting.language === 'ar' ? 'Egyptian Arabic' : 'English'}</dd></div>
      <div><dt>Words</dt><dd>{wordCount(meeting.transcript).toLocaleString()}</dd></div>
      {parent && <div><dt>Parent task</dt><dd><Link className="record-link" to={`/tasks/${parent.id}`}>{parent.title}</Link></dd></div>}
    </dl></div></Panel>
    <Panel title="Transcript"><div className="panel-body"><div className="transcript" lang={meeting.language} dir={meeting.language === 'ar' ? 'rtl' : 'ltr'}>{meeting.transcript}</div></div></Panel>
    {meeting.extraction === 'confirmed' && <Panel title="Confirmed tasks">
      {tasks.length ? <div className="panel-body link-list">{tasks.map((task) => <Link to={`/tasks/${task.id}`} className="record-link" key={task.id} dir="auto">{task.title}</Link>)}</div> : <Empty title="No confirmed tasks visible to this role" />}
    </Panel>}
    {confirm && writable(meeting) && meeting.extraction === 'ready' && <Modal title="Extract task proposals" onClose={() => setConfirm(false)} busy={pending}>
      <form onSubmit={async (event) => {
        event.preventDefault()
        const result = await run((api) => api.extract(actor.id, meeting.id), 'Transcript is ready for human review.')
        if (result.ok) { setConfirm(false); navigate(`/review/${meeting.id}`) }
      }}>
        <p className="muted">Task extraction finds action items in the transcript. You can edit, add or remove proposals before confirming tasks.</p>
        <ErrorNotice message={error} /><FormFooter pending={pending} onClose={() => setConfirm(false)} label={error ? 'Retry extraction' : 'Run task extraction'} />
      </form>
    </Modal>}
  </>
}

export default function Meetings() {
  const { meetingId } = useParams()
  const [params, setParams] = useSearchParams()
  const { state, scopeData, deptName } = useWorkspace()
  const { initial } = useScopeOptions()
  const [search, setSearch] = useState('')
  if (meetingId) {
    const meeting = state.meetings.find((item) => item.id === meetingId)
    return meeting ? <MeetingDetail key={meetingId} meeting={meeting} openExtract={params.get('extract') === '1'} /> : <Denied />
  }
  const records = [...scopeData.meetings].sort((a, b) => b.date.localeCompare(a.date)).filter((item) => `${item.title} ${item.transcript}`.toLowerCase().includes(search.trim().toLowerCase()))
  return <>
    <PageHeading title="Meetings" description="Record meetings, collect transcripts and follow the resulting work.">
      {initial.projectId && <Button variant="primary" onClick={() => setParams({ new: '1' })}><Plus size={17} /> New meeting</Button>}
    </PageHeading>
    <Panel title="Meeting log" action={<input className="compact-search" type="search" aria-label="Search meetings" placeholder="Search meetings" value={search} onChange={(event) => setSearch(event.target.value)} />}>
      {records.length ? <Table columns={['Meeting', 'Department', 'Date', 'Language', 'Status']} label="Meeting log">{records.map((item) => <tr key={item.id}>
        <td><Link className="record-link" to={`/meetings/${item.id}`}><FileText size={15} /> <span dir="auto">{item.title}</span></Link>{item.parentId && <small className="cell-note">Follow-up meeting</small>}</td>
        <td>{deptName(item.departmentId)}</td><td>{formatDay(item.date, true)}</td><td>{item.language === 'ar' ? 'Egyptian Arabic' : 'English'}</td>
        <td><Badge tone={item.extraction === 'confirmed' ? 'approved' : item.extraction === 'review' ? 'at-risk' : 'neutral'}>{extractionLabel[item.extraction]}</Badge></td>
      </tr>)}</Table> : <Empty title="No matching meetings" />}
    </Panel>
    {params.get('new') === '1' && initial.projectId && <MeetingForm onClose={() => setParams({})} />}
  </>
}
