import { priorities, materialKinds, roles } from '../domain/model'
import type { Data, Meeting, Proposal, Report, Scope, Task, TaskDraft, User } from '../domain/model'
import {
  canAssign, canEditReport, canOpenProject, canReviewReport, canSeeReport, canSeeScope, canUpdateTask, canWorkIn, isOwnerInScope,
} from '../domain/permissions'
import { dateKey, dayNumber, isArabic, summarize, taskProgress, transcriptError, workerConflicts } from '../domain/rules'
import { cost, day, email, projectFields, quantity, required } from '../domain/validation'
import type { CMTSService, Workspace } from './contracts'
import { ruleBasedExtractor } from '../domain/extraction'
import type { TaskExtractor } from '../domain/extraction'
import { passwordDigest } from './auth'
import { newId as id, ServiceError } from './storage'
import type { Records, Storage } from './storage'

const matches = (a: Scope, b: Scope) => a.projectId === b.projectId && a.departmentId === b.departmentId
const addUnique = (scopes: Scope[], next: Scope) => scopes.some((scope) => matches(scope, next)) ? scopes : [...scopes, next]

function ensure(condition: unknown, message: string, status = 400): asserts condition {
  if (!condition) throw new ServiceError(message, status)
}

function lookup<T extends { id: string }>(items: T[], key: string, name: string): T {
  const item = items.find((value) => value.id === key)
  ensure(item, `${name} is unavailable.`, 404)
  return item
}

function valid<T>(result: { success: true; data: T } | { success: false; error: { issues: { message: string }[] } }) {
  if (!result.success) throw new Error(result.error.issues[0]?.message ?? 'Check the form and try again.')
  return result.data
}

const clean = (value: string, length = 160) => valid(required.max(length).safeParse(value))
const checkedDay = (value: string) => valid(day.safeParse(value))

