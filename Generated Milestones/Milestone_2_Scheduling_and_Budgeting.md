# Milestone 2: Project scheduling and budgeting

Construction Meeting-to-Task System (CMTS)

Project Management, term 5. Topic: time and cost management.

Team: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

The scheduled work traces to the approved Milestone 1 WBS. This milestone uses the [Week 8 Time Management tutorial](../Course%20Content/week8_time_tutorial.pdf) for the schedule and the [Week 8 Cost Management tutorial](../Course%20Content/week8_cost_tutorial.pdf) for estimating, reserves and earned value.

Time is counted in working days. The calendar is Monday to Friday, eight hours a day, with no holidays, and Day 0 is 4 January 2027. Scheduled durations use the exact PERT values rounded to whole working days using round-half-up. The schedule, critical path and costs all use these same durations. The schedule is also saved as a Microsoft Project file, `Milestone_2_Schedule_MSProject.xml`, with 30 activities, 7 milestones, 4 resources, 38 assignments and 57 links. Native Microsoft Project import remains unverified.

## 1. Activity list

An activity describes the work that produces or supports a work package. A milestone has zero duration. The project has 30 activities and 7 milestones. Activities can support more than one work package, and a package may draw on several activities. The Milestone 1 dictionary records supporting gates and any unconfirmed effort.

| ID | Activity | Linked WBS work packages |
|---|---|---|
| A01 | Develop the project charter | 1.1.1, 1.1.2 |
| A02 | Collect requirements from stakeholders | 2.1.4 |
| A03 | Write the scope statement, WBS and WBS dictionary | 2.1.1, 2.1.2, 2.1.3, 3.8.1 |
| A04 | Write the requirements document | 2.1.4, 3.8.1 |
| A05 | Build the schedule and budget baseline | 2.2.1, 2.2.2, 2.2.3 |
| A06 | Write the quality plan | 2.3.1, 2.3.2, 2.3.3, 3.8.1 |
| A07 | Design the user interface | 3.1.1, 3.8.1 |
| A08 | Design the architecture, database and access rules | 3.1.2, 3.8.1 |
| A09 | Set up the development environment | 3.2.1, 3.2.2, 3.2.3, 3.8.1 |
| A10 | Build login and role access | 3.3.1, 3.3.2, 3.8.1 |
| A11 | Build the company, project and department structure | 3.3.3, 3.8.1 |
| A12 | Build the transcript input page | 3.4.1, 3.8.1 |
| A13 | Build the AI task extraction service | 3.4.2, 3.8.1, 4.2.1 |
| A14 | Build the task review and edit screen | 3.4.3, 3.8.1, 4.2.1 |
| A15 | Build task assignment and sub-tasks | 3.5.1, 3.8.1 |
| A16 | Build deadline and progress tracking | 3.5.2, 3.8.1 |
| A17 | Build the material register | 3.6.1, 3.8.1 |
| A18 | Build the worker register and assignment | 3.6.2, 3.8.1 |
| A19 | Build budget tracking | 3.6.3, 3.8.1 |
| A20 | Build report draft generation | 3.7.1, 3.8.1 |
| A21 | Build the review and approval chain | 3.7.2, 3.8.1 |
| A22 | Build the dashboard | 3.7.3, 3.8.1 |
| A23 | Run functional and integration tests | 4.2.1, 4.2.2 |
| A24 | Run usability and security tests | 4.2.3, 4.2.4 |
| A25 | Fix defects and retest | 3.8.2, 4.2.5 |
| A26 | Deploy the system to hosting | 3.9.1 |
| A27 | Write the user manual | 3.9.2 |
| A28 | Train site and office users | 3.9.3 |
| A29 | Hand over the system and obtain sponsor acceptance | 4.2.6, 5.1.1, 5.1.2 |
| A30 | Prepare the final report and presentation | 5.1.2, 5.2.1, 5.2.2 |

The milestones are points in time with no work of their own. Each one is reached when the activities it depends on are done.

| ID | Milestone (zero duration) | Defined by | Direct WBS references |
|---|---|---|---|
| SM1 | Charter approved | A01 | 4.1.1, 4.1.2 |
| SM2 | Requirements and scope approved | A03, A04 | 4.1.1, 4.1.2 |
| SM3 | Design complete | A07, A08 | 3.8.1, 4.1.1, 4.1.2 |
| SM4 | Platform ready | A11 | 4.1.1, 4.1.2 |
| SM5 | Build complete | A20, A21, A22 | 4.1.1, 4.1.2 |
| SM6 | System deployed | A26 | 4.1.1, 4.1.2 |
| SM7 | Project closed | A29, A30 | 4.1.1, 4.1.2, 5.1.2 |

The same activity may produce several outputs. A02 gathers interview evidence for the requirements baseline and A04 writes it up. A25 covers corrections and retesting in one estimate. A29 covers the demonstration and quality-evidence review, sponsor validation and signed acceptance, and then handover acknowledgment. Its planned two days assume sponsor availability. As documented in Milestone 1, D1's scheduled work finishes with A30 on day 83 (28 Apr 2027), when the integrated report and slides are prepared. Signed acceptance and closure evidence are due at SM7 on day 85 (30 Apr 2027).

| WBS | Responsibility | Existing estimate or basis | Planning limitation |
|---|---|---|---|
| 2.2.3 | Initial risks and responses | A01 includes documenting the charter's summary risks. A05 covers the schedule and cost baseline and is the candidate for detailed risk planning. | Effort for the risk register, owners and response plan within A05 is unconfirmed. |
| 3.8.1 | Assurance evidence | A06 covers quality and initial test planning. A29 includes the handover quality-evidence review. | QA1 to QA5 trace requirements and design reviews, peer review and unit-test evidence to activities. The effort for these reviews and checks beyond the work identified here remains unconfirmed. Sponsor and user availability is a scheduling assumption. |
| 4.1.1 | Status reporting | A05 prepares the baselines and A30 prepares the final integrated report. | QA7 and QM12 define recurring status and SPI checks. SM1 to SM7 are zero-duration gates, and recurring reporting labor has no identified estimate. |
| 4.1.2 | Risk reviews and corrective actions | Milestone reviews identify when risks are checked. | Recurring review and follow-through labor is unconfirmed. Estimate any risk-triggered response when authorized. |
| 4.1.3 | Change decision record | QA6 and the change process define the responsibility. | Routine impact assessments and change decisions have no identified effort estimate. |
| 5.1.2 | Closure archive and lessons | A29 covers acceptance and handover records. A30 covers the final report, and QA8 links lessons to A29 and A30. | Effort for the full archive, lessons record and closure confirmation is unconfirmed. |
| 5.2.2 | Team presentation and slides | A30 covers slide preparation. | Live delivery timing follows the course schedule. Confirm the session date and team delivery effort separately. |

Shared activity estimates are charged once. A WBS link or review gate alone provides no labor allowance.

## 2. Activity dependencies

