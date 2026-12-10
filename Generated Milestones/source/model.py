"""Single source of truth for the CMTS plan: activities, CPM, resources, costs.
Time unit inside: hundredths of a working day (int). Cost in cents avoided: costs rounded to 2 decimals."""
from collections import defaultdict

RES = {
    "R1": ("Project manager and analyst", 30.0),
    "R2": ("UX designer and frontend developer", 24.0),
    "R3": ("Backend developer", 28.0),
    "R4": ("AI and integration developer", 28.0),
}
HPD = 8  # working hours per day

# milestone nodes have kind "M"
# pred tuple: (id, type, lag_days, category) ; type in FS SS FF SF ; category M mandatory, D discretionary, E external
ACTS = [
 # id, name, wp, (O,M,P), preds, resources{R:units}, nonlabor
 ("A01","Develop the project charter","1.1",(2,3,4),[],{"R1":1.0},0),
 ("A02","Collect requirements from stakeholders","2.1",(4,5,9),[("SM1","FS",0,"M")],{"R1":1.0,"R2":0.5},0),
 ("A03","Write the scope statement, WBS and WBS dictionary","1.2",(3,4,6),[("A02","FS",0,"M")],{"R1":1.0},0),
 ("A04","Write the requirements document","2.1",(2,3,5),[("A02","FS",0,"M")],{"R2":1.0},0),
 ("SM2","Requirements and scope approved","",None,[("A03","FS",2,"E"),("A04","FS",2,"E")],{},0),
 ("A05","Build the schedule and budget baseline","1.3",(4,5,7),[("A03","FS",0,"M")],{"R1":1.0},0),
 ("A06","Write the quality plan","1.4",(2,3,4),[("A04","FS",0,"M")],{"R2":1.0},0),
 ("A07","Design the user interface","2.2",(6,8,12),[("SM2","FS",0,"M")],{"R2":1.0},0),
 ("A08","Design the architecture, database and access rules","2.3",(5,6,8),[("SM2","FS",0,"M")],{"R3":1.0},0),
 ("SM3","Design complete","",None,[("A07","FS",0,"M"),("A08","FS",0,"M")],{},0),
 ("A09","Set up the development environment","3.1",(2,3,5),[("SM2","FS",0,"D")],{"R4":1.0},145),
 ("A10","Build login and role access","3.2",(5,6,9),[("SM3","FS",0,"M"),("A09","FS",0,"M"),("A05","FS",0,"M"),("A06","FS",0,"M")],{"R3":1.0},0),
 ("A11","Build the company, project and department structure","3.3",(4,5,7),[("A10","FS",0,"M")],{"R3":1.0},0),
 ("SM4","Platform ready","",None,[("A11","FS",0,"M")],{},0),
 ("A12","Build the transcript input page","4.1",(3,4,6),[("SM4","FS",0,"M")],{"R2":1.0},0),
 ("A13","Build the AI task extraction service","4.2",(8,10,16),[("SM3","FS",0,"M"),("A09","FS",0,"M")],{"R4":1.0},120),
 ("A14","Build the task review and edit screen","4.3",(4,5,7),[("A12","FS",0,"M"),("A13","FS",0,"M")],{"R2":1.0},0),
 ("A15","Build task assignment and sub-tasks","5.1",(5,6,8),[("SM4","FS",0,"M"),("A14","FS",0,"M")],{"R3":1.0},0),
 ("A16","Build deadline and progress tracking","5.2",(6,8,12),[("A15","FS",0,"M")],{"R3":1.0},0),
 ("A17","Build the material register","6.1",(3,4,6),[("SM4","FS",0,"M")],{"R4":1.0},0),
 ("A18","Build the worker register and assignment","6.2",(3,4,6),[("SM4","FS",0,"M")],{"R3":1.0},0),
 ("A19","Build budget tracking","6.3",(3,4,6),[("SM4","FS",0,"M"),("A17","FS",0,"D")],{"R4":1.0},0),
 ("A20","Build report draft generation","7.1",(5,6,9),[("A16","FS",0,"M"),("A17","FS",0,"M"),("A18","FS",0,"M"),("A19","FS",0,"M")],{"R4":1.0},0),
 ("A21","Build the review and approval chain","7.2",(4,5,7),[("A20","FS",-2,"D")],{"R3":1.0},0),
 ("A22","Build the dashboard","7.3",(4,5,7),[("A16","FS",0,"M"),("A17","FS",0,"M"),("A18","FS",0,"M"),("A19","FS",0,"M")],{"R2":1.0},0),
 ("SM5","Build complete","",None,[("A20","FS",0,"M"),("A21","FS",0,"M"),("A22","FS",0,"M")],{},0),
 ("A23","Run functional and integration tests","8.1",(5,6,9),[("SM5","FS",0,"M")],{"R3":0.5,"R4":0.5},0),
 ("A24","Run usability and security tests","8.1",(3,4,6),[("SM5","FS",0,"M")],{"R1":0.5,"R2":0.5},50),
 ("A25","Fix defects and retest","8.1",(3,4,8),[("A23","FS",0,"M"),("A24","FS",0,"M")],{"R2":0.5,"R3":0.5,"R4":0.5},0),
 ("A26","Deploy the system to hosting","8.2",(2,3,4),[("A25","FS",0,"M")],{"R3":1.0},0),
 ("SM6","System deployed","",None,[("A26","FS",0,"M")],{},0),
 ("A27","Write the user manual","8.3",(4,6,8),[("A20","SS",0,"D"),("A25","FF",0,"M")],{"R1":1.0},0),
 ("A28","Train site and office users","8.3",(2,3,4),[("SM6","FS",0,"M"),("A27","FS",0,"M")],{"R1":0.5,"R2":0.5},0),
 ("A29","Hand over the system and obtain sponsor acceptance","8.2",(1,2,3),[("A28","FS",0,"M")],{"R1":0.5,"R3":0.5},0),
 ("A30","Prepare the final report and presentation","1.5",(5,6,8),[("A25","FS",0,"M")],{"R1":0.5,"R2":0.5},0),
 ("SM1","Charter approved","",None,[("A01","FS",0,"E")],{},0),
 ("SM7","Project closed","",None,[("A29","FS",0,"M"),("A30","FS",0,"M")],{},0),
]

