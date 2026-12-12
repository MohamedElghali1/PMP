import type { Assignment, BudgetLine, Data, Material, Meeting, Proposal, Report, Scope, Task, User } from '../domain/model'
import { dateKey, shiftDay, summarize } from '../domain/rules'

export const englishTranscript = 'The site team met at Harbor Point to review the podium works. Omar will verify the Level 03 rebar inspection checklist before the pour. Maya will confirm the revised concrete delivery window with the batching plant. Layla will update the edge-protection inspection log before the next shift.'
export const arabicTranscript = 'اجتمع فريق الموقع لمتابعة صب البلاطة. هيراجع عمر حصر الحديد للدور التالت قبل الصب. هتأكد مايا ميعاد توريد الخرسانة مع المحطة قبل الشغل. هتحدث ليلى سجل فحص حواجز الأمان قبل الوردية الجاية.'

export const demoIds = ['nadia', 'alex', 'samir', 'omar', 'helen']
const company = 'northstar'
const harbor = 'harbor'
const site = 'site'
const procurement = 'procurement'
const costControl = 'cost'
const safety = 'safety'
const scope = (projectId: string, departmentId: string): Scope => ({ projectId, departmentId })

function user(id: string, name: string, role: User['role'], position: string, extra: Partial<User> = {}): User {
  return {
    id, name, role, position, email: `${id}@northstar.example`,
    companyIds: [company], projectIds: [], memberships: [], grants: [], ...extra,
  }
}

