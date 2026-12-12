import type { Scope } from '../domain/model'
import { canAssign, isOwnerInScope } from '../domain/permissions'
import { useWorkspace } from '../app/workspace'
import { Field } from './ui'

export function useScopeOptions(write = true, assign = false) {
  const { context, state, writable, visible, actor } = useWorkspace()
  const scopeAllowed = (scope: Scope) => assign ? canAssign(actor, scope, state.projects) : write ? writable(scope) : visible(scope)
  const projects = state.projects.filter((project) => project.companyId === context.companyId
    && project.departmentIds.some((departmentId) => scopeAllowed({ projectId: project.id, departmentId })))
  const departments = (projectId: string) => state.departments.filter((dept) => scopeAllowed({ projectId, departmentId: dept.id }))
  const first = projects.find((project) => project.id === context.projectId) ?? projects[0]
  const depts = first ? departments(first.id) : []
  const initial = { projectId: first?.id ?? '', departmentId: depts.find((dept) => dept.id === context.departmentId)?.id ?? depts[0]?.id ?? '' }
  return { projects, departments, initial }
}

export function ScopePicker({ scope, setScope, locked = false, assign = false }: {
  scope: Scope; setScope: (scope: Scope) => void; locked?: boolean; assign?: boolean
}) {
  const { projects, departments } = useScopeOptions(true, assign)
  const { projectName, deptName } = useWorkspace()
  if (locked) return <p className="scope-note">{projectName(scope.projectId)} / {deptName(scope.departmentId)}</p>
  return <div className="form-grid">
    <Field label="Project"><select value={scope.projectId} required onChange={(event) => {
      const projectId = event.target.value
      setScope({ projectId, departmentId: departments(projectId)[0]?.id ?? '' })
    }}><option value="" disabled>Select project</option>{projects.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>
    <Field label="Department"><select required value={scope.departmentId} onChange={(event) => setScope({ ...scope, departmentId: event.target.value })}>
      <option value="" disabled>Select department</option>
      {departments(scope.projectId).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select></Field>
  </div>
}

export function OwnerPicker({ scope, current = '' }: { scope: Scope; current?: string }) {
  const { state } = useWorkspace()
  return <Field label="Owner"><select name="owner" defaultValue={current} key={`${scope.projectId}/${scope.departmentId}`}>
    <option value="">Unassigned</option>
    {state.users.filter((item) => isOwnerInScope(item, scope, state.projects)).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
  </select></Field>
}

export function TaskPicker({ scope, current = '' }: { scope: Scope; current?: string }) {
  const { state } = useWorkspace()
  return <Field label="Linked task"><select name="task" required defaultValue={current} key={`${scope.projectId}/${scope.departmentId}`}>
    <option value="">Select task</option>
    {state.tasks.filter((item) => item.projectId === scope.projectId && item.departmentId === scope.departmentId).map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
  </select></Field>
}
