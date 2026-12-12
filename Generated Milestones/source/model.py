"""Single source of truth for CMTS scope, activities, CPM, resources and costs.
Time unit inside: hundredths of a working day (int). Cost in cents avoided: costs rounded to 2 decimals."""
from collections import defaultdict
from dataclasses import dataclass
from decimal import Decimal
from fractions import Fraction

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
 # id, name, (O,M,P), preds, resources{R:units}, nonlabor
 ("A01","Develop the project charter",(2,3,4),[],{"R1":1.0},0),
 ("A02","Collect requirements from stakeholders",(4,5,9),[("SM1","FS",0,"M")],{"R1":1.0,"R2":0.5},0),
 ("A03","Write the scope statement, WBS and WBS dictionary",(3,4,6),[("A02","FS",0,"M")],{"R1":1.0},0),
 ("A04","Write the requirements document",(2,3,5),[("A02","FS",0,"M")],{"R2":1.0},0),
 ("SM2","Requirements and scope approved",None,[("A03","FS",2,"E"),("A04","FS",2,"E")],{},0),
 ("A05","Build the schedule and budget baseline",(4,5,7),[("A03","FS",0,"M")],{"R1":1.0},0),
 ("A06","Write the quality plan",(2,3,4),[("A04","FS",0,"M")],{"R2":1.0},0),
 ("A07","Design the user interface",(6,8,12),[("SM2","FS",0,"M")],{"R2":1.0},0),
 ("A08","Design the architecture, database and access rules",(5,6,8),[("SM2","FS",0,"M")],{"R3":1.0},0),
 ("SM3","Design complete",None,[("A07","FS",0,"M"),("A08","FS",0,"M")],{},0),
 ("A09","Set up the development environment",(2,3,5),[("SM2","FS",0,"D")],{"R4":1.0},145),
 ("A10","Build login and role access",(5,6,9),[("SM3","FS",0,"M"),("A09","FS",0,"M"),("A05","FS",0,"M"),("A06","FS",0,"M")],{"R3":1.0},0),
 ("A11","Build the company, project and department structure",(4,5,7),[("A10","FS",0,"M")],{"R3":1.0},0),
 ("SM4","Platform ready",None,[("A11","FS",0,"M")],{},0),
 ("A12","Build the transcript input page",(3,4,6),[("SM4","FS",0,"M")],{"R2":1.0},0),
 ("A13","Build the AI task extraction service",(8,10,16),[("SM3","FS",0,"M"),("A09","FS",0,"M")],{"R4":1.0},120),
 ("A14","Build the task review and edit screen",(4,5,7),[("A12","FS",0,"M"),("A13","FS",0,"M")],{"R2":1.0},0),
 ("A15","Build task assignment and sub-tasks",(5,6,8),[("SM4","FS",0,"M"),("A14","FS",0,"M")],{"R3":1.0},0),
 ("A16","Build deadline and progress tracking",(6,8,12),[("A15","FS",0,"M")],{"R3":1.0},0),
 ("A17","Build the material register",(3,4,6),[("SM4","FS",0,"M")],{"R4":1.0},0),
 ("A18","Build the worker register and assignment",(3,4,6),[("SM4","FS",0,"M")],{"R3":1.0},0),
 ("A19","Build budget tracking",(3,4,6),[("SM4","FS",0,"M"),("A17","FS",0,"D")],{"R4":1.0},0),
 ("A20","Build report draft generation",(5,6,9),[("A16","FS",0,"M"),("A17","FS",0,"M"),("A18","FS",0,"M"),("A19","FS",0,"M")],{"R4":1.0},0),
 ("A21","Build the review and approval chain",(4,5,7),[("A20","FS",-2,"D")],{"R3":1.0},0),
 ("A22","Build the dashboard",(4,5,7),[("A16","FS",0,"M"),("A17","FS",0,"M"),("A18","FS",0,"M"),("A19","FS",0,"M")],{"R2":1.0},0),
 ("SM5","Build complete",None,[("A20","FS",0,"M"),("A21","FS",0,"M"),("A22","FS",0,"M")],{},0),
 ("A23","Run functional and integration tests",(5,6,9),[("SM5","FS",0,"M")],{"R3":0.5,"R4":0.5},0),
 ("A24","Run usability and security tests",(3,4,6),[("SM5","FS",0,"M")],{"R1":0.5,"R2":0.5},50),
 ("A25","Fix defects and retest",(3,4,8),[("A23","FS",0,"M"),("A24","FS",0,"M")],{"R2":0.5,"R3":0.5,"R4":0.5},0),
 ("A26","Deploy the system to hosting",(2,3,4),[("A25","FS",0,"M")],{"R3":1.0},0),
 ("SM6","System deployed",None,[("A26","FS",0,"M")],{},0),
 ("A27","Write the user manual",(4,6,8),[("A20","SS",0,"D"),("A25","FF",0,"M")],{"R1":1.0},0),
 ("A28","Train site and office users",(2,3,4),[("SM6","FS",0,"M"),("A27","FS",0,"M")],{"R1":0.5,"R2":0.5},0),
 ("A29","Hand over the system and obtain sponsor acceptance",(1,2,3),[("A28","FS",0,"M")],{"R1":0.5,"R3":0.5},0),
 ("A30","Prepare the final report and presentation",(5,6,8),[("A25","FS",0,"M")],{"R1":0.5,"R2":0.5},0),
 ("SM1","Charter approved",None,[("A01","FS",0,"E")],{},0),
 ("SM7","Project closed",None,[("A29","FS",0,"M"),("A30","FS",0,"M")],{},0),
]