The project has 57 logical links: 55 finish-to-start (FS), 1 start-to-start (SS) and 1 finish-to-finish (FF). By kind, 50 are mandatory (required by the nature of the work), 4 are discretionary (the team's preferred order) and 3 are external (they wait on the sponsor).

A01 is scheduled to obtain sponsor sign-off at SM1 without a separate wait. A03 and A04 each have a two-working-day sponsor review lag into SM2. These review windows overlap. Confirm that the sponsor can review both documents in the available window. A05 and A06 can draft from the completed inputs before SM2. The plan assumes that the approved scope is reconciled and both plans are ready before A10. SM3 and SM4 are the design and platform readiness gates.

A17–A19 can develop their registers, ledger and task links after SM4 if the A08 architecture provides an agreed task identifier and interface. The plan assumes test fixtures can stand in for live task assignment during development. A23 verifies the integrated links after the build. The interface, fixture and test readiness are planning assumptions to confirm.

A21 has a two-working-day lead into its start (A20 → A21, FS −2 days). The overlap assumes the draft-report format and interface are stable while the rest of A20 finishes. A27 can start after A20 starts (SS, zero lag) and cannot finish before A25 finishes (FF, zero lag). The FF link drives the manual's early placement, days 71–77. Confirm how same-day fixes are reflected in the issued manual before training.

| Activity | Predecessor | Type | Lead or lag | Kind |
|---|---|---|---|---|
| A02 | SM1 | FS | none | Mandatory |
| SM1 | A01 | FS | none | External |
| A03 | A02 | FS | none | Mandatory |
| A04 | A02 | FS | none | Mandatory |
| A06 | A04 | FS | none | Mandatory |
| A05 | A03 | FS | none | Mandatory |
| A07 | SM2 | FS | none | Mandatory |
| A08 | SM2 | FS | none | Mandatory |
| A09 | SM2 | FS | none | Discretionary |
| SM2 | A03 | FS | +2 days (lag) | External |
| SM2 | A04 | FS | +2 days (lag) | External |
| A10 | SM3 | FS | none | Mandatory |
| A10 | A09 | FS | none | Mandatory |
| A10 | A05 | FS | none | Mandatory |
| A10 | A06 | FS | none | Mandatory |
| A13 | SM3 | FS | none | Mandatory |
| A13 | A09 | FS | none | Mandatory |
| SM3 | A07 | FS | none | Mandatory |
| SM3 | A08 | FS | none | Mandatory |
| A11 | A10 | FS | none | Mandatory |
| A12 | SM4 | FS | none | Mandatory |
| A17 | SM4 | FS | none | Mandatory |
| A18 | SM4 | FS | none | Mandatory |
| SM4 | A11 | FS | none | Mandatory |
| A14 | A12 | FS | none | Mandatory |
| A14 | A13 | FS | none | Mandatory |
| A19 | SM4 | FS | none | Mandatory |
| A19 | A17 | FS | none | Discretionary |
| A15 | SM4 | FS | none | Mandatory |
| A15 | A14 | FS | none | Mandatory |
| A16 | A15 | FS | none | Mandatory |
| A20 | A16 | FS | none | Mandatory |
| A20 | A17 | FS | none | Mandatory |
| A20 | A18 | FS | none | Mandatory |
| A20 | A19 | FS | none | Mandatory |
| A22 | A16 | FS | none | Mandatory |
| A22 | A17 | FS | none | Mandatory |
| A22 | A18 | FS | none | Mandatory |
| A22 | A19 | FS | none | Mandatory |
| A21 | A20 | FS | -2 days (lead of 2) | Discretionary |
| A23 | SM5 | FS | none | Mandatory |
| A24 | SM5 | FS | none | Mandatory |
| SM5 | A20 | FS | none | Mandatory |
| SM5 | A21 | FS | none | Mandatory |
| SM5 | A22 | FS | none | Mandatory |
| A27 | A20 | SS | none | Discretionary |
| A27 | A25 | FF | none | Mandatory |
| A25 | A23 | FS | none | Mandatory |
| A25 | A24 | FS | none | Mandatory |
| A26 | A25 | FS | none | Mandatory |
| A30 | A25 | FS | none | Mandatory |
| A28 | SM6 | FS | none | Mandatory |
| A28 | A27 | FS | none | Mandatory |
| SM6 | A26 | FS | none | Mandatory |
| A29 | A28 | FS | none | Mandatory |
| SM7 | A29 | FS | none | Mandatory |
| SM7 | A30 | FS | none | Mandatory |

The network uses 4 activity-on-node parts, two per page. Boxes give the ID, name and duration in working days. Unlabeled links are FS with zero lag. Labels marked "from" and "to" connect the parts. Thick lines and bold continuation labels trace driving links on the critical path. The CPM calculations are in section 5.

![Network diagram, part 1](Milestone_2_Network_Diagram_Part1.svg)

![Network diagram, part 2](Milestone_2_Network_Diagram_Part2.svg)

## 3. Duration estimates

Each activity has three estimates in working days: optimistic (O), most likely (M) and pessimistic (P). The expected duration, the standard deviation (SD) and the variance come from the course formulas:

`PERT = (O + 4M + P) / 6`

`SD = (P - O) / 6`

`Variance = ((P - O) / 6)^2`

A13 has the widest range because extraction quality depends on tests with the sample transcripts. Its 8/10/16 estimates give 10.67 expected and 11 scheduled working days and an SD of 1.33 days. Its exact variance is (8/6)² = 16/9 days², displayed as 2 days².

Calculations retain full precision. PERT expected durations and standard deviations are displayed to two decimal places. Scheduled durations and variance values are rounded to the nearest whole number using the round-half-up method. A displayed variance of zero does not necessarily indicate zero uncertainty.

Duration is elapsed working time. Effort is measured in person-hours. A02 lasts 6 days, but R1 works on it full time and R2 half time, so its effort is 72 hours.

| ID | Optimistic (O) | Most likely (M) | Pessimistic (P) | Expected (PERT) | Scheduled | SD (days) | Variance (days²) |
|---|---:|---:|---:|---:|---:|---:|---:|
| A01 | 2 | 3 | 4 | 3.00 | 3 | 0.33 | 0 |
| A02 | 4 | 5 | 9 | 5.50 | 6 | 0.83 | 1 |
| A03 | 3 | 4 | 6 | 4.17 | 4 | 0.50 | 0 |
| A04 | 2 | 3 | 5 | 3.17 | 3 | 0.50 | 0 |
| A05 | 4 | 5 | 7 | 5.17 | 5 | 0.50 | 0 |
| A06 | 2 | 3 | 4 | 3.00 | 3 | 0.33 | 0 |
| A07 | 6 | 8 | 12 | 8.33 | 8 | 1.00 | 1 |
| A08 | 5 | 6 | 8 | 6.17 | 6 | 0.50 | 0 |
| A09 | 2 | 3 | 5 | 3.17 | 3 | 0.50 | 0 |
| A10 | 5 | 6 | 9 | 6.33 | 6 | 0.67 | 0 |
| A11 | 4 | 5 | 7 | 5.17 | 5 | 0.50 | 0 |
| A12 | 3 | 4 | 6 | 4.17 | 4 | 0.50 | 0 |
| A13 | 8 | 10 | 16 | 10.67 | 11 | 1.33 | 2 |
| A14 | 4 | 5 | 7 | 5.17 | 5 | 0.50 | 0 |
| A15 | 5 | 6 | 8 | 6.17 | 6 | 0.50 | 0 |
| A16 | 6 | 8 | 12 | 8.33 | 8 | 1.00 | 1 |
| A17 | 3 | 4 | 6 | 4.17 | 4 | 0.50 | 0 |
| A18 | 3 | 4 | 6 | 4.17 | 4 | 0.50 | 0 |
| A19 | 3 | 4 | 6 | 4.17 | 4 | 0.50 | 0 |
| A20 | 5 | 6 | 9 | 6.33 | 6 | 0.67 | 0 |
| A21 | 4 | 5 | 7 | 5.17 | 5 | 0.50 | 0 |
| A22 | 4 | 5 | 7 | 5.17 | 5 | 0.50 | 0 |
| A23 | 5 | 6 | 9 | 6.33 | 6 | 0.67 | 0 |
| A24 | 3 | 4 | 6 | 4.17 | 4 | 0.50 | 0 |
| A25 | 3 | 4 | 8 | 4.50 | 5 | 0.83 | 1 |
| A26 | 2 | 3 | 4 | 3.00 | 3 | 0.33 | 0 |
| A27 | 4 | 6 | 8 | 6.00 | 6 | 0.67 | 0 |
| A28 | 2 | 3 | 4 | 3.00 | 3 | 0.33 | 0 |
| A29 | 1 | 2 | 3 | 2.00 | 2 | 0.33 | 0 |
| A30 | 5 | 6 | 8 | 6.17 | 6 | 0.50 | 0 |

The exact PERT estimates total 152.00 working days. The scheduled durations total 149 working days. Parallel work and the approved dependencies give a project duration of 85 working days.

## 4. Gantt chart

The chart uses the Microsoft Project layout with the task table on the left and a weekly scale on the right. Row numbers and predecessors match the Microsoft Project file. Black bars are critical activities, white bars are non-critical activities, thin bars with end marks are D1 to D8 deliverable summaries, and black diamonds are milestones. The XML task notes list all linked WBS packages. Arrows are the dependencies, including the 2-day lag into SM2, the 2-day lead on A21 and the SS and FF links on A27. Bars use the early start and early finish from the critical path table.

![Gantt chart](Milestone_2_Gantt_Chart.svg)

The project starts on 4 January 2027 and finishes on Friday 30 April 2027, which is working day 85 in week 17.

| ID | Name | Start | Finish | Weeks |
|---|---|---|---|---|
| A01 | Develop the project charter | 4 Jan 2027 | 6 Jan 2027 | W1 |
| A02 | Collect requirements from stakeholders | 7 Jan 2027 | 14 Jan 2027 | W1 to W2 |
| SM1 | Charter approved | 6 Jan 2027 | 6 Jan 2027 | W1 |
| A03 | Write the scope statement, WBS and WBS dictionary | 15 Jan 2027 | 20 Jan 2027 | W2 to W3 |
| A04 | Write the requirements document | 15 Jan 2027 | 19 Jan 2027 | W2 to W3 |
| A06 | Write the quality plan | 20 Jan 2027 | 22 Jan 2027 | W3 |
| A05 | Build the schedule and budget baseline | 21 Jan 2027 | 27 Jan 2027 | W3 to W4 |
| A07 | Design the user interface | 25 Jan 2027 | 3 Feb 2027 | W4 to W5 |
| A08 | Design the architecture, database and access rules | 25 Jan 2027 | 1 Feb 2027 | W4 to W5 |
| A09 | Set up the development environment | 25 Jan 2027 | 27 Jan 2027 | W4 |
| SM2 | Requirements and scope approved | 22 Jan 2027 | 22 Jan 2027 | W3 |
| A10 | Build login and role access | 4 Feb 2027 | 11 Feb 2027 | W5 to W6 |
| A13 | Build the AI task extraction service | 4 Feb 2027 | 18 Feb 2027 | W5 to W7 |
| SM3 | Design complete | 3 Feb 2027 | 3 Feb 2027 | W5 |
| A11 | Build the company, project and department structure | 12 Feb 2027 | 18 Feb 2027 | W6 to W7 |
| A12 | Build the transcript input page | 19 Feb 2027 | 24 Feb 2027 | W7 to W8 |
| A17 | Build the material register | 19 Feb 2027 | 24 Feb 2027 | W7 to W8 |
| A18 | Build the worker register and assignment | 19 Feb 2027 | 24 Feb 2027 | W7 to W8 |
| SM4 | Platform ready | 18 Feb 2027 | 18 Feb 2027 | W7 |
| A14 | Build the task review and edit screen | 25 Feb 2027 | 3 Mar 2027 | W8 to W9 |
| A19 | Build budget tracking | 25 Feb 2027 | 2 Mar 2027 | W8 to W9 |
| A15 | Build task assignment and sub-tasks | 4 Mar 2027 | 11 Mar 2027 | W9 to W10 |
| A16 | Build deadline and progress tracking | 12 Mar 2027 | 23 Mar 2027 | W10 to W12 |
| A20 | Build report draft generation | 24 Mar 2027 | 31 Mar 2027 | W12 to W13 |
| A22 | Build the dashboard | 24 Mar 2027 | 30 Mar 2027 | W12 to W13 |
| A21 | Build the review and approval chain | 30 Mar 2027 | 5 Apr 2027 | W13 to W14 |
| A23 | Run functional and integration tests | 6 Apr 2027 | 13 Apr 2027 | W14 to W15 |
| A24 | Run usability and security tests | 6 Apr 2027 | 9 Apr 2027 | W14 |
| SM5 | Build complete | 5 Apr 2027 | 5 Apr 2027 | W14 |
| A27 | Write the user manual | 13 Apr 2027 | 20 Apr 2027 | W15 to W16 |
| A25 | Fix defects and retest | 14 Apr 2027 | 20 Apr 2027 | W15 to W16 |
| A26 | Deploy the system to hosting | 21 Apr 2027 | 23 Apr 2027 | W16 |
| A30 | Prepare the final report and presentation | 21 Apr 2027 | 28 Apr 2027 | W16 to W17 |
| A28 | Train site and office users | 26 Apr 2027 | 28 Apr 2027 | W17 |
| SM6 | System deployed | 23 Apr 2027 | 23 Apr 2027 | W16 |
| A29 | Hand over the system and obtain sponsor acceptance | 29 Apr 2027 | 30 Apr 2027 | W17 |
| SM7 | Project closed | 30 Apr 2027 | 30 Apr 2027 | W17 |

## 5. Critical path

The critical path is the longest path through the network, and it sets the shortest possible project duration. The calculation uses the course method.

In the forward pass, the project starts at day 0 and EF equals ES plus duration. Determine ES from the largest start bound across predecessor relationships. An FS link uses the predecessor finish, an SS link uses the predecessor start, and an FF link uses the predecessor finish minus the successor duration. Apply the signed lag to each bound.

In the backward pass, start with the project finish and apply the tightest bound from each successor relationship to determine LS. LF equals LS plus duration.

Total float is `LS - ES`. Critical activities have zero float.

| ID | Activity or milestone | Dur | ES | EF | LS | LF | Float | Critical |
|---|---|---:|---:|---:|---:|---:|---:|---|
| A01 | Develop the project charter | 3 | 0 | 3 | 0 | 3 | 0 | yes |
| A02 | Collect requirements from stakeholders | 6 | 3 | 9 | 3 | 9 | 0 | yes |
| SM1 | Charter approved | 0 | 3 | 3 | 3 | 3 | 0 | yes |
| A03 | Write the scope statement, WBS and WBS dictionary | 4 | 9 | 13 | 9 | 13 | 0 | yes |
| A04 | Write the requirements document | 3 | 9 | 12 | 10 | 13 | 1 |  |
| A06 | Write the quality plan | 3 | 12 | 15 | 20 | 23 | 8 |  |
| A05 | Build the schedule and budget baseline | 5 | 13 | 18 | 18 | 23 | 5 |  |
| A07 | Design the user interface | 8 | 15 | 23 | 15 | 23 | 0 | yes |
| A08 | Design the architecture, database and access rules | 6 | 15 | 21 | 17 | 23 | 2 |  |
| A09 | Set up the development environment | 3 | 15 | 18 | 20 | 23 | 5 |  |
| SM2 | Requirements and scope approved | 0 | 15 | 15 | 15 | 15 | 0 | yes |
| A10 | Build login and role access | 6 | 23 | 29 | 23 | 29 | 0 | yes |
| A13 | Build the AI task extraction service | 11 | 23 | 34 | 27 | 38 | 4 |  |
| SM3 | Design complete | 0 | 23 | 23 | 23 | 23 | 0 | yes |
| A11 | Build the company, project and department structure | 5 | 29 | 34 | 29 | 34 | 0 | yes |
| A12 | Build the transcript input page | 4 | 34 | 38 | 34 | 38 | 0 | yes |
| A17 | Build the material register | 4 | 34 | 38 | 49 | 53 | 15 |  |
| A18 | Build the worker register and assignment | 4 | 34 | 38 | 53 | 57 | 19 |  |
| SM4 | Platform ready | 0 | 34 | 34 | 34 | 34 | 0 | yes |
| A14 | Build the task review and edit screen | 5 | 38 | 43 | 38 | 43 | 0 | yes |
| A19 | Build budget tracking | 4 | 38 | 42 | 53 | 57 | 15 |  |
| A15 | Build task assignment and sub-tasks | 6 | 43 | 49 | 43 | 49 | 0 | yes |
| A16 | Build deadline and progress tracking | 8 | 49 | 57 | 49 | 57 | 0 | yes |
| A20 | Build report draft generation | 6 | 57 | 63 | 57 | 63 | 0 | yes |
| A22 | Build the dashboard | 5 | 57 | 62 | 61 | 66 | 4 |  |
| A21 | Build the review and approval chain | 5 | 61 | 66 | 61 | 66 | 0 | yes |
| A23 | Run functional and integration tests | 6 | 66 | 72 | 66 | 72 | 0 | yes |
| A24 | Run usability and security tests | 4 | 66 | 70 | 68 | 72 | 2 |  |
| SM5 | Build complete | 0 | 66 | 66 | 66 | 66 | 0 | yes |
| A27 | Write the user manual | 6 | 71 | 77 | 74 | 80 | 3 |  |
| A25 | Fix defects and retest | 5 | 72 | 77 | 72 | 77 | 0 | yes |
| A26 | Deploy the system to hosting | 3 | 77 | 80 | 77 | 80 | 0 | yes |
| A30 | Prepare the final report and presentation | 6 | 77 | 83 | 79 | 85 | 2 |  |
| A28 | Train site and office users | 3 | 80 | 83 | 80 | 83 | 0 | yes |
| SM6 | System deployed | 0 | 80 | 80 | 80 | 80 | 0 | yes |
| A29 | Hand over the system and obtain sponsor acceptance | 2 | 83 | 85 | 83 | 85 | 0 | yes |
| SM7 | Project closed | 0 | 85 | 85 | 85 | 85 | 0 | yes |

The critical path is A01, SM1, A02, A03, SM2, A07, SM3, A10, A11, SM4, A12, A14, A15, A16, A20, A21, SM5, A23, A25, A26, SM6, A28, A29 and SM7. The project duration is 85 working days, so the finish date is Friday 30 April 2027. Of the 30 activities, 17 are critical.

Under the current logic, a one-working-day delay to a driving event on the critical path moves project completion one working day later. The 13 non-critical activities have float, and the smallest is 1 day (A04), so even they need watching.

| ID | Activity | Total float (days) |
|---|---|---:|
| A04 | Write the requirements document | 1 |
| A08 | Design the architecture, database and access rules | 2 |
| A24 | Run usability and security tests | 2 |
| A30 | Prepare the final report and presentation | 2 |
| A27 | Write the user manual | 3 |
| A13 | Build the AI task extraction service | 4 |
| A22 | Build the dashboard | 4 |
| A05 | Build the schedule and budget baseline | 5 |
| A09 | Set up the development environment | 5 |
| A06 | Write the quality plan | 8 |
| A17 | Build the material register | 15 |
| A19 | Build budget tracking | 15 |
| A18 | Build the worker register and assignment | 19 |

A27 has 3 working days of total float. The FF link to A25 sets its earliest allowed finish. A28 and the remaining network constrain its latest finish.

## 6. Resource estimation

The four team members are available full-time, giving 2,720 available hours over the schedule. CMTS is charged only for assigned project hours at the approved planning rates. Assigned effort is duration in working days multiplied by eight hours and the role’s assignment percentage. The assigned effort of 1,236 hours represents 45.44% of available capacity. Unassigned capacity is excluded from project labor cost and provides no estimate for the open responsibilities in section 1.

| Role | Title | Rate per hour | Hours | Labor cost | Average load over the project |
|---|---|---:|---:|---:|---:|
| R1 | Project manager and analyst | $30 | 252 | $7,560 | 37% |
| R2 | UX designer and frontend developer | $24 | 320 | $7,680 | 47% |
| R3 | Backend developer | $28 | 396 | $11,088 | 58% |
| R4 | AI and integration developer | $28 | 268 | $7,504 | 39% |
|  | Total |  | 1,236 | $33,832 |  |

Summing assignment units for each role on each scheduled working day gives a maximum of 100%. R3 has the highest average utilization. This check covers the scheduled activities. Additional or moved work requires a new capacity check.

The total effort is 1,236 hours.

| ID | Activity | Assigned (units) | Hours by role | Total hours |
|---|---|---|---|---:|
| A01 | Develop the project charter | R1 100% | R1 24 | 24 |
| A02 | Collect requirements from stakeholders | R1 100%, R2 50% | R1 48, R2 24 | 72 |
| A03 | Write the scope statement, WBS and WBS dictionary | R1 100% | R1 32 | 32 |
| A04 | Write the requirements document | R2 100% | R2 24 | 24 |
| A05 | Build the schedule and budget baseline | R1 100% | R1 40 | 40 |
| A06 | Write the quality plan | R2 100% | R2 24 | 24 |
| A07 | Design the user interface | R2 100% | R2 64 | 64 |
| A08 | Design the architecture, database and access rules | R3 100% | R3 48 | 48 |
| A09 | Set up the development environment | R4 100% | R4 24 | 24 |
| A10 | Build login and role access | R3 100% | R3 48 | 48 |
| A11 | Build the company, project and department structure | R3 100% | R3 40 | 40 |
| A12 | Build the transcript input page | R2 100% | R2 32 | 32 |
| A13 | Build the AI task extraction service | R4 100% | R4 88 | 88 |
| A14 | Build the task review and edit screen | R2 100% | R2 40 | 40 |
| A15 | Build task assignment and sub-tasks | R3 100% | R3 48 | 48 |
| A16 | Build deadline and progress tracking | R3 100% | R3 64 | 64 |
| A17 | Build the material register | R4 100% | R4 32 | 32 |
| A18 | Build the worker register and assignment | R3 100% | R3 32 | 32 |
| A19 | Build budget tracking | R4 100% | R4 32 | 32 |
| A20 | Build report draft generation | R4 100% | R4 48 | 48 |
| A21 | Build the review and approval chain | R3 100% | R3 40 | 40 |
| A22 | Build the dashboard | R2 100% | R2 40 | 40 |
| A23 | Run functional and integration tests | R3 50%, R4 50% | R3 24, R4 24 | 48 |
| A24 | Run usability and security tests | R1 50%, R2 50% | R1 16, R2 16 | 32 |
| A25 | Fix defects and retest | R2 50%, R3 50%, R4 50% | R2 20, R3 20, R4 20 | 60 |
| A26 | Deploy the system to hosting | R3 100% | R3 24 | 24 |
| A27 | Write the user manual | R1 100% | R1 48 | 48 |
| A28 | Train site and office users | R1 50%, R2 50% | R1 12, R2 12 | 24 |
| A29 | Hand over the system and obtain sponsor acceptance | R1 50%, R3 50% | R1 8, R3 8 | 16 |
| A30 | Prepare the final report and presentation | R1 50%, R2 50% | R1 24, R2 24 | 48 |

Non-labor resources:

| Activity | Item | Cost |
|---|---|---:|
| A09 | Hosting for development and production (5 months at $25) and domain with SSL certificate ($20) | $145 |
| A13 | AI model service usage during development and testing | $120 |
| A24 | Refreshments for five usability test participants | $50 |
|  | Total non-labor | $315 |

## 7. Cost breakdown

The Week 8 Cost Management tutorial distinguishes direct and indirect costs from fixed and variable costs. CMTS uses activity-level bottom-up estimates with WBS traceability. Each activity’s cost combines assigned hours at the role rates and applicable non-labor items. Base cost is $34,147, including $33,832 labor and $315 non-labor.

| Cost item | Direct or indirect | Fixed or variable for the plan |
|---|---|---|
| Assigned team labor | Direct | Variable with assigned project hours. |
| Hosting | Direct | Fixed for the assumed five months at $25 per month. Confirm the billing term, since added months vary the total. |
| Domain and SSL | Direct | Fixed at $20 for the assumed purchase term. |
| AI service usage | Direct | Variable with usage if billed per use. The $120 allowance is a planning assumption without confirmed volumes or pricing. |
| Usability testing refreshments | Direct | Variable by participant at the assumed $10 for each of five participants. |

The approved estimate assigns no indirect costs.

Cost by deliverable family. Each activity is charged to one family.

| ID | Deliverable family | Labor | Non-labor | Total | Share |
|---|---|---:|---:|---:|---:|
| D1 | Project management documents | $4,752 | $0 | $4,752 | 14% |
| D2 | Requirements and design | $5,472 | $0 | $5,472 | 16% |
| D3 | Platform foundation | $3,136 | $145 | $3,281 | 9% |
| D4 | Meeting input and AI task extraction | $4,192 | $120 | $4,312 | 13% |
| D5 | Task assignment and tracking | $3,136 | $0 | $3,136 | 9% |
| D6 | Materials, workers and budget tracking | $2,688 | $0 | $2,688 | 8% |
| D7 | Reports and dashboard | $3,424 | $0 | $3,424 | 10% |
| D8 | Testing, deployment and training | $7,032 | $50 | $7,082 | 21% |
|  | Total | $33,832 | $315 | $34,147 | 100% |

Cost by activity, with all linked work packages shown. Shared amounts for A25 and A29 cover their linked outputs once. The activity estimates do not support separate cost allocations by work package or process group. Unconfirmed effort references are recorded in the Milestone 1 dictionary.

| ID | Linked work packages | Labor | Non-labor | Cost |
|---|---|---:|---:|---:|
| A01 | 1.1.1, 1.1.2 | $720 |  | $720 |
| A02 | 2.1.4 | $2,016 |  | $2,016 |
| A03 | 2.1.1, 2.1.2, 2.1.3, 3.8.1 | $960 |  | $960 |
| A04 | 2.1.4, 3.8.1 | $576 |  | $576 |
| A05 | 2.2.1, 2.2.2, 2.2.3 | $1,200 |  | $1,200 |
| A06 | 2.3.1, 2.3.2, 2.3.3, 3.8.1 | $576 |  | $576 |
| A07 | 3.1.1, 3.8.1 | $1,536 |  | $1,536 |
| A08 | 3.1.2, 3.8.1 | $1,344 |  | $1,344 |
| A09 | 3.2.1, 3.2.2, 3.2.3, 3.8.1 | $672 | $145 | $817 |
| A10 | 3.3.1, 3.3.2, 3.8.1 | $1,344 |  | $1,344 |
| A11 | 3.3.3, 3.8.1 | $1,120 |  | $1,120 |
| A12 | 3.4.1, 3.8.1 | $768 |  | $768 |
| A13 | 3.4.2, 3.8.1, 4.2.1 | $2,464 | $120 | $2,584 |
| A14 | 3.4.3, 3.8.1, 4.2.1 | $960 |  | $960 |
| A15 | 3.5.1, 3.8.1 | $1,344 |  | $1,344 |
| A16 | 3.5.2, 3.8.1 | $1,792 |  | $1,792 |
| A17 | 3.6.1, 3.8.1 | $896 |  | $896 |
| A18 | 3.6.2, 3.8.1 | $896 |  | $896 |
| A19 | 3.6.3, 3.8.1 | $896 |  | $896 |
| A20 | 3.7.1, 3.8.1 | $1,344 |  | $1,344 |
| A21 | 3.7.2, 3.8.1 | $1,120 |  | $1,120 |
| A22 | 3.7.3, 3.8.1 | $960 |  | $960 |
| A23 | 4.2.1, 4.2.2 | $1,344 |  | $1,344 |
| A24 | 4.2.3, 4.2.4 | $864 | $50 | $914 |
| A25 | 3.8.2, 4.2.5 | $1,600 |  | $1,600 |
| A26 | 3.9.1 | $672 |  | $672 |
| A27 | 3.9.2 | $1,440 |  | $1,440 |
| A28 | 3.9.3 | $648 |  | $648 |
| A29 | 4.2.6, 5.1.1, 5.1.2 | $464 |  | $464 |
| A30 | 5.1.2, 5.2.1, 5.2.2 | $1,296 |  | $1,296 |

### Three-point cost uncertainty

These examples use the existing O/M/P durations as effort proxies at unchanged assignment units and rates. A13 uses R4 at $224 per working day with the $120 AI allowance held constant. A25 uses R2, R3 and R4 at 50% each, totaling $320 per working day. The expected scenario cost uses `(O + 4M + P) / 6`. These are shared activity-level scenarios linked to the listed packages. Each approved activity estimate remains in the budget once.

| Activity | WBS link | Optimistic | Most likely | Pessimistic | Expected | Approved cost |
|---|---|---:|---:|---:|---:|---:|
| A13 | 3.4.2 | $1,912 | $2,360 | $3,704 | $2,509.33 | $2,584 |
| A25 | 3.8.2, 4.2.5 | $960 | $1,280 | $2,560 | $1,440.00 | $1,600 |

## 8. Project budget

The approved budget follows the reserve structure in the Week 8 Cost Management tutorial.

- The contingency reserve is 10% of the base cost, rounded to the nearest dollar. It remains undistributed until a response to an identified risk is authorized under the risk plan.
- The management reserve is 5% of the cost baseline, rounded to the nearest dollar. The sponsor controls it for unforeseen work through change control.

The cost baseline is the base cost plus the contingency reserve. The project budget is the cost baseline plus the management reserve.

| Line | Amount |
|---|---:|
| Labor | $33,832 |
| Non-labor | $315 |
| Base cost (activity estimates) | $34,147 |
| Contingency reserve (10% of base cost) | $3,415 |
| Cost baseline | $37,562 |
| Management reserve (5% of cost baseline) | $1,878 |
| Project budget | $39,440 |

The current time-phased profile distributes the $34,147 activity budget over scheduled working days. Adding the $3,415 undistributed contingency yields the approved $37,562 cost baseline, or budget at completion (BAC). The $1,878 management reserve sits outside BAC and brings total funding to $39,440. The profile below covers distributed work and leaves contingency unphased. When a risk response is authorized, transfer its approved budget from contingency to the affected work and schedule that amount against the response dates, keeping BAC unchanged. This activity profile is an academic planning model. The XML applies end accrual to fixed non-labor costs and contains no saved time-phased cost baseline.

| Period | Planned cost | Cumulative | Cumulative share |
|---|---:|---:|---:|
| Weeks 1 to 4 | $8,945 | $8,945 | 26% |
| Weeks 5 to 8 | $9,240 | $18,185 | 53% |
| Weeks 9 to 12 | $5,408 | $23,593 | 69% |
| Weeks 13 to 16 | $8,794 | $32,387 | 95% |
| Weeks 17 to 17 | $1,760 | $34,147 | 100% |

Milestone PV is the distributed budget for the work scheduled to that date. EV must use the same distributed work budgets when calculating `SPI = EV / PV`. Unallocated contingency earns no value. At SM7, if all distributed work were complete and the contingency had not been allocated, EV and PV would both be $34,147. This example is an interpretation of the baseline figures. Align Milestone 3 QM12 with this measurement basis at its next review.

| ID | Milestone | Working day | Planned value (PV) | Share of base cost |
|---|---|---:|---:|---:|
| SM1 | Charter approved | 3 | $720 | 2% |
| SM2 | Requirements and scope approved | 15 | $5,328 | 16% |
| SM3 | Design complete | 23 | $9,745 | 29% |
| SM4 | Platform ready | 34 | $14,793 | 43% |
| SM5 | Build complete | 66 | $25,769 | 75% |
| SM6 | System deployed | 80 | $32,387 | 95% |
| SM7 | Project closed | 85 | $34,147 | 100% |
