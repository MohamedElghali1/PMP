import type { Department, Meeting, Priority, Proposal, User } from './model'
import { dayNumber, shiftDay } from './rules'

export interface ExtractionContext {
  departments: Department[]
  owners: { user: User; departmentIds: string[] }[]
}
export interface TaskExtractor {
  extract(meeting: Meeting, context: ExtractionContext): Omit<Proposal, 'id' | 'meetingId' | 'edited'>[]
}

export function normalize(text: string) {
  return text.normalize('NFKC').toLowerCase()
    .replace(/\u0640|[\u064B-\u065F]|\u0670/gu, '').replace(/[أإآٱ]/gu, 'ا').replace(/ى/gu, 'ي')
    .replace(/[٠-٩]/gu, (digit) => String(digit.charCodeAt(0) - 0x660))
    .replace(/[۰-۹]/gu, (digit) => String(digit.charCodeAt(0) - 0x6f0))
    .replace(/\s+/gu, ' ').trim()
}

function sentences(transcript: string) {
  // Keep punctuation and internal spacing verbatim. Numeric separators and common title abbreviations stay inside a sentence.
  const boundary = /[!?؟]+|\.(?!\d)|\r?\n/gu
  const result: string[] = []
  let start = 0
  for (const match of transcript.matchAll(boundary)) {
    const end = match.index + match[0].length
    if (match[0] === '.' && /\b(?:mr|mrs|ms|dr|eng|no|st)\.$/iu.test(transcript.slice(Math.max(start, end - 8), end))) continue
    const source = transcript.slice(start, end).trim()
    if (source) result.push(source)
    start = end
  }
  if (transcript.slice(start).trim()) result.push(transcript.slice(start).trim())
  return result
}

const englishVerb = /^(?:(?:verify|review|confirm|inspect|issue|update|submit|deliver|order|check|install|prepare|send|schedule|arrange|complete|record|photograph|document|capture|measure|finish|approve|resolve|close|recheck|release|reconcile|survey|test|replace|repair|coordinate|obtain|notify|assign|remove|clean|pour|book|request|track|draft|provide|collect|set out|follow up|pick up|hand over|mark out)\b)/u
const arabicVerb = /^(?:[ووف]?(?:ه[ايبتن]|ح[ايبتن])(?:راجع|اكد|سلم|حدث|فحص|قدم|جهز|بعت|وصل|طلب|ركب|قيس|سجل|صور|وثق|خلص|نهي|شيك|عمل|حدد|عدل|صدر|تابع|قفل|شتري|صب|نظف|صلح|نسق|ختبر|عتمد|رفع)|(?:يراجع|تراجع|راجع|تاكيد|تحديث|تسليم|توريد|فحص|تجهيز|يركب|يقدم|يجهز|يتاكد|يتابع|يعمل|يخلص|يسلم|يحدث|يطلب|يحدد|يصلح|يصب|يبعت|يصور|تصور|صور|يوثق|نوثق|نصور|نراجع|نفحص|نجهز|نبعت|نسلم))(?!\p{L})/u
const negative = /\b(?:will not|won['’]t|must not|shall not|do not|don['’]t|no need|not required|not going to|cancelled|canceled|maybe|might|already|if needed)\b|(?:^|\s)(?:مش|مافيش|مفيش|لن|لا داعي|غير مطلوب|تم|خلصنا|اتلغ[يت]|ممكن)(?:\s|$)/iu
const englishLead = /\b(?:will|shall|must|needs? to|is to|assigned to|please|action\s*:|to)\s+/iu
const bullet = /^(?:[-•*]\s+|\d+[.)]\s+)/u
const arabicLead = /(?:^|\s)(?:لازم|مطلوب|يجب(?: ان)?|برجاء)\s+/u