WBS_ROOT = "Construction Meeting-to-Task System (CMTS)"

# The ID prefix identifies the parent of each group and terminal package.
PROCESS_GROUPS = {
    "1.0": "Initiating",
    "2.0": "Planning",
    "3.0": "Executing",
    "4.0": "Monitoring & Controlling",
    "5.0": "Closing",
}

DELIVERABLE_GROUPS = {
    "1.1": "Authorization and stakeholder documentation",
    "2.1": "Scope definition and baseline documentation",
    "2.2": "Schedule, cost and risk planning",
    "2.3": "Quality management plan",
    "3.1": "Solution design",
    "3.2": "Development environment",
    "3.3": "Identity and organization",
    "3.4": "Transcript intake and task proposals",
    "3.5": "Departmental task management",
    "3.6": "Construction resource records",
    "3.7": "Reporting and dashboard",
    "3.8": "Build assurance and stabilization",
    "3.9": "Deployment and user readiness",
    "4.1": "Project performance and change control",
    "4.2": "Product verification and scope validation",
    "5.1": "Transition and project closure",
    "5.2": "Final project submission",
}


WBS_GROUP_DESCRIPTIONS = {
    "1.0": "Authorize the CMTS project and identify the stakeholders who influence or use it.",
    "2.0": "Establish the approved scope and requirements, delivery baselines, and plans for risk and quality.",
    "3.0": "Produce the reviewed designs and CMTS components, then prepare the release and its users.",
    "4.0": "Track project performance, manage changes, verify the system and obtain sponsor acceptance throughout delivery.",
    "5.0": "Transfer the accepted system, deliver the final report and presentation, and record project closure.",
    "1.1": "Record the sponsor’s authorization, project decision authority and stakeholder engagement approach.",
    "2.1": "Document the requirements and maintain the scope statement, WBS and dictionary as the scope baseline.",
    "2.2": "Set the schedule, estimate delivery resources and costs, and document initial risks and responses.",
    "2.3": "Define quality targets, process assurance checks and product verification methods.",
    "3.1": "Provide reviewed interaction, architecture and data designs that guide implementation.",
    "3.2": "Provide the team’s code repository, hosting environments, domain and AI service access.",
    "3.3": "Provide authentication, access controls, account administration and organizational records.",
    "3.4": "Accept bilingual transcripts, propose tasks and support human review before saving.",
    "3.5": "Support departmental task assignments, meeting follow-ups, deadlines and progress tracking.",
    "3.6": "Maintain construction material, worker and budget records linked to site work.",
    "3.7": "Provide department report drafts, approval and routing, and management views of project data.",
    "3.8": "Document process assurance and identify the corrected build used for regression verification.",
    "3.9": "Provide the running production release, user manual and delivery records for both training audiences.",
    "4.1": "Record baseline performance, risk follow-through and decisions on proposed baseline changes.",
    "4.2": "Record product verification and defect dispositions, and obtain the sponsor’s signed validation.",
    "5.1": "Record delivery to the recipient and archive the closure evidence and lessons learned.",
    "5.2": "Deliver the integrated project report and team presentation to the sponsor.",
}


@dataclass(frozen=True)
class WorkPackage:
    name: str
    description: str
    boundary: str
    owner: str
    contributors: str
    acceptance: str
    evidence: str
    activities: tuple[str, ...]
    gate: str
    estimate_note: str = ""

    @property
    def estimate_reference(self):
        if self.estimate_note:
            return self.estimate_note
        activities = ", ".join(id for id in self.activities if id.startswith("A"))
        return f"Milestone 2 activity estimate: {activities}."


WORK_PACKAGES = {
    "1.1.1": WorkPackage(
        "Approved project charter",
        "Sponsor authorization, purpose, objectives, project manager designation, summary milestones and funding",
        "Project authority and summary scope. Baseline changes follow 4.1.3 and stakeholder details are held in 1.1.2.",
        "R1", "",
        "Sponsor signs the charter.",
        "Signed charter and SM1 record",
        ('A01',), "Sponsor at SM1",
    ),
    "1.1.2": WorkPackage(
        "Stakeholder register",
        "Identified stakeholders, power, interest and engagement approach for reviews and notifications",
        "Stakeholder analysis. Requirements evidence is in 2.1.4.",
        "R1", "",
        "The register covers the agreed stakeholder groups and is reviewed by SM1.",
        "Reviewed register and stakeholder grid",
        ('A01',), "Sponsor review at SM1",
    ),
    "2.1.1": WorkPackage(
        "Scope statement",
        "Product and project scope, exclusions, assumptions, constraints and AC1–AC10",
        "Agreed scope boundaries. The activity schedule is in 2.2.1.",
        "R1", "",
        "The sponsor approves the scope statement at SM2.",
        "Approved scope statement and SM2 record",
        ('A03',), "Sponsor at SM2",
    ),
    "2.1.2": WorkPackage(
        "Work breakdown structure",
        "CMTS scope hierarchy and graphical tree",
        "Hierarchy and package identification. Work details and estimates are referenced in 2.1.3.",
        "R1", "",
        "All agreed work appears once. The text and tree match and every terminal package is Level 3.",
        "Approved WBS and reconciled tree",
        ('A03',), "Sponsor at SM2",
    ),
    "2.1.3": WorkPackage(
        "WBS dictionary",
        "Work-package boundaries, owners, acceptance evidence and estimate references",
        "Terminal package definitions. Activity durations and allocations stay in Milestone 2.",
        "R1", "",
        "Every terminal code has one complete row with a valid activity or estimate reference.",
        "Approved dictionary and cross-check against the model",
        ('A03',), "Sponsor at SM2",
    ),
    "2.1.4": WorkPackage(
        "Requirements baseline",
        "Prioritized requirements and source evidence, including interview notes and business rules",
        "Required behavior, permissions, progress and validation rules. Design is in 3.1.",
        "R1", "R2",
        "Requirements have an identifiable source, priority and testable rule. Sponsor approves at SM2.",
        "Dated interview findings, approved requirements and the SM2 approval record",
        ('A02', 'A04'), "Sponsor at SM2",
    ),
    "2.2.1": WorkPackage(
        "Schedule baseline and network",
        "Activity list, dependency network, durations, CPM and Gantt",
        "Activity logic, dates and schedule assumptions. Cost estimation is in 2.2.2.",
        "R1", "",
        "All scheduled scope is traced. Network, dates and critical path reconcile to the baseline.",
        "Approved schedule, network, Gantt and Microsoft Project file",
        ('A05',), "Sponsor baseline approval",
    ),
    "2.2.2": WorkPackage(
        "Resource estimates, cost baseline and project budget",
        "Resource effort, cost breakdown, reserves and total CMTS delivery budget",
        "Project-team cost planning. Construction product budget records are in 3.6.3.",
        "R1", "",
        "Effort and costs reconcile from activities through the base cost, reserves and project budget.",
        "Milestone 2 resource and approved budget tables",
        ('A05',), "Sponsor baseline approval",
    ),
    "2.2.3": WorkPackage(
        "Initial risk register and response plan",
        "Initial project risks, owners, responses and contingency assumptions",
        "Initial risk assessment. Reviews and follow-through are recorded in 4.1.2.",
        "R1", "",
        "Each charter risk has an owner and response, with any funding assumption traceable.",
        "Reviewed initial risk register and response entries",
        ('A05',), "Project manager review",
        "Candidate A05 only. Explicit risk-planning hours are unconfirmed.",
    ),
    "2.3.1": WorkPackage(
        "Quality objectives and measurement specification",
        "Quality objectives, metrics, thresholds and measurement methods",
        "Measurement requirements. Results are in 3.8.1 and 4.2.",
        "R2", "",
        "Every quality objective has a metric, method and owner aligned to the scope baseline.",
        "Approved objectives and metric matrix",
        ('A06',), "Sponsor before build",
    ),
    "2.3.2": WorkPackage(
        "Quality assurance plan",
        "Process reviews, working standards, assurance responsibilities and record requirements",
        "Procedures for preventing defects. Actual records are in 3.8.1.",
        "R2", "",
        "The plan identifies assurance checks, owners, timing and evidence.",
        "Approved QA plan in Milestone 3",
        ('A06',), "Sponsor before build",
    ),
    "2.3.3": WorkPackage(
        "Quality control plan",
        "Product tests, pass rules, severity definitions and retest procedures",
        "Test planning and criteria. Product test results are in 4.2.",
        "R2", "",
        "Planned tests trace to AC1–AC10 and applicable quality metrics.",
        "Approved QC plan and test-case list",
        ('A06',), "Sponsor before build",
    ),
    "3.1.1": WorkPackage(
        "User interface and interaction design",
        "Navigation, journeys, layouts, forms, tables and Arabic text-display design",
        "Reviewed interaction specifications. Implemented screens are in the respective feature packages.",
        "R2", "",
        "A site and an office user review the flows against requirements at SM3.",
        "Reviewed designs and SM3 design-review notes",
        ('A07',), "Design review at SM3",
    ),
    "3.1.2": WorkPackage(
        "Architecture and data design",
        "System architecture, database, access design and AI interface",
        "Reviewed technical specifications. Enforcement and AI service behavior are in 3.3.1 and 3.4.2.",
        "R3", "",
        "The design review verifies data relationships, access boundaries and replaceable AI interface.",
        "Reviewed architecture, data model, access design and interface specification",
        ('A08',), "Design review at SM3",
    ),
    "3.2.1": WorkPackage(
        "Code repository and team access",
        "Version-controlled repository and contributor access",
        "Repository setup. Coding standards and review evidence are in 3.8.1.",
        "R4", "",
        "Authorized team members can commit and participate in reviews.",
        "Repository access check and a repository record of a reviewed change",
        ('A09',), "Project manager review",
    ),
    "3.2.2": WorkPackage(
        "Hosting environments and domain",
        "Development and production hosting configuration and domain",
        "Environment provisioning. Running CMTS production release is in 3.9.1.",
        "R4", "",
        "An authorized team member can deploy a test page from the repository.",
        "Hosting and domain configuration with a recorded test deployment",
        ('A09',), "Project manager review",
    ),
    "3.2.3": WorkPackage(
        "AI service access",
        "Authorized AI service account and usable access",
        "Account setup. Extraction implementation is in 3.4.2.",
        "R4", "",
        "An authorized test request succeeds.",
        "Recorded test request result",
        ('A09',), "Project manager review",
    ),
    "3.3.1": WorkPackage(
        "Authentication and access enforcement",
        "Sign-in, sign-out, sessions and role/department authorization",
        "Implemented access enforcement. Account administration is in 3.3.2 and security evidence is in 4.2.4.",
        "R3", "",
        "AC1 role and departmental access scenarios pass.",
        "Role scripts, session checks and permission results",
        ('A10',), "Platform check at SM4",
    ),
    "3.3.2": WorkPackage(
        "Account administration controls",
        "User creation and role and department assignment",
        "Administration controls. Organization records are in 3.3.3.",
        "R3", "",
        "The administrator can assign users and departments in the AC2 scenario.",
        "AC2 account setup and assignment evidence",
        ('A10',), "Platform check at SM4",
    ),
    "3.3.3": WorkPackage(
        "Company, project and department records",
        "Organization records and cross-project department relationships",
        "Company and project structures. Transcript context is in 3.4.1.",
        "R3", "",
        "Company administration, four departments and user assignment satisfy AC2 within ten minutes.",
        "Timed AC2 setup evidence",
        ('A11',), "Platform check at SM4",
    ),
    "3.4.1": WorkPackage(
        "Bilingual transcript intake",
        "English and Egyptian Arabic text paste/upload, project and department context, and right-to-left display",
        "Transcript entry. AI processing results are in 3.4.2.",
        "R2", "",
        "Text up to 10,000 words can be submitted with correct context and Arabic display as in AC3.",
        "AC3 input and display results",
        ('A12',), "AC3 verification",
    ),
    "3.4.2": WorkPackage(
        "AI task extraction service",
        "Extraction instructions and proposals with title, owner or department, deadline, priority and source sentence",
        "Service behavior. The controlled test fixture and results are in 4.2.1.",
        "R4", "",
        "At least 70% of reference tasks are proposed, every proposal has its source sentence, and 2,000 words process in under 60 seconds.",
        "AC4 fixture results and timing, with O3 evidence by SM5",
        ('A13',), "AC4 verification and O3 at SM5",
    ),
    "3.4.3": WorkPackage(
        "Human task review and confirmation",
        "Proposal review, field editing, deletion, manual additions and confirmation record",
        "Review and saving of proposals. Automated extraction is in 3.4.2.",
        "R2", "",
        "AC5 passes for all editable fields, deletion, addition and the saved confirmation and edit flags.",
        "Before/after review cases and saved confirmation records",
        ('A14',), "AC5 verification",
    ),
    "3.5.1": WorkPackage(
        "Department assignments, sub-tasks and meeting follow-ups",
        "Department task routing, member assignments, sub-tasks and linked follow-up meetings",
        "Department work allocation. Status and roll-up are in 3.5.2.",
        "R3", "",
        "AC6 passes for workspace routing, sub-tasks and department meeting follow-ups under the same parent.",
        "AC6 workflow evidence",
        ('A15',), "AC6 verification",
    ),
    "3.5.2": WorkPackage(
        "Deadline, progress and status tracking",
        "Deadline, completion percentage, average sub-task progress and status automation",
        "Task status and progress. Project management variance reports are in 4.1.1.",
        "R3", "",
        "AC7 passes for parent averages and on track, at risk and overdue cases, including the 20-point rule.",
        "AC7 rule and boundary cases",
        ('A16',), "AC7 verification",
    ),
    "3.6.1": WorkPackage(
        "Material register and task links",
        "Material records, needed/ordered/delivered/used quantities, transactions and task links",
        "Construction materials. Dashboard displays are in 3.7.3.",
        "R4", "",
        "AC8 material recording and task links pass, with transactions reflected in quantities.",
        "AC8 material records and transaction checks",
        ('A17',), "AC8 verification",
    ),
    "3.6.2": WorkPackage(
        "Worker register, assignments and clash warnings",
        "Worker and crew records by trade, dated task assignments and clash warnings",
        "Construction personnel assignments. Department task routing is in 3.5.1.",
        "R3", "",
        "AC8 worker links and same-date double-booking warning pass.",
        "AC8 worker assignment and clash cases",
        ('A18',), "AC8 verification",
    ),
    "3.6.3": WorkPackage(
        "Construction budget ledger and alerts",
        "Planned construction cost lines, linked actual costs and warning behavior",
        "Budgets used inside CMTS. Project funding and project reporting are in 2.2.2 and 4.1.1.",
        "R4", "",
        "AC8 shows task-linked records and warnings when actual construction cost exceeds planned cost.",
        "AC8 construction ledger and warning cases",
        ('A19',), "AC8 verification",
    ),
    "3.7.1": WorkPackage(
        "Department report drafts",
        "Daily and weekly draft output from task and resource data for a selected department and period",
        "Draft generation. Editing, approval and routing are in 3.7.2.",
        "R4", "",
        "AC9 drafts the selected report in under 30 seconds, with figures matching source data.",
        "Timed draft and source reconciliation",
        ('A20',), "AC9 verification",
    ),
    "3.7.2": WorkPackage(
        "Report review, approval and routing",
        "Department-head editing, approval, return with comments and next-level delivery",
        "Product report workflow. Project sponsor validation is in 4.2.6.",
        "R3", "",
        "AC9 passes for editing, return comments and delivery of the approved report.",
        "Report state and routing evidence",
        ('A21',), "AC9 verification",
    ),
    "3.7.3": WorkPackage(
        "Management dashboard",
        "Task status counts, overdue items and construction material, worker and cost totals",
        "Product management views. Source records stay in 3.5 and 3.6.",
        "R2", "",
        "AC9 views reconcile to source data at the chosen level.",
        "Dashboard snapshots and source comparison",
        ('A22',), "AC9 verification",
    ),
    "3.8.1": WorkPackage(
        "Quality assurance evidence",
        "Process standards, reviews and unit-test/coverage evidence from delivery",
        "QA1–QA5 records. Product verification evidence and change decisions are referenced from 4.2 and 4.1.3.",
        "R1", "R2, R3, R4",
        "Required reviews and applicable coverage checks are evidenced against the QA plan.",
        "Review notes, coding standard, peer review and coverage report",
        ('A03', 'A04', 'A06', 'A07', 'A08', 'SM3', 'A09', 'A10', 'A11', 'A12', 'A13', 'A14', 'A15', 'A16', 'A17', 'A18', 'A19', 'A20', 'A21', 'A22'), "Milestone assurance reviews",
        "QA1–QA5 identify these activities. Cross-role review effort is not separately identified in the estimates.",
    ),
    "3.8.2": WorkPackage(
        "Corrected CMTS build",
        "Corrected version and links to addressed defects",
        "Product fixes. Defect status and independent regression evidence are in 4.2.5.",
        "R2", "R3, R4",
        "The corrected version identifies the resolved defects and is available for retest.",
        "Version/release reference and linked fix records",
        ('A25',), "Release readiness review",
    ),
    "3.9.1": WorkPackage(
        "Production release",
        "Running production CMTS release",
        "Deployment outcome. Sponsor acceptance and handover are in 4.2.6 and 5.1.1.",
        "R3", "",
        "The intended version runs on the approved hosting under AC10.",
        "Deployment record identifying the approved version and confirming it is running at SM6",
        ('A26',), "Deployment checkpoint SM6",
    ),
    "3.9.2": WorkPackage(
        "Site and office user manual",
        "Issued user guidance for both audiences",
        "Manual and covered workflows. Training delivery records are in 3.9.3.",
        "R1", "",
        "The issued manual covers the agreed site and office workflows.",
        "Versioned manual and review record",
        ('A27',), "Project manager review",
    ),
    "3.9.3": WorkPackage(
        "Site and office training records",
        "Materials, delivery and audience evidence for site and office users",
        "Training of the agreed audiences. Product usability acceptance is in 4.2.3.",
        "R1", "R2",
        "Both sessions cover the agreed workflows and record participation.",
        "Materials, attendance and completion records",
        ('A28',), "Before handover",
    ),
    "4.1.1": WorkPackage(
        "Scope, schedule and cost status reports",
        "Scope, schedule and cost variance reporting including milestone SPI",
        "Performance comparisons. Action history and change decisions are in 4.1.2 and 4.1.3.",
        "R1", "",
        "Each milestone has status evidence against the baselines. SPI below 90% is escalated per QM12.",
        "Milestone status reports with review feedback relevant to variances, and QM12/QA7 evidence",
        ('SM1', 'SM2', 'SM3', 'SM4', 'SM5', 'SM6', 'SM7'), "Milestone reviews",
        "SM1–SM7 are review gates. Recurring reporting labor has no identified activity-level estimate.",
    ),
    "4.1.2": WorkPackage(
        "Risk reviews and corrective-action log",
        "Updated risks, triggers, corrective actions, owners and due dates",
        "Review history and operational actions. Initial risks are in 2.2.3 and baseline change decisions in 4.1.3.",
        "R1", "",
        "Review entries record disposition and a responsible owner for each open action.",
        "Dated risk updates and corrective actions with owners and follow-through",
        ('SM1', 'SM2', 'SM3', 'SM4', 'SM5', 'SM6', 'SM7'), "Milestone reviews",
        "Milestone reviews provide trace. Risk-review and corrective-action labor is unconfirmed.",
    ),
    "4.1.3": WorkPackage(
        "Integrated change decision record",
        "Change requests, impact assessments, sponsor and project manager decisions, baseline updates and notifications",
        "Integrated baseline changes. Product report approvals are in 3.7.2.",
        "R1", "",
        "Decisions are recorded and approved updates are traceable and communicated.",
        "Change log, recorded decisions, affected baseline versions and notifications",
        (), "Sponsor and project manager as CCB",
        "QA6 applies throughout the project. No scheduled activity or approved labor estimate is identified.",
    ),
    "4.2.1": WorkPackage(
        "Functional, integration and AI test evidence",
        "Functional/integration results and the controlled ten-transcript fixture with expected tasks",
        "Product evidence for features and AI. Performance, usability and security have separate packages.",
        "R3", "R4",
        "AC1–AC9 functional cases pass. The AC4 sample, expected tasks, recall, provenance and timing are recorded.",
        "Cases and results; five English and five Egyptian Arabic transcripts with two-member reference lists",
        ('A13', 'A14', 'A23'), "QC2/QC3 and O3 checkpoint",
    ),
    "4.2.2": WorkPackage(
        "Performance test results",
        "Product performance results against AC10",
        "Page-load performance. AI extraction and report timing are tracked with feature evidence.",
        "R3", "",
        "Page-load time is under 3 seconds at the 95th percentile with 50 concurrent users.",
        "Staging load-test results and measured percentile",
        ('A23',), "QC4 review",
    ),
    "4.2.3": WorkPackage(
        "Usability test results",
        "Observed site and office task attempts and satisfaction ratings",
        "Usability testing evidence. Training delivery is in 3.9.3.",
        "R2", "R1",
        "Five users perform four tasks each, with at least 18 of 20 unaided and average rating at least 4 out of 5.",
        "Observed attempts and rating summaries",
        ('A24',), "QC6 and O4 review",
    ),
    "4.2.4": WorkPackage(
        "Security test results",
        "Permission, department isolation and input-check results",
        "Product security test evidence. Rules and implementation are in 2.1.4 and 3.3.1.",
        "R1", "R2",
        "All permission cases pass under AC1, including attempts to access another department’s tasks.",
        "Role scripts and results",
        ('A24',), "QC5 review",
    ),
    "4.2.5": WorkPackage(
        "Defect and regression record",
        "Defect dispositions, retest results and regression evidence",
        "Verification and defect history. Fixes reside in 3.8.2.",
        "R2", "R3, R4",
        "Failed cases and critical flows pass retest, with no open critical or high defects at acceptance.",
        "Defect register, retest log and version references",
        ('A25',), "QC7 and release readiness review",
    ),
    "4.2.6": WorkPackage(
        "Sponsor scope-validation record",
        "Sponsor demonstration and signed acceptance for AC1–AC10",
        "Formal validation. Handover and closure reference the signature in 5.1.",
        "R1", "R3",
        "Sponsor signs after the criteria pass and blocking defects are resolved.",
        "Demonstration record and signed acceptance",
        ('A29',), "Sponsor signature under AC10",
    ),
    "5.1.1": WorkPackage(
        "Handover and transition record",
        "Technical release and manual references, known limitations, permitted open items and support information",
        "Transfer to the recipient. Formal acceptance evidence is referenced from 4.2.6.",
        "R1", "R3",
        "Recipient acknowledges the handover and receives the required notes and materials.",
        "Handover checklist, notes and acknowledgment",
        ('A29',), "Receiving party confirms transition",
    ),
    "5.1.2": WorkPackage(
        "Closure archive and lessons learned",
        "Archived baselines, acceptance/transition evidence, final records and lessons",
        "Closure index and lessons. Source documents remain in their owning packages.",
        "R1", "",
        "The sponsor and team can verify acceptance, transition, archived records and closure at SM7.",
        "Archive index with links to approved baselines, acceptance, handover, lessons and the SM7 closure record",
        ('A29', 'A30', 'SM7'), "Closure checkpoint SM7",
        "QA8 links lessons to A29/A30. Archive and closure preparation hours are unconfirmed.",
    ),
    "5.2.1": WorkPackage(
        "Final integrated report",
        "Integrated scope, schedule, cost and quality report",
        "Final report artifact. Closure filing is in 5.1.2.",
        "R1", "R2",
        "The report reconciles scope, schedule, base cost, budget and quality evidence for sponsor review.",
        "Final report, trace table and review record",
        ('A30',), "Sponsor review",
    ),
    "5.2.2": WorkPackage(
        "Team presentation and slides",
        "Slide deck, presenter assignments and delivery evidence",
        "Final project presentation. A30 explicitly covers preparation.",
        "R1", "",
        "The deck is submitted as required and each team member presents within the agreed presentation format.",
        "Submitted deck, presenter allocation and delivery record",
        ('A30',), "Presentation review",
        "A30 covers preparation. Live delivery time and its position relative to SM7 are unconfirmed.",
    ),
}