WP = {
 "1.1":"Project charter","1.2":"Scope baseline","1.3":"Schedule and budget baseline","1.4":"Quality plan","1.5":"Final report and presentation",
 "2.1":"Requirements document","2.2":"User interface design","2.3":"Architecture and database design",
 "3.1":"Development environment","3.2":"Login and roles","3.3":"Company, project and department structure",
 "4.1":"Transcript input page","4.2":"AI task extraction service","4.3":"Task review and edit screen",
 "5.1":"Task assignment and sub-tasks","5.2":"Deadline and progress tracking",
 "6.1":"Material register","6.2":"Worker register and assignment","6.3":"Budget tracking",
 "7.1":"Report draft generation","7.2":"Review and approval chain","7.3":"Dashboard",
 "8.1":"Tested system","8.2":"Deployed system","8.3":"User manual and training",
}
# Level 3 of the WBS: work packages (nouns). Level 2 (WP above) are sub-deliverables.
# Each activity produces a set of work packages. Format: activity -> list of (code, name, description, acceptance)
ACT_WP3 = {
 "A01": [("1.1.1","Charter document","Purpose, objectives, summary milestones and budget.","Signed by the sponsor."),
         ("1.1.2","Stakeholder list","Stakeholders with category, power, interest and strategy.","Reviewed by the sponsor at SM1.")],
 "A02": [("2.1.1","Stakeholder interview notes","Notes from interviews with managers, department heads and site staff.","Each interview is recorded with its date and source."),
         ("2.1.2","Requirements list","Business, stakeholder, functional, non-functional and transition requirements with source and priority.","Every requirement has a source and a priority.")],
 "A03": [("1.2.1","Scope statement","Product scope, deliverables, acceptance criteria, exclusions, assumptions and constraints.","Approved by the sponsor at SM2."),
         ("1.2.2","Work breakdown structure","Three-level breakdown of the project scope.","Every element is a noun and the 100% rule holds."),
         ("1.2.3","WBS dictionary","Description, owner and acceptance criteria for each work package.","Every work package has an entry.")],
 "A04": [("2.1.3","Role and permission rules","What each of the five roles may see and do.","Matches AC1."),
         ("2.1.4","Status and validation rules","The on track, at risk and overdue rule, the roll-up rule and the field checks.","Every rule is testable. The sponsor approves the requirements at SM2.")],
 "A05": [("1.3.1","Activity list and network","Activities, milestones and dependencies drawn as a network.","Every work package is covered by an activity."),
         ("1.3.2","Schedule","Durations, critical path and Gantt chart.","Approved by the sponsor."),
         ("1.3.3","Cost estimate and budget","Resources, cost breakdown, reserves and project budget.","Activity costs add up to the base cost.")],
 "A06": [("1.4.1","Quality objectives and metrics","The standard the deliverables must meet and how it is measured.","Every objective has at least one metric."),
         ("1.4.2","Quality assurance plan","Reviews, coding standard, test planning, change control and audits.","Approved by the sponsor before the build starts."),
         ("1.4.3","Quality control plan","Tests, pass rules and defect severity levels.","Approved by the sponsor before the build starts.")],
 "A07": [("2.2.1","Navigation and user journeys","Menu structure and the main paths of each role.","Reviewed at SM3 with a site user and an office user."),
         ("2.2.2","Screen layouts","Layouts for the transcript, task, material, worker, budget, report and dashboard screens.","Reviewed at SM3 with a site user and an office user."),
         ("2.2.3","Forms, tables and right-to-left text display","Input forms, lists, and how Arabic text appears.","Reviewed at SM3 with a site user and an office user.")],
 "A08": [("2.3.1","System architecture","Parts of the system and how they connect.","Reviewed at SM3 against the requirements."),
         ("2.3.2","Database model","Records and relations for company, project, department, task, material, worker, budget and report.","Reviewed at SM3 against the requirements."),
         ("2.3.3","Access rules by role and department","Which role in which department can open which record.","Matches AC1."),
         ("2.3.4","AI service interface","One interface to the AI model so the service can be replaced.","Reviewed at SM3 against the requirements.")],
 "A09": [("3.1.1","Code repository","Source control and a short coding standard.","All team members can commit and review changes."),
         ("3.1.2","Hosting","Hosting for development and production, and the domain.","A team member can deploy a blank page to the hosting from the repository."),
         ("3.1.3","AI service account","Account and access key for the AI model service.","A test request returns a result.")],
 "A10": [("3.2.1","Login and sessions","Sign-in, sign-out and session handling.","AC1 passes."),
         ("3.2.2","Role permissions","Allowed and forbidden actions for each of the five roles.","AC1 passes."),
         ("3.2.3","Account administration","Creating users and assigning roles and departments.","AC2 passes for user assignment.")],
 "A11": [("3.3.1","Company records","Company record and its administrator.","AC2 passes."),
         ("3.3.2","Project records","Projects under a company.","AC2 passes."),
         ("3.3.3","Department records and project links","Departments, and the link between a department and several projects.","AC2 passes.")],
 "A12": [("4.1.1","Text entry and file upload","Page to paste or upload up to 10,000 words of transcript.","AC3 passes."),
         ("4.1.2","Project and department link","Choice of project and department for each transcript.","AC3 passes."),
         ("4.1.3","Right-to-left text display","Arabic text shown right to left.","AC3 passes.")],
 "A13": [("4.2.1","Extraction instructions","Instructions that tell the AI model how to find tasks in English and Egyptian Arabic text.","AC4 passes on the ten-transcript test set."),
         ("4.2.2","Task proposals with source sentences","Proposed tasks with owner or department, deadline, priority and the sentence they came from.","Every proposal shows its source sentence (AC4)."),
         ("4.2.3","Ten-transcript test set","Five English and five Egyptian Arabic transcripts with task lists written beforehand.","Task lists agreed by two team members.")],
 "A14": [("4.3.1","Proposal list","List of proposed tasks with their source sentences.","AC5 passes."),
         ("4.3.2","Edit, delete and add controls","Changes to wording, owner, department, deadline and priority, and manual additions.","AC5 passes."),
         ("4.3.3","Confirmation record","A saved task records that a person confirmed it and whether it was edited.","AC5 passes.")],
 "A15": [("5.1.1","Assignment to departments","Saved tasks go to the workspace of their department.","AC6 passes."),
         ("5.1.2","Sub-tasks","Department head splits a task into sub-tasks and assigns members.","AC6 passes."),
         ("5.1.3","Department meeting records","A department meeting that creates further tasks under the same parent.","AC6 passes.")],
 "A16": [("5.2.1","Progress entry","Percentage complete and deadline for each task.","AC7 passes."),
         ("5.2.2","Parent roll-up","Parent progress as the average of its sub-tasks.","AC7 passes."),
         ("5.2.3","Status rule","On track, at risk and overdue by a fixed rule.","AC7 passes.")],
 "A17": [("6.1.1","Material records","Materials with needed, ordered, delivered and used quantities.","AC8 passes for materials."),
         ("6.1.2","Deliveries and usage","Entries for each delivery and each use.","AC8 passes for materials."),
         ("6.1.3","Task links for materials","Link from a material record to a task.","AC8 passes for materials.")],
 "A18": [("6.2.1","Worker and crew records","Workers by trade and crew.","AC8 passes for workers."),
         ("6.2.2","Task assignment by date","Assignment of a worker to a task for dates.","AC8 passes for workers."),
         ("6.2.3","Clash warning","Warning when a worker has two tasks on the same date.","AC8 passes for workers.")],
 "A19": [("6.3.1","Budget lines","Planned cost by project and department.","AC8 passes for budget."),
         ("6.3.2","Actual cost entries","Actual cost linked to a task.","AC8 passes for budget."),
         ("6.3.3","Over-budget warning","Warning when actual cost goes above planned cost.","AC8 passes for budget.")],
 "A20": [("7.1.1","Report layout","Daily and weekly site report shape.","AC9 passes for draft generation."),
         ("7.1.2","Draft generation","Draft built from task, material, worker and budget data.","A draft appears in under 30 seconds (AC9)."),
         ("7.1.3","Period and department selection","Choice of department and period for a report.","AC9 passes for draft generation.")],
 "A21": [("7.2.1","Report editing","Department head edits a draft.","AC9 passes for approval."),
         ("7.2.2","Approve and return steps","Approve a report, or return it with a comment.","AC9 passes for approval."),
         ("7.2.3","Delivery to the next level","An approved report appears for the manager at the next level up.","AC9 passes for approval.")],
 "A22": [("7.3.1","Task status view","Task counts by on track, at risk and overdue.","AC9 passes for the dashboard."),
         ("7.3.2","Overdue list","List of overdue tasks.","AC9 passes for the dashboard."),
         ("7.3.3","Material, worker and budget totals","Totals for the chosen level.","AC9 passes for the dashboard.")],
 "A23": [("8.1.1","Functional and integration test results","Test cases for AC1 to AC9, and the modules working together.","All test cases pass."),
         ("8.1.2","Performance test results","Page load with 50 users online.","95th percentile at 3 seconds or less (AC10).")],
 "A24": [("8.1.3","Usability test results","Five users, four main tasks each, and a satisfaction rating.","At least 18 of 20 attempts unaided and a rating of at least 4 out of 5."),
         ("8.1.4","Security test results","Role permission scripts and attempts to open another department's tasks.","100% of permission cases pass.")],
 "A25": [("8.1.5","Defect log and fixes","Every defect with severity, owner and status, and the retest.","No critical or high defect is open.")],
 "A26": [("8.2.1","Production deployment","The system running on the hosting.","System runs on the hosting (AC10).")],
 "A29": [("8.2.2","Acceptance test record","Demonstration of AC1 to AC10 with the sponsor.","Sponsor signs the acceptance (AC10)."),
         ("8.2.3","Handover notes","Known limitations, open medium and low defects and support notes.","Notes issued with the system.")],
 "A30": [("1.5.1","Final integrated report","Summary of scope, schedule, cost and quality, and how they fit together.","Accepted by the sponsor."),
         ("1.5.2","Presentation slides","Ten slides or fewer, with a part for every team member.","Submitted before the session.")],
 "A27": [("8.3.1","User manual","Manual for site and office users.","Manual issued.")],
 "A28": [("8.3.2","Training for site users","Training session for engineers, foremen and storekeepers.","Session held."),
         ("8.3.3","Training for office users","Training session for managers, department heads and viewers.","Session held.")],
}
WP3 = {c: (n, d, a, act) for act, rows in ACT_WP3.items() for (c, n, d, a) in rows}