export function createWorkspaceService(
  store: Storage,
  { today = dateKey, extractor = ruleBasedExtractor, authorize = () => {} }:
    { today?: () => string; extractor?: TaskExtractor; authorize?: (records: Records, actorId: string) => void } = {},
): CMTSService {
  function change<T>(actorId: string, mutate: (draft: Records, actor: User) => T) {
    return store.change((draft) => {
      authorize(draft, actorId)
      return mutate(draft, lookup(draft.users, actorId, 'Account'))
    })
  }
  function admin(actor: User, companyId: string) {
    ensure(actor.role === 'administrator' && actor.companyIds.includes(companyId), 'Company administration is required.', 403)
  }
  function work(actor: User, scope: Scope, store: Data) {
    ensure(canWorkIn(actor, scope, store.projects), 'You have no write access to this department.', 403)
  }
  function taskLink(store: Data, scope: Scope, taskId: string) {
    const task = lookup(store.tasks, taskId, 'Task')
    ensure(matches(task, scope), 'Select a task from this project and department.')
    return task
  }
  function taskFields(store: Data, scope: Scope, input: TaskDraft, assignedOn: string) {
    if (input.ownerId) ensure(isOwnerInScope(lookup(store.users, input.ownerId, 'Owner'), scope, store.projects), 'Select an owner assigned to this department.')
    ensure(priorities.includes(input.priority), 'Select a priority.')
    const deadline = checkedDay(input.deadline)
    ensure(deadline >= assignedOn, 'The deadline must be on or after assignment.')
    return { title: clean(input.title), ownerId: input.ownerId, departmentId: scope.departmentId, deadline, priority: input.priority, source: input.source }
  }
  function reviewMeeting(actor: User, store: Data, meetingId: string) {
    const meeting = lookup(store.meetings, meetingId, 'Meeting')
    work(actor, meeting, store)
    ensure(meeting.extraction === 'review', 'This meeting has no open proposal review.')
    return meeting
  }

  return {
    async workspace(actorId): Promise<Workspace> {
      const data = await store.read()
      authorize(data, actorId)
      const actor = lookup(data.users, actorId, 'Account')
      const companies = data.companies.filter((company) => actor.companyIds.includes(company.id))
      const visible = (scope: Scope) => canSeeScope(actor, scope, data.projects)
      const projects = data.projects.filter((project) => canOpenProject(actor, project)).map((project) => ({
        ...project, departmentIds: project.departmentIds.filter((departmentId) => visible({ projectId: project.id, departmentId })),
      }))
      const departmentIds = new Set(projects.flatMap((project) => project.departmentIds.filter((departmentId) => visible({ projectId: project.id, departmentId }))))
      const departments = data.departments.filter((department) => departmentIds.has(department.id)
        || (actor.role === 'administrator' && actor.companyIds.includes(department.companyId)))
      const users = data.users.filter((user) => user.id === actor.id || (user.companyIds.some((companyId) => actor.companyIds.includes(companyId))
        && (actor.role === 'administrator' || user.memberships.some(visible) || projects.some((project) => project.managerId === user.id))))
      const visibleUsers = actor.role === 'administrator' ? users : users.map((user) => user.id === actor.id ? user : ({
        ...user, companyIds: user.companyIds.filter((item) => actor.companyIds.includes(item)),
        projectIds: user.projectIds.filter((item) => projects.some((project) => project.id === item)),
        memberships: user.memberships.filter(visible), grants: user.grants.filter(visible),
      }))
      const meetings = data.meetings.filter(visible)
      const tasks = data.tasks.filter(visible)
      const assignments = data.assignments.filter(visible)
      return structuredClone({
        actor, companies, projects, departments, users: visibleUsers, meetings, tasks, assignments,
        progress: Object.fromEntries(tasks.map((task) => [task.id, taskProgress(task, data.tasks)])),
        parentTaskIds: tasks.filter((task) => data.tasks.some((item) => item.parentId === task.id)).map((task) => task.id),
        confirmableMeetingIds: meetings.filter((meeting) => meeting.extraction === 'review'
          && canWorkIn(actor, meeting, data.projects)
          && data.proposals.filter((proposal) => proposal.meetingId === meeting.id)
            .every((proposal) => !proposal.departmentId || canWorkIn(actor, { projectId: meeting.projectId, departmentId: proposal.departmentId }, data.projects))).map((meeting) => meeting.id),
        assignmentConflictCounts: Object.fromEntries(assignments.map((entry) => [entry.id, workerConflicts(data.assignments, entry).length])),
        proposals: data.proposals.filter((proposal) => meetings.some((meeting) => meeting.id === proposal.meetingId && canWorkIn(actor, meeting, data.projects))
          && (!proposal.departmentId || visible({ projectId: meetings.find((item) => item.id === proposal.meetingId)!.projectId, departmentId: proposal.departmentId }))),
        materials: data.materials.filter(visible),
        workers: data.workers.filter((worker) => actor.companyIds.includes(worker.companyId) && departmentIds.has(worker.departmentId)),
        budget: data.budget.filter(visible),
        reports: data.reports.filter((report) => canSeeReport(actor, report, data.projects)),
      })
    },

    async saveProject(actorId, input) {
      return change(actorId, (draft, actor) => {
        admin(actor, input.companyId)
        const fields = valid(projectFields.safeParse(input))
        const manager = lookup(draft.users, fields.managerId, 'Project manager')
        ensure(manager.role === 'manager' && manager.companyIds.includes(input.companyId), 'Select a project manager from this company.')
        const departmentIds = [...new Set(fields.departmentIds)]
        ensure(departmentIds.every((key) => draft.departments.some((department) => department.id === key && department.companyId === input.companyId)), 'Select departments from this company.')
        const previous = input.id ? lookup(draft.projects, input.id, 'Project') : undefined
        ensure(!previous || previous.companyId === input.companyId, 'Project company cannot be changed.')
        ensure(!draft.projects.some((item) => item.companyId === input.companyId && item.id !== previous?.id && item.code.toLowerCase() === fields.code.toLowerCase()), 'This project code is already used.')
        const project = { ...fields, departmentIds, companyId: input.companyId, id: previous?.id ?? id('PRJ') }
        const removed = previous?.departmentIds.filter((key) => !departmentIds.includes(key)) ?? []
        const retainedRecords = [...draft.tasks, ...draft.meetings, ...draft.reports, ...draft.budget, ...draft.materials, ...draft.assignments]
        ensure(!retainedRecords.some((entry) => entry.projectId === project.id && removed.includes(entry.departmentId)), 'A department with project records cannot be removed.')
        draft.projects = previous ? draft.projects.map((item) => item.id === previous.id ? project : item) : [...draft.projects, project]
        manager.projectIds = [...new Set([...manager.projectIds, project.id])]
        for (const account of draft.users) {
          account.memberships = account.memberships.filter((entry) => entry.projectId !== project.id || !removed.includes(entry.departmentId))
          account.grants = account.grants.filter((entry) => entry.projectId !== project.id || !removed.includes(entry.departmentId))
        }
        for (const [departmentId, accountId] of Object.entries(input.assignees ?? {})) {
          if (!accountId) continue
          ensure(departmentIds.includes(departmentId), 'Select the department before assigning a user.')
          const account = lookup(draft.users, accountId, 'Department user')
          ensure(account.companyIds.includes(input.companyId) && ['head', 'member'].includes(account.role), 'Choose an eligible user from the company.')
          account.memberships = addUnique(account.memberships, { projectId: project.id, departmentId })
        }
        return project.id
      })
    },

    async saveDepartment(actorId, input) {
      return change(actorId, (draft, actor) => {
        admin(actor, input.companyId)
        const previous = input.id ? lookup(draft.departments, input.id, 'Department') : undefined
        ensure(!previous || previous.companyId === input.companyId, 'Department company cannot be changed.')
        const code = clean(input.code, 20)
        ensure(!draft.departments.some((item) => item.companyId === input.companyId && item.id !== previous?.id && item.code.toLowerCase() === code.toLowerCase()), 'This department code is already used.')
        const department = { id: previous?.id ?? id('DEP'), companyId: input.companyId, name: clean(input.name, 100), code, description: clean(input.description, 500) }
        draft.departments = previous ? draft.departments.map((item) => item.id === previous.id ? department : item) : [...draft.departments, department]
        return department.id
      })
    },

    async saveUser(actorId, input) {
      let digest: Awaited<ReturnType<typeof passwordDigest>> | undefined
      if (input.password) {
        const records = await store.read()
        authorize(records, actorId)
        admin(lookup(records.users, actorId, 'Account'), input.companyId)
        digest = await passwordDigest(input.password)
      }
      return change(actorId, (draft, actor) => {
        admin(actor, input.companyId)
        const previous = input.id ? lookup(draft.users, input.id, 'User') : undefined
        ensure(Boolean(previous) || Boolean(digest), 'Set an initial password for the new account.')
        ensure(!previous || previous.companyIds.includes(input.companyId), 'This account is outside the selected company.')
        ensure(roles.includes(input.role), 'Select an application role.')
        ensure(!previous || ((previous.id !== actor.id && previous.companyIds.length === 1) || input.role === previous.role), 'This account’s role cannot be changed here.')
        const address = valid(email.safeParse(input.email.trim())).toLowerCase()
        ensure(!draft.users.some((item) => item.id !== previous?.id && item.email.toLowerCase() === address), 'This email is already used.')
        const isSelectedProject = (projectId: string) => draft.projects.some((item) => item.id === projectId && item.companyId === input.companyId)
        const validScope = (entry: Scope) => draft.projects.some((item) => item.id === entry.projectId && item.companyId === input.companyId && item.departmentIds.includes(entry.departmentId))
        ensure(input.projectIds.every(isSelectedProject) && [...input.memberships, ...input.grants].every(validScope), 'Select projects and departments in the selected company.')
        const membership = (input.role === 'member' || input.role === 'head') ? input.memberships : []
        const grant = input.role === 'member' || input.role === 'head' ? input.grants : []
        const projectIds = input.role === 'manager' || input.role === 'viewer' ? input.projectIds : []
        ensure(!previous || !draft.projects.some((item) => item.managerId === previous.id && isSelectedProject(item.id)
          && (input.role !== 'manager' || !projectIds.includes(item.id))), 'Assign another manager to this project before removing the manager’s access.')
        const account = {
          id: previous?.id ?? id('U'), name: clean(input.name, 100), position: clean(input.position, 100), role: input.role, email: address,
          aliases: input.aliases ? [...new Set(input.aliases.map((alias) => clean(alias, 100)))] : previous?.aliases,
          companyIds: previous?.companyIds ?? [input.companyId],
          memberships: [...(previous?.memberships.filter((entry) => !isSelectedProject(entry.projectId)) ?? []), ...new Map(membership.map((entry) => [`${entry.projectId}/${entry.departmentId}`, entry])).values()],
          grants: [...(previous?.grants.filter((entry) => !isSelectedProject(entry.projectId)) ?? []), ...new Map(grant.map((entry) => [`${entry.projectId}/${entry.departmentId}`, entry])).values()],
          projectIds: [...(previous?.projectIds.filter((key) => !isSelectedProject(key)) ?? []), ...new Set(projectIds)],
        }
        draft.users = previous ? draft.users.map((item) => item.id === previous.id ? account : item) : [...draft.users, account]
        if (digest) {
          ensure(!previous || previous.companyIds.length === 1, 'This account’s password cannot be changed here.', 403)
          draft.credentials = [...draft.credentials.filter((entry) => entry.id !== account.id), { id: account.id, ...digest }]
          draft.sessions = draft.sessions.filter((entry) => entry.userId !== account.id)
        }
        return account.id
      })
    },

    async saveMeeting(actorId, input) {
      return change(actorId, (draft, actor) => {
        work(actor, input, draft)
        const error = transcriptError(input.transcript)
        ensure(!error, error ?? 'Invalid transcript.')
        if (input.parentId) taskLink(draft, input, input.parentId)
        const meeting: Meeting = {
          ...input, id: id('M'), title: clean(input.title), date: checkedDay(input.date),
          transcript: input.transcript, language: isArabic(input.transcript) ? 'ar' : 'en',
          authorId: actorId, extraction: 'ready',
        }
        draft.meetings.push(meeting)
        return meeting.id
      })
    },

    async extract(actorId, meetingId) {
      return change(actorId, (draft, actor) => {
        const meeting = lookup(draft.meetings, meetingId, 'Meeting')
        work(actor, meeting, draft)
        ensure(meeting.extraction === 'ready', 'This transcript already has proposals or confirmed tasks.')
        const project = lookup(draft.projects, meeting.projectId, 'Project')
        const departmentIds = meeting.parentId ? [meeting.departmentId] : project.departmentIds
        const departments = draft.departments.filter((item) => departmentIds.includes(item.id)
          && canWorkIn(actor, { projectId: project.id, departmentId: item.id }, draft.projects))
        const owners = draft.users.map((user) => ({
          user, departmentIds: departments.filter((department) => isOwnerInScope(user,
            { projectId: project.id, departmentId: department.id }, draft.projects)).map((department) => department.id),
        })).filter((owner) => owner.departmentIds.length)
        const proposals = extractor.extract(meeting, { departments, owners }).map((proposal) => ({
          ...proposal, id: id('P'), meetingId, edited: false,
        }))
        meeting.extraction = 'review'
        draft.proposals.push(...proposals)
        return proposals.length
      })
    },

    async saveProposal(actorId, meetingId, input, proposalId) {
      return change(actorId, (draft, actor) => {
        const meeting = reviewMeeting(actor, draft, meetingId)
        const previous = proposalId ? lookup(draft.proposals, proposalId, 'Proposal') : undefined
        ensure(!previous || previous.meetingId === meetingId, 'Proposal does not belong to this meeting.')
        const scope = { projectId: meeting.projectId, departmentId: input.departmentId }
        if (previous?.departmentId) work(actor, { projectId: meeting.projectId, departmentId: previous.departmentId }, draft)
        if (scope.departmentId) {
          work(actor, scope, draft)
          if (meeting.parentId) taskLink(draft, scope, meeting.parentId)
        }
        if (input.ownerId && scope.departmentId) ensure(isOwnerInScope(lookup(draft.users, input.ownerId, 'Owner'), scope, draft.projects), 'Select an owner assigned to this department.')
        if (input.priority) ensure(priorities.includes(input.priority), 'Select a priority.')
        const fields = { title: clean(input.title), ownerId: input.ownerId, departmentId: input.departmentId,
          deadline: input.deadline ? checkedDay(input.deadline) : '', priority: input.priority, source: previous?.source }
        const proposal: Proposal = {
          ...fields, id: previous?.id ?? id('P'), origin: previous?.origin ?? 'manual', meetingId,
          edited: !previous || previous.edited || (['title', 'ownerId', 'departmentId', 'deadline', 'priority'] as const)
            .some((key) => previous[key] !== fields[key]),
        }
        draft.proposals = previous ? draft.proposals.map((item) => item.id === previous.id ? proposal : item) : [...draft.proposals, proposal]
        return proposal.id
      })
    },

    async removeProposal(actorId, proposalId) {
      await change(actorId, (draft, actor) => {
        const proposal = lookup(draft.proposals, proposalId, 'Proposal')
        const meeting = reviewMeeting(actor, draft, proposal.meetingId)
        if (proposal.departmentId) work(actor, { projectId: meeting.projectId, departmentId: proposal.departmentId }, draft)
        draft.proposals = draft.proposals.filter((item) => item.id !== proposalId)
      })
    },

    async confirmProposals(actorId, meetingId) {
      return change(actorId, (draft, actor) => {
        const meeting = reviewMeeting(actor, draft, meetingId)
        const proposals = draft.proposals.filter((item) => item.meetingId === meetingId)
        ensure(proposals.length, 'Add or retain at least one proposal before confirming.')
        const ids = proposals.map((proposal) => {
          const scope = { projectId: meeting.projectId, departmentId: proposal.departmentId }
          ensure(proposal.departmentId && proposal.deadline && proposal.priority, 'Set a department, deadline and priority on every proposal before confirming.')
          work(actor, scope, draft)
          if (meeting.parentId) taskLink(draft, scope, meeting.parentId)
          const task: Task = {
            ...taskFields(draft, scope, { ...proposal, priority: proposal.priority }, meeting.date), ...scope, id: id('T'),
            progress: 0, assignedOn: meeting.date, meetingId, parentId: meeting.parentId,
            confirmed: true, edited: proposal.edited, origin: proposal.origin, confirmedBy: actor.id, confirmedAt: new Date().toISOString(),
          }
          draft.tasks.push(task)
          return task.id
        })
        meeting.extraction = 'confirmed'
        draft.proposals = draft.proposals.filter((item) => item.meetingId !== meetingId)
        return ids
      })
    },

    async createTask(actorId, input) {
      return change(actorId, (draft, actor) => {
        const scope = { projectId: input.projectId, departmentId: input.departmentId }
        ensure(canAssign(actor, scope, draft.projects), 'You cannot assign tasks in this department.', 403)
        if (input.parentId) taskLink(draft, scope, input.parentId)
        const task: Task = {
          ...taskFields(draft, scope, { ...input, source: undefined }, today()), ...scope,
          id: id('T'), progress: 0, assignedOn: today(), parentId: input.parentId, confirmed: true, edited: false,
        }
        draft.tasks.push(task)
        return task.id
      })
    },

    async updateTask(actorId, taskId, input) {
      await change(actorId, (draft, actor) => {
        const task = lookup(draft.tasks, taskId, 'Task')
        ensure(canUpdateTask(actor, task, draft.projects), 'You cannot update this task.', 403)
        const { progress, ...fields } = input
        if (Object.keys(fields).length) {
          ensure(canAssign(actor, task, draft.projects), 'Only a task assigner can update these fields.', 403)
          Object.assign(task, taskFields(draft, task, { ...task, ...fields }, task.assignedOn))
        }
        if (progress !== undefined) {
          ensure(!draft.tasks.some((item) => item.parentId === task.id), 'Parent progress comes from its sub-tasks.')
          ensure(Number.isFinite(progress) && progress >= 0 && progress <= 100, 'Progress must be between 0 and 100.')
          task.progress = progress
          task.completedOn = progress === 100 ? task.completedOn ?? today() : undefined
        }
      })
    },

    async saveMaterial(actorId, input) {
      return change(actorId, (draft, actor) => {
        work(actor, input, draft)
        taskLink(draft, input, input.taskId)
        const previous = input.id ? lookup(draft.materials, input.id, 'Material') : undefined
        ensure(!previous || matches(previous, input), 'Material context cannot be changed.')
        const material = { ...input, name: clean(input.name), unit: clean(input.unit, 20), id: previous?.id ?? id('MAT'), transactions: previous?.transactions ?? [] }
        draft.materials = previous ? draft.materials.map((item) => item.id === previous.id ? material : item) : [...draft.materials, material]
        return material.id
      })
    },

    async saveMaterialTransaction(actorId, materialId, input) {
      await change(actorId, (draft, actor) => {
        const material = lookup(draft.materials, materialId, 'Material')
        work(actor, material, draft)
        ensure(materialKinds.includes(input.kind), 'Select a material transaction type.')
        const amount = valid(quantity.safeParse(input.quantity))
        ensure(amount > 0, 'Enter a quantity greater than zero.')
        const previous = input.id ? lookup(material.transactions, input.id, 'Quantity entry') : undefined
        const entry = { ...input, id: previous?.id ?? id('MT'), day: checkedDay(input.day), quantity: amount }
        material.transactions = previous ? material.transactions.map((item) => item.id === previous.id ? entry : item) : [...material.transactions, entry]
      })
    },

    async saveWorker(actorId, input) {
      return change(actorId, (draft, actor) => {
        work(actor, input, draft)
        const project = lookup(draft.projects, input.projectId, 'Project')
        ensure(project.companyId === input.companyId, 'Worker and project must be in the same company.')
        const previous = input.id ? lookup(draft.workers, input.id, 'Worker') : undefined
        ensure(!previous || (previous.companyId === input.companyId && previous.departmentId === input.departmentId), 'Worker company and department cannot be changed here.')
        const worker = { id: previous?.id ?? id('W'), companyId: input.companyId, departmentId: input.departmentId, name: clean(input.name), trade: clean(input.trade) }
        draft.workers = previous ? draft.workers.map((item) => item.id === previous.id ? worker : item) : [...draft.workers, worker]
        return worker.id
      })
    },

    async saveAssignment(actorId, input) {
      return change(actorId, (draft, actor) => {
        work(actor, input, draft)
        taskLink(draft, input, input.taskId)
        const worker = lookup(draft.workers, input.workerId, 'Worker')
        ensure(worker.departmentId === input.departmentId && worker.companyId === lookup(draft.projects, input.projectId, 'Project').companyId, 'Select a worker registered in this department.')
        const start = checkedDay(input.start)
        const end = checkedDay(input.end)
        ensure(end >= start, 'The end date must be on or after the start date.')
        const previous = input.id ? lookup(draft.assignments, input.id, 'Assignment') : undefined
        ensure(!previous || matches(input, previous), 'Assignment context cannot be changed.')
        const assignment = { ...input, id: previous?.id ?? id('WA'), start, end }
        draft.assignments = previous ? draft.assignments.map((item) => item.id === previous.id ? assignment : item) : [...draft.assignments, assignment]
        return assignment.id
      })
    },

    async saveBudget(actorId, input) {
      return change(actorId, (draft, actor) => {
        work(actor, input, draft)
        taskLink(draft, input, input.taskId)
        const previous = input.id ? lookup(draft.budget, input.id, 'Budget line') : undefined
        ensure(!previous || matches(previous, input), 'Budget line context cannot be changed.')
        const record = {
          ...input, title: clean(input.title), id: previous?.id ?? id('B'), day: checkedDay(input.day),
          planned: valid(cost.safeParse(input.planned)), actual: valid(cost.safeParse(input.actual)),
        }
        draft.budget = previous ? draft.budget.map((item) => item.id === previous.id ? record : item) : [...draft.budget, record]
        return record.id
      })
    },

    async generateReport(actorId, input) {
      return change(actorId, (draft, actor) => {
        ensure(input.cadence === 'Daily' || input.cadence === 'Weekly', 'Select a report frequency.')
        ensure(actor.role !== 'manager', 'Project managers receive approved reports.')
        work(actor, input, draft)
        const start = checkedDay(input.start)
        const end = checkedDay(input.end)
        ensure(dayNumber(end) - dayNumber(start) === (input.cadence === 'Daily' ? 0 : 6), 'Select one day for a daily report or seven days for a weekly report.')
        const filter = (item: Scope) => matches(input, item)
        const summary = summarize({
          tasks: draft.tasks.filter(filter), materials: draft.materials.filter(filter),
          assignments: draft.assignments.filter(filter), budget: draft.budget.filter(filter),
        }, today(), { start, end }, Object.fromEntries(draft.tasks.filter(filter).map((task) => [task.id, taskProgress(task, draft.tasks)])))
        const dep = lookup(draft.departments, input.departmentId, 'Department')
        const report: Report = {
          ...input, id: id('REP'), authorId: actorId, createdOn: today(), title: `${input.cadence} site report · ${dep.name}`,
          summary, status: 'Draft', comments: [],
          content: `This ${input.cadence.toLowerCase()} site report covers ${dep.name} from ${start} to ${end}. The workspace records ${summary.total} tasks in scope, including ${summary.atRisk} at risk and ${summary.overdue} overdue. The period includes ${summary.assignments} worker assignments across ${summary.workers} workers. See the source totals below for materials and construction costs.`,
        }
        draft.reports.push(report)
        return report.id
      })
    },

    async editReport(actorId, reportId, content) {
      await change(actorId, (draft, actor) => {
        const report = lookup(draft.reports, reportId, 'Report')
        ensure(canEditReport(actor, report, draft.projects), 'This report is read-only for your role or state.', 403)
        report.content = clean(content, 6000)
      })
    },

    async transitionReport(actorId, reportId, action, comment) {
      await change(actorId, (draft, actor) => {
        const report = lookup(draft.reports, reportId, 'Report')
        if (action === 'submit') {
          ensure(canEditReport(actor, report, draft.projects) && ['Draft', 'Returned'].includes(report.status), 'Only an editable draft or returned report can be submitted.')
          const history = report.history ??= []
          history.push({ action, authorId: actor.id, at: new Date().toISOString() })
          report.status = 'In review'
          return
        }
        ensure(canReviewReport(actor, report, draft.projects) && report.status === 'In review', 'Only the department head can review a submitted report.', 403)
        if (action === 'return') {
          report.comments.push({ text: clean(comment ?? '', 600), authorId: actorId, day: today() })
          report.status = 'Returned'
        } else {
          ensure(action === 'approve', 'Select a valid report action.')
          const project = lookup(draft.projects, report.projectId, 'Project')
          const manager = lookup(draft.users, project.managerId, 'Project manager')
          ensure(manager.role === 'manager' && canOpenProject(manager, project), 'Assign a project manager before approval.')
          report.recipientId = manager.id
          report.status = 'Approved'
        }
        const history = report.history ??= []
        history.push({ action, authorId: actor.id, at: new Date().toISOString(), comment: action === 'return' ? report.comments.at(-1)?.text : undefined })
      })
    },
  }
}