# Original terminal package IDs, recorded against their approved destination.
ORIGINAL_WBS_TRACE = {
    "1.1.1": ('1.1.1',),
    "1.1.2": ('1.1.2',),
    "2.1.1": ('1.2.1',),
    "2.1.2": ('1.2.2',),
    "2.1.3": ('1.2.3',),
    "2.1.4": ('2.1.1', '2.1.2', '2.1.3', '2.1.4'),
    "2.2.1": ('1.3.1', '1.3.2'),
    "2.2.2": ('1.3.3',),
    "2.3.1": ('1.4.1',),
    "2.3.2": ('1.4.2',),
    "2.3.3": ('1.4.3',),
    "3.1.1": ('2.2.1', '2.2.2', '2.2.3'),
    "3.1.2": ('2.3.1', '2.3.2', '2.3.3', '2.3.4'),
    "3.2.1": ('3.1.1',),
    "3.2.2": ('3.1.2',),
    "3.2.3": ('3.1.3',),
    "3.3.1": ('3.2.1', '3.2.2'),
    "3.3.2": ('3.2.3',),
    "3.3.3": ('3.3.1', '3.3.2', '3.3.3'),
    "3.4.1": ('4.1.1', '4.1.2', '4.1.3'),
    "3.4.2": ('4.2.1', '4.2.2'),
    "3.4.3": ('4.3.1', '4.3.2', '4.3.3'),
    "3.5.1": ('5.1.1', '5.1.2', '5.1.3'),
    "3.5.2": ('5.2.1', '5.2.2', '5.2.3'),
    "3.6.1": ('6.1.1', '6.1.2', '6.1.3'),
    "3.6.2": ('6.2.1', '6.2.2', '6.2.3'),
    "3.6.3": ('6.3.1', '6.3.2', '6.3.3'),
    "3.7.1": ('7.1.1', '7.1.2', '7.1.3'),
    "3.7.2": ('7.2.1', '7.2.2', '7.2.3'),
    "3.7.3": ('7.3.1', '7.3.2', '7.3.3'),
    "3.8.1": ('3.1.1',),  # coding standard; repository setup is in 3.2.1
    "3.8.2": ('8.1.5',),
    "3.9.1": ('8.2.1',),
    "3.9.2": ('8.3.1',),
    "3.9.3": ('8.3.2', '8.3.3'),
    "4.2.1": ('4.2.3', '8.1.1'),
    "4.2.2": ('8.1.2',),
    "4.2.3": ('8.1.3',),
    "4.2.4": ('8.1.4',),
    "4.2.5": ('8.1.5',),
    "4.2.6": ('8.2.2',),
    "5.1.1": ('8.2.3',),
    "5.2.1": ('1.5.1',),
    "5.2.2": ('1.5.2',),
}

