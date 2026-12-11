# Milestone 3: Quality management and final submission

Construction Meeting-to-Task System (CMTS)

Project Management, term 5. Topic: quality management and integration.

Team: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

Sections 1 to 4 use PMBOK basics for quality planning, assurance and control. The [scope tutorial](../Course%20Content/tutorial_scope.pdf) distinguishes product verification from formal scope acceptance. The [process groups and integration tutorial](../Course%20Content/tutorial_pg_integration.pdf) informs the integrated report and presentation outline. Scope comes from Milestone 1 and the schedule and budget from Milestone 2. The acceptance criteria AC1 to AC10, the roles R1 to R4, the deliverables D1 to D8 and the activity IDs are the ones defined there.

## 1. Quality objectives

WBS 2.3.1 defines the quality objectives and measurement specification. Section 2 gives the target, measurement method, responsible role and verification timing for each objective.

| ID | Quality objective | Linked to |
|---|---|---|
| QO1 | Every function works as specified: all ten acceptance criteria pass at acceptance. | AC1 to AC10 |
| QO2 | Users can see and change only what their role and department allow. | AC1 |
| QO3 | Meet the AI recall, source-sentence and processing targets and require human confirmation before saving tasks. | AC4, AC5, O3 |
| QO4 | Site and office users can complete the main tasks unaided and are satisfied with the system. | Objective O4 |
| QO5 | Pages load fast enough for office and site use. | AC10 |
| QO6 | Figures in drafted reports and on the dashboard match the task, material, worker and budget data. | AC8, AC9 |
| QO7 | Verify the approved task links, task confirmation and edit indicators, and routing of approved reports. | AC5 to AC9 |
| QO8 | Review every code change before merging and meet the unit-test coverage target for the specified rules. | QA4, QA5, QC1 |

## 2. Quality metrics

QM1 to QM11 and QM13 measure product and process quality. QM12 monitors schedule performance under project controls.

| ID | Objective | Metric | Target | How it is measured | When | Owner |
|---|---|---|---|---|---|---|
| QM1 | QO1 | Acceptance criteria that pass | 10 of 10 | AC1 to AC10 evidence from the QC checks, including timed and boundary cases in QC2 to QC4 and the deployment and acceptance records in QC8 | A23 to A26, then A29 | R3 |
| QM2 | QO1 | Open critical or high defects at acceptance | 0 | Defect log | A29 (30 Apr 2027) | R3 |
| QM3 | QO2 | Role permission test cases that pass | 100% | Script of allowed and forbidden actions for each of the five roles | A24 | R1 |
| QM4 | QO3 | AI task recall | At least 70% | Divide distinct correctly matched reference tasks by all reference tasks across the ten transcripts (five English and five Egyptian Arabic). Two team members prepare the reference lists before testing. Each reference task counts once per transcript. Duplicate and irrelevant proposals add no matches. | A14, verify by SM5 (5 Apr 2027), then A23 and A25 | R4 |
| QM5 | QO3 | Proposals with source sentences and AI processing time | 100% with a source sentence. Under 60 seconds for 2,000 words. | Check every proposal on the ten-transcript set and time a 2,000-word transcript. | A14, verify source coverage by SM5, then A23 and A25 | R4 |
| QM6 | QO4 | Usability task attempts completed unaided | At least 18 of 20 | Five participants, four main tasks each, observed | A24 (9 Apr 2027) | R2 |
| QM7 | QO4 | Average satisfaction rating | At least 4 out of 5 | Rating after the usability test | A24 | R2 |
| QM8 | QO5 | Page load time at the 95th percentile | Under 3 seconds with 50 concurrent users | Load test on the staging copy, five runs | A23 | R3 |
| QM9 | QO6 | Accuracy of report and dashboard figures | 100% match to source data | Check ten report cases line by line and reconcile dashboard status counts, overdue tasks and resource totals against source records for the selected level. | A23 | R4 |
| QM10 | QO7 | Task and report traceability cases passed | 100% | Verify saved-task confirmation and edit indicators, department and parent-task links, status inputs and roll-up, resources linked to tasks, and approved report routing. | A23 | R3 |
| QM11 | QO8 | Code changes reviewed by a second member before merging | 100% | Review record in the repository | A10 to A22 | R1 |
| QM12 | Schedule control | Schedule performance index | At least 90% | EV divided by PV using the same distributed work budgets, expressed as a percentage | SM1 to SM7 | R1 |
| QM13 | QO8 | Line coverage of unit tests on the status rule, the roll-up and the access rules | At least 70% | Coverage report | A10 to A22 | R3 |

