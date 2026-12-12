import type { LoginInput, RegisterInput } from './auth'
import type {
  Assignment, BudgetLine, Data, Department, Material, MaterialTransaction, Meeting, Period, Project, ProposalInput, Report, Scope, TaskDraft, User,
} from '../domain/model'

export interface Workspace extends Data {
  actor: User
  progress: Record<string, number>
  parentTaskIds: string[]
  confirmableMeetingIds: string[]
  assignmentConflictCounts: Record<string, number>
}
export type ProjectInput = Omit<Project, 'id'> & { id?: string; assignees?: Record<string, string> }
export type DepartmentInput = Omit<Department, 'id'> & { id?: string }
export type UserInput = Omit<User, 'id' | 'companyIds'> & { id?: string; companyId: string; password?: string }
export type MeetingInput = Omit<Meeting, 'id' | 'authorId' | 'extraction' | 'language'>
export type TaskInput = TaskDraft & { projectId: string; parentId?: string }
export type MaterialInput = Omit<Material, 'id' | 'transactions'> & { id?: string }
export type BudgetInput = Omit<BudgetLine, 'id'> & { id?: string }
export type AssignmentInput = Omit<Assignment, 'id'> & { id?: string }
export type WorkerInput = Omit<Data['workers'][number], 'id'> & { id?: string; projectId: string }
export type ReportInput = Scope & Period & { cadence: Report['cadence'] }
export type ReportAction = 'submit' | 'approve' | 'return'

export interface AppServices {
  cmts: CMTSService
  auth: {
    listAccounts(): Promise<Pick<User, 'id' | 'name' | 'role' | 'position' | 'email'>[]>
    register(input: RegisterInput): Promise<void>
    signIn(input: LoginInput): Promise<string>
    signOut(): Promise<void>
    session(): Promise<string | null>
    reset?(): Promise<void>
  }
  demoPassword?: string
}

export interface CMTSService {
  workspace(actorId: string): Promise<Workspace>
  saveProject(actorId: string, input: ProjectInput): Promise<string>
  saveDepartment(actorId: string, input: DepartmentInput): Promise<string>
  saveUser(actorId: string, input: UserInput): Promise<string>
  saveMeeting(actorId: string, input: MeetingInput): Promise<string>
  extract(actorId: string, meetingId: string): Promise<number>
  saveProposal(actorId: string, meetingId: string, input: ProposalInput, proposalId?: string): Promise<string>
  removeProposal(actorId: string, proposalId: string): Promise<void>
  confirmProposals(actorId: string, meetingId: string): Promise<string[]>
  createTask(actorId: string, input: TaskInput): Promise<string>
  updateTask(actorId: string, taskId: string, input: Partial<Pick<TaskDraft, 'title' | 'ownerId' | 'deadline' | 'priority'>> & { progress?: number }): Promise<void>
  saveMaterial(actorId: string, input: MaterialInput): Promise<string>
  saveMaterialTransaction(actorId: string, materialId: string, input: Omit<MaterialTransaction, 'id'> & { id?: string }): Promise<void>
  saveWorker(actorId: string, input: WorkerInput): Promise<string>
  saveAssignment(actorId: string, input: AssignmentInput): Promise<string>
  saveBudget(actorId: string, input: BudgetInput): Promise<string>
  generateReport(actorId: string, input: ReportInput): Promise<string>
  editReport(actorId: string, reportId: string, content: string): Promise<void>
  transitionReport(actorId: string, reportId: string, action: ReportAction, comment?: string): Promise<void>
}