# A schedule activity has one cost-reporting family, even when its outputs
# support other families or multiple process groups.
DELIVERABLE_FAMILIES = {
    "D1": ("Project management documents", ("1.1", "2.1.1", "2.1.2", "2.1.3", "2.2", "2.3", "3.8.1", "4.1", "5.1.2", "5.2"),
           ("A01", "A03", "A05", "A06", "A30"),
           "Sponsor approves the charter (SM1), the scope baseline (SM2) and the final report.", "QO8"),
    "D2": ("Requirements and design", ("2.1.4", "3.1"), ("A02", "A04", "A07", "A08"),
           "Sponsor approves requirements (SM2) and designs pass review (SM3).", "QO1, QO8"),
    "D3": ("Platform foundation", ("3.2", "3.3"), ("A09", "A10", "A11"),
           "Role permission tests pass and the administrative setup meets AC1 and AC2.", "QO1, QO2"),
    "D4": ("Meeting input and AI task extraction", ("3.4", "4.2.1"), ("A12", "A13", "A14"),
           "AC3, AC4 and AC5 pass.", "QO1, QO3, QO4"),
    "D5": ("Task assignment and tracking", ("3.5",), ("A15", "A16"),
           "AC6 and AC7 pass.", "QO1, QO7"),
    "D6": ("Materials, workers and budget tracking", ("3.6",), ("A17", "A18", "A19"),
           "AC8 passes.", "QO1, QO7"),
    "D7": ("Reports and dashboard", ("3.7",), ("A20", "A21", "A22"),
           "AC9 passes.", "QO1, QO5, QO6"),
    "D8": ("Testing, deployment and training", ("3.8.2", "3.9", "4.2", "5.1.1"), ("A23", "A24", "A25", "A26", "A27", "A28", "A29"),
           "System is deployed, both user groups are trained, no critical or high defect is open, and the sponsor signs acceptance (AC10).", "QO1, QO4, QO5"),
}


def process_id(code):
    return code.split(".")[0] + ".0"


def groups_in(process):
    return [code for code in DELIVERABLE_GROUPS if process_id(code) == process]


def packages_in(group):
    return [code for code in WORK_PACKAGES if code.rsplit(".", 1)[0] == group]


def package_links(activity):
    return [code for code, package in WORK_PACKAGES.items() if activity in package.activities]


def validate_wbs():
    activity_ids = {row[0] for row in ACTS}
    scheduled_ids = {row[0] for row in ACTS if row[2] is not None}
    assert list(PROCESS_GROUPS) == ["1.0", "2.0", "3.0", "4.0", "5.0"]
    assert len(DELIVERABLE_GROUPS) == 17 and len(WORK_PACKAGES) == 49
    assert WBS_GROUP_DESCRIPTIONS.keys() == PROCESS_GROUPS.keys() | DELIVERABLE_GROUPS.keys()
    assert all(groups_in(process) for process in PROCESS_GROUPS)
    assert all(process_id(code) in PROCESS_GROUPS and code.count(".") == 1
               for code in DELIVERABLE_GROUPS)
    assert all(len(packages_in(group)) >= 2 for group in DELIVERABLE_GROUPS)
    assert len({p.name for p in WORK_PACKAGES.values()}) == len(WORK_PACKAGES)
    for code, p in WORK_PACKAGES.items():
        assert code.count(".") == 2 and code.rsplit(".", 1)[0] in DELIVERABLE_GROUPS
        assert p.owner in RES and set(p.activities) <= activity_ids
        assert p.description and p.boundary and p.acceptance and p.evidence and p.gate
        assert scheduled_ids.intersection(p.activities) or p.estimate_note
    assert all(package_links(activity) for activity in scheduled_ids)
    assert set(ORIGINAL_WBS_TRACE) <= WORK_PACKAGES.keys()
    assert len({old for codes in ORIGINAL_WBS_TRACE.values() for old in codes}) == 77
    charged = [activity for family in DELIVERABLE_FAMILIES.values() for activity in family[2]]
    assert len(charged) == len(set(charged)) and set(charged) == scheduled_ids
    assert all(code in (DELIVERABLE_GROUPS.keys() | WORK_PACKAGES.keys())
               for family in DELIVERABLE_FAMILIES.values() for code in family[1])
    covered = {package for family in DELIVERABLE_FAMILIES.values() for code in family[1]
               for package in (packages_in(code) if code in DELIVERABLE_GROUPS else [code])}
    assert covered == WORK_PACKAGES.keys()


validate_wbs()


def pert_statistics(optimistic, most_likely, pessimistic):
    spread = pessimistic - optimistic
    expected = Fraction(optimistic + 4 * most_likely + pessimistic, 6)
    return expected, Fraction(spread, 6), Fraction(spread ** 2, 36)


def round_half_up(value, places=0):
    scaled = abs(value) * 10 ** places
    units, remainder = divmod(scaled.numerator, scaled.denominator)
    rounded = units + (2 * remainder >= scaled.denominator)
    return Decimal(-rounded if value < 0 else rounded).scaleb(-places)


def compute():
    A = {}
    order = []
    for (i, name, est, preds, res, nl) in ACTS:
        d = 0
        if est:
            expected, _, _ = pert_statistics(*est)
            d = int(round_half_up(expected)) * 100  # whole working days, stored as hundredths
        A[i] = dict(id=i, name=name, est=est, preds=preds, res=res, nonlabor=nl, d=d,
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
