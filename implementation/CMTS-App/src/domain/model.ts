export const roles = ['administrator', 'manager', 'head', 'member', 'viewer'] as const
export type Role = typeof roles[number]
export const roleLabel: Record<Role, string> = {
  administrator: 'Company Administrator', manager: 'Project Manager',
  head: 'Department Head', member: 'Member', viewer: 'Viewer',
}

export const priorities = ['High', 'Medium', 'Low'] as const
export type Priority = typeof priorities[number]
export type TaskStatus = 'On track' | 'At risk' | 'Overdue'

export interface Company { id: string; name: string; location: string; description: string }
export interface Department { id: string; companyId: string; name: string; code: string; description: string }
export interface Project {
  id: string; companyId: string; name: string; code: string; location: string; description: string
  departmentIds: string[]; managerId: string
}
export interface Scope { projectId: string; departmentId: string }
export interface Context { companyId: string; projectId: string; departmentId: string }
export interface User {
  id: string; name: string; email: string; role: Role; position: string; companyIds: string[]
  projectIds: string[]; memberships: Scope[]; grants: Scope[]; aliases?: string[]
}
export interface Meeting extends Scope {
  id: string; title: string; date: string; transcript: string; language: 'en' | 'ar'; authorId: string
  parentId?: string; extraction: 'ready' | 'review' | 'confirmed'
}
export interface TaskDraft {
  title: string; ownerId: string; departmentId: string; deadline: string; priority: Priority
  source?: string
}
export type ProposalInput = Omit<TaskDraft, 'priority'> & { priority: Priority | '' }
export interface Proposal extends ProposalInput {
  id: string; meetingId: string; origin: 'rules' | 'manual' | 'sample'; edited: boolean
}
export interface Task extends TaskDraft, Scope {
  id: string; progress: number; assignedOn: string; completedOn?: string
  parentId?: string; meetingId?: string; confirmed: boolean; edited: boolean
  origin?: Proposal['origin']; confirmedBy?: string; confirmedAt?: string
}
export type MaterialKind = 'Needed' | 'Ordered' | 'Delivered' | 'Used'
export const materialKinds: MaterialKind[] = ['Needed', 'Ordered', 'Delivered', 'Used']
export interface MaterialTransaction { id: string; day: string; kind: MaterialKind; quantity: number; note: string }
export interface Material extends Scope { id: string; name: string; unit: string; taskId: string; transactions: MaterialTransaction[] }
export interface Worker { id: string; companyId: string; name: string; trade: string; departmentId: string }
export interface Assignment extends Scope { id: string; workerId: string; taskId: string; start: string; end: string }
export interface BudgetLine extends Scope {
  id: string; title: string; taskId: string; day: string; planned: number; actual: number
}
export type ReportStatus = 'Draft' | 'In review' | 'Returned' | 'Approved'
export interface Period { start: string; end: string }
export interface MaterialTotal { name: string; unit: string; quantities: Record<MaterialKind, number> }
export interface Summary {
  total: number; onTrack: number; atRisk: number; overdue: number; progress: number
  materials: MaterialTotal[]; workers: number; assignments: number; planned: number; actual: number
}
export interface Report extends Scope, Period {
  id: string; title: string; cadence: 'Daily' | 'Weekly'; status: ReportStatus; content: string
  summary: Summary; authorId: string; createdOn: string; recipientId?: string
  history?: { action: 'submit' | 'approve' | 'return'; authorId: string; at: string; comment?: string }[]
  comments: { text: string; authorId: string; day: string }[]
}
export interface Data {
  companies: Company[]; projects: Project[]; departments: Department[]; users: User[]
  meetings: Meeting[]; proposals: Proposal[]; tasks: Task[]; materials: Material[]
  workers: Worker[]; assignments: Assignment[]; budget: BudgetLine[]; reports: Report[]
}
