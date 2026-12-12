import {
  AlertTriangle, ArrowRight, CalendarDays, CheckCircle2, ClipboardList, Clock3, Plus,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useWorkspace } from '../app/workspace'
import { ActionLink, Avatar, Badge, Empty, PageHeading, Panel, Progress, Table, TextLink } from '../components/ui'
import { dateKey, formatDay, money, recordReference, summarize, taskStatus } from '../domain/rules'

export default function Dashboard() {
  const { actor, context, state, scopeData, writable, deptName, userName } = useWorkspace()
  const today = dateKey()
  const report = summarize(scopeData, today, undefined, state.progress)
  const rows = scopeData.tasks.map((task) => ({
    ...task, progress: state.progress[task.id] ?? task.progress,
    status: taskStatus({ ...task, progress: state.progress[task.id] ?? task.progress }, today),
  })).sort((a, b) => a.deadline.localeCompare(b.deadline))
  const due = rows.filter((task) => task.progress < 100 && task.deadline >= today).slice(0, 4)
  const recentMeetings = [...scopeData.meetings].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const depts = state.departments.filter((department) => rows.some((task) => task.departmentId === department.id))
  const chart = depts.map((department) => {
    const items = rows.filter((task) => task.departmentId === department.id)
    return { name: department.code, Department: department.name, 'On track': items.filter((task) => task.status === 'On track').length,
      'At risk': items.filter((task) => task.status === 'At risk').length, Overdue: items.filter((task) => task.status === 'Overdue').length,
      progress: Math.round(items.reduce((total, task) => total + task.progress, 0) / items.length) }
  })
  const budget = [{ name: 'Construction costs', Planned: report.planned, Actual: report.actual }]
  const project = state.projects.find((item) => item.id === context.projectId)
  const needsSetup = actor.role === 'administrator' && !state.projects.some((item) => item.companyId === context.companyId)
  const canStart = actor.role !== 'viewer' && state.projects.some((item) => item.companyId === context.companyId
    && item.departmentIds.some((departmentId) => writable({ projectId: item.id, departmentId })))
  const metrics = [
    { title: 'Total tasks', value: report.total, subtitle: `${report.progress}% average progress`, icon: ClipboardList, tone: 'blue' },
    { title: 'On track', value: report.onTrack, subtitle: `${rows.filter((item) => item.progress === 100).length} completed`, icon: CheckCircle2, tone: 'green' },
    { title: 'At risk', value: report.atRisk, subtitle: 'Behind planned progress', icon: AlertTriangle, tone: 'amber' },
    { title: 'Overdue', value: report.overdue, subtitle: 'Past deadline and incomplete', icon: Clock3, tone: 'red' },
  ]

  return <>
    <PageHeading title="Project overview" description={project ? `${project.name} · ${project.code}` : 'Site activity and performance across the selected workspace.'}>
      <span className="date-chip"><CalendarDays size={16} /> {formatDay(today, true)}</span>
      {needsSetup && <ActionLink to="/organization" primary>Set up your company</ActionLink>}
      {canStart && <ActionLink to="/meetings?new=1" primary><Plus size={17} /> New meeting</ActionLink>}
    </PageHeading>
    <div className="metric-grid">
      {metrics.map(({ title, value, subtitle, icon: Icon, tone }) => <article className="metric-card" key={title}>
        <div className="metric-top"><span>{title}</span><span className={`metric-icon icon-${tone}`}><Icon size={18} /></span></div>
        <strong>{value}</strong><small>{subtitle}</small>
      </article>)}
    </div>
    <div className="dashboard-grid">
      <Panel title="Department performance" subtitle="Task status by department" action={<TextLink to="/departments">Departments</TextLink>}>
        {chart.length ? <>
          <div className="chart-legend"><span className="legend-good">On track</span><span className="legend-risk">At risk</span><span className="legend-late">Overdue</span></div>
          <div className="chart" role="img" aria-label={chart.map((item) => `${item.Department}: ${item['On track']} on track, ${item['At risk']} at risk, ${item.Overdue} overdue`).join('. ')}>
            <ResponsiveContainer width="100%" height="100%"><BarChart data={chart} barSize={31} margin={{ top: 5, right: 6, bottom: 0, left: -18 }}>
              <CartesianGrid stroke="#e8edf1" vertical={false} />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#5e6b78', fontSize: 12 }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#5e6b78', fontSize: 11 }} />
              <Tooltip cursor={{ fill: '#f2f5f7' }} labelFormatter={(label) => chart.find((item) => item.name === label)?.Department ?? label} />
              <Bar dataKey="On track" stackId="status" fill="#347d69" isAnimationActive={false} />
              <Bar dataKey="At risk" stackId="status" fill="#e3a34f" isAnimationActive={false} />
              <Bar dataKey="Overdue" stackId="status" fill="#bb5550" radius={[3, 3, 0, 0]} isAnimationActive={false} />
            </BarChart></ResponsiveContainer>
          </div>
          <div className="department-summaries">{chart.map((item) => <span key={item.name}><b>{item.name}</b> {item.progress}% avg.</span>)}</div>
        </> : <Empty title="No tasks in this context" />}
      </Panel>
      <Panel title="Upcoming deadlines" subtitle="Incomplete tasks due next" action={<TextLink to="/tasks">All tasks</TextLink>}>
        <div className="activity-list">{due.length ? due.map((task) => <Link className="activity-row" key={task.id} to={`/tasks/${task.id}`}>
          <span className="date-block"><strong>{task.deadline.slice(-2)}</strong><small>{formatDay(task.deadline).split(' ')[0]}</small></span>
          <span className="activity-title"><strong dir="auto">{task.title}</strong><small>{deptName(task.departmentId)} · {userName(task.ownerId)}</small></span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>) : <Empty title="No upcoming deadlines" />}</div>
      </Panel>
    </div>
    <Panel title="Task register" subtitle="Current work and progress" action={<TextLink to="/tasks">View all tasks</TextLink>}>
      {rows.length ? <Table label="Overview task register" columns={['Task', 'Owner', 'Due', 'Progress', 'Status']}>
        {rows.slice(0, 5).map((task) => <tr key={task.id}>
          <td><Link className="record-link" to={`/tasks/${task.id}`} dir="auto">{task.title}</Link><small className="cell-note">{deptName(task.departmentId)} · {recordReference(task.id)}</small></td>
          <td><span className="person"><Avatar name={userName(task.ownerId)} small />{userName(task.ownerId)}</span></td>
          <td>{formatDay(task.deadline)}</td><td><Progress value={task.progress} /></td><td><Badge>{task.status}</Badge></td>
        </tr>)}
      </Table> : <Empty title="No task records">{canStart && <ActionLink to="/meetings?new=1">Upload a meeting transcript</ActionLink>}</Empty>}
    </Panel>
    <div className="dashboard-grid">
      <Panel title="Construction costs" subtitle="Planned versus actual in USD" action={<TextLink to="/budget">Budget</TextLink>}>
        <div className="cost-summary"><div><span>Planned</span><strong>{money(report.planned)}</strong></div><div><span>Actual</span><strong>{money(report.actual)}</strong></div></div>
        {report.planned + report.actual > 0 && <div className="chart chart-small" role="img" aria-label={`Planned ${money(report.planned)}, actual ${money(report.actual)}`}>
          <ResponsiveContainer width="100%" height="100%"><BarChart data={budget} layout="vertical" barSize={21} margin={{ top: 0, left: 8, right: 18, bottom: 0 }}>
            <XAxis type="number" hide /><YAxis type="category" dataKey="name" hide /><Tooltip formatter={(value) => money(Number(value))} />
            <Bar dataKey="Planned" fill="#244762" radius={[0, 4, 4, 0]} isAnimationActive={false} />
            <Bar dataKey="Actual" fill="#d98543" radius={[0, 4, 4, 0]} isAnimationActive={false} />
          </BarChart></ResponsiveContainer>
        </div>}
      </Panel>
      <Panel title="Site resources" subtitle={`${report.workers} workers across ${report.assignments} assignments`} action={<TextLink to="/workers">Worker register</TextLink>}>
        {report.materials.length ? <Table label="Material totals" columns={['Material', 'Delivered', 'Used']}>{report.materials.map((item) => <tr key={`${item.name}-${item.unit}`}>
          <td>{item.name}</td><td>{item.quantities.Delivered} {item.unit}</td><td>{item.quantities.Used} {item.unit}</td>
        </tr>)}</Table> : <Empty title="No materials recorded" />}
      </Panel>
    </div>
    <div className="dashboard-grid">
      <Panel title="Recent meetings" action={<TextLink to="/meetings">Meeting log</TextLink>}>
        <div className="activity-list">{recentMeetings.length ? recentMeetings.map((meeting) => <Link className="activity-row" key={meeting.id} to={`/meetings/${meeting.id}`}>
          <span className="metric-icon icon-blue"><CalendarDays size={17} /></span><span className="activity-title"><strong>{meeting.title}</strong><small>{deptName(meeting.departmentId)} · {formatDay(meeting.date)}</small></span><ArrowRight size={15} />
        </Link>) : <Empty title="No meetings in this context" />}</div>
      </Panel>
      <Panel title="Report approvals" action={<TextLink to="/reports">Reports</TextLink>}>
        <div className="report-summary">{(['Draft', 'In review', 'Returned', 'Approved'] as const).map((status) => <div key={status}><Badge>{status}</Badge><strong>{scopeData.reports.filter((item) => item.status === status).length}</strong></div>)}</div>
      </Panel>
    </div>
  </>
}