function action(clause: string, context: ExtractionContext) {
  const text = normalize(clause).replace(bullet, '')
  if (negative.test(text)) return false
  const generic = /^(?:(?:please|action\s*:)\s+)?(?:review|discuss|check|follow up on)\s+(?:(?:the|overall|project|general)\s+)*(?:progress|status|updates?)(?:\s+(?:at|in|during)\s+(?:the\s+)?next\s+meeting)?[.!]?$/u
  const arabicGeneric = /^(?:مراجعة|مناقشة|راجع|نراجع)\s+(?:تقدم العمل|التقدم|الموقف العام)(?:\s+(?:في\s+)?(?:الاجتماع|اجتماع)\s+(?:الجاي|القادم))?[.!؟]?$/u
  if (generic.test(text) || arabicGeneric.test(text)) return false
  if (englishVerb.test(text) || arabicVerb.test(text)) return true
  const lead = englishLead.exec(text)
  if (lead && (!/^to\s/u.test(lead[0]) || proposedOwner(text, context))
    && englishVerb.test(text.slice(lead.index + lead[0].length))) return true
  const assignment = /^[\p{L}][\p{L} .'’-]{1,60}:\s+(.+)$/u.exec(text)
  if (assignment && englishVerb.test(assignment[1])) return true
  const arabic = arabicLead.exec(text)
  return Boolean(arabic && text.slice(arabic.index + arabic[0].length).split(' ').slice(0, 4).some((word) => arabicVerb.test(word)))
}

const weekdays = [
  'sunday|الاحد|الحد', 'monday|الاثنين|الاتنين', 'tuesday|الثلاثاء|التلات',
  'wednesday|الاربعاء|الاربع', 'thursday|الخميس', 'friday|الجمعة', 'saturday|السبت',
]
const months = [
  'january|jan|يناير', 'february|feb|فبراير', 'march|mar|مارس', 'april|apr|ابريل', 'may|مايو',
  'june|jun|يونيو|يونيه', 'july|jul|يوليو|يوليه', 'august|aug|اغسطس', 'september|sep|sept|سبتمبر',
  'october|oct|اكتوبر', 'november|nov|نوفمبر', 'december|dec|ديسمبر',
]
const numberWords = 'one two three four five six seven eight nine ten eleven twelve'.split(' ')

function civilDate(year: string, month: string | number, day: string) {
  const date = [year, String(month).padStart(2, '0'), day.padStart(2, '0')].join('-')
  return Number.isFinite(dayNumber(date)) ? date : ''
}

// Map normalized characters back to the original clause so only the date phrase is removed.
function deadline(wording: string, meetingDate: string) {
  let text = ''
  const offsets: number[] = []
  for (const part of wording.matchAll(/\s+|.\p{M}*/gu)) {
    const value = /^\s/u.test(part[0]) ? ' ' : normalize(part[0])
    text += value
    for (let i = 0; i < value.length; i++) offsets.push(part.index)
  }
  const monthNames = months.join('|')
  const expressions: [string, (match: RegExpExecArray) => string][] = [
    [String.raw`(\d{4})-(\d{2})-(\d{2})`, (m) => civilDate(m[1], m[2], m[3])],
    [String.raw`(\d{1,2})[/-](\d{1,2})[/-](\d{4})`, (m) => civilDate(m[3], m[2], m[1])],
    [String.raw`(?:(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(${monthNames})|(${monthNames})\s+(\d{1,2})(?:st|nd|rd|th)?)(?:[ ,،]+(\d{4}))?`,
      (m) => civilDate(m[5] ?? meetingDate.slice(0, 4), months.findIndex((item) => item.split('|').includes(m[2] ?? m[3])) + 1, m[1] ?? m[4])],
    [String.raw`day after tomorrow|بعد (?:بكرة|بكره)`, () => shiftDay(meetingDate, 2)],
    [String.raw`tomorrow|بكرة|بكره|غدا`, () => shiftDay(meetingDate, 1)],
    [String.raw`today|end of (?:the )?day|النهارده|النهاردة|اليوم`, () => meetingDate],
    [String.raw`(?:in|within|خلال|بعد)\s+(\d{1,2}|${numberWords.join('|')})\s+(days?|weeks?|يوم|ايام|اسبوع|اسابيع)`,
      (m) => shiftDay(meetingDate, (Number(m[1]) || numberWords.indexOf(m[1]) + 1) * (/week|اس/u.test(m[2]) ? 7 : 1))],
    [String.raw`(?:خلال|بعد)\s+(يومين|اسبوعين)`, (m) => shiftDay(meetingDate, m[1] === 'يومين' ? 2 : 14)],
    [String.raw`(?:next\s+)?(${weekdays.join('|')})(?:\s+(?:الجاي|الجاية|القادم|القادمة))?`, (m) => {
      const weekday = weekdays.findIndex((item) => item.split('|').includes(m[1]))
      const offset = (weekday - new Date(`${meetingDate}T00:00:00Z`).getUTCDay() + 7) % 7
      return shiftDay(meetingDate, offset || (/next|الجاي|القادم/u.test(m[0]) ? 7 : 0))
    }],
  ]
  const matches: { start: number; end: number; date: string }[] = []
  for (const [expression, resolve] of expressions) {
    const pattern = new RegExp(String.raw`(?<![\p{L}\p{N}])(?:(?:no later than|due(?: date)?\s*:?|by|before|on|بحلول|في موعد اقصاه|قبل|يوم|بتاريخ|لحد|في)\s+)?(?:${expression})(?![\p{L}\p{N}]|['’]s)`, 'gu')
    for (const match of text.matchAll(pattern)) {
      const end = match.index + match[0].length
      if (/(?:\b(?:from|since|dated)|(?:^|\s)(?:من|بتاع|بتاعة))\s+$/u.test(text.slice(0, match.index))) continue
      if (matches.some((item) => match.index < item.end && end > item.start)) continue
      matches.push({ start: match.index, end, date: resolve(match) })
    }
  }
  const dates = new Set(matches.map((item) => item.date))
  if (dates.size !== 1 || dates.has('')) return { date: '', wording }
  for (const { start, end } of matches.sort((a, b) => b.start - a.start)) {
    wording = wording.slice(0, offsets[start]) + wording.slice(offsets[end] ?? wording.length)
  }
  return {
    date: matches[0].date,
    wording: wording.replace(/(^|[\s,،:–-])(?:[,،:–-]+\s*)+(?=\S|$)/gu, ' ').replace(/\s{2,}/gu, ' ').replace(/^[\s,،:–-]+|[\s,،:–-]+$/gu, ''),
  }
}

function priority(text: string): Priority | '' {
  const levels: [Priority, RegExp][] = [
    ['High', /\b(?:urgent|asap|high[- ]priority|critical[- ]priority|priority\s*[:=-]\s*(?:high|urgent|critical)|as soon as possible|immediately)\b|(?:^|[^\p{L}])(?:عاجل|فورا)(?!\p{L})|(?:ال)?اولوية\s*[:=-]?\s*(?:عالية|مرتفعة)/u],
    ['Medium', /\b(?:(?:medium|normal)[- ]priority|priority\s*[:=-]\s*(?:medium|normal))\b|(?:ال)?اولوية\s*[:=-]?\s*متوسطة/u],
    ['Low', /\b(?:low[- ]priority|priority\s*[:=-]\s*low)\b|(?:ال)?اولوية\s*[:=-]?\s*منخفضة/u],
  ]
  const matches = levels.filter(([, pattern]) => pattern.test(text))
  return matches.length === 1 ? matches[0][0] : ''
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')
const includesName = (text: string, name: string) => new RegExp(`(?:^|[^\\p{L}\\p{N}])${escape(name)}(?=$|[^\\p{L}\\p{N}])`, 'u').test(text)
const aliases = (name: string, extra: string[] = []) => [name, ...extra].map(normalize).filter(Boolean)

function proposedOwner(text: string, context: ExtractionContext) {
  const lead = englishLead.exec(text)
  const assigned = /\b(?:owner|assigned to)\s*:?\s+([^;.!?]+)/u.exec(text)
  const subject = assigned?.[1] ?? (lead ? text.slice(0, lead.index) : text.split(' ').slice(0, 4).join(' '))
  const full = context.owners.filter(({ user }) => aliases(user.name, user.aliases).some((name) => includesName(subject, name)))
  if (full.length) return full.length === 1 ? full[0] : undefined
  const first = context.owners.filter(({ user }) => includesName(subject, normalize(user.name).split(' ')[0]))
  return first.length === 1 ? first[0] : undefined
}

const trades = [
  { group: /procurement|purchasing|توريدات|مشتريات/u, cue: /purchase order|supplier|batching plant|material delivery|delivery window|procure|توريد|مورد|المحطة|امر شراء/u },
  { group: /safety|hse|سلامة|امان/u, cue: /edge protection|edge-protection|ppe|guardrail|safety|scaffold hazard|حواجز الامان|سلامة|طفايات/u },
  { group: /cost|finance|budget|تكاليف|مالية/u, cue: /invoice|budget|valuation|cost estimate|فاتورة|ميزانية|مستخلص/u },
  { group: /site|structural|civil|موقع|انشائي/u, cue: /rebar|reinforcement(?: bars?)?|formwork|shoring|survey|pour|حديد|شدات|مساحة|صب/u },
]

function proposedDepartment(text: string, context: ExtractionContext, owner?: ExtractionContext['owners'][number]) {
  const explicit = context.departments.filter((department) => includesName(text, normalize(department.name))
    || new RegExp(`\\b(?:department|dept)\\s+${escape(normalize(department.code))}\\b`, 'u').test(text))
  if (explicit.length) return explicit.length === 1 ? explicit[0].id : ''
  const inferred = context.departments.filter((department) => trades.some(({ group, cue }) => group.test(normalize(department.name)) && cue.test(text)))
  if (!inferred.length && owner?.departmentIds.length === 1) return owner.departmentIds[0]
  return inferred.length === 1 && (!owner || owner.departmentIds.includes(inferred[0].id)) ? inferred[0].id : ''
}

export const ruleBasedExtractor: TaskExtractor = {
  extract(meeting, context) {
    const proposals: ReturnType<TaskExtractor['extract']> = []
    const seen = new Set<string>()
    for (const source of sentences(meeting.transcript)) {
      const clauses = source.split(/\s*(?:;|؛)\s*|\s+(?:and then|then|وبعد كده|وبعدين)\s+/iu)
      for (const clause of clauses) {
        if (!action(clause, context) || /[?؟]$/u.test(clause)) continue
        const wording = clause.trim().replace(bullet, '').replace(/[.!؟?]+$/u, '')
        const due = deadline(wording, meeting.date)
        const lead = englishLead.exec(due.wording)
        const afterLead = lead ? due.wording.slice(lead.index + lead[0].length) : due.wording
        const title = (englishVerb.test(normalize(afterLead)) ? afterLead.replace(/^\p{L}/u, (letter) => letter.toUpperCase()) : due.wording).slice(0, 160)
        const text = normalize(clause)
        const owner = proposedOwner(text, context)
        const departmentId = proposedDepartment(text, context, owner)
        const ownerId = owner && (!departmentId || owner.departmentIds.includes(departmentId)) ? owner.user.id : ''
        const key = `${text.replace(/[^\p{L}\p{N} ]/gu, '')}|${departmentId}|${due.date}`
        if (seen.has(key)) continue
        seen.add(key)
        proposals.push({ title, source, ownerId, departmentId, deadline: due.date, priority: priority(text), origin: 'rules' })
      }
    }
    return proposals
  },
}
