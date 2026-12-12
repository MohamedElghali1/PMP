import type { Context, Department, Project, Report, Scope, Task, User } from './model'

const matches = (a: Scope, b: Scope) => a.projectId === b.projectId && a.departmentId === b.departmentId
const belongs = (user: User, project: Project) => user.companyIds.includes(project.companyId)

export function canOpenProject(user: User, project: Project) {
  return belongs(user, project) && (user.role === 'administrator' || user.projectIds.includes(project.id)
    || [...user.memberships, ...user.grants].some((scope) => scope.projectId === project.id))
}

export function canSeeScope(user: User, scope: Scope, projects: Project[]) {
  const project = projects.find((item) => item.id === scope.projectId)
  if (!project || !project.departmentIds.includes(scope.departmentId) || !canOpenProject(user, project)) return false
  return ['administrator', 'manager', 'viewer'].includes(user.role)
    || [...user.memberships, ...user.grants].some((item) => matches(item, scope))
}

export function canWorkIn(user: User, scope: Scope, projects: Project[]) {
  return user.role !== 'viewer' && canSeeScope(user, scope, projects)
    && (['administrator', 'manager'].includes(user.role) || user.memberships.some((item) => matches(item, scope)))
}

export function canAssign(user: User, scope: Scope, projects: Project[]) {
  return user.role !== 'member' && canWorkIn(user, scope, projects)
}

export function canUpdateTask(user: User, task: Task, projects: Project[]) {
  return canWorkIn(user, task, projects) && (user.role !== 'member' || task.ownerId === user.id)
}

export function canReviewReport(user: User, scope: Scope, projects: Project[]) {
  return user.role === 'head' && canWorkIn(user, scope, projects)
}

export function canSeeReport(user: User, report: Report, projects: Project[]) {
  if (!canSeeScope(user, report, projects)) return false
  if (user.role === 'manager') return report.status === 'Approved' && report.recipientId === user.id
  if (user.role === 'viewer') return report.status === 'Approved'
  return true
}

export function canEditReport(user: User, report: Report, projects: Project[]) {
  if (!canWorkIn(user, report, projects) || report.status === 'Approved') return false
  return canReviewReport(user, report, projects)
    || (report.authorId === user.id && report.status !== 'In review')
}

export function isOwnerInScope(user: User, scope: Scope, projects: Project[]) {
  return canWorkIn(user, scope, projects)
    && (user.role === 'head' || user.role === 'member')
}

export function effectiveContext(user: User, preferred: Context, projects: Project[], departments: Department[]): Context {
  const companyId = user.companyIds.includes(preferred.companyId) ? preferred.companyId : user.companyIds[0] ?? ''
  const allowed = projects.filter((project) => project.companyId === companyId && canOpenProject(user, project))
  if (preferred.projectId === 'all' && ['administrator', 'manager', 'viewer'].includes(user.role)) {
    return { companyId, projectId: 'all', departmentId: 'all' }
  }
  const project = allowed.find((item) => item.id === preferred.projectId) ?? allowed[0]
  if (!project) return { companyId, projectId: '', departmentId: 'all' }
  const dept = departments.find((item) => item.id === preferred.departmentId)
  const departmentId = dept && canSeeScope(user, { projectId: project.id, departmentId: dept.id }, projects) ? dept.id : 'all'
  return { companyId, projectId: project.id, departmentId }
}

export function contextIncludes(scope: Scope, context: Context, projects: Project[]) {
  const project = projects.find((item) => item.id === scope.projectId)
  return project?.companyId === context.companyId
    && (context.projectId === 'all' || scope.projectId === context.projectId)
    && (context.departmentId === 'all' || scope.departmentId === context.departmentId)
}
