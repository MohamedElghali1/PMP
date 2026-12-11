# Milestone 3: Quality management and final submission

Construction Meeting-to-Task System (CMTS)

Project Management, term 5. Topic: quality management and integration.

Team: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

The course files do not cover quality management, so sections 1 to 4 follow PMBOK basics. Section 5 (the final integrated report) uses the course material on integration management, and section 6 (the presentation) uses the course presentation guide. Scope comes from Milestone 1 and the schedule and budget from Milestone 2. The acceptance criteria AC1 to AC10, the roles R1 to R4, the deliverables D1 to D8 and the activity IDs are the ones defined there.

## 1. Quality objectives

WBS 2.3.1 defines the quality objectives and measurement specification. Each objective is checked by the metrics in section 2.

| ID | Quality objective | Linked to |
|---|---|---|
| QO1 | Every function works as specified: all ten acceptance criteria pass at acceptance. | AC1 to AC10 |
| QO2 | Users can see and change only what their role and department allow. | AC1 |
| QO3 | The AI proposes most of the tasks a person would list, shows where each came from, and never saves a task without a person's confirmation. | AC4, AC5 |
| QO4 | Site and office users can complete the main tasks unaided and are satisfied with the system. | Objective O4 |
| QO5 | Pages load fast enough for office and site use. | AC10 |
| QO6 | Figures in drafted reports and on the dashboard match the task, material, worker and budget data. | AC8, AC9 |
| QO7 | Changes to tasks, statuses and reports are recorded with who made them and when. | AC5, AC7, AC9 |
| QO8 | The team follows the quality plan: all code is reviewed, the rules are covered by unit tests and the schedule stays close to plan. | Objectives O1, O2 |

## 2. Quality metrics

A metric says how an objective is measured. Schedule performance uses the course formula `SPI = EV / PV`, where EV is the planned cost of the work actually completed and PV is the planned cost of the work scheduled up to that day. An SPI below 1 means the project is behind schedule. The PV values at each milestone are in Milestone 2, section 8.

| ID | Objective | Metric | Target | How it is measured | When | Owner |
|---|---|---|---|---|---|---|
| QM1 | QO1 | Acceptance criteria that pass | 10 of 10 | Test cases written from AC1 to AC10 | A23, A25, A29 | R3 |
| QM2 | QO1 | Open critical or high defects at acceptance | 0 | Defect log | A29 (30 Apr 2027) | R3 |
| QM3 | QO2 | Role permission test cases that pass | 100% | Script of allowed and forbidden actions for each of the five roles | A24 | R1 |
| QM4 | QO3 | Share of tasks on the test set that the AI proposes | At least 70% | Ten transcripts (five English, five Egyptian Arabic) with task lists written beforehand by two members | A14 and A23 | R4 |
| QM5 | QO3 | Proposed tasks that show a source sentence | 100% | Check of every proposal on the test set | A14 and A23 | R4 |
| QM6 | QO4 | Usability task attempts completed unaided | At least 18 of 20 | Five participants, four main tasks each, observed | A24 (9 Apr 2027) | R2 |
| QM7 | QO4 | Average satisfaction rating | At least 4 out of 5 | Rating after the usability test | A24 | R2 |
| QM8 | QO5 | Page load time, 95th percentile, 50 users online | under 3 seconds | Load test on the staging copy, five runs | A23 | R3 |
| QM9 | QO6 | Report and dashboard figures that match the source data | 100% | Ten report test cases checked line by line | A23 | R4 |
| QM10 | QO7 | Task, status and report changes that appear in the change log | 100% | Test cases that change each record type | A23 | R3 |
| QM11 | QO8 | Code changes reviewed by a second member before merging | 100% | Review record in the repository | A10 to A22 | R1 |
| QM12 | QO8 | Schedule performance index | At least 90% | EV divided by PV, as a percentage, at each milestone, SM1 to SM7 | Each milestone | R1 |
| QM13 | QO8 | Line coverage of unit tests on the status rule, the roll-up and the access rules | At least 70% | Coverage report | A10 to A22 | R3 |

An SPI below 90% triggers a check of the delayed activities and a decision on corrective action by the project manager and sponsor.

## 3. Quality assurance plan

The assurance plan is WBS 2.3.2. QA1 to QA5 supply process evidence for 3.8.1. QA6 and QA7 link to the project control records in 4.1. QA8 links to closure in 5.1.2. The dictionary identifies where labor coverage is unconfirmed.

