# Milestone_2_Time_Management_BW (converted from docx)

# Construction Project Management Dashboard: Time Schedule

## Prepared by

Mohamud Abdi Hassan (241007967)

Mohamed Mustafa Fathi (241014370)

MohamedElghali Elrasheed (241012821)

Nour El Deen Mahmoud said (241005501)

## Revisions after feedback

PERT: durations are no longer rounded to whole days. The CPM table uses the exact expected values, and section 6.2 adds the project-level PERT (variance, standard deviation and probabilities). Rounding had made the project look 2.33 days shorter (Day 85 instead of Day 87.33).

Network diagram: redrawn as Figures 1a and 1b with ES, EF, LS, LF and float in every box, the critical paths in bold black, and the lag and the lead marked on their arrows. The duplicate diagram after the references was removed.

Lead and lag: the dependency list now has one lag (2.4 to 2.6, FS+2) and one lead (3.12 to 3.13, FS−2). Both are explained in the new section Leads and lags and are used in the CPM calculation.

Gantt chart: redrawn in the Microsoft Project layout (task table, week scale, black critical bars, summary bars, milestones and link arrows). The same schedule is supplied as a Microsoft Project file, Milestone2_Time_Schedule_MSProject.xml.

# 1. Schedule plan

In Milestone 1, we defined the scope and WBS for a web dashboard that helps construction teams track materials, workers, budgets, progress and delay risks. In this milestone, we plan the order and duration of the work needed to build the first version of the dashboard.

We use working days, with five working days per week and Day 0 as the start. Durations are the exact expected (PERT) values and are not rounded, so the schedule, the CPM table and the project-level PERT in section 6.2 all use the same numbers. The activity durations are planning estimates, not actual results. Some work can be done in parallel. The schedule assumes that the four team members can cover the planned activities; availability has not yet been checked.

The earliest planned finish is Day 87.33, or about 17.5 working weeks (the project closes in week 18). Section 6.2 gives the range around this date. This submission covers the time plan only.

## Schedule approach

We use the WBS numbers as activity IDs. To make the closing stage clearer, activity 5.1 is split into writing the guides (5.1a) and training (5.1b). Training takes place after the dashboard is accepted. Project monitoring (4.1) continues during implementation and testing, so it is shown separately from the critical path.

# 2. Activity list and dependencies

The table gives the work to be done, the WBS reference and the immediate predecessors. FS (finish-to-start) is used unless stated otherwise. Two relationships carry a time offset: a 2-day lag between 2.4 and 2.6 (FS+2) and a 2-day lead between 3.12 and 3.13 (FS−2). Activities without a direct dependency can run in parallel.
| ID | Activity | WBS tasks | Predecessor(s) |
|---|---|---|---|
| 1.1 | Run project kickoff | 1.1.1 – 1.1.4 | Start |
| 1.2 | Conduct stakeholder discovery | 1.2.1 – 1.2.4 | 1.1 |
| 2.1 | Prepare delivery plan | 2.1.1 – 2.1.4 | 1.1 |
| 2.2 | Define scope baseline and change control | 2.2.1 – 2.2.3 | 1.2 |
| 2.3 | Analyse workflows | 2.3.1 – 2.3.3 | 1.2 |
| 2.4 | Specify functional requirements | 2.4.1 – 2.4.4 | 2.3 |
| 2.5 | Assess data and AI feasibility | 2.5.1 – 2.5.3 | 2.3 |
| 2.6 | Obtain requirements approval | 2.6.1 – 2.6.3 | 2.2, 2.4 (FS+2), 2.5 |
| 2.7 | Define information architecture | 2.7.1 – 2.7.3 | 2.6 |
| 2.8 | Design the user interface | 2.8.1 – 2.8.4 | 2.7 |
| 2.9 | Design architecture and database | 2.9.1 – 2.9.3 | 2.6 |
| 2.10 | Design security | 2.10.1 – 2.10.3 | 2.9 |
| 2.11 | Plan testing | 2.11.1 – 2.11.3 | 2.6 |

2. Activity list and dependencies (continued)
| ID | Activity | WBS tasks | Predecessor(s) |
|---|---|---|---|
| 3.1 | Set up development environment | 3.1.1 – 3.1.3 | 2.9, 2.1 |
| 3.2 | Build authentication and roles | 3.2.1 – 3.2.3 | 2.10, 3.1 |
| 3.3 | Build project management core | 3.3.1 – 3.3.3 | 3.2, 2.8 |
| 3.4 | Build shared dashboard components | 3.4.1 – 3.4.3 | 3.1, 2.8 |
| 3.5 | Implement validation and audit trail | 3.5.1 – 3.5.3 | 3.3 |
| 3.6 | Build material tracking | 3.6.1 – 3.6.3 | 3.3, 3.4 |
| 3.7 | Build worker scheduling | 3.7.1 – 3.7.3 | 3.3, 3.4 |
| 3.8 | Build budget monitoring | 3.8.1 – 3.8.3 | 3.3, 3.4 |
| 3.9 | Prepare delay-risk data | 3.9.1 – 3.9.3 | 2.5, 3.3 |
| 3.10 | Implement baseline risk logic / model | 3.10.1 – 3.10.3 | 3.9 |
| 3.11 | Integrate predictions into the dashboard | 3.11.1 – 3.11.3 | 3.10, 3.6, 3.7, 3.8 |
| 3.12 | Build progress updates | 3.12.1 – 3.12.3 | 3.5 |
| 3.13 | Build progress report generation | 3.13.1 – 3.13.3 | 3.12 (FS−2 lead) |
| 3.14 | Prepare deployment | 3.14.1 – 3.14.3 | 3.1, 2.10 |
| 3.15 | Release MVP to staging / production | 3.15.1 – 3.15.3 | 3.11, 3.13, 3.14 |
| 4.1 | Monitor and control progress (level of effort) | 4.1.1 – 4.1.3 | 3.1 start to 4.5 finish (ongoing) |

# 2. Activity list and dependencies (continued)
| ID | Activity | WBS tasks | Predecessor(s) |
|---|---|---|---|
| 4.2 | Test functionality and integration | 4.2.1 – 4.2.3 | 3.15, 2.11 |
| 4.3 | Test security and permissions | 4.3.1 – 4.3.3 | 3.15 |
| 4.4 | Test usability and responsiveness | 4.4.1 – 4.4.3 | 3.15 |
| 4.5 | Resolve defects and obtain acceptance | 4.5.1 – 4.5.3 | 4.2, 4.3, 4.4 |
| 5.1a | Write user and technical guides | 5.1.1–5.1.2 | 3.15 |
| 5.1b | Run training walkthroughs | 5.1.3 | 5.1a, 4.5 |
| 5.2 | Complete final handover and closure | 5.2.1 – 5.2.3 | 5.1b |

## Dependency examples

Mandatory: the core platform needs authentication and the approved UI design (3.3 after 3.2 and 2.8). Discretionary: the team plans to prepare the delay-risk data after the project core (3.9 after 3.3). External: stakeholders need time to review the requirements before 2.6 can begin.

## Leads and lags

A lag is a required waiting time between two activities. A lead is the opposite: the successor starts before the predecessor has finished, so it is written as a negative lag. Both are added to the finish-to-start link in the forward pass (ES of the successor = EF of the predecessor + lag, with a lead counted as a negative number) and subtracted in the backward pass. The schedule has one of each:
| Relationship | Type | Amount | Why it is needed | Effect on the schedule |
|---|---|---|---|---|
| 2.4 → 2.6 | Lag, FS+2 | 2 days | Stakeholders need two working days to review the requirements before approval can start (external dependency). | ES of 2.6 = EF of 2.4 + 2 = 19.5 + 2 = 21.5. The lag is on the critical path, so it adds 2 days to the finish. |
| 3.12 → 3.13 | Lead, FS−2 | 2 days | The report layout can start when the progress data model is stable, about two days before the update screens are finished (discretionary, a form of fast tracking with some rework risk). | ES of 3.13 = EF of 3.12 − 2 = 62.5 − 2 = 60.5. The path is not critical, so the finish date does not change. |

## Milestones
| Milestone (0 days) | Day | Week |
|---|---|---|
| Requirements approved | 24.67 | 5 |
| Design complete | 36.17 | 8 |
| Core platform ready | 54.33 | 11 |
| All features complete | 68.5 | 14 |
| Staging release | 70.67 | 15 |
| Acceptance sign-off | 82.17 | 17 |
| Training complete | 84.33 | 17 |
| Project closed | 87.33 | 18 |

# 3. Duration estimates

We use three-point estimates from the original schedule: optimistic (O), most likely (M) and pessimistic (P). The expected duration is (O + 4M + P) / 6, the standard deviation is (P − O) / 6, and the variance is the standard deviation squared. The schedule uses the expected duration exactly as calculated, without rounding. The two estimates for documentation and training are proposed splits of the original estimate.
| ID | Activity | O | M | P | PERT | SD | Var. |
|---|---|---|---|---|---|---|---|
| 1.1 | Run project kickoff | 2 | 3 | 4 | 3.00 | 0.33 | 0.11 |
| 1.2 | Conduct stakeholder discovery | 4 | 5 | 8 | 5.33 | 0.67 | 0.44 |
| 2.1 | Prepare delivery plan | 3 | 4 | 6 | 4.17 | 0.50 | 0.25 |
| 2.2 | Define scope baseline and change control | 2 | 3 | 4 | 3.00 | 0.33 | 0.11 |
| 2.3 | Analyse workflows | 3 | 5 | 7 | 5.00 | 0.67 | 0.44 |
| 2.4 | Specify functional requirements | 4 | 6 | 9 | 6.17 | 0.83 | 0.69 |
| 2.5 | Assess data and AI feasibility | 3 | 5 | 9 | 5.33 | 1.00 | 1 |
| 2.6 | Obtain requirements approval | 2 | 3 | 5 | 3.17 | 0.50 | 0.25 |
| 2.7 | Define information architecture | 2 | 3 | 5 | 3.17 | 0.50 | 0.25 |
| 2.8 | Design the user interface | 6 | 8 | 12 | 8.33 | 1.00 | 1 |
| 2.9 | Design architecture and database | 4 | 6 | 9 | 6.17 | 0.83 | 0.69 |
| 2.10 | Design security | 2 | 3 | 5 | 3.17 | 0.50 | 0.25 |
| 2.11 | Plan testing | 3 | 4 | 6 | 4.17 | 0.50 | 0.25 |
| 3.1 | Set up development environment | 2 | 3 | 5 | 3.17 | 0.50 | 0.25 |
| 3.2 | Build authentication and roles | 5 | 7 | 10 | 7.17 | 0.83 | 0.69 |
| 3.3 | Build project management core | 5 | 7 | 10 | 7.17 | 0.83 | 0.69 |
| 3.4 | Build shared dashboard components | 4 | 6 | 9 | 6.17 | 0.83 | 0.69 |
| 3.5 | Implement validation and audit trail | 4 | 6 | 8 | 6.00 | 0.67 | 0.44 |

# 3. Duration estimates (continued)
| ID | Activity | O | M | P | PERT | SD | Var. |
|---|---|---|---|---|---|---|---|
| 3.6 | Build material tracking | 10 | 13 | 18 | 13.33 | 1.33 | 1.78 |
| 3.7 | Build worker scheduling | 10 | 13 | 18 | 13.33 | 1.33 | 1.78 |
| 3.8 | Build budget monitoring | 10 | 13 | 18 | 13.33 | 1.33 | 1.78 |
| 3.9 | Prepare delay-risk data | 4 | 6 | 10 | 6.33 | 1.00 | 1 |
| 3.10 | Implement baseline risk logic / model | 6 | 8 | 14 | 8.67 | 1.33 | 1.78 |
| 3.11 | Integrate predictions into the dashboard | 3 | 5 | 8 | 5.17 | 0.83 | 0.69 |
| 3.12 | Build progress updates | 6 | 8 | 11 | 8.17 | 0.83 | 0.69 |
| 3.13 | Build progress report generation | 4 | 5 | 7 | 5.17 | 0.50 | 0.25 |
| 3.14 | Prepare deployment | 3 | 4 | 6 | 4.17 | 0.50 | 0.25 |
| 3.15 | Release MVP to staging / production | 1 | 2 | 4 | 2.17 | 0.50 | 0.25 |
| 4.2 | Test functionality and integration | 4 | 6 | 9 | 6.17 | 0.83 | 0.69 |
| 4.3 | Test security and permissions | 3 | 4 | 6 | 4.17 | 0.50 | 0.25 |
| 4.4 | Test usability and responsiveness | 4 | 5 | 7 | 5.17 | 0.50 | 0.25 |
| 4.5 | Resolve defects and obtain acceptance | 4 | 5 | 8 | 5.33 | 0.67 | 0.44 |
| 5.1a | Write user and technical guides | 4 | 5 | 7 | 5.17 | 0.50 | 0.25 |
| 5.1b | Run training walkthroughs | 2 | 2 | 3 | 2.17 | 0.17 | 0.03 |
| 5.2 | Complete final handover and closure | 2 | 3 | 4 | 3.00 | 0.33 | 0.11 |

Example: the risk model (3.10) has O = 6, M = 8 and P = 14. PERT = (6 + 4 × 8 + 14) / 6 = 8.67 days, and the schedule uses 8.67 days. SD = (14 − 6) / 6 = 1.33 days and variance = 1.33² = 1.78.

Monitoring (4.1) is a level-of-effort activity. It runs from the start of 3.1 (Day 30.83) to the finish of 4.5 (Day 82.17), about 51.33 working days. Its duration depends on the work being monitored and is not estimated using PERT.

# 4. Activity-on-node network diagram

The network is drawn in two parts so that every box stays readable. Figure 1a covers initiating and planning (1.1 to 2.11). Figure 1b covers execution, controlling and closing (3.1 to 5.2); rounded boxes mark the links between the two figures. Each box shows ES | ID | EF at the top, the activity name and its expected duration in the middle, and LS | total float (TF) | LF at the bottom. Grey-filled boxes and thick black arrows are the critical paths (zero float); white boxes are non-critical. The arrow labelled lag marks the 2-day lag (2.4 to 2.6, FS+2) and the dashed arrow labelled lead marks the 2-day lead (3.12 to 3.13, FS−2); all other arrows are finish-to-start. The ongoing monitoring activity 4.1 is shown in the Gantt chart, not as a driving network activity. Values are shown to two decimals.

Figure 1a. Network diagram, part 1: initiating and planning (Start to 2.11).

Figure 1b. Network diagram, part 2: execution, controlling and closing (3.1 to Finish). The diagram and the CPM table use the same predecessor list.

# 5. Gantt chart

The chart is laid out like a Microsoft Project Gantt chart (task table on the left, weekly scale on the right) and the same schedule is supplied as a Microsoft Project file, Milestone2_Time_Schedule_MSProject.xml. The bars use the early start and early finish of the CPM table. Black bars = critical activities; white bars = non-critical activities; grey bar = ongoing monitoring (4.1); thin bars with end marks = stage summaries; black diamonds = milestones. Arrows are the dependencies, including the FS+2 lag (row 10) and the FS−2 lead (row 32). Dates assume a Monday 4 January 2027 start with no holidays; the project finishes on Day 87.33.

# 6.1 Critical Path Method (CPM)

