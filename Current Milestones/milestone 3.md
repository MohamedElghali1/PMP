# milestone 3 (converted from docx)

Construction Project Management Dashboard: Quality Management and Final Integrated Report

Milestone 3: Quality Management & Final Submission

Prepared by: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

1. Introduction

Milestone 1 defined the scope and WBS of a web dashboard that lets construction managers and site teams see materials, workers, budget, progress and delay risks in one place. Milestone 2 turned that WBS into a schedule: 36 activities, an 87.33 working-day (about 17.5-week) plan and two critical paths. This milestone adds the missing piece: how we will make sure the dashboard we build is good enough to be accepted and used.

The document has two parts. Part A is the quality plan (sections 2 to 5): quality objectives, quality metrics, the quality assurance (QA) plan and the quality control (QC) plan. Part B is the final integrated report (sections 6 to 11), which brings scope, time and quality together and shows how they connect.

All targets in this document are planning targets proposed by the team. They should be confirmed with the sponsor during requirements approval (activity 2.6, Day 24.67). Dates use the Milestone 2 working-day numbering, with Day 0 as the project start.

Part A: Quality Management Plan

2. Quality objectives

The Milestone 1 scope statement lists the quality expectations in plain words: secure login and role-based access, screens that non-technical staff can use, acceptable load times, backups and sensible error handling, a modular and documented codebase with tests on critical flows, and an audit trail. We turn each of these into an objective that can be checked.
| ID | Quality area | Objective | Linked deliverable |
|---|---|---|---|
| QO1 | Security | Every role and permission rule is tested, and no critical or high security defect is open at acceptance. | D3, D9 |
| QO2 | Functional correctness | All must-have user stories pass their acceptance criteria, with no open critical or high defects at sign-off. | D4 to D8, D9 |
| QO3 | Usability | Site and office staff can complete the key tasks without help, on both desktop and tablet. | D2, D9 |
| QO4 | Performance | Main screens load quickly with realistic data volumes. | D3 to D8 |
| QO5 | Reliability | Data is backed up and can be restored. Errors show clear messages and never lose entered data silently. | D3, D9 |
| QO6 | Data integrity and audit | Key changes record who changed what and when. Required fields are validated. | D3 |
| QO7 | AI transparency | Every delay-risk estimate shows its score, main factors, date and data limits, and the inputs are documented. | D7 |
| QO8 | Maintainability | Critical flows have automated tests, every change is reviewed, and the handover documents are complete. | D3, D10 |
| QO9 | Process quality | Work is checked at each quality gate and the schedule stays under control. | D1, all |

QO7 deliberately has no fixed accuracy target. The WBS notes that it is not yet known whether there is enough data to predict delays (activity 2.5). The objective is therefore honesty and traceability. We report how the baseline logic performs on the data available, and we state its limits.

3. Quality metrics

A metric says how an objective will be measured. Each one below has a formula, a target and a measurement point in the schedule.
| Metric | Measure | Target | When and how measured |
|---|---|---|---|
| Permission test pass rate (QO1) | Passed permission tests ÷ all permission tests | 100% | Activity 4.3, Days 70.67 to 74.83 |
| Open critical and high defects (QO1, QO2) | Count at acceptance | 0 | Defect log, activity 4.5, Day 82.17 |
| Acceptance criteria pass rate (QO2) | Passed criteria ÷ total criteria for must-have stories | 100% | Activities 4.2 and 4.5 |
| Defect density (QO2) | Defects found ÷ module (per module, tracked weekly) | Falling trend after Day 69 | Defect log, reviewed weekly |
| Task completion rate (QO3) | Participants completing a key task unaided ÷ participants | At least 90% for 5 key tasks | Usability test, activity 4.4 |
| Satisfaction score (QO3) | System Usability Scale (SUS) score | At least 70 | Usability test, activity 4.4 |
| Page load time (QO4) | 95th percentile load time of the dashboard with sample data of 50 projects and 500 material records | At most 3 seconds | Staging, activity 4.2 |
| Backup restore test (QO5) | Restore of a backup into a clean environment | Successful, once before release | Activity 3.14, before gate G4 (Day 68.5) |
| Audit coverage (QO6) | Key change types that create an audit entry ÷ key change types | 100% | Activity 3.5 and activity 4.2 |
| AI transparency check (QO7) | Estimates that show score, factors, date and limits ÷ all estimates | 100% | Activity 3.11, Day 68.5 |
| Critical-flow test coverage (QO8) | Critical flows with automated tests ÷ critical flows (login, stock calculation, budget variance, report export) | 100% of flows, at least 70% line coverage in those modules | Build activities 3.2 to 3.13 |
| Code review rate (QO8) | Merged changes with a review ÷ all merged changes | 100% | Source control, continuous |
| Schedule performance index (QO9) | SPI = EV ÷ PV | At least 0.9, investigate below 0.9 | Weekly, activity 4.1 |
| Quality gates passed on time (QO9) | Gates passed on the planned day ÷ total gates | All 7 gates | Section 4.2 |