| ID | Assurance activity | When | Owner | Output |
|---|---|---|---|---|
| QA1 | Requirements review with the sponsor. The sponsor has two working days to review the requirements and the scope statement. | A03 and A04 to SM2 (22 Jan 2027) | R1 | Approved requirements |
| QA2 | Design review of the screens, the architecture, the database and the access rules against the requirements. One site user and one office user join the review. | SM3 (3 Feb 2027) | R1 | Review notes and approved designs |
| QA3 | Test planning. Test cases are written from the acceptance criteria while the quality plan is written, and extended with each module. | A06, then A10 to A22 | R2 | Test case list |
| QA4 | Coding standard and peer code review. The team agrees a short coding standard when the environment is set up, and a second member reviews every change before it is merged. | A09, then A10 to A22 | R1 | Standard and review records |
| QA5 | Unit tests written with each module for the status rule, the roll-up, the access rules and the report figures. | A10 to A22 | R3 and R4 | Unit tests and coverage report |
| QA6 | Change control. Every change to the scope baseline goes through the path in Milestone 1, section 2. | Whole project | R1 | Change log |
| QA7 | Process audit at each milestone. The project manager compares the plan with what happened: SPI, reviews done, open defects and changes. | SM1 to SM7 | R1 | Audit note per milestone |
| QA8 | Lessons learned. The team records what worked and what did not. | A29 and A30 | R1 | Lessons learned list |

## 4. Quality control plan

Quality control finds defects in the product by testing it against the requirements. The test cases come from the acceptance criteria and the metrics in section 2. WBS 2.3.3 defines the plan. Packages 4.2.1 to 4.2.5 hold product test evidence, and 4.2.6 holds signed sponsor validation.

| ID | Test | What it checks | When | Owner | Pass rule |
|---|---|---|---|---|---|
| QC1 | Unit tests | The status rule, the roll-up, access rules and report figures | A10 to A22, while each module is built | R3 and R4 | All pass, coverage at least 70% |
| QC2 | Functional and integration tests | Each acceptance criterion, and the modules working together | A23 (6 Apr 2027 to 13 Apr 2027) | R3 and R4 | All test cases for AC1 to AC9 pass |
| QC3 | AI test set | Share of tasks proposed and source sentences, on the ten transcripts | A14 and A23 | R4 | At least 70% proposed, 100% with a source sentence |
| QC4 | Performance test | Page load with 50 concurrent users | A23 | R3 | Under 3 seconds at the 95th percentile |
| QC5 | Security test | Role permission scripts, attempts to open another department's tasks, input checks | A24 | R1 | 100% of permission cases pass |
| QC6 | Usability test | Five users, four main tasks each, plus a satisfaction rating | A24 (6 Apr 2027 to 9 Apr 2027) | R2 | At least 18 of 20 attempts unaided, rating at least 4 out of 5 |
| QC7 | Regression test | Every failed case and every critical flow after the fixes | A25 | R2, R3 and R4 | All pass |
| QC8 | Acceptance test | A demonstration of AC1 to AC10 with the sponsor | A29 | R1 | Sponsor signs |

Every defect goes into a defect log with an ID, severity, steps to reproduce, who found it, the owner and the status.

| Severity | Meaning | Decision |
|---|---|---|
| Critical | Data loss, a security hole or the system is down | Must be fixed before acceptance |
| High | A main function fails and there is no workaround | Must be fixed before acceptance |
| Medium | A function fails but a workaround exists | Fixed if time allows, otherwise written in the handover notes |
| Low | A cosmetic or minor problem | Added to the backlog |

The project can be accepted when no critical or high defect is open, all test cases for the acceptance criteria pass and the sponsor signs.

## 5. Final integrated report

### Project summary

The Construction Meeting-to-Task System (CMTS) is a web application that turns meeting transcripts into tasks for construction companies. The AI proposes tasks and people confirm them. The system assigns the tasks to departments, follows them against their deadlines, tracks materials, workers and budget, and drafts reports that are approved level by level. The project is a plan for a minimum viable product. This report brings together the scope (Milestone 1), the schedule and budget (Milestone 2) and the quality plan (this milestone).

| Item | Value |
|---|---|
| Deliverable families | 8 (D1 to D8) |
| Process groups | 5 |
| Deliverable groups | 17 |
| Work packages | 49 |
| Activities and milestones | 30 activities, 7 milestones |
| Duration | 85 working days, 4 January 2027 to 30 Apr 2027 |
| Critical activities | 17 of 30 |
| Effort | 1,236 hours by four roles |
| Cost baseline | $37,562 |
| Project budget | $39,440 |
| Acceptance criteria | 10 |
| Quality metrics | 13 |