Forward pass: ES is the largest predecessor EF plus any lag (a lead is a negative lag), and EF = ES + duration. Backward pass: LF is the smallest successor LS minus any lag, and LS = LF − duration. Total float = LS − ES = LF − EF. The project starts on Day 0. Durations are the exact PERT values; the table shows two decimals, and the calculation uses the exact values.
| ID | Activity | Days | ES | EF | LS | LF | Float |
|---|---|---|---|---|---|---|---|
| 1.1 | Run project kickoff | 3 | 0 | 3 | 0 | 3 | 0 |
| 1.2 | Conduct stakeholder discovery | 5.33 | 3 | 8.33 | 3 | 8.33 | 0 |
| 2.1 | Prepare delivery plan | 4.17 | 3 | 7.17 | 26.67 | 30.83 | 23.67 |
| 2.2 | Define scope baseline and change control | 3 | 8.33 | 11.33 | 18.5 | 21.5 | 10.17 |
| 2.3 | Analyse workflows | 5 | 8.33 | 13.33 | 8.33 | 13.33 | 0 |
| 2.4 | Specify functional requirements | 6.17 | 13.33 | 19.5 | 13.33 | 19.5 | 0 |
| 2.5 | Assess data and AI feasibility | 5.33 | 13.33 | 18.67 | 16.17 | 21.5 | 2.83 |
| 2.6 | Obtain requirements approval | 3.17 | 21.5 | 24.67 | 21.5 | 24.67 | 0 |
| 2.7 | Define information architecture | 3.17 | 24.67 | 27.83 | 29.67 | 32.83 | 5 |
| 2.8 | Design the user interface | 8.33 | 27.83 | 36.17 | 32.83 | 41.17 | 5 |
| 2.9 | Design architecture and database | 6.17 | 24.67 | 30.83 | 24.67 | 30.83 | 0 |
| 2.10 | Design security | 3.17 | 30.83 | 34 | 30.83 | 34 | 0 |
| 2.11 | Plan testing | 4.17 | 24.67 | 28.83 | 66.5 | 70.67 | 41.83 |
| 3.1 | Set up development environment | 3.17 | 30.83 | 34 | 30.83 | 34 | 0 |
| 3.2 | Build authentication and roles | 7.17 | 34 | 41.17 | 34 | 41.17 | 0 |
| 3.3 | Build project management core | 7.17 | 41.17 | 48.33 | 41.17 | 48.33 | 0 |
| 3.4 | Build shared dashboard components | 6.17 | 36.17 | 42.33 | 43.83 | 50 | 7.67 |
| 3.5 | Implement validation and audit trail | 6 | 48.33 | 54.33 | 51.17 | 57.17 | 2.83 |

# 6.1 Critical Path Method (continued)
| ID | Activity | Days | ES | EF | LS | LF | Float |
|---|---|---|---|---|---|---|---|
| 3.6 | Build material tracking | 13.33 | 48.33 | 61.67 | 50 | 63.33 | 1.67 |
| 3.7 | Build worker scheduling | 13.33 | 48.33 | 61.67 | 50 | 63.33 | 1.67 |
| 3.8 | Build budget monitoring | 13.33 | 48.33 | 61.67 | 50 | 63.33 | 1.67 |
| 3.9 | Prepare delay-risk data | 6.33 | 48.33 | 54.67 | 48.33 | 54.67 | 0 |
| 3.10 | Implement baseline risk logic / model | 8.67 | 54.67 | 63.33 | 54.67 | 63.33 | 0 |
| 3.11 | Integrate predictions into the dashboard | 5.17 | 63.33 | 68.5 | 63.33 | 68.5 | 0 |
| 3.12 | Build progress updates | 8.17 | 54.33 | 62.5 | 57.17 | 65.33 | 2.83 |
| 3.13 | Build progress report generation | 5.17 | 60.5 | 65.67 | 63.33 | 68.5 | 2.83 |
| 3.14 | Prepare deployment | 4.17 | 34 | 38.17 | 64.33 | 68.5 | 30.33 |
| 3.15 | Release MVP to staging / production | 2.17 | 68.5 | 70.67 | 68.5 | 70.67 | 0 |
| 4.2 | Test functionality and integration | 6.17 | 70.67 | 76.83 | 70.67 | 76.83 | 0 |
| 4.3 | Test security and permissions | 4.17 | 70.67 | 74.83 | 72.67 | 76.83 | 2 |
| 4.4 | Test usability and responsiveness | 5.17 | 70.67 | 75.83 | 71.67 | 76.83 | 1 |
| 4.5 | Resolve defects and obtain acceptance | 5.33 | 76.83 | 82.17 | 76.83 | 82.17 | 0 |
| 5.1a | Write user and technical guides | 5.17 | 70.67 | 75.83 | 77 | 82.17 | 6.33 |
| 5.1b | Run training walkthroughs | 2.17 | 82.17 | 84.33 | 82.17 | 84.33 | 0 |
| 5.2 | Complete final handover and closure | 3 | 84.33 | 87.33 | 84.33 | 87.33 | 0 |