export function createSeed(today = dateKey()): Data {
  const day = (offset: number) => shiftDay(today, offset)
  const departments: Data['departments'] = [
    { id: site, companyId: company, name: 'Site Engineering', code: 'SE', description: 'Site works, inspections and field coordination.' },
    { id: procurement, companyId: company, name: 'Procurement', code: 'PR', description: 'Materials, orders and delivery coordination.' },
    { id: costControl, companyId: company, name: 'Cost Control', code: 'CC', description: 'Construction cost records and trade package budgets.' },
    { id: safety, companyId: company, name: 'Safety & Quality', code: 'SQ', description: 'Site safety checks and quality evidence.' },
    { id: 'atlas-field', companyId: 'atlas', name: 'Field Operations', code: 'FO', description: 'Trade coordination and inspections.' },
  ]
  const projects: Data['projects'] = [
    { id: harbor, companyId: company, name: 'Harbor Point Residences', code: 'HPR-024', location: 'East Harbor District', description: 'Two residential towers and a shared podium, currently in structural works.', departmentIds: [site, procurement, costControl, safety], managerId: 'alex' },
    { id: 'westline', companyId: company, name: 'Westline Transit Hub', code: 'WTH-031', location: 'Westline Exchange', description: 'Civil works and platform fit-out at the new transit interchange.', departmentIds: [site, procurement, costControl, safety], managerId: 'alex' },
    { id: 'cedar', companyId: 'atlas', name: 'Cedar Yard Extension', code: 'CYX-017', location: 'Cedar Industrial Park', description: 'An extension of the logistics yard and loading apron.', departmentIds: ['atlas-field'], managerId: 'jules' },
  ]
  const users = [
    user('nadia', 'Nadia Hassan', 'administrator', 'Company Operations', { companyIds: [company, 'atlas'] }),
    user('alex', 'Alex Morgan', 'manager', 'Project Manager', { projectIds: [harbor, 'westline'] }),
    user('samir', 'Samir Farouk', 'head', 'Site Engineering Lead', { memberships: [scope(harbor, site), scope('westline', site)] }),
    user('omar', 'Omar Selim', 'member', 'Site Engineer', { aliases: ['عمر', 'عمر سليم'], memberships: [scope(harbor, site), scope('westline', site)], grants: [scope(harbor, safety)] }),
    user('helen', 'Helen Shaw', 'viewer', 'Operations Director', { projectIds: [harbor, 'westline'] }),
    user('maya', 'Maya Patel', 'member', 'Procurement Coordinator', { aliases: ['مايا'], memberships: [scope(harbor, procurement), scope('westline', procurement)] }),
    user('karim', 'Karim Nasser', 'member', 'Quantity Surveyor', { memberships: [scope(harbor, costControl)] }),
    user('layla', 'Layla Ahmed', 'member', 'Safety Engineer', { aliases: ['ليلى'], memberships: [scope(harbor, safety)] }),
    user('dina', 'Dina Ibrahim', 'head', 'Procurement Lead', { memberships: [scope(harbor, procurement)] }),
    user('jules', 'Jules Rivera', 'manager', 'Project Manager', { companyIds: ['atlas'], projectIds: ['cedar'], email: 'jules@atlas.example' }),
  ]

  function task(id: string, title: string, departmentId: string, ownerId: string, from: number, until: number, progress: number, extra: Partial<Task> = {}): Task {
    return {
      ...scope(harbor, departmentId), id, title, ownerId, assignedOn: day(from), deadline: day(until),
      progress, priority: 'Medium', confirmed: true, edited: false,
      completedOn: progress === 100 ? day(-1) : undefined, ...extra,
    }
  }

  const tasks: Task[] = [
    task('T-101', 'Level 03 slab readiness', site, 'samir', -6, 2, 0, { priority: 'High', meetingId: 'M-101' }),
    task('T-102', 'Verify rebar inspection checklist', site, 'omar', -6, 2, 35, { priority: 'High', parentId: 'T-101', meetingId: 'M-101', edited: true }),
    task('T-103', 'Check formwork and shoring', site, 'omar', -6, 2, 75, { parentId: 'T-101' }),
    task('T-104', 'Issue crane lift sequence', site, 'samir', -4, -1, 65, { priority: 'High' }),
    task('T-105', 'Confirm concrete delivery window', procurement, 'maya', -2, 2, 70, { priority: 'High', meetingId: 'M-101' }),
    task('T-106', 'Reconcile steel delivery note B-14', procurement, 'maya', -8, -2, 80),
    task('T-107', 'Update edge-protection inspection log', safety, 'layla', -3, 1, 35, { meetingId: 'M-101', priority: 'High' }),
    task('T-108', 'Close scaffold inspection observations', safety, 'layla', -6, 4, 85),
    task('T-109', 'Review podium concrete cost line', costControl, 'karim', -10, 2, 35, { priority: 'High' }),
    task('T-110', 'Reconcile temporary works invoices', costControl, 'karim', -4, 5, 65),
    task('T-111', 'Check drainage invert levels', site, 'omar', -2, 5, 45),
    task('T-112', 'Issue waterproofing inspection record', site, 'samir', -9, 2, 100),
    task('T-201', 'Survey west platform alignment', site, 'omar', -4, 3, 55, { projectId: 'westline' }),
    task('T-202', 'Release cable tray delivery', procurement, 'maya', -5, 1, 30, { projectId: 'westline', priority: 'High' }),
    task('T-301', 'Set out loading apron grid', 'atlas-field', '', -3, 5, 40, { projectId: 'cedar' }),
  ]

  const meetings: Meeting[] = [
    { ...scope(harbor, site), id: 'M-101', title: 'Podium coordination meeting', date: day(0), transcript: englishTranscript, language: 'en', authorId: 'samir', extraction: 'confirmed' },
    { ...scope(harbor, site), id: 'M-102', title: 'Level 03 follow-up', date: day(-1), transcript: arabicTranscript, language: 'ar', authorId: 'samir', parentId: 'T-101', extraction: 'review' },
    { ...scope(harbor, safety), id: 'M-103', title: 'Weekly site safety walk', date: day(-3), transcript: 'Layla will recheck the edge protection at the east stair. The team will review closure evidence at the next walk.', language: 'en', authorId: 'layla', extraction: 'ready' },
    { ...scope('westline', site), id: 'M-201', title: 'West platform survey briefing', date: day(-1), transcript: 'Omar will verify the survey control points before the platform crew mobilizes.', language: 'en', authorId: 'samir', extraction: 'ready' },
  ]
  const proposals: Proposal[] = [{
    id: 'P-102', meetingId: 'M-102', title: 'مراجعة حصر الحديد للدور التالت قبل الصب', source: 'هيراجع عمر حصر الحديد للدور التالت قبل الصب.',
    departmentId: site, ownerId: 'omar', deadline: day(2), priority: 'High', edited: false, origin: 'sample',
  }]

  function material(id: string, name: string, unit: string, taskId: string, amounts: number[]): Material {
    const related = tasks.find((item) => item.id === taskId)!
    const kinds = ['Needed', 'Ordered', 'Delivered', 'Used'] as const
    return {
      ...scope(related.projectId, related.departmentId), id, name, unit, taskId,
      transactions: kinds.flatMap((kind, index) => amounts[index] ? [{
        id: `${id}-${index}`, day: day(-3 + index), kind, quantity: amounts[index], note: kind === 'Delivered' ? 'Verified against site delivery note.' : '',
      }] : []),
    }
  }
  const materials = [
    material('MAT-1', 'Ready-mix concrete', 'm³', 'T-105', [180, 180, 124, 96]),
    material('MAT-2', 'Reinforcement steel', 't', 'T-102', [42, 42, 36, 30]),
    material('MAT-3', 'Edge protection panels', 'pcs', 'T-107', [64, 64, 60, 48]),
    material('MAT-4', 'Plywood formwork sheets', 'pcs', 'T-103', [220, 200, 200, 168]),
    material('MAT-5', 'Cable tray sections', 'm', 'T-202', [340, 280, 0, 0]),
  ]
  const workers: Data['workers'] = [
    { id: 'W-01', companyId: company, name: 'Youssef Adel', trade: 'Steel fixer', departmentId: site },
    { id: 'W-02', companyId: company, name: 'Hassan Fathy', trade: 'Formwork carpenter', departmentId: site },
    { id: 'W-03', companyId: company, name: 'Rami Saad', trade: 'Rigging supervisor', departmentId: site },
    { id: 'W-04', companyId: company, name: 'Salma Nabil', trade: 'Safety inspector', departmentId: safety },
    { id: 'W-05', companyId: company, name: 'Priya Mehta', trade: 'Storekeeper', departmentId: procurement },
  ]
  const assignments: Assignment[] = [
    { ...scope(harbor, site), id: 'WA-1', workerId: 'W-01', taskId: 'T-102', start: day(-1), end: day(2) },
    { ...scope(harbor, site), id: 'WA-2', workerId: 'W-01', taskId: 'T-103', start: day(2), end: day(3) },
    { ...scope(harbor, site), id: 'WA-3', workerId: 'W-02', taskId: 'T-103', start: day(0), end: day(2) },
    { ...scope(harbor, site), id: 'WA-4', workerId: 'W-03', taskId: 'T-104', start: day(-4), end: day(-1) },
    { ...scope(harbor, safety), id: 'WA-5', workerId: 'W-04', taskId: 'T-107', start: day(0), end: day(1) },
    { ...scope(harbor, procurement), id: 'WA-6', workerId: 'W-05', taskId: 'T-105', start: day(1), end: day(2) },
    { ...scope('westline', procurement), id: 'WA-7', workerId: 'W-05', taskId: 'T-202', start: day(3), end: day(4) },
  ]
  const budget: BudgetLine[] = [
    { ...scope(harbor, site), id: 'B-01', title: 'Podium formwork and shoring', taskId: 'T-103', day: day(-2), planned: 42000, actual: 36800 },
    { ...scope(harbor, procurement), id: 'B-02', title: 'Level 03 concrete supply', taskId: 'T-105', day: day(-1), planned: 31500, actual: 35280 },
    { ...scope(harbor, safety), id: 'B-03', title: 'Temporary edge protection', taskId: 'T-107', day: day(0), planned: 14500, actual: 11950 },
    { ...scope(harbor, costControl), id: 'B-04', title: 'Trade package reconciliation', taskId: 'T-110', day: day(-3), planned: 27500, actual: 24150 },
    { ...scope('westline', procurement), id: 'B-05', title: 'Platform electrical containment', taskId: 'T-202', day: day(-2), planned: 26800, actual: 17400 },
  ]
  function report(id: string, departmentId: string, title: string, status: Report['status'], authorId: string, note: string): Report {
    const period = { start: day(-6), end: today }
    const filter = (item: Scope) => item.projectId === harbor && item.departmentId === departmentId
    return {
      ...scope(harbor, departmentId), ...period, id, title, status, authorId, createdOn: day(-1),
      cadence: 'Weekly', content: note, recipientId: status === 'Approved' ? 'alex' : undefined,
      comments: status === 'Returned' ? [{ text: 'Include a short note on the concrete delivery window.', authorId: 'dina', day: day(0) }] : [],
      summary: summarize({ tasks: tasks.filter(filter), materials: materials.filter(filter), assignments: assignments.filter(filter), budget: budget.filter(filter) }, today, period),
    }
  }
  return {
    companies: [
      { id: company, name: 'Northstar Construction', location: 'East Harbor', description: 'Commercial and civil construction across active urban projects.' },
      { id: 'atlas', name: 'Atlas Civil Works', location: 'Cedar Industrial Park', description: 'Industrial site and civil works delivery.' },
    ],
    departments, projects, users, tasks, meetings, proposals, materials, workers, assignments, budget,
    reports: [
      report('REP-1', site, 'Structural works update', 'Approved', 'samir', 'Level 03 readiness remains the next site checkpoint. Review the rebar and formwork activities before the pour.'),
      report('REP-2', site, 'Podium readiness handover', 'In review', 'omar', 'Check outstanding reinforcement evidence before closing the podium readiness task.'),
      report('REP-3', procurement, 'Material deliveries and call-offs', 'Returned', 'maya', 'Delivery notes reflect the current concrete and steel call-offs.'),
      report('REP-4', safety, 'Safety walk follow-up', 'Draft', 'layla', 'Review edge-protection observations and check closure evidence at the next walk.'),
    ],
  }
}