### Scope summary

The scope is eight features: accounts and structure, meeting transcript input, AI task extraction with review, assignment to departments with sub-tasks, deadline and progress tracking, tracking of materials, workers and budget, drafted and approved reports, and a dashboard. Speech-to-text, a native mobile app, offline mode, integrations, an Arabic interface, model training and real company data are excluded. The scope baseline is the scope statement, the WBS and the WBS dictionary, and it changes only through change control.

### Schedule summary

The project runs 85 working days, from 4 January 2027 to 30 Apr 2027. There is one critical path (A01, SM1, A02, A03, SM2, A07, SM3, A10, A11, SM4, A12, A14, A15, A16, A20, A21, SM5, A23, A25, A26, SM6, A28, A29 and SM7). The smallest float on a non-critical activity is 1 day, so the schedule has little slack.

| ID | Milestone | Working day | Date |
|---|---|---:|---|
| SM1 | Charter approved | 3 | 6 Jan 2027 |
| SM2 | Requirements and scope approved | 15 | 22 Jan 2027 |
| SM3 | Design complete | 23 | 3 Feb 2027 |
| SM4 | Platform ready | 34 | 18 Feb 2027 |
| SM5 | Build complete | 66 | 5 Apr 2027 |
| SM6 | System deployed | 80 | 23 Apr 2027 |
| SM7 | Project closed | 85 | 30 Apr 2027 |

### Cost summary

The base cost is $34,147 ($33,832 labor and $315 non-labor). With a 10% contingency reserve the cost baseline is $37,562. A management reserve of 5% brings the project budget to $39,440.

### Quality summary

Eight quality objectives are checked by thirteen metrics. Eight assurance activities prevent defects (reviews, test planning, code review, unit tests, change control, audits and lessons learned) and eight tests find them. The project is accepted when no critical or high defect is open, the acceptance test cases pass and the sponsor signs.

### Integration of scope, time, cost and quality

Each deliverable family links to WBS outputs, costed activities, scheduled finish, acceptance criteria and quality objectives. Shared activities appear in one costed row.

| ID | Deliverable | WBS | Costed activities | Finish day | Cost | Acceptance | Quality objectives |
|---|---|---|---|---:|---:|---|---|
| D1 | Project management documents | 1.1, 2.1.1, 2.1.2, 2.1.3, 2.2, 2.3, 3.8.1, 4.1, 5.1.2, 5.2 | A01, A03, A05, A06, A30 | 83 | $4,752 | Sponsor approves the charter (SM1), the scope baseline (SM2) and the final report. | QO8 |
| D2 | Requirements and design | 2.1.4, 3.1 | A02, A04, A07, A08 | 23 | $5,472 | Sponsor approves requirements (SM2) and designs pass review (SM3). | QO1, QO8 |
| D3 | Platform foundation | 3.2, 3.3 | A09, A10, A11 | 34 | $3,281 | Role permission tests pass and the administrative setup meets AC1 and AC2. | QO1, QO2 |
| D4 | Meeting input and AI task extraction | 3.4, 4.2.1 | A12, A13, A14 | 43 | $4,312 | AC3, AC4 and AC5 pass. | QO1, QO3, QO4 |
| D5 | Task assignment and tracking | 3.5 | A15, A16 | 57 | $3,136 | AC6 and AC7 pass. | QO1, QO7 |
| D6 | Materials, workers and budget tracking | 3.6 | A17, A18, A19 | 42 | $2,688 | AC8 passes. | QO1, QO7 |
| D7 | Reports and dashboard | 3.7 | A20, A21, A22 | 66 | $3,424 | AC9 passes. | QO1, QO5, QO6 |
| D8 | Testing, deployment and training | 3.8.2, 3.9, 4.2, 5.1.1 | A23, A24, A25, A26, A27, A28, A29 | 85 | $7,082 | System is deployed, both user groups are trained, no critical or high defect is open, and the sponsor signs acceptance (AC10). | QO1, QO4, QO5 |

The finish day is the latest finish of the activities charged to the family, counted from 4 January 2027. D1’s day 83 is the current scheduled finish for its costed activities. Project closure evidence belongs to SM7 on day 85. Presentation delivery timing remains open for confirmation. The costs add up to the base cost of $34,147.

### Plan across the five process groups

| Process group | Supporting activities and milestones | Outputs |
|---|---|---|
| 1.0 Initiating | A01, SM1 | Charter and stakeholder register |
| 2.0 Planning | A02, A03, A04, A05, A06, SM2 | Scope and requirements, schedule, resource and cost baselines, risk and quality planning |
| 3.0 Executing | A03, A04, A06, A07, A08, A09, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A25, A26, A27, A28, SM3, SM4, SM5, SM6 | Reviewed designs, implemented CMTS, assurance evidence, corrections, release and user readiness |
| 4.0 Monitoring & Controlling | A13, A14, A23, A24, A25, A29, SM1, SM2, SM3, SM4, SM5, SM6, SM7 | Performance reports, risk and change records, product tests and sponsor validation |
| 5.0 Closing | A29, A30, SM7 | Transition, integrated report, presentation, archive and lessons learned |

Monitoring and controlling runs throughout delivery. The same activity can support outputs across groups. A25 produces the corrected build and regression evidence. A29 supports sponsor validation and handover, with a link to closure. Each retains a single estimate.

### Integrated change control

Any change to scope, schedule, cost or a baseline goes through one path. The requester submits a change request. The project manager analyses the impact on scope, time, cost, quality and risk. The change control board, which is the sponsor and the project manager, decides. The plans and baselines are updated, and the decision is communicated to the team and the sponsor. A failed test or a missed milestone that needs more time or money is handled as a change request too. Even approved small changes are recorded in the change log.

## 6. Presentation

The presentation follows the course format: 10 minutes for the team, then 5 minutes of questions. It has 10 slides, every member presents a part, and the slides are submitted before the session.

| Slide | Title | Content | Presenter | Time |
|---|---|---|---|---|
| 1 | Problem and objectives | Meetings produce decisions that are lost. The problem today, and the four SMART objectives O1 to O4. | Mohamud Abdi Hassan | 1 min |
| 2 | Product and scope | The eight features, the exclusions and the D1–D8 deliverable families. | Mohamud Abdi Hassan | 1 min |
| 3 | Stakeholders | The power and interest grid, with the sponsor, managers, department heads, site staff, subcontractors and the AI provider placed and justified. | Mohamud Abdi Hassan | 1 min |
| 4 | Constraints and trade-offs | Scope, schedule, cost, quality, resources and risk. One trade-off: moving the review and approval chain (3.7.2) to a later release saves about three working days. | Mohamed Mustafa Fathi | 1 min |
| 5 | Outputs, outcomes, benefits and success criteria | The system is the output. The outcome is decisions becoming tasks on the same day. The benefits are less reporting time and fewer overdue tasks. The delivery, outcome, benefit and stakeholder measures. | Mohamed Mustafa Fathi | 1 min |
| 6 | Plan across the five process groups | Initiating, planning, executing, monitoring and controlling, and closing, with the activities in each. | MohamedElghali Elrasheed | 1 min |
| 7 | Schedule | The five-branch WBS, the Gantt chart, the critical path and the finish date, 30 Apr 2027. | MohamedElghali Elrasheed | 1 min |
| 8 | Budget | Resources, the cost breakdown, the reserves and the budget of $39,440. | MohamedElghali Elrasheed | 1 min |
| 9 | Quality | The eight quality objectives, the thirteen metrics, the assurance activities and the tests. | Nour El Deen Mahmoud said | 1 min |
| 10 | Integration and close | The table that links deliverables, time, cost and quality, and the change control path. | Nour El Deen Mahmoud said | 1 min |

Likely questions and short answers:

| Question | Answer |
|---|---|
| How will you measure the benefit? | The company measures it in a pilot after handover: the share of action items saved as tasks within a day, report preparation time and the share of tasks that finish overdue. The pilot sets the starting values. |
| Who decides if the scope changes? | The change control board, which is the sponsor and the project manager, after an impact analysis. |
| What happens if the deadline moves earlier? | The project manager presents the options. Adding people raises cost, overlapping work raises risk of rework, and moving the review and approval chain to a later release saves about three days. The sponsor chooses. |
| Which stakeholder is most likely to resist? | Site staff, who have low power but high interest and may prefer paper and chat. They join the design review and usability test, and the project trains them. |
| Why is the AI target 70%? | A person confirms every task before it is saved, so the AI does not have to be perfect, and a missing task is added by hand. The test set at A14 shows whether 70% is realistic. |