The schedule metric uses the Week 8 tutorial definition: an SPI below 1 means the project is behind. We set the action level at 0.9 so that small slips are noticed before they affect the critical path.

4. Quality assurance plan

Quality assurance is about the process: doing the work in a way that prevents defects. QA activities are planned into the WBS stages and happen before the product is tested.

4.1 QA activities
| Activity | What we do | WBS link | Responsible |
|---|---|---|---|
| Standards | Agree coding conventions, naming rules, a definition of done and a documentation template. | 3.1 | Developers, QA lead |
| Requirements review | Check each user story for clarity, testability and a written acceptance criterion. | 2.4, 2.6 | Project manager, QA lead |
| Design reviews | Review UI, architecture and security design against the approved requirements. | 2.8, 2.9, 2.10 | Team |
| Peer code review | No change is merged without a second person's review. | 3.2 to 3.13 | Developers |
| Test planning | Write test scenarios, test data and entry and exit criteria early, so that developers know what will be checked. | 2.11 | QA lead |
| Change control | Scope and schedule changes go through the approval route defined in the scope baseline. | 2.2, 4.1 | Project manager |
| Process audits | Short checks at each quality gate that the agreed process was followed (reviews done, tests written, documents updated). | All gates | QA lead |
| Lessons learned | Collect what worked and what did not, and record it for future projects. | 5.2 | Team |

Responsible roles are proposed. The team will assign named people to the roles during delivery planning (activity 2.1).

4.2 Quality gates

The gates reuse seven of the eight milestones from the Milestone 2 schedule (training complete, Day 84.33, is not a gate), so quality checks do not add new dates. Work does not move past a gate until its checks pass.
| Gate | Day | Checks before the gate is passed | Decision by |
|---|---|---|---|
| G1 Requirements approved | 24.67 | All must-have stories have acceptance criteria. Stakeholder review finished. Quality targets confirmed. | Sponsor, project manager |
| G2 Design complete | 36.17 | UI, architecture and security designs reviewed. Responsive behaviour for desktop and tablet shown. | Project manager, QA lead |
| G3 Core platform ready | 54.33 | Login and permission tests pass. Audit trail works. All changes peer reviewed. | QA lead |
| G4 All features complete | 68.5 | Module tests pass. Predictions show score, factors, date and limits. Backup restore tested. | QA lead, project manager |
| G5 Staging release | 70.67 | Release checklist and smoke test complete. Known issues listed. | Project manager |
| G6 Acceptance sign-off | 82.17 | QC exit criteria in section 5.4 met. Sponsor sign-off. | Sponsor |
| G7 Project closed | 87.33 | Handover documents reviewed. Lessons learned recorded. | Sponsor, team |

4.3 Cost of quality

Most of the QA effort goes into prevention (reviews, standards and early test planning) because fixing a defect found in testing is slower than preventing it. Appraisal costs (testing and audits) are planned in section 5. Failure costs (rework and delays) are controlled by the defect process and by keeping a recovery option, discussed in section 8.

5. Quality control plan

Quality control is about the product: inspecting and testing what has been built and fixing what fails. The QC activities are the testing activities already in the schedule (4.2 to 4.5), supported by checks during the build.

5.1 Test levels
| Level | Purpose | When |
|---|---|---|
| Unit and component tests | Check small pieces of logic, such as stock remaining, budget variance and permission rules. | During activities 3.2 to 3.13 |
| Functional and integration tests | Run the complete workflows together: project setup, materials, workers, budget, prediction, reporting. | Activity 4.2, Days 70.67 to 76.83 |
| Security and permission tests | Check logins, role limits and data access. | Activity 4.3, Days 70.67 to 74.83 |
| Usability and responsive tests | Check key workflows on desktop and tablet with non-technical users. | Activity 4.4, Days 70.67 to 75.83 |
| Regression tests | Re-run the affected tests after each fix. | Activity 4.5, Days 76.83 to 82.17 |

