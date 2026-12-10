# Milestone 1: Project initiation and planning

Construction Meeting-to-Task System (CMTS)

Project Management, term 5. Topic: scope management.

Team: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

## 1. Project charter

| Field | Entry |
|---|---|
| Project title | Construction Meeting-to-Task System (CMTS) |
| Sponsor | Course instructor, acting as the sponsor of this academic project |
| Project manager | The team member who holds role R1 (the team names this person) |
| Planned start | 4 January 2027 |
| Planned finish | 4 May 2027 (working day 86.67, week 18) |
| Budget | $40,071.99 (cost baseline $38,163.80 plus management reserve $1,908.19) |

### Purpose and business justification

Construction companies hold many meetings: site coordination, weekly progress, procurement, safety talks. Decisions are made out loud and written down later, if at all. Action items end up in notebooks, chat messages and spreadsheets. A manager often learns that a task slipped only after its deadline has passed, and department reports are typed by hand from memory and scattered notes.

The CMTS turns the text of a meeting into tasks. A user pastes the transcript of a meeting (a separate speech-to-text tool produces it). The system proposes tasks with an owner or department, a deadline and a priority. People review and edit every proposal before it is saved. Saved tasks go to departments. Each department has its own workspace where it can hold meetings and split tasks into sub-tasks. The system follows each task against its deadline, keeps track of materials, workers and budget, and drafts reports. The reviewer approves a report, and the system sends it to the manager one level up.

Two drivers lead to this project. Managers need to see the real state of work without calling each foreman, and speech-to-text tools and language models now make it practical to read a meeting and list its action items. The expected value is saved reporting time, fewer missed deadlines and clearer accountability. The cost is the project budget of $40,071.99.

### Measurable objectives and success criteria

The charter keeps these at headline level. Section 3 has the full SMART objectives.

- Deliver and deploy the system with all ten acceptance criteria met by 4 May 2027.
- Keep spending within the budget of $40,071.99.
- Have the AI propose at least 70% of the tasks on the team's test set of ten transcripts.
- Reach 90% unaided task completion and an average satisfaction rating of at least 4 out of 5 in usability testing.

### High-level requirements and scope

The system has eight features: accounts, roles and the company, project and department structure; meeting transcript input; AI task extraction with human review and edit; task assignment to departments with sub-tasks; deadline and progress tracking; tracking of materials, workers and budget; auto-drafted reports with an approval chain; and a dashboard. Speech-to-text, a native mobile app, offline mode and integrations with other software are out of scope. Section 2 gives the detail.

### Summary milestones and budget

| ID | Milestone | Working day | Date |
|---|---|---:|---|
| SM1 | Charter approved | 3.00 | 6 Jan 2027 |
| SM2 | Requirements and scope approved | 14.67 | 22 Jan 2027 |
| SM3 | Design complete | 23.00 | 3 Feb 2027 |
| SM4 | Platform ready | 34.50 | 19 Feb 2027 |
| SM5 | Build complete | 67.84 | 7 Apr 2027 |
| SM6 | System deployed | 81.67 | 27 Apr 2027 |
| SM7 | Project closed | 86.67 | 4 May 2027 |

The project budget is $40,071.99. Milestone 2 shows how it is built up.

### Key stakeholders

The grid placement follows the course power and interest grid.

| Stakeholder | Group | Power | Interest | Strategy |
|---|---|---|---|---|
| Sponsor (course instructor) | Internal, primary | High | High | Manage closely |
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
- Schedule: 4 January 2027 to 4 May 2027.
- Cost: $40,071.99.
- Quality: the ten acceptance criteria in section 2 and the targets in Milestone 3.
- Resources: four people and one AI service.
- Stakeholder expectations: the sponsor accepts the system at the end, and users must be able to use it after short training.

These constraints are linked. If the sponsor asked for an earlier end date with no extra money, the project manager would present the options and the sponsor would choose. Adding people raises cost, overlapping work raises the risk of rework, and moving the review and approval chain (work package 7.2) to a later release would bring the end date forward by about three working days.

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
| Sponsor | Course instructor | | |
| Project manager | Team member holding role R1 | | |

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

The scope baseline is the approved scope statement, the WBS and the WBS dictionary. Any change to it goes through one path: a written change request, an impact analysis (scope, time, cost, quality and risk), a decision by the change control board, an update of the plans and baselines, and a message to everyone affected. The board is the sponsor and the project manager. Small changes use the same path with a short form.

## 3. Project objectives

### SMART objectives

| ID | Objective | Specific and measurable | Time-bound |
|---|---|---|---|
| O1 | Deliver the system | All ten acceptance criteria in section 2 pass | 4 May 2027 (working day 86.67) |
| O2 | Control cost | Total spending stays within $40,071.99 | 4 May 2027 |
| O3 | Make the AI useful | The AI proposes at least 70% of the tasks on the ten-transcript test set, and every proposal shows its source sentence | 7 Apr 2027 (SM5, build complete) |
| O4 | Make it usable | In usability testing with five site and office users, at least 18 of 20 task attempts are completed unaided and the average satisfaction rating is at least 4 out of 5 | 14 Apr 2027 (end of activity A24, usability and security tests) |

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
- The project finishes by 4 May 2027 within $40,071.99.
- No critical or high defect is open.

Outcome and benefit measures. The company measures these after the project closes, during a pilot, and the pilot sets the starting values:

- At least 80% of action items from a meeting are saved as tasks with an owner and a deadline within one day of the meeting.
- The time to produce a department report falls by half.
- The share of tasks that finish overdue falls by 20% in the first quarter of use.

Stakeholder measures:

- The sponsor accepts the system.
- Site and office users give an average satisfaction rating of at least 4 out of 5.

## 4. Work breakdown structure (WBS)

The WBS is deliverable-oriented. Level 1 holds the eight deliverables, level 2 holds 25 work packages, and every element is a noun. A work package is the lowest level: it is small enough to estimate, schedule and give to one owner. The work packages cover all the project work and nothing else, so each level adds up to the level above (the 100% rule). The activities that produce each work package are in Milestone 2.

### WBS

Construction Meeting-to-Task System (CMTS)

- 1.0 Project management documents
  - 1.1 Project charter
  - 1.2 Scope baseline
  - 1.3 Schedule and budget baseline
  - 1.4 Quality plan
  - 1.5 Final report and presentation
- 2.0 Requirements and design
  - 2.1 Requirements document
  - 2.2 User interface design
  - 2.3 Architecture and database design
- 3.0 Platform foundation
  - 3.1 Development environment
  - 3.2 Login and roles
  - 3.3 Company, project and department structure
- 4.0 Meeting input and AI task extraction
  - 4.1 Transcript input page
  - 4.2 AI task extraction service
  - 4.3 Task review and edit screen
- 5.0 Task assignment and tracking
  - 5.1 Task assignment and sub-tasks
  - 5.2 Deadline and progress tracking
- 6.0 Materials, workers and budget tracking
  - 6.1 Material register
  - 6.2 Worker register and assignment
  - 6.3 Budget tracking
- 7.0 Reports and dashboard
  - 7.1 Report draft generation
  - 7.2 Review and approval chain
  - 7.3 Dashboard
- 8.0 Testing, deployment and training
  - 8.1 Tested system
  - 8.2 Deployed system
  - 8.3 User manual and training

### WBS dictionary

Owners are team roles. Each role is held by one team member, and the team names them.

| Role | Title |
|---|---|
| R1 | Project manager and analyst |
| R2 | UX designer and frontend developer |
| R3 | Backend developer |
| R4 | AI and integration developer |

| Code | Work package | Description | Owner role | Acceptance criteria |
|---|---|---|---|---|
| 1.1 | Project charter | Charter that authorises the project, names the sponsor and project manager and sets objectives, summary milestones and budget. | R1 | Signed by the sponsor. |
| 1.2 | Scope baseline | Scope statement, WBS and WBS dictionary. Together they form the scope baseline. | R1 | Approved by the sponsor at SM2. |
| 1.3 | Schedule and budget baseline | Activity list, network, schedule and cost estimates combined into the schedule and budget baselines. | R1 | Baselines approved by the sponsor. |
| 1.4 | Quality plan | Quality objectives, metrics, assurance plan and control plan. | R2 | Approved by the sponsor before the build starts. |
| 1.5 | Final report and presentation | Final integrated report and the presentation delivered to the sponsor. | R1 | Report and slides accepted by the sponsor. |
| 2.1 | Requirements document | Collected and written requirements (business, stakeholder, functional, non-functional and transition) with source and priority. | R2 | Every requirement is testable and the sponsor approves the document. |
| 2.2 | User interface design | Screens and navigation for every role, including right-to-left display of Arabic text. | R2 | Design reviewed at SM3 with at least one site user and one office user. |
| 2.3 | Architecture and database design | System architecture, database model, access rules by role and department, and the AI service interface. | R3 | Design reviewed at SM3 against the requirements. |
| 3.1 | Development environment | Code repository, hosting for development and production, and the AI service account. | R4 | A team member can deploy a blank page to the hosting from the repository. |
| 3.2 | Login and roles | Sign-in and role-based access for the five roles. | R3 | AC1 passes. |
| 3.3 | Company, project and department structure | Company, project and department records with the parent-child relation between them. | R3 | AC2 passes. |
| 4.1 | Transcript input page | Page that accepts pasted meeting text in English or Egyptian Arabic and links it to a project and department. | R2 | AC3 passes. |
| 4.2 | AI task extraction service | Service that sends the transcript to the AI model and returns proposed tasks with owner or department, deadline, priority and source sentence. | R4 | AC4 passes on the 10-transcript test set. |
| 4.3 | Task review and edit screen | Screen where a person reviews, edits, adds or removes proposed tasks before saving. | R2 | AC5 passes. |
| 5.1 | Task assignment and sub-tasks | Assigning saved tasks to departments, splitting them into sub-tasks and holding department meetings that create more tasks. | R3 | AC6 passes. |
| 5.2 | Deadline and progress tracking | Progress updates, parent roll-up and the on track, at risk and overdue status rule. | R3 | AC7 passes. |
| 6.1 | Material register | Register of materials with quantities, deliveries and links to tasks. | R4 | AC8 passes for materials. |
| 6.2 | Worker register and assignment | Register of workers and crews with assignment to tasks and a clash check. | R3 | AC8 passes for workers. |
| 6.3 | Budget tracking | Planned and actual cost by project and department, linked to tasks. | R4 | AC8 passes for budget. |
| 7.1 | Report draft generation | Report drafts built from task, material, worker and budget data for a chosen period. | R4 | AC9 passes for draft generation. |
| 7.2 | Review and approval chain | Edit, approve or return steps that send a report up the company, project and department chain. | R3 | AC9 passes for approval. |
| 7.3 | Dashboard | Dashboard of task status, overdue items, materials, workers and budget for each level. | R2 | AC9 passes for dashboard. |
| 8.1 | Tested system | Functional, integration, usability and security testing, followed by defect fixes and retest. | R3 | No open critical or high defect. |
| 8.2 | Deployed system | System running on the hosting and handed to the sponsor. | R3 | Sponsor signs the acceptance (AC10). |
| 8.3 | User manual and training | User manual and training sessions for site and office users. | R1 | Manual issued and training held. |

The scope statement, the WBS and this dictionary together are the scope baseline.

## 5. Project deliverables

Each level 1 element of the WBS is one deliverable. A deliverable is accepted when its acceptance criteria pass.

| ID | WBS element | What is delivered | Accepted when | Finish (working day, date) |
|---|---|---|---|---|
| D1 | 1.0 Project management documents | Charter, scope baseline, schedule and budget baseline, quality plan, final report and presentation. | The sponsor approves the charter (SM1), the scope baseline (SM2) and the final report. | 86.67 (4 May 2027) |
| D2 | 2.0 Requirements and design | Requirements document, user interface design, architecture and database design. | The sponsor approves the requirements (SM2) and the designs pass review (SM3). | 23.00 (3 Feb 2027) |
| D3 | 3.0 Platform foundation | Development environment, login and roles, company, project and department structure. | Role permission tests pass for every role (AC1) and users can create the company, project and department structure (AC2). | 34.50 (19 Feb 2027) |
| D4 | 4.0 Meeting input and AI task extraction | Page to paste a meeting transcript, AI service that proposes tasks, screen to review and edit them. | AC3, AC4 and AC5 pass. | 43.84 (4 Mar 2027) |
| D5 | 5.0 Task assignment and tracking | Assignment of tasks to departments with sub-tasks, and deadline and progress tracking with the status rule. | AC6 and AC7 pass. | 58.34 (25 Mar 2027) |
| D6 | 6.0 Materials, workers and budget tracking | Registers for materials and workers, and budget tracking linked to tasks. | AC8 passes. | 42.84 (3 Mar 2027) |
| D7 | 7.0 Reports and dashboard | Auto-drafted reports, the review and approval chain, and the dashboard. | AC9 passes. | 67.84 (7 Apr 2027) |
| D8 | 8.0 Testing, deployment and training | Tested and deployed system, user manual and user training. | No open critical or high defect, system is deployed, users are trained and the sponsor signs the acceptance (AC10). | 86.67 (4 May 2027) |