L1 = {"1":"Project management documents","2":"Requirements and design","3":"Platform foundation","4":"Meeting input and AI task extraction",
      "5":"Task assignment and tracking","6":"Materials, workers and budget tracking","7":"Reports and dashboard","8":"Testing, deployment and training"}

def compute():
    A = {}
    order = []
    for (i, name, wp, est, preds, res, nl) in ACTS:
        d = 0
        o = m = p = None
        if est:
            o, m, p = est
            d = int((o + 4*m + p) / 6 + 0.5) * 100  # whole working days (PERT rounded to the nearest day), stored as hundredths
        A[i] = dict(id=i, name=name, wp=wp, est=est, preds=preds, res=res, nonlabor=nl, d=d,
                    ms=(est is None))
        order.append(i)
    # topological order check / sort
    done, topo = set(), []
    pending = list(order)
    while pending:
        progressed = False
        for i in list(pending):
            if all(pr[0] in done for pr in A[i]["preds"]):
                topo.append(i); done.add(i); pending.remove(i); progressed = True
        assert progressed, pending
    succ = defaultdict(list)
    for i in topo:
        for (pi, t, lag, cat) in A[i]["preds"]:
            succ[pi].append((i, t, lag))
    for i in topo:
        a = A[i]; es = 0
        for (pi, t, lag, cat) in a["preds"]:
            q = A[pi]; lg = round(lag*100)
            if t == "FS": c = q["EF"] + lg
            elif t == "SS": c = q["ES"] + lg
            elif t == "FF": c = q["EF"] + lg - a["d"]
            else: c = q["ES"] + lg - a["d"]
            es = max(es, c)
        a["ES"] = es; a["EF"] = es + a["d"]
    T = max(A[i]["EF"] for i in topo)
    for i in reversed(topo):
        a = A[i]; lf = T
        for (j, t, lag) in succ[i]:
            b = A[j]; lg = round(lag*100)
            if t == "FS": c = b["LS"] - lg
            elif t == "SS": c = b["LS"] - lg + a["d"]
            elif t == "FF": c = b["LF"] - lg
            else: c = b["LF"] - lg + a["d"]
            lf = min(lf, c)
        a["LF"] = lf; a["LS"] = lf - a["d"]
        a["float"] = min(a["LS"] - a["ES"], a["LF"] - a["EF"])
        a["crit"] = a["float"] == 0
    # costs
    for i in topo:
        a = A[i]
        a["hours"] = {}; a["labor"] = 0.0
        for r, u in a["res"].items():
            h = a["d"] / 100 * HPD * u
            a["hours"][r] = h
            a["labor"] += round(h * RES[r][1], 2)
        a["cost"] = round(a["labor"] + a["nonlabor"], 2)
    return A, topo, T, succ

def conflicts(A, topo):
    """resource over-allocation at early dates"""
    out = []
    for r in RES:
        ev = []
        for i in topo:
            a = A[i]
            if r in a["res"] and a["d"] > 0:
                ev.append((a["ES"], a["EF"], a["res"][r], i))
        pts = sorted({e[0] for e in ev} | {e[1] for e in ev})
        for k in range(len(pts)-1):
            s, e = pts[k], pts[k+1]
            use = [(x[3], x[2]) for x in ev if x[0] <= s and x[1] >= e]
            tot = sum(u for _, u in use)
            if tot > 1.0 + 1e-9:
                out.append((r, s/100, e/100, tot, [i for i, _ in use]))
    return out

if __name__ == "__main__":
    A, topo, T, succ = compute()
    print("T =", T/100)
    for i in topo:
        a = A[i]
        print(i, a["d"]/100, a["ES"]/100, a["EF"]/100, a["LS"]/100, a["LF"]/100, a["float"]/100, "CRIT" if a["crit"] else "")
    print("conflicts:")
    for c in conflicts(A, topo):
        print(c)
    tot = sum(A[i]["cost"] for i in topo)
    print("base cost", round(tot, 2))