5.2 Deliverable checks
| Deliverable | QC check | Pass criterion |
|---|---|---|
| D3 Web application foundation | Role-based access tests, audit trail check | Every role sees only what it is allowed to. Key changes create audit entries. |
| D4 Material tracking | Stock calculation tests, low-stock and late-delivery warnings | Remaining stock is correct in all test cases. Warnings appear at the set thresholds. |
| D5 Worker scheduling | Assignment tests, overlap detection | Overlapping assignments are flagged in every test case. |
| D6 Budget monitoring | Variance calculation tests, threshold warnings | Variance equals approved budget minus actual and committed costs in every test case. |
| D7 AI delay-risk feature | Transparency check, review of documented inputs and limits | Each estimate shows score, factors, date and limits. People can override the result. |
| D8 Progress reporting | Report content check against entered data, export test | Exported report matches the data on screen. |
| D9 Tested and deployed MVP | Full test cycle, staging verification | QC exit criteria met. |
| D10 Handover documentation | Walkthrough by someone outside the writing team | A new user completes the key tasks using the guide alone. |

5.3 Defect management

Every defect is logged with severity, module, steps to reproduce and owner, and is tracked until it is verified as fixed.
| Severity | Meaning | Rule |
|---|---|---|
| Critical | Blocks a main workflow, loses data or breaks security. | Must be fixed and re-tested before acceptance. |
| High | A main workflow works badly or has no reasonable workaround. | Must be fixed and re-tested before acceptance. |
| Medium | A feature is affected but there is a workaround. | Fix if time allows, otherwise list in known limitations (D10). |
| Low | Cosmetic or minor. | List in the backlog. |

The defect log is reviewed weekly. A simple Pareto chart (defects by module) shows where most problems come from, so that fixing effort goes there first.

5.4 Exit criteria for acceptance

The MVP is ready for sign-off at Gate G6 when: all must-have acceptance criteria pass; no critical or high defects remain open; the permission tests all pass; usability targets are met or the gap is documented with a plan; and the known limitations are listed in the handover documents.

Part B: Final Integrated Report

6. Executive summary

The project builds a web-based dashboard MVP that gives construction managers and site teams one view of materials, workers, budget, progress and delay risk. The plan has 36 scheduled activities across five stages (initiating, planning, execution, controlling and closing) and ten deliverables. The earliest planned finish is Day 87.33, or about 17.5 working weeks, and the schedule has two critical paths that share most of their activities.

The quality plan adds nine objectives, 14 metrics, seven quality gates tied to the schedule milestones and a test and defect process that fits inside the testing window already planned. The main message of the integrated plan is that quality checks do not need extra schedule time. They need to be done on time, because the testing and defect activities (4.2 and 4.5) sit on the critical path.

7. Scope summary (from Milestone 1)

The MVP includes seven areas: projects and dashboard, material tracking, worker scheduling, budget monitoring, AI-assisted delay prediction, progress reports and shared basics (desktop and tablet use, clear validation, audit trail, search and filter). The AI feature gives a risk estimate but people still make the decision.

The ten deliverables are: D1 approved requirements and scope baseline, D2 UX/UI design, D3 web application foundation, D4 material tracking module, D5 worker scheduling module, D6 budget monitoring module, D7 AI delay-risk feature, D8 progress reporting module, D9 tested and deployed MVP, and D10 handover documentation.

8. Schedule summary (from Milestone 2)

The schedule uses working days, three-point (PERT) estimates and the critical path method. The schedule uses exact, unrounded PERT durations, one 2-day lag (2.4 to 2.6) and one 2-day lead (3.12 to 3.13). The milestones are:
| Milestone | Day | Week |
|---|---|---|
| Requirements approved | 24.67 | 5 |
| Design complete | 36.17 | 8 |
| Core platform ready | 54.33 | 11 |
| All features complete | 68.5 | 14 |
| Staging release | 70.67 | 15 |
| Acceptance sign-off | 82.17 | 17 |
| Training complete | 84.33 | 17 |
| Project closed | 87.33 | 18 |