For QM12, `SPI = EV / PV`. PV is the budgeted value of work scheduled to the milestone. EV is the budgeted value of work completed, measured against the same distributed activity budgets. Use the milestone PV profile in Milestone 2, section 8.

The distributed work budget is $34,147. The $3,415 undistributed contingency brings the budget at completion (BAC) to $37,562. The $1,878 management reserve sits outside BAC and brings total project funding to $39,440. Unallocated contingency earns no value. Applying overall progress to BAC would include the undistributed reserve in EV. An SPI below 90% triggers review of the delayed activities and a corrective-action decision by the project manager and sponsor. These are planning rules for future measurements.

## 3. Quality assurance plan

Quality assurance checks process compliance and uses preventive practices and reviews to improve the way the team works. WBS 2.3.2 defines the plan, and QA1 to QA5 supply process evidence for 3.8.1. QA6 and QA7 are related change and schedule controls in WBS 4.1. QA8 is a lessons-learned activity linked to closure in 5.1.2. These project management activities support quality management. The WBS dictionary identifies unconfirmed effort.

| ID | Assurance activity | When | Owner | Output |
|---|---|---|---|---|
| QA1 | Requirements review with the sponsor. The sponsor has two working days to review the requirements and the scope statement. | A03 and A04 to SM2 (22 Jan 2027) | R1 | Approved requirements |
| QA2 | Design review of the screens, the architecture, the database and the access rules against the requirements. One site user and one office user join the review. | SM3 (3 Feb 2027) | R1 | Review notes and approved designs |
| QA3 | Test planning. Test cases are written from the acceptance criteria while the quality plan is written, and extended with each module. | A06, then A10 to A22 | R2 | Test case list |
| QA4 | Coding standard and peer code review. The team agrees a short coding standard when the environment is set up, and a second member reviews every change before it is merged. | A09, then A10 to A22 | R1 | Standard and review records |
| QA5 | Check that each module follows the unit-testing practice for status, roll-up, access rules and report figures. QC1 runs the tests and assesses the results. | A10 to A22 | R3 and R4 | Review record referencing test and coverage evidence |
| QA6 | Change control. Every change to the scope baseline goes through the path in Milestone 1, section 2. | Whole project | R1 | Change log |
| QA7 | Process audit at each milestone. The project manager compares the plan with what happened: SPI, reviews done, open defects and changes. | SM1 to SM7 | R1 | Audit note per milestone |
| QA8 | Lessons learned. The team records what worked and what did not. | A29 and A30 | R1 | Lessons learned list |

## 4. Quality control plan

Quality control inspects and tests the product against the requirements, records defects and verifies fixes. WBS 2.3.3 defines the plan. Packages 4.2.1 to 4.2.5 hold planned product test evidence. QC8 assembles the technical verification and deployment evidence for the sponsor, whose formal acceptance under Validate Scope is recorded in 4.2.6.

| ID | Test | What it checks | When | Owner | Pass rule |
|---|---|---|---|---|---|
| QC1 | Unit tests | Run unit tests for status, roll-up, access rules and report figures. Review failures and line coverage for the rules in QM13. | A10 to A22, while each module is built | R3 and R4 | All pass, coverage at least 70% |
| QC2 | Functional and integration tests | Run the AC1 to AC9 cases below and verify the modules work together. | A23 (6 Apr 2027 to 13 Apr 2027) | R3 and R4 | All AC1 to AC9 cases pass |
| QC3 | AI test set | Use QM4 and QM5 to check distinct task recall, source sentences and the timed 2,000-word case. | A14, O3 evidence by SM5, integration at A23, regression at A25 | R4 | At least 70% recall, 100% source-sentence coverage, under 60 seconds for 2,000 words |
| QC4 | Performance test | Page load with 50 concurrent users | A23 | R3 | Under 3 seconds at the 95th percentile |
| QC5 | Security test | Role permission scripts, attempts to open another department's tasks, input checks | A24 | R1 | 100% of permission cases pass |
| QC6 | Usability test | Five users, four main tasks each, plus a satisfaction rating | A24 (6 Apr 2027 to 9 Apr 2027) | R2 | At least 18 of 20 attempts unaided, rating at least 4 out of 5 |
| QC7 | Regression test | Every failed case and every critical flow after the fixes | A25 | R2, R3 and R4 | All pass |
| QC8 | Technical verification and sponsor acceptance | Review evidence for AC1 to AC10, the defect log and A26/SM6 hosting evidence. Demonstrate the system and request formal sponsor acceptance. | A29 | R1 | All technical criteria pass, no open critical or high defects, deployment verified and sponsor acceptance signed |

QC2 covers the following acceptance tests.

| Criterion | Planned case |
|---|---|
| AC1 | Exercise allowed and forbidden actions for each of the five roles, including cross-department access with and without permission. Use QC5 for the security verification. |
| AC2 | As company administrator, create a project with four departments and assign a user to each in under 10 minutes. |
| AC3 | Paste and upload English and Egyptian Arabic transcripts up to the 10,000-word boundary. Verify project and department links, successful submission and correct right-to-left Arabic display. |
| AC4 | Verify AI recall, source sentences and processing time through QC3. |
| AC5 | Before saving, edit wording, owner, department, deadline and priority, delete a proposal and add a missing task. Verify saving requires human confirmation and stores confirmation and whether the task was edited. |
| AC6 | Verify task placement in the assigned department, sub-tasks created by the department head and meeting-created tasks under the same parent. |
| AC7 | Check progress and deadlines, overdue status after the deadline for unfinished work, and the strict more-than-20-point threshold for at-risk status. Verify parent averaging and status. |
| AC8 | Link materials, workers and budget lines to tasks. Trigger the same-date worker conflict and the actual-over-planned cost warning. |
| AC9 | Time a report draft for the selected department and period at under 30 seconds. Verify editing, approval, return with a comment and approved routing to the next-level manager. Reconcile dashboard task counts, overdue tasks and material, worker and budget totals at the selected level using QM9. |

Every defect goes into a defect log with an ID, severity, steps to reproduce, who found it, the owner and the status. A failed mandatory acceptance criterion blocks acceptance at every severity.

| Severity | Meaning | Decision |
|---|---|---|
| Critical | Data loss, a security hole or the system is down | Must be fixed before acceptance |
| High | A main function fails and there is no workaround | Must be fixed before acceptance |
| Medium | A function fails but a workaround exists | Fixed if time allows, otherwise written in the handover notes |
| Low | A cosmetic or minor problem | Added to the backlog |

The sponsor can formally accept the system after the mandatory technical tests pass, hosting is verified and all critical and high defects are closed. Medium and low defects may be deferred only when the acceptance criteria still pass.

## 5. Final integrated report

### Project summary

The Construction Meeting-to-Task System (CMTS) is a web application that turns meeting transcripts into tasks for construction companies. The AI proposes tasks and people confirm them. The system assigns the tasks to departments, follows them against their deadlines, tracks materials, workers and budget, and drafts reports that are approved level by level. The project is a plan for a minimum viable product. This report brings together the scope (Milestone 1), the schedule and budget (Milestone 2) and the quality plan (this milestone).

| Item | Value |
|---|---|
| Deliverable families | 8 (D1 to D8) |
| Process groups | 5 |
| Deliverable groups | 17 |
| Work packages | 49 |
| Activities, milestones and dependencies | 30 activities, 7 milestones, 57 dependencies |
| Duration | 85 working days, 4 January 2027 to 30 Apr 2027 |
| Critical activities | 17 of 30 |
| Effort | 1,236 assigned labor hours by four roles |
| Base cost | $34,147 |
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

The plan defines eight quality objectives, thirteen metrics, eight QA activities and eight QC checks. The quality evidence supports the formal sponsor acceptance decision.

### Integration of scope, time, cost and quality

Each deliverable family links to WBS outputs, costed activities, scheduled finish, acceptance criteria and quality objectives. Shared activity costs are counted once, in the family to which the activity is charged.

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

The finish day is the scheduled completion of the activities charged to each family, counted from 4 January 2027. Formal acceptance follows the applicable review and sign-off. D1's scheduled work ends with A30 on day 83 (28 Apr 2027). Signed acceptance and closure evidence are due at SM7 on day 85 (30 Apr 2027). The family costs total the $34,147 base cost.

### Plan across the five process groups

| Process group | Supporting activities and milestones | Outputs |
|---|---|---|
| 1.0 Initiating | A01, SM1 | Charter and stakeholder register |
| 2.0 Planning | A02, A03, A04, A05, A06, SM2 | Scope and requirements, schedule, resource and cost baselines, risk and quality planning |
| 3.0 Executing | A03, A04, A06, A07, A08, A09, A10, A11, A12, A13, A14, A15, A16, A17, A18, A19, A20, A21, A22, A25, A26, A27, A28, SM3, SM4, SM5, SM6 | Reviewed designs, implemented CMTS, assurance evidence, corrections, release and user readiness |
| 4.0 Monitoring & Controlling | A13, A14, A23, A24, A25, A29, SM1, SM2, SM3, SM4, SM5, SM6, SM7 | Performance reports, risk and change records, product tests and sponsor validation |
| 5.0 Closing | A29, A30, SM7 | Transition, integrated report, presentation, archive and lessons learned |

Monitoring and controlling runs throughout delivery. The same activity can support outputs across groups. A25 produces the corrected build and regression evidence. A29 supports sponsor validation and handover, with a link to closure. Each retains a single estimate.

Milestone 2 records unconfirmed effort for detailed risk planning, cross-role QA, recurring reporting, risk reviews and change control, and the closure archive and lessons record. Live presentation delivery follows the course schedule and its effort requires separate confirmation.

### Integrated change control

The requester submits the change. The project manager assesses scope, time, cost, quality and risk. The change control board (sponsor and project manager) decides, logs the decision and informs the team. Update affected baselines only after authorized approval. Rejected requests stay in the log and the approved baselines remain in force. Failed tests or missed milestones that require a baseline change follow the same path.

## 6. Presentation

This ten-slide outline gives the team 10 minutes and allows 5 minutes for questions. A30 covers preparation. Confirm the live session date and delivery effort against the course schedule.

| Slide | Title | Content | Presenter | Time |
|---|---|---|---|---|
| 1 | Problem and objectives | Meetings produce decisions that are lost. The problem today, and the four SMART objectives O1 to O4. | Mohamud Abdi Hassan | 1 min |
| 2 | Product and scope | The eight features, the exclusions and the D1–D8 deliverable families. | Mohamud Abdi Hassan | 1 min |
| 3 | Stakeholders | The power and interest grid, with the sponsor, managers, department heads, site staff, subcontractors and the AI provider placed and justified. | Mohamud Abdi Hassan | 1 min |
| 4 | Constraints and trade-offs | Scope, schedule, cost, quality, resources and risk. Hypothetical option: defer the report review and approval chain (WBS 3.7.2, A21). This would require approval and a corresponding AC9 revision. | Mohamed Mustafa Fathi | 1 min |
| 5 | Outputs, outcomes, benefits and success criteria | CMTS is the output. The outcome is same-day tasks. Benefits include shorter reporting time and fewer overdue tasks. Show how each is measured. | Mohamed Mustafa Fathi | 1 min |
| 6 | Plan across the five process groups | Initiating, planning, executing, monitoring and controlling, and closing, with the activities in each. | MohamedElghali Elrasheed | 1 min |
| 7 | Schedule | The five-branch WBS, the Gantt chart, the critical path and the finish date, 30 Apr 2027. | MohamedElghali Elrasheed | 1 min |
| 8 | Budget | Resources, the cost breakdown, the reserves and the budget of $39,440. | MohamedElghali Elrasheed | 1 min |
| 9 | Quality | The eight quality objectives, the thirteen metrics, the assurance activities and the tests. | Nour El Deen Mahmoud said | 1 min |
| 10 | Integration and close | The table that links deliverables, time, cost and quality, and the change control path. | Nour El Deen Mahmoud said | 1 min |

Excluding A21 and its link into SM5 gives 82 working days, three fewer than the approved 85, with other schedule inputs held constant. Deferral and the AC9 revision require approval.

Likely questions and short answers

| Question | Answer |
|---|---|
| How are benefits measured? | A post-handover pilot measures same-day task capture, report preparation time and overdue tasks. |
| Who decides scope changes? | The sponsor and project manager decide after reviewing the impact. |
| What if the deadline moves? | Review the extra cost of adding staff, the rework risk of overlapping work, and any proposed scope change. |
| Who may resist the change? | Site staff may prefer paper and chat. They join the design review, usability testing and training. |
| Why is the AI target 70%? | People confirm proposals and add missed tasks. A14 tests recall, SM5 checks the evidence, and later tests verify it again. |