## Critical paths

Path 1: 1.1 → 1.2 → 2.3 → 2.4 (+2 d lag) → 2.6 → 2.9 → 2.10 → 3.2 → 3.3 → 3.9 → 3.10 → 3.11 → 3.15 → 4.2 → 4.5 → 5.1b → 5.2

Path 2: 1.1 → 1.2 → 2.3 → 2.4 (+2 d lag) → 2.6 → 2.9 → 3.1 → 3.2 → 3.3 → 3.9 → 3.10 → 3.11 → 3.15 → 4.2 → 4.5 → 5.1b → 5.2

Both paths take 87.33 working days. They differ at 2.10 (security design) and 3.1 (environment setup), which both finish on Day 34. There are 18 distinct zero-float activities across the two paths. Any delay to these activities, without recovery elsewhere, delays the finish. The 2-day lag between 2.4 and 2.6 is part of both paths. The 2-day lead between 3.12 and 3.13 is not, because that path has 2.83 days of float.

For example, 3.3 starts on Day 41.17 because its predecessors finish on Days 41.17 (3.2) and 36.17 (2.8). Its finish is Day 48.33. The latest start of its successor 3.9 is Day 48.33, so its float is zero. The two-day review lag is added between 2.4 and 2.6 and is counted in the critical path length; it is not an activity.

## 6.2 Project duration and risk (PERT)

PERT also applies to the whole project. The expected project duration is the sum of the expected durations on the critical path plus the 2-day lag: 87.33 working days. The variances of the critical activities add up to 9.28 (path 1; path 2 is identical because 2.10 and 3.1 have the same estimate), so the project standard deviation is √9.28 = 3.05 days. Treating the project duration as normally distributed, the table shows the chance of finishing by a given day.
| Finish on or before | Probability |
|---|---|
| Day 82 | 4% |
| Day 85 | 22% |
| Day 87.33 (expected) | 50% |
| Day 90 | 81% |
| Day 92 | 94% |
| Day 94 | 99% |

About 68% of outcomes fall between Day 84.3 and Day 90.4, and about 95% between Day 81.2 and Day 93.4. A 90% chance of finishing needs about Day 91.2, so a schedule reserve of about 4 days is advisable. The real spread is probably wider than this, because several other paths are almost critical (4.4 has 1 day of float, 3.6 to 3.8 have 1.67 days, 4.3 has 2 days, and 2.5, 3.5, 3.12 and 3.13 have 2.83 days), and a delay on any of them can become critical.

## References

Milestone 1: Construction Project Management Dashboard – Scope & WBS.
Project Management, Week 8 Tutorial – Project Time Management (Exercises B2, B3 and CPM).
Project milestones.xlsx – Milestone 2 deliverables (time-related items only for this submission).
Milestone2_Time_Schedule_MSProject.xml – the same schedule as a Microsoft Project file (MSPDI XML format), supplied with this submission.