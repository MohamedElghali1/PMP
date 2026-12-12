# Milestone 1: Project initiation and planning

Construction Meeting-to-Task System (CMTS)

Project Management, term 5. Topic: scope management.

Team: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

## 1. Project charter

| Field | Entry |
|---|---|
| Project title | Construction Meeting-to-Task System (CMTS) |
| Sponsor | Managing director of the client construction company, who funds the project and signs acceptance |
| Project manager | MohamedElghali Elrasheed (role R1) |
| Planned start | 4 January 2027 |
| Planned finish | 30 Apr 2027 (working day 85, week 17) |
| Budget | $39,440 (cost baseline $37,562 plus management reserve $1,878) |

### Purpose and business justification

Construction companies hold many meetings: site coordination, weekly progress, procurement, safety talks. Decisions are made out loud and written down later, if at all. Action items end up in notebooks, chat messages and spreadsheets. A manager often learns that a task slipped only after its deadline has passed, and department reports are typed by hand from memory and scattered notes.

The CMTS turns the text of a meeting into tasks. A user pastes the transcript of a meeting (a separate speech-to-text tool produces it). The system proposes tasks with an owner or department, a deadline and a priority. People review and edit every proposal before it is saved. Saved tasks go to departments. Each department has its own workspace where it can hold meetings and split tasks into sub-tasks. The system follows each task against its deadline, keeps track of materials, workers and budget, and drafts reports. The reviewer approves a report, and the system sends it to the manager one level up.

Two drivers lead to this project. Managers need to see the real state of work without calling each foreman, and speech-to-text tools and language models now make it practical to read a meeting and list its action items. The expected value is saved reporting time, fewer missed deadlines and clearer accountability. The cost is the project budget of $39,440.

### Measurable objectives and success criteria

The charter keeps these at headline level. Section 3 has the full SMART objectives.

- Deliver and deploy the system with all ten acceptance criteria met by 30 Apr 2027.
- Keep spending within the budget of $39,440.
- Have the AI propose at least 70% of the tasks on the team's test set of ten transcripts.
- Reach 90% unaided task completion and an average satisfaction rating of at least 4 out of 5 in usability testing.

### High-level requirements and scope

The system has eight features: accounts, roles and the company, project and department structure; meeting transcript input; AI task extraction with human review and edit; task assignment to departments with sub-tasks; deadline and progress tracking; tracking of materials, workers and budget; auto-drafted reports with an approval chain; and a dashboard. Speech-to-text, a native mobile app, offline mode and integrations with other software are out of scope. Section 2 gives the detail.

### Summary milestones and budget

| ID | Milestone | Working day | Date |
|---|---|---:|---|
| SM1 | Charter approved | 3 | 6 Jan 2027 |
| SM2 | Requirements and scope approved | 15 | 22 Jan 2027 |
| SM3 | Design complete | 23 | 3 Feb 2027 |
| SM4 | Platform ready | 34 | 18 Feb 2027 |
| SM5 | Build complete | 66 | 5 Apr 2027 |
| SM6 | System deployed | 80 | 23 Apr 2027 |
| SM7 | Project closed | 85 | 30 Apr 2027 |

The project budget is $39,440. Milestone 2 shows how it is built up.

### Key stakeholders

The grid placement follows the course power and interest grid. The full stakeholder register is work package 1.1.2.

| Stakeholder | Group | Power | Interest | Strategy |
|---|---|---|---|---|
| Sponsor (client's managing director) | Internal, primary | High | High | Manage closely |
| Project team (four members) | Internal, primary | High | High | Manage closely |
| Company managers who run meetings and approve reports | Internal, primary | High | High | Manage closely |
| Department heads | Internal, primary | High | High | Manage closely |
| Company administrator (accounts, hosting approval) | Internal, primary | High | Low | Keep satisfied |
| Upper management who read approved reports | Internal, secondary | High | Low | Keep satisfied |
| Site engineers, foremen and storekeepers | Internal, primary | Low | High | Keep informed |
| Subcontractors who receive tasks | External, secondary | Low | High | Keep informed |
| AI service provider | External, primary | High | Low | Keep satisfied |
| Hosting provider | External, secondary | Low | Low | Monitor |
| Owners of the construction projects (the company's clients) | External, secondary | Low | Low | Monitor |

### Assumptions, constraints and high-level risks

Assumptions:

- A separate speech-to-text tool produces the meeting text, in English or Egyptian Arabic.
- An AI language model service is available through an API at the cost planned in Milestone 2.
- The four team members work full time on the project, five days a week, with no holidays in the calendar.
- The sponsor reviews documents within two working days.
- The team tests with sample transcripts it writes itself. No real company data is used.

Constraints:

- Scope: the eight features in this document.
- Schedule: 4 January 2027 to 30 Apr 2027.
- Cost: $39,440.
- Quality: the ten acceptance criteria in section 2 and the targets in Milestone 3.
- Resources: four people and one AI service.
- Stakeholder expectations: the sponsor accepts the system at the end, and users must be able to use it after short training.

These constraints are linked. If the sponsor asked for an earlier end date with no extra money, the project manager would present the options and the sponsor would choose. Adding people raises cost, overlapping work raises the risk of rework, and moving the review and approval chain (WBS element 3.7.2) to a later release would bring the end date forward by about three working days.

High-level risks:

| Risk | Effect | Response |
|---|---|---|
| The AI misreads Egyptian Arabic or site vocabulary | Wrong task proposals | A person always reviews and edits proposals before saving. The ten-transcript test set measures the problem during the build. |
| Four people cover many parallel build activities | Delay | Milestone 2 checks that no one is assigned more than 100% of their time. Contingency reserve covers the rest. |
| Site staff do not adopt the system | The benefits do not appear | Site users join the design review and the usability test, and the project trains them before handover. |
| The AI service changes price or availability | Cost or delay | The architecture puts the AI service behind one interface so it can be replaced. |
| Meeting content is sensitive | Data exposure | Access follows role and department, and the team uses sample data only. |

### Approval

| Role | Name | Signature | Date |
|---|---|---|---|
| Sponsor | Client's managing director | | |
| Project manager | MohamedElghali Elrasheed | | |

## 2. Scope statement

### Product scope description

The CMTS is a web application for construction companies. The company is organised as company, project and department. A project holds several departments such as site engineering, procurement, cost control, safety and quality. A department can belong to more than one project.

A user pastes a meeting transcript in English or Egyptian Arabic and links it to a project and a department. The AI proposes tasks. Each proposal has a title, an owner or department, a deadline, a priority and the sentence of the transcript it came from. A person reviews the proposals, edits any field, deletes wrong ones and adds missing ones, then saves them.

Saved tasks go to the department they are assigned to. The department head splits a task into sub-tasks, assigns them to members, and can record the department's own meeting, which creates more tasks under the same parent. Each task has a deadline and a percentage complete. The system sets a status of on track, at risk or overdue by a fixed rule, and a parent task shows the combined progress of its sub-tasks, so the person who assigned a task can follow it.

The system also tracks materials (needed, ordered, delivered and used quantities), workers (trade, assigned task and dates) and budget lines (planned and actual cost). Each record can link to a task.

For each department and period the system drafts a report from the task, material, worker and budget data. The department head edits it and approves it or returns it with a comment. An approved report goes to the manager of the next level up. A dashboard shows task counts by status, overdue tasks and the material, worker and budget totals for the chosen level.

Five roles use the system: company administrator, project manager, department head, member and viewer. Members are the engineers, foremen and storekeepers. Viewers are upper management.

### Project scope

The project covers the work needed to produce this system: requirements, design, building the eight features, testing, deployment, a user manual and user training, and the management documents (charter, scope baseline, schedule and budget baseline, quality plan, final report and presentation). The deliverables are listed in section 5 and broken down in section 4.

### Acceptance criteria

| ID | Criterion |
|---|---|
| AC1 | Five roles exist. For each role, a test script of allowed and forbidden actions passes in full. A member of one department cannot open another department's tasks unless access is granted. |
| AC2 | A company administrator can create a project with four departments and assign a user to each in under 10 minutes. |
| AC3 | A user can paste or upload up to 10,000 words of English or Egyptian Arabic text, link it to a project and a department, and submit it. Arabic text displays right to left. |
| AC4 | On the team's test set of ten transcripts (five English, five Egyptian Arabic, each with a task list that two team members wrote beforehand), the AI proposes at least 70% of the listed tasks. Every proposal shows its source sentence. A 2,000-word transcript is processed in under 60 seconds. |
| AC5 | Before saving, a user can change the wording, owner, department, deadline and priority of any proposed task, delete it, or add a missing one. A saved task records that a person confirmed it and whether it was edited. |
| AC6 | A task assigned to a department appears in that department's workspace. The department head can split it into sub-tasks and can record a department meeting that creates further tasks under the same parent. |
| AC7 | Each task shows percentage complete, deadline and status. A task is overdue when its deadline has passed and it is not complete. It is at risk when its percentage complete is more than 20 points below the percentage of time used between assignment and deadline. Otherwise it is on track. A parent task's percentage complete is the average of its sub-tasks, and its status follows the same rule. |
| AC8 | Users can record materials, workers and budget lines and link each to a task. The system warns when a worker is assigned to two tasks on the same date and when actual cost goes above planned cost. |
| AC9 | For a chosen department and period the system drafts a report in under 30 seconds. The department head can edit it, approve it or return it with a comment. An approved report appears for the manager at the next level. The dashboard shows task counts by status, overdue tasks and material, worker and budget totals for the chosen level. |
| AC10 | No critical or high defect is open. Pages load in under 3 seconds for the 95th percentile with 50 users online. The system runs on the hosting and the sponsor signs the acceptance. |

### Exclusions

- Speech-to-text. The system accepts text only.
- A native mobile app. The pages work in a phone browser but have no offline mode.
- Integrations with accounting, email, messaging or scheduling software.
- An Arabic user interface. Menus and labels are in English, and only the text of transcripts and tasks can be in Arabic.
- Training or fine-tuning an AI model. The project uses an existing model through an API.
- Real company data. The team builds and tests with sample data.

### Assumptions and constraints

The assumptions and constraints are those in the charter (section 1).

### Scope change control

The scope baseline is the approved scope statement, the WBS and the WBS dictionary (2.1.1 to 2.1.3). Requirements are traced from 2.1.4. Change decisions are recorded in 4.1.3. Any change to it goes through one path: a written change request, an impact analysis (scope, time, cost, quality and risk), a decision by the change control board, an update of the plans and baselines, and a message to everyone affected. The board is the sponsor and the project manager. Small changes use the same path with a short form.

## 3. Project objectives

### SMART objectives

| ID | Objective | Specific and measurable | Time-bound |
|---|---|---|---|
| O1 | Deliver the system | All ten acceptance criteria in section 2 pass | 30 Apr 2027 (working day 85) |
| O2 | Control cost | Total spending stays within $39,440 | 30 Apr 2027 |
| O3 | Make the AI useful | The AI proposes at least 70% of the tasks on the ten-transcript test set, and every proposal shows its source sentence | 5 Apr 2027 (SM5, build complete) |
| O4 | Make it usable | In usability testing with five site and office users, at least 18 of 20 task attempts are completed unaided and the average satisfaction rating is at least 4 out of 5 | 9 Apr 2027 (end of activity A24, usability and security tests) |

Each objective supports the company's goal of finishing construction projects on time and within budget: O1 and O2 deliver the product within its limits, O3 makes the tasks reliable, and O4 makes sure people will use them.

### Outputs, outcomes and benefits

| Level | Meaning | CMTS |
|---|---|---|
| Output | What the project builds | The deployed system with eight features, the user manual and trained users |
| Outcome | What changes when it is used | Decisions from a meeting become tasks with an owner and a deadline the same day. Managers see task status without calling anyone. Department reports are drafted from live data. |
| Benefit | The gain that makes it worth doing | Less time spent writing reports and chasing status. Fewer overdue tasks. Clearer accountability for each task. |

### Success criteria

Delivery measures, checked at acceptance:

- All ten acceptance criteria pass and the sponsor signs.
- The project finishes by 30 Apr 2027 within $39,440.
- No critical or high defect is open.

Outcome and benefit measures. The company measures these after the project closes, during a pilot, and the pilot sets the starting values:

- At least 80% of action items from a meeting are saved as tasks with an owner and a deadline within one day of the meeting.
- The time to produce a department report falls by half.
- The share of tasks that finish overdue falls by 20% in the first quarter of use.

Stakeholder measures:

- The sponsor accepts the system.
- Site and office users give an average satisfaction rating of at least 4 out of 5.

## 4. Work Breakdown Structure (WBS)

![Complete CMTS work breakdown structure](../WBS%20PNG/Milestone_1_WBS_Tree.svg)

The CMTS root contains 5 process groups, 17 deliverable groups and 49 terminal work packages. The process groups overlap during delivery. The written hierarchy describes the purpose of each group, and the dictionary defines each terminal package. Milestone 2 links the packages to scheduled activities and records shared estimates once.

### Written WBS hierarchy

**Construction Meeting-to-Task System (CMTS)**

- **1.0 Initiating**. Authorize the CMTS project and identify the stakeholders who influence or use it.
    - **1.1 Authorization and stakeholder documentation**. Record the sponsor’s authorization, project decision authority and stakeholder engagement approach.
        - 1.1.1 Approved project charter
        - 1.1.2 Stakeholder register
- **2.0 Planning**. Establish the approved scope and requirements, delivery baselines, and plans for risk and quality.
    - **2.1 Scope definition and baseline documentation**. Document the requirements and maintain the scope statement, WBS and dictionary as the scope baseline.
        - 2.1.1 Scope statement
        - 2.1.2 Work breakdown structure
        - 2.1.3 WBS dictionary
        - 2.1.4 Requirements baseline
    - **2.2 Schedule, cost and risk planning**. Set the schedule, estimate delivery resources and costs, and document initial risks and responses.
        - 2.2.1 Schedule baseline and network
        - 2.2.2 Resource estimates, cost baseline and project budget
        - 2.2.3 Initial risk register and response plan
    - **2.3 Quality management plan**. Define quality targets, process assurance checks and product verification methods.
        - 2.3.1 Quality objectives and measurement specification
        - 2.3.2 Quality assurance plan
        - 2.3.3 Quality control plan
- **3.0 Executing**. Produce the reviewed designs and CMTS components, then prepare the release and its users.
    - **3.1 Solution design**. Provide reviewed interaction, architecture and data designs that guide implementation.
        - 3.1.1 User interface and interaction design
        - 3.1.2 Architecture and data design
    - **3.2 Development environment**. Provide the team’s code repository, hosting environments, domain and AI service access.
        - 3.2.1 Code repository and team access
        - 3.2.2 Hosting environments and domain
        - 3.2.3 AI service access
    - **3.3 Identity and organization**. Provide authentication, access controls, account administration and organizational records.
        - 3.3.1 Authentication and access enforcement
        - 3.3.2 Account administration controls
        - 3.3.3 Company, project and department records
    - **3.4 Transcript intake and task proposals**. Accept bilingual transcripts, propose tasks and support human review before saving.
        - 3.4.1 Bilingual transcript intake
        - 3.4.2 AI task extraction service
        - 3.4.3 Human task review and confirmation
    - **3.5 Departmental task management**. Support departmental task assignments, meeting follow-ups, deadlines and progress tracking.
        - 3.5.1 Department assignments, sub-tasks and meeting follow-ups
        - 3.5.2 Deadline, progress and status tracking
    - **3.6 Construction resource records**. Maintain construction material, worker and budget records linked to site work.
        - 3.6.1 Material register and task links
        - 3.6.2 Worker register, assignments and clash warnings
        - 3.6.3 Construction budget ledger and alerts
    - **3.7 Reporting and dashboard**. Provide department report drafts, approval and routing, and management views of project data.
        - 3.7.1 Department report drafts
        - 3.7.2 Report review, approval and routing
        - 3.7.3 Management dashboard
    - **3.8 Build assurance and stabilization**. Document process assurance and identify the corrected build used for regression verification.
        - 3.8.1 Quality assurance evidence
        - 3.8.2 Corrected CMTS build
    - **3.9 Deployment and user readiness**. Provide the running production release, user manual and delivery records for both training audiences.
        - 3.9.1 Production release
        - 3.9.2 Site and office user manual
        - 3.9.3 Site and office training records
- **4.0 Monitoring & Controlling**. Track project performance, manage changes, verify the system and obtain sponsor acceptance throughout delivery.
    - **4.1 Project performance and change control**. Record baseline performance, risk follow-through and decisions on proposed baseline changes.
        - 4.1.1 Scope, schedule and cost status reports
        - 4.1.2 Risk reviews and corrective-action log
        - 4.1.3 Integrated change decision record
    - **4.2 Product verification and scope validation**. Record product verification and defect dispositions, and obtain the sponsor’s signed validation.
        - 4.2.1 Functional, integration and AI test evidence
        - 4.2.2 Performance test results
        - 4.2.3 Usability test results
        - 4.2.4 Security test results
        - 4.2.5 Defect and regression record
        - 4.2.6 Sponsor scope-validation record
- **5.0 Closing**. Transfer the accepted system, deliver the final report and presentation, and record project closure.
    - **5.1 Transition and project closure**. Record delivery to the recipient and archive the closure evidence and lessons learned.
        - 5.1.1 Handover and transition record
        - 5.1.2 Closure archive and lessons learned
    - **5.2 Final project submission**. Deliver the integrated project report and team presentation to the sponsor.
        - 5.2.1 Final integrated report
        - 5.2.2 Team presentation and slides

### WBS dictionary

Each package has one accountable team role. Contributors and scheduled resource assignments are recorded separately. Shared activities carry one duration and one estimate. The dictionary identifies provisional or unconfirmed effort references for owner review.

| Role | Title |
|---|---|
| R1 | Project manager and analyst |
| R2 | UX designer and frontend developer |
| R3 | Backend developer |
| R4 | AI and integration developer |

| Work package | Description and boundary | Roles | Acceptance and evidence | Schedule and estimate |
|---|---|---|---|---|
| **1.1.1**<br>Approved project charter | Sponsor authorization, purpose, objectives, project manager designation, summary milestones and funding.<br>**Boundary** Project authority and summary scope. Baseline changes follow 4.1.3 and stakeholder details are held in 1.1.2. | **Accountable** R1 | Sponsor signs the charter.<br>**Evidence** Signed charter and SM1 record<br>**Approval/review** Sponsor at SM1 | **Activity/gate IDs** A01<br>**Estimate** Milestone 2 activity estimate: A01. |
| **1.1.2**<br>Stakeholder register | Identified stakeholders, power, interest and engagement approach for reviews and notifications.<br>**Boundary** Stakeholder analysis. Requirements evidence is in 2.1.4. | **Accountable** R1 | The register covers the agreed stakeholder groups and is reviewed by SM1.<br>**Evidence** Reviewed register and stakeholder grid<br>**Approval/review** Sponsor review at SM1 | **Activity/gate IDs** A01<br>**Estimate** Milestone 2 activity estimate: A01. |
| **2.1.1**<br>Scope statement | Product and project scope, exclusions, assumptions, constraints and AC1–AC10.<br>**Boundary** Agreed scope boundaries. The activity schedule is in 2.2.1. | **Accountable** R1 | The sponsor approves the scope statement at SM2.<br>**Evidence** Approved scope statement and SM2 record<br>**Approval/review** Sponsor at SM2 | **Activity/gate IDs** A03<br>**Estimate** Milestone 2 activity estimate: A03. |
| **2.1.2**<br>Work breakdown structure | CMTS scope hierarchy and graphical tree.<br>**Boundary** Hierarchy and package identification. Work details and estimates are referenced in 2.1.3. | **Accountable** R1 | All agreed work appears once. The text and tree match and every terminal package is Level 3.<br>**Evidence** Approved WBS and reconciled tree<br>**Approval/review** Sponsor at SM2 | **Activity/gate IDs** A03<br>**Estimate** Milestone 2 activity estimate: A03. |
| **2.1.3**<br>WBS dictionary | Work-package boundaries, owners, acceptance evidence and estimate references.<br>**Boundary** Terminal package definitions. Activity durations and allocations stay in Milestone 2. | **Accountable** R1 | Every terminal code has one complete row with a valid activity or estimate reference.<br>**Evidence** Approved dictionary and cross-check against the model<br>**Approval/review** Sponsor at SM2 | **Activity/gate IDs** A03<br>**Estimate** Milestone 2 activity estimate: A03. |
| **2.1.4**<br>Requirements baseline | Prioritized requirements and source evidence, including interview notes and business rules.<br>**Boundary** Required behavior, permissions, progress and validation rules. Design is in 3.1. | **Accountable** R1<br>**Contributors** R2 | Requirements have an identifiable source, priority and testable rule. Sponsor approves at SM2.<br>**Evidence** Dated interview findings, approved requirements and the SM2 approval record<br>**Approval/review** Sponsor at SM2 | **Activity/gate IDs** A02, A04<br>**Estimate** Milestone 2 activity estimate: A02, A04. |
| **2.2.1**<br>Schedule baseline and network | Activity list, dependency network, durations, CPM and Gantt.<br>**Boundary** Activity logic, dates and schedule assumptions. Cost estimation is in 2.2.2. | **Accountable** R1 | All scheduled scope is traced. Network, dates and critical path reconcile to the baseline.<br>**Evidence** Approved schedule, network, Gantt and Microsoft Project file<br>**Approval/review** Sponsor baseline approval | **Activity/gate IDs** A05<br>**Estimate** Milestone 2 activity estimate: A05. |
| **2.2.2**<br>Resource estimates, cost baseline and project budget | Resource effort, cost breakdown, reserves and total CMTS delivery budget.<br>**Boundary** Project-team cost planning. Construction product budget records are in 3.6.3. | **Accountable** R1 | Effort and costs reconcile from activities through the base cost, reserves and project budget.<br>**Evidence** Milestone 2 resource and approved budget tables<br>**Approval/review** Sponsor baseline approval | **Activity/gate IDs** A05<br>**Estimate** Milestone 2 activity estimate: A05. |
| **2.2.3**<br>Initial risk register and response plan | Initial project risks, owners, responses and contingency assumptions.<br>**Boundary** Initial risk assessment. Reviews and follow-through are recorded in 4.1.2. | **Accountable** R1 | Each charter risk has an owner and response, with any funding assumption traceable.<br>**Evidence** Reviewed initial risk register and response entries<br>**Approval/review** Project manager review | **Activity/gate IDs** A05<br>**Estimate** Candidate A05 only. Explicit risk-planning hours are unconfirmed. |
| **2.3.1**<br>Quality objectives and measurement specification | Quality objectives, metrics, thresholds and measurement methods.<br>**Boundary** Measurement requirements. Results are in 3.8.1 and 4.2. | **Accountable** R2 | Every quality objective has a metric, method and owner aligned to the scope baseline.<br>**Evidence** Approved objectives and metric matrix<br>**Approval/review** Sponsor before build | **Activity/gate IDs** A06<br>**Estimate** Milestone 2 activity estimate: A06. |
| **2.3.2**<br>Quality assurance plan | Process reviews, working standards, assurance responsibilities and record requirements.<br>**Boundary** Procedures for preventing defects. Actual records are in 3.8.1. | **Accountable** R2 | The plan identifies assurance checks, owners, timing and evidence.<br>**Evidence** Approved QA plan in Milestone 3<br>**Approval/review** Sponsor before build | **Activity/gate IDs** A06<br>**Estimate** Milestone 2 activity estimate: A06. |
| **2.3.3**<br>Quality control plan | Product tests, pass rules, severity definitions and retest procedures.<br>**Boundary** Test planning and criteria. Product test results are in 4.2. | **Accountable** R2 | Planned tests trace to AC1–AC10 and applicable quality metrics.<br>**Evidence** Approved QC plan and test-case list<br>**Approval/review** Sponsor before build | **Activity/gate IDs** A06<br>**Estimate** Milestone 2 activity estimate: A06. |
| **3.1.1**<br>User interface and interaction design | Navigation, journeys, layouts, forms, tables and Arabic text-display design.<br>**Boundary** Reviewed interaction specifications. Implemented screens are in the respective feature packages. | **Accountable** R2 | A site and an office user review the flows against requirements at SM3.<br>**Evidence** Reviewed designs and SM3 design-review notes<br>**Approval/review** Design review at SM3 | **Activity/gate IDs** A07<br>**Estimate** Milestone 2 activity estimate: A07. |
| **3.1.2**<br>Architecture and data design | System architecture, database, access design and AI interface.<br>**Boundary** Reviewed technical specifications. Enforcement and AI service behavior are in 3.3.1 and 3.4.2. | **Accountable** R3 | The design review verifies data relationships, access boundaries and replaceable AI interface.<br>**Evidence** Reviewed architecture, data model, access design and interface specification<br>**Approval/review** Design review at SM3 | **Activity/gate IDs** A08<br>**Estimate** Milestone 2 activity estimate: A08. |
| **3.2.1**<br>Code repository and team access | Version-controlled repository and contributor access.<br>**Boundary** Repository setup. Coding standards and review evidence are in 3.8.1. | **Accountable** R4 | Authorized team members can commit and participate in reviews.<br>**Evidence** Repository access check and a repository record of a reviewed change<br>**Approval/review** Project manager review | **Activity/gate IDs** A09<br>**Estimate** Milestone 2 activity estimate: A09. |
| **3.2.2**<br>Hosting environments and domain | Development and production hosting configuration and domain.<br>**Boundary** Environment provisioning. Running CMTS production release is in 3.9.1. | **Accountable** R4 | An authorized team member can deploy a test page from the repository.<br>**Evidence** Hosting and domain configuration with a recorded test deployment<br>**Approval/review** Project manager review | **Activity/gate IDs** A09<br>**Estimate** Milestone 2 activity estimate: A09. |
| **3.2.3**<br>AI service access | Authorized AI service account and usable access.<br>**Boundary** Account setup. Extraction implementation is in 3.4.2. | **Accountable** R4 | An authorized test request succeeds.<br>**Evidence** Recorded test request result<br>**Approval/review** Project manager review | **Activity/gate IDs** A09<br>**Estimate** Milestone 2 activity estimate: A09. |
| **3.3.1**<br>Authentication and access enforcement | Sign-in, sign-out, sessions and role/department authorization.<br>**Boundary** Implemented access enforcement. Account administration is in 3.3.2 and security evidence is in 4.2.4. | **Accountable** R3 | AC1 role and departmental access scenarios pass.<br>**Evidence** Role scripts, session checks and permission results<br>**Approval/review** Platform check at SM4 | **Activity/gate IDs** A10<br>**Estimate** Milestone 2 activity estimate: A10. |
| **3.3.2**<br>Account administration controls | User creation and role and department assignment.<br>**Boundary** Administration controls. Organization records are in 3.3.3. | **Accountable** R3 | The administrator can assign users and departments in the AC2 scenario.<br>**Evidence** AC2 account setup and assignment evidence<br>**Approval/review** Platform check at SM4 | **Activity/gate IDs** A10<br>**Estimate** Milestone 2 activity estimate: A10. |
| **3.3.3**<br>Company, project and department records | Organization records and cross-project department relationships.<br>**Boundary** Company and project structures. Transcript context is in 3.4.1. | **Accountable** R3 | Company administration, four departments and user assignment satisfy AC2 within ten minutes.<br>**Evidence** Timed AC2 setup evidence<br>**Approval/review** Platform check at SM4 | **Activity/gate IDs** A11<br>**Estimate** Milestone 2 activity estimate: A11. |
| **3.4.1**<br>Bilingual transcript intake | English and Egyptian Arabic text paste/upload, project and department context, and right-to-left display.<br>**Boundary** Transcript entry. AI processing results are in 3.4.2. | **Accountable** R2 | Text up to 10,000 words can be submitted with correct context and Arabic display as in AC3.<br>**Evidence** AC3 input and display results<br>**Approval/review** AC3 verification | **Activity/gate IDs** A12<br>**Estimate** Milestone 2 activity estimate: A12. |
| **3.4.2**<br>AI task extraction service | Extraction instructions and proposals with title, owner or department, deadline, priority and source sentence.<br>**Boundary** Service behavior. The controlled test fixture and results are in 4.2.1. | **Accountable** R4 | At least 70% of reference tasks are proposed, every proposal has its source sentence, and 2,000 words process in under 60 seconds.<br>**Evidence** AC4 fixture results and timing, with O3 evidence by SM5<br>**Approval/review** AC4 verification and O3 at SM5 | **Activity/gate IDs** A13<br>**Estimate** Milestone 2 activity estimate: A13. |
| **3.4.3**<br>Human task review and confirmation | Proposal review, field editing, deletion, manual additions and confirmation record.<br>**Boundary** Review and saving of proposals. Automated extraction is in 3.4.2. | **Accountable** R2 | AC5 passes for all editable fields, deletion, addition and the saved confirmation and edit flags.<br>**Evidence** Before/after review cases and saved confirmation records<br>**Approval/review** AC5 verification | **Activity/gate IDs** A14<br>**Estimate** Milestone 2 activity estimate: A14. |
| **3.5.1**<br>Department assignments, sub-tasks and meeting follow-ups | Department task routing, member assignments, sub-tasks and linked follow-up meetings.<br>**Boundary** Department work allocation. Status and roll-up are in 3.5.2. | **Accountable** R3 | AC6 passes for workspace routing, sub-tasks and department meeting follow-ups under the same parent.<br>**Evidence** AC6 workflow evidence<br>**Approval/review** AC6 verification | **Activity/gate IDs** A15<br>**Estimate** Milestone 2 activity estimate: A15. |
| **3.5.2**<br>Deadline, progress and status tracking | Deadline, completion percentage, average sub-task progress and status automation.<br>**Boundary** Task status and progress. Project management variance reports are in 4.1.1. | **Accountable** R3 | AC7 passes for parent averages and on track, at risk and overdue cases, including the 20-point rule.<br>**Evidence** AC7 rule and boundary cases<br>**Approval/review** AC7 verification | **Activity/gate IDs** A16<br>**Estimate** Milestone 2 activity estimate: A16. |
| **3.6.1**<br>Material register and task links | Material records, needed/ordered/delivered/used quantities, transactions and task links.<br>**Boundary** Construction materials. Dashboard displays are in 3.7.3. | **Accountable** R4 | AC8 material recording and task links pass, with transactions reflected in quantities.<br>**Evidence** AC8 material records and transaction checks<br>**Approval/review** AC8 verification | **Activity/gate IDs** A17<br>**Estimate** Milestone 2 activity estimate: A17. |
| **3.6.2**<br>Worker register, assignments and clash warnings | Worker and crew records by trade, dated task assignments and clash warnings.<br>**Boundary** Construction personnel assignments. Department task routing is in 3.5.1. | **Accountable** R3 | AC8 worker links and same-date double-booking warning pass.<br>**Evidence** AC8 worker assignment and clash cases<br>**Approval/review** AC8 verification | **Activity/gate IDs** A18<br>**Estimate** Milestone 2 activity estimate: A18. |
| **3.6.3**<br>Construction budget ledger and alerts | Planned construction cost lines, linked actual costs and warning behavior.<br>**Boundary** Budgets used inside CMTS. Project funding and project reporting are in 2.2.2 and 4.1.1. | **Accountable** R4 | AC8 shows task-linked records and warnings when actual construction cost exceeds planned cost.<br>**Evidence** AC8 construction ledger and warning cases<br>**Approval/review** AC8 verification | **Activity/gate IDs** A19<br>**Estimate** Milestone 2 activity estimate: A19. |
| **3.7.1**<br>Department report drafts | Daily and weekly draft output from task and resource data for a selected department and period.<br>**Boundary** Draft generation. Editing, approval and routing are in 3.7.2. | **Accountable** R4 | AC9 drafts the selected report in under 30 seconds, with figures matching source data.<br>**Evidence** Timed draft and source reconciliation<br>**Approval/review** AC9 verification | **Activity/gate IDs** A20<br>**Estimate** Milestone 2 activity estimate: A20. |
| **3.7.2**<br>Report review, approval and routing | Department-head editing, approval, return with comments and next-level delivery.<br>**Boundary** Product report workflow. Project sponsor validation is in 4.2.6. | **Accountable** R3 | AC9 passes for editing, return comments and delivery of the approved report.<br>**Evidence** Report state and routing evidence<br>**Approval/review** AC9 verification | **Activity/gate IDs** A21<br>**Estimate** Milestone 2 activity estimate: A21. |
| **3.7.3**<br>Management dashboard | Task status counts, overdue items and construction material, worker and cost totals.<br>**Boundary** Product management views. Source records stay in 3.5 and 3.6. | **Accountable** R2 | AC9 views reconcile to source data at the chosen level.<br>**Evidence** Dashboard snapshots and source comparison<br>**Approval/review** AC9 verification | **Activity/gate IDs** A22<br>**Estimate** Milestone 2 activity estimate: A22. |
| **3.8.1**<br>Quality assurance evidence | Process standards, reviews and unit-test/coverage evidence from delivery.<br>**Boundary** QA1–QA5 records. Product verification evidence and change decisions are referenced from 4.2 and 4.1.3. | **Accountable** R1<br>**Contributors** R2, R3, R4 | Required reviews and applicable coverage checks are evidenced against the QA plan.<br>**Evidence** Review notes, coding standard, peer review and coverage report<br>**Approval/review** Milestone assurance reviews | **Activity/gate IDs** A03, A04, A06, A07, A08, SM3, A09, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22<br>**Estimate** QA1–QA5 identify these activities. Cross-role review effort is not separately identified in the estimates. |
| **3.8.2**<br>Corrected CMTS build | Corrected version and links to addressed defects.<br>**Boundary** Product fixes. Defect status and independent regression evidence are in 4.2.5. | **Accountable** R2<br>**Contributors** R3, R4 | The corrected version identifies the resolved defects and is available for retest.<br>**Evidence** Version/release reference and linked fix records<br>**Approval/review** Release readiness review | **Activity/gate IDs** A25<br>**Estimate** Milestone 2 activity estimate: A25. |
| **3.9.1**<br>Production release | Running production CMTS release.<br>**Boundary** Deployment outcome. Sponsor acceptance and handover are in 4.2.6 and 5.1.1. | **Accountable** R3 | The intended version runs on the approved hosting under AC10.<br>**Evidence** Deployment record identifying the approved version and confirming it is running at SM6<br>**Approval/review** Deployment checkpoint SM6 | **Activity/gate IDs** A26<br>**Estimate** Milestone 2 activity estimate: A26. |
| **3.9.2**<br>Site and office user manual | Issued user guidance for both audiences.<br>**Boundary** Manual and covered workflows. Training delivery records are in 3.9.3. | **Accountable** R1 | The issued manual covers the agreed site and office workflows.<br>**Evidence** Versioned manual and review record<br>**Approval/review** Project manager review | **Activity/gate IDs** A27<br>**Estimate** Milestone 2 activity estimate: A27. |
| **3.9.3**<br>Site and office training records | Materials, delivery and audience evidence for site and office users.<br>**Boundary** Training of the agreed audiences. Product usability acceptance is in 4.2.3. | **Accountable** R1<br>**Contributors** R2 | Both sessions cover the agreed workflows and record participation.<br>**Evidence** Materials, attendance and completion records<br>**Approval/review** Before handover | **Activity/gate IDs** A28<br>**Estimate** Milestone 2 activity estimate: A28. |
| **4.1.1**<br>Scope, schedule and cost status reports | Scope, schedule and cost variance reporting including milestone SPI.<br>**Boundary** Performance comparisons. Action history and change decisions are in 4.1.2 and 4.1.3. | **Accountable** R1 | Each milestone has status evidence against the baselines. SPI below 90% is escalated per QM12.<br>**Evidence** Milestone status reports with review feedback relevant to variances, and QM12/QA7 evidence<br>**Approval/review** Milestone reviews | **Activity/gate IDs** SM1, SM2, SM3, SM4, SM5, SM6, SM7<br>**Estimate** SM1–SM7 are review gates. Recurring reporting labor has no identified activity-level estimate. |
| **4.1.2**<br>Risk reviews and corrective-action log | Updated risks, triggers, corrective actions, owners and due dates.<br>**Boundary** Review history and operational actions. Initial risks are in 2.2.3 and baseline change decisions in 4.1.3. | **Accountable** R1 | Review entries record disposition and a responsible owner for each open action.<br>**Evidence** Dated risk updates and corrective actions with owners and follow-through<br>**Approval/review** Milestone reviews | **Activity/gate IDs** SM1, SM2, SM3, SM4, SM5, SM6, SM7<br>**Estimate** Milestone reviews provide trace. Risk-review and corrective-action labor is unconfirmed. |
| **4.1.3**<br>Integrated change decision record | Change requests, impact assessments, sponsor and project manager decisions, baseline updates and notifications.<br>**Boundary** Integrated baseline changes. Product report approvals are in 3.7.2. | **Accountable** R1 | Decisions are recorded and approved updates are traceable and communicated.<br>**Evidence** Change log, recorded decisions, affected baseline versions and notifications<br>**Approval/review** Sponsor and project manager as CCB | **Activity/gate IDs** Throughout project (QA6)<br>**Estimate** QA6 applies throughout the project. No scheduled activity or approved labor estimate is identified. |
| **4.2.1**<br>Functional, integration and AI test evidence | Functional/integration results and the controlled ten-transcript fixture with expected tasks.<br>**Boundary** Product evidence for features and AI. Performance, usability and security have separate packages. | **Accountable** R3<br>**Contributors** R4 | AC1–AC9 functional cases pass. The AC4 sample, expected tasks, recall, provenance and timing are recorded.<br>**Evidence** Cases and results; five English and five Egyptian Arabic transcripts with two-member reference lists<br>**Approval/review** QC2/QC3 and O3 checkpoint | **Activity/gate IDs** A13, A14, A23<br>**Estimate** Milestone 2 activity estimate: A13, A14, A23. |
| **4.2.2**<br>Performance test results | Product performance results against AC10.<br>**Boundary** Page-load performance. AI extraction and report timing are tracked with feature evidence. | **Accountable** R3 | Page-load time is under 3 seconds at the 95th percentile with 50 concurrent users.<br>**Evidence** Staging load-test results and measured percentile<br>**Approval/review** QC4 review | **Activity/gate IDs** A23<br>**Estimate** Milestone 2 activity estimate: A23. |
| **4.2.3**<br>Usability test results | Observed site and office task attempts and satisfaction ratings.<br>**Boundary** Usability testing evidence. Training delivery is in 3.9.3. | **Accountable** R2<br>**Contributors** R1 | Five users perform four tasks each, with at least 18 of 20 unaided and average rating at least 4 out of 5.<br>**Evidence** Observed attempts and rating summaries<br>**Approval/review** QC6 and O4 review | **Activity/gate IDs** A24<br>**Estimate** Milestone 2 activity estimate: A24. |
| **4.2.4**<br>Security test results | Permission, department isolation and input-check results.<br>**Boundary** Product security test evidence. Rules and implementation are in 2.1.4 and 3.3.1. | **Accountable** R1<br>**Contributors** R2 | All permission cases pass under AC1, including attempts to access another department’s tasks.<br>**Evidence** Role scripts and results<br>**Approval/review** QC5 review | **Activity/gate IDs** A24<br>**Estimate** Milestone 2 activity estimate: A24. |
| **4.2.5**<br>Defect and regression record | Defect dispositions, retest results and regression evidence.<br>**Boundary** Verification and defect history. Fixes reside in 3.8.2. | **Accountable** R2<br>**Contributors** R3, R4 | Failed cases and critical flows pass retest, with no open critical or high defects at acceptance.<br>**Evidence** Defect register, retest log and version references<br>**Approval/review** QC7 and release readiness review | **Activity/gate IDs** A25<br>**Estimate** Milestone 2 activity estimate: A25. |
| **4.2.6**<br>Sponsor scope-validation record | Sponsor demonstration and signed acceptance for AC1–AC10.<br>**Boundary** Formal validation. Handover and closure reference the signature in 5.1. | **Accountable** R1<br>**Contributors** R3 | Sponsor signs after the criteria pass and blocking defects are resolved.<br>**Evidence** Demonstration record and signed acceptance<br>**Approval/review** Sponsor signature under AC10 | **Activity/gate IDs** A29<br>**Estimate** Milestone 2 activity estimate: A29. |
| **5.1.1**<br>Handover and transition record | Technical release and manual references, known limitations, permitted open items and support information.<br>**Boundary** Transfer to the recipient. Formal acceptance evidence is referenced from 4.2.6. | **Accountable** R1<br>**Contributors** R3 | Recipient acknowledges the handover and receives the required notes and materials.<br>**Evidence** Handover checklist, notes and acknowledgment<br>**Approval/review** Receiving party confirms transition | **Activity/gate IDs** A29<br>**Estimate** Milestone 2 activity estimate: A29. |
| **5.1.2**<br>Closure archive and lessons learned | Archived baselines, acceptance/transition evidence, final records and lessons.<br>**Boundary** Closure index and lessons. Source documents remain in their owning packages. | **Accountable** R1 | The sponsor and team can verify acceptance, transition, archived records and closure at SM7.<br>**Evidence** Archive index with links to approved baselines, acceptance, handover, lessons and the SM7 closure record<br>**Approval/review** Closure checkpoint SM7 | **Activity/gate IDs** A29, A30, SM7<br>**Estimate** QA8 links lessons to A29/A30. Archive and closure preparation hours are unconfirmed. |
| **5.2.1**<br>Final integrated report | Integrated scope, schedule, cost and quality report.<br>**Boundary** Final report artifact. Closure filing is in 5.1.2. | **Accountable** R1<br>**Contributors** R2 | The report reconciles scope, schedule, base cost, budget and quality evidence for sponsor review.<br>**Evidence** Final report, trace table and review record<br>**Approval/review** Sponsor review | **Activity/gate IDs** A30<br>**Estimate** Milestone 2 activity estimate: A30. |
| **5.2.2**<br>Team presentation and slides | Slide deck, presenter assignments and delivery evidence.<br>**Boundary** Final project presentation. A30 explicitly covers preparation. | **Accountable** R1 | The deck is submitted as required and each team member presents within the agreed presentation format.<br>**Evidence** Submitted deck, presenter allocation and delivery record<br>**Approval/review** Presentation review | **Activity/gate IDs** A30<br>**Estimate** A30 covers preparation. Live delivery time and its position relative to SM7 are unconfirmed. |

The scope statement, the WBS and this dictionary together are the scope baseline.

## 5. Project deliverables

D1 to D8 are the project deliverable families. WBS references can span several process groups. Scheduled finish dates are based on the activities charged to each family. D1’s scheduled work ends on day 83. Its closure evidence links to SM7 on day 85, and the timing of live presentation delivery is open for owner confirmation.

| ID | Deliverable | WBS coverage | Accepted when | Scheduled finish (day, date) |
|---|---|---|---|---|
| D1 | Project management documents | 1.1, 2.1.1, 2.1.2, 2.1.3, 2.2, 2.3, 3.8.1, 4.1, 5.1.2, 5.2 | Sponsor approves the charter (SM1), the scope baseline (SM2) and the final report. | 83 (28 Apr 2027) |
| D2 | Requirements and design | 2.1.4, 3.1 | Sponsor approves requirements (SM2) and designs pass review (SM3). | 23 (3 Feb 2027) |
| D3 | Platform foundation | 3.2, 3.3 | Role permission tests pass and the administrative setup meets AC1 and AC2. | 34 (18 Feb 2027) |
| D4 | Meeting input and AI task extraction | 3.4, 4.2.1 | AC3, AC4 and AC5 pass. | 43 (3 Mar 2027) |
| D5 | Task assignment and tracking | 3.5 | AC6 and AC7 pass. | 57 (23 Mar 2027) |
| D6 | Materials, workers and budget tracking | 3.6 | AC8 passes. | 42 (2 Mar 2027) |
| D7 | Reports and dashboard | 3.7 | AC9 passes. | 66 (5 Apr 2027) |
| D8 | Testing, deployment and training | 3.8.2, 3.9, 4.2, 5.1.1 | System is deployed, both user groups are trained, no critical or high defect is open, and the sponsor signs acceptance (AC10). | 85 (30 Apr 2027) |