Two critical paths, with 18 zero-float activities, run from kickoff through requirements, the platform build, the delay-risk feature (3.9 to 3.11), release, testing and defect resolution, training and closure. They differ only at activity 2.10 (security design) and 3.1 (environment setup).

Three findings from the schedule matter for quality:

The testing and defect activities 4.2 and 4.5 have zero float. If defects take longer than the planned 5.33 days to fix, the finish date moves.

Activities 4.3 and 4.4 have only 2 and 1 days of float, so the three tests should start together on Day 70.67 as planned.

Test planning (2.11) has 41.83 days of float, which means it could slip to Day 66.5 without moving the finish date. We recommend finishing it by Day 54.33 (gate G3) so that the test scenarios exist while the modules are built. This costs nothing in schedule terms.

9. Quality summary (from Part A)

Quality is managed in two layers. QA (section 4) prevents defects through standards, reviews, early test planning, change control and seven gates that reuse the schedule milestones. QC (section 5) finds defects through unit, functional, security, usability and regression testing, a severity-based defect process and clear exit criteria for acceptance.

10. Integration of scope, time and quality

The table traces each deliverable to the schedule and the quality checks. Finish days are the early finish dates from the Milestone 2 CPM table.
| Deliverable | Scheduled activities | Earliest finish | Quality gate | Main quality objectives |
|---|---|---|---|---|
| D1 Requirements and scope baseline | 2.2 to 2.6 | Day 24.67 | G1 | QO9 |
| D2 UX/UI design | 2.7, 2.8 | Day 36.17 | G2 | QO3 |
| D3 Web application foundation | 3.1 to 3.5 | Day 54.33 | G3 | QO1, QO5, QO6, QO8 |
| D4 Material tracking | 3.6 | Day 61.67 | G4 | QO2, QO4 |
| D5 Worker scheduling | 3.7 | Day 61.67 | G4 | QO2, QO4 |
| D6 Budget monitoring | 3.8 | Day 61.67 | G4 | QO2, QO4 |
| D7 AI delay-risk feature | 3.9 to 3.11 | Day 68.5 | G4 | QO7 |
| D8 Progress reporting | 3.12, 3.13 | Day 65.67 | G4 | QO2 |
| D9 Tested and deployed MVP | 3.14, 3.15, 4.2 to 4.5 | Day 82.17 | G5, G6 | QO1, QO2, QO3, QO5 |
| D10 Handover documentation | 5.1a, 5.1b, 5.2 | Day 87.33 | G7 | QO8 |

Integrated risks
| Risk | Effect | Response |
|---|---|---|
| Too many defects found in testing | Activity 4.5 (zero float) takes longer than 5.33 days and the finish moves. | Peer review and early unit tests reduce defects. If needed, add resources to 4.5 (crashing) for the cheapest recovery, after checking that the extra people can actually help. |
| Not enough data for delay prediction | D7 cannot reach a useful accuracy. | Use a rules-based baseline, show its limits clearly (QO7) and report that it is a first version. |
| Team availability not yet checked | Parallel build activities (3.6 to 3.8) may not all run at once. | Confirm availability in delivery planning (2.1) and re-run the schedule if needed. |
| Low-float activities (4.4 has 1 day; 3.6 to 3.8 have 1.67 days) | A small slip can reach the critical path. | Track these weekly through SPI and report slips at the next gate. |
| Stakeholders not available for review | Requirements approval (2.6) and usability tests (4.4) are delayed. | Book reviewers early, using the 2-day review lag already in the schedule. |
| Test environment differs from production | Defects appear after release. | Use a staging environment that matches production and include a release smoke test at G5. |

11. Conclusion and next steps

The dashboard has a clear scope, a realistic 17.5-week plan and a quality plan that fits inside it. The key points of the integrated plan are that the critical path runs through the platform build, the delay-risk feature and the testing and defect stages; that quality gates reuse existing milestones; and that early test planning and peer review are the cheapest ways to protect the finish date.

Before delivery starts, the team should confirm the quality targets with the sponsor at G1, assign named people to the quality roles, check team availability against the schedule, and set up the defect log and review rules in the development environment (3.1).

Cost and resources

Note to team: the Milestone 2 document supplied for this work covers the time plan only. Add the cost breakdown, resource estimates and project budget summary here before submitting.