# Milestone 2: Project scheduling and budgeting

Construction Meeting-to-Task System (CMTS)

Project Management, term 5. Topic: time and cost management.

Team: Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501)

The schedule follows the course time management tutorial (activities, dependencies, PERT, CPM, Gantt). The course files do not cover resource estimation, cost breakdown or the project budget, so those three sections follow PMBOK basics and say so. Everything in this document comes from the WBS in Milestone 1.

Time is counted in working days. The calendar is Monday to Friday, eight hours a day, with no holidays, and Day 0 is 4 January 2027. Durations are the expected PERT values rounded to two decimals, and the schedule, the critical path and the costs all use these same numbers. The schedule is also saved as a Microsoft Project file, `Milestone_2_Schedule_MSProject.xml`, with 30 activities, 7 milestones, 4 resources, 38 assignments and 58 links.

## 1. Activity list

An activity is the work needed to produce one or more work packages, so it is a verb. A milestone has zero duration. The project has 30 activities and 7 milestones. Every work package in Milestone 1 is produced by one activity, and the table shows which.

| ID | Activity | WBS element (level 2) | Work packages (level 3) |
|---|---|---|---|
| A01 | Develop the project charter | 1.1 Project charter | 1.1.1 and 1.1.2 |
| A02 | Collect requirements from stakeholders | 2.1 Requirements document | 2.1.1 and 2.1.2 |
| A03 | Write the scope statement, WBS and WBS dictionary | 1.2 Scope baseline | 1.2.1 to 1.2.3 |
| A04 | Write the requirements document | 2.1 Requirements document | 2.1.3 and 2.1.4 |
| A05 | Build the schedule and budget baseline | 1.3 Schedule and budget baseline | 1.3.1 to 1.3.3 |
| A06 | Write the quality plan | 1.4 Quality plan | 1.4.1 to 1.4.3 |
| A07 | Design the user interface | 2.2 User interface design | 2.2.1 to 2.2.3 |
| A08 | Design the architecture, database and access rules | 2.3 Architecture and database design | 2.3.1 to 2.3.4 |
| A09 | Set up the development environment | 3.1 Development environment | 3.1.1 to 3.1.3 |
| A10 | Build login and role access | 3.2 Login and roles | 3.2.1 to 3.2.3 |
| A11 | Build the company, project and department structure | 3.3 Company, project and department structure | 3.3.1 to 3.3.3 |
| A12 | Build the transcript input page | 4.1 Transcript input page | 4.1.1 to 4.1.3 |
| A13 | Build the AI task extraction service | 4.2 AI task extraction service | 4.2.1 to 4.2.3 |
| A14 | Build the task review and edit screen | 4.3 Task review and edit screen | 4.3.1 to 4.3.3 |
| A15 | Build task assignment and sub-tasks | 5.1 Task assignment and sub-tasks | 5.1.1 to 5.1.3 |
| A16 | Build deadline and progress tracking | 5.2 Deadline and progress tracking | 5.2.1 to 5.2.3 |
| A17 | Build the material register | 6.1 Material register | 6.1.1 to 6.1.3 |
| A18 | Build the worker register and assignment | 6.2 Worker register and assignment | 6.2.1 to 6.2.3 |
| A19 | Build budget tracking | 6.3 Budget tracking | 6.3.1 to 6.3.3 |
| A20 | Build report draft generation | 7.1 Report draft generation | 7.1.1 to 7.1.3 |
| A21 | Build the review and approval chain | 7.2 Review and approval chain | 7.2.1 to 7.2.3 |
| A22 | Build the dashboard | 7.3 Dashboard | 7.3.1 to 7.3.3 |
| A23 | Run functional and integration tests | 8.1 Tested system | 8.1.1 and 8.1.2 |
| A24 | Run usability and security tests | 8.1 Tested system | 8.1.3 and 8.1.4 |
| A25 | Fix defects and retest | 8.1 Tested system | 8.1.5 |
| A26 | Deploy the system to hosting | 8.2 Deployed system | 8.2.1 |
| A27 | Write the user manual | 8.3 User manual and training | 8.3.1 |
| A28 | Train site and office users | 8.3 User manual and training | 8.3.2 and 8.3.3 |
| A29 | Hand over the system and obtain sponsor acceptance | 8.2 Deployed system | 8.2.2 and 8.2.3 |
| A30 | Prepare the final report and presentation | 1.5 Final report and presentation | 1.5.1 and 1.5.2 |

The milestones are points in time with no work of their own. Each one is reached when the activities it depends on are done.

| ID | Milestone | Defined by |
|---|---|---|
| SM1 | Charter approved | A01 |
| SM2 | Requirements and scope approved | A03, A04 |
| SM3 | Design complete | A07, A08 |
| SM4 | Platform ready | A11 |
| SM5 | Build complete | A20, A21, A22 |
| SM6 | System deployed | A26 |
| SM7 | Project closed | A29, A30 |

## 2. Activity dependencies

The project has 58 logical links: 55 finish-to-start (FS), 1 start-to-start (SS) and 2 finish-to-finish (FF). By kind, 51 are mandatory (required by the nature of the work), 4 are discretionary (the team's preferred order) and 3 are external (they wait on the sponsor).

Three links carry a lead or a lag:

- A03 to SM2 and A04 to SM2 have a lag of 2 working days. The sponsor needs two days to review the scope statement and the requirements document before they count as approved. This is an external dependency.
- A21 starts 2 working days before A20 finishes (FS with a lead of 2). The review and approval screens can be started while the last report functions are being finished.

Three links are not FS. A27 (user manual) can start when A20 starts (SS) and cannot finish before A25 finishes (FF). A30 (final report) cannot finish before A29 finishes (FF).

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
| A30 | A29 | FF | none | Mandatory |
| A28 | SM6 | FS | none | Mandatory |
| A28 | A27 | FS | none | Mandatory |
| SM6 | A26 | FS | none | Mandatory |
| A29 | A28 | FS | none | Mandatory |
| SM7 | A29 | FS | none | Mandatory |
| SM7 | A30 | FS | none | Mandatory |

The network diagram is in two parts because the chain is long. Each box shows the activity, its duration and the values from the forward and backward pass. Red boxes and lines are critical.

![Network diagram, part 1](Milestone_2_Network_Diagram_Part1.svg)

![Network diagram, part 2](Milestone_2_Network_Diagram_Part2.svg)

## 3. Duration estimates

Each activity has three estimates in working days: optimistic (O), most likely (M) and pessimistic (P). The expected duration and the standard deviation come from the course formulas:

`PERT = (O + 4M + P) / 6`

`SD = (P - O) / 6`

For A13 (the AI task extraction service), O = 8, M = 10 and P = 16, so the expected duration is (8 + 4 x 10 + 16) / 6 = 10.67 days and the SD is 1.33 days. The AI service is the activity with the widest range, since its quality cannot be known before the team tests it on the sample transcripts.

Duration is calendar time and effort is person-hours. A02 lasts 5.50 days, but R1 works on it full time and R2 half time, so its effort is 66 hours.

| ID | Optimistic (O) | Most likely (M) | Pessimistic (P) | Expected (PERT) | SD |
|---|---:|---:|---:|---:|---:|
| A01 | 2 | 3 | 4 | 3.00 | 0.33 |
| A02 | 4 | 5 | 9 | 5.50 | 0.83 |
| A03 | 3 | 4 | 6 | 4.17 | 0.50 |
| A04 | 2 | 3 | 5 | 3.17 | 0.50 |
| A05 | 4 | 5 | 7 | 5.17 | 0.50 |
| A06 | 2 | 3 | 4 | 3.00 | 0.33 |
| A07 | 6 | 8 | 12 | 8.33 | 1.00 |
| A08 | 5 | 6 | 8 | 6.17 | 0.50 |
| A09 | 2 | 3 | 5 | 3.17 | 0.50 |
| A10 | 5 | 6 | 9 | 6.33 | 0.67 |
| A11 | 4 | 5 | 7 | 5.17 | 0.50 |
| A12 | 3 | 4 | 6 | 4.17 | 0.50 |
| A13 | 8 | 10 | 16 | 10.67 | 1.33 |
| A14 | 4 | 5 | 7 | 5.17 | 0.50 |
| A15 | 5 | 6 | 8 | 6.17 | 0.50 |
| A16 | 6 | 8 | 12 | 8.33 | 1.00 |
| A17 | 3 | 4 | 6 | 4.17 | 0.50 |
| A18 | 3 | 4 | 6 | 4.17 | 0.50 |
| A19 | 3 | 4 | 6 | 4.17 | 0.50 |
| A20 | 5 | 6 | 9 | 6.33 | 0.67 |
| A21 | 4 | 5 | 7 | 5.17 | 0.50 |
| A22 | 4 | 5 | 7 | 5.17 | 0.50 |
| A23 | 5 | 6 | 9 | 6.33 | 0.67 |
| A24 | 3 | 4 | 6 | 4.17 | 0.50 |
| A25 | 3 | 4 | 8 | 4.50 | 0.83 |
| A26 | 2 | 3 | 4 | 3.00 | 0.33 |
| A27 | 4 | 6 | 8 | 6.00 | 0.67 |
| A28 | 2 | 3 | 4 | 3.00 | 0.33 |
| A29 | 1 | 2 | 3 | 2.00 | 0.33 |
| A30 | 5 | 6 | 8 | 6.17 | 0.50 |

The expected durations of the 30 activities add up to 152.04 days. The project is shorter than that (86.67 days) because activities run in parallel.

## 4. Gantt chart

The chart uses the Microsoft Project layout: the task table on the left and a weekly scale on the right. Row numbers and predecessors are the ones in the Microsoft Project file. Black bars are critical activities, white bars are non-critical activities, thin bars with end marks are the deliverable summaries (WBS level 1), and black diamonds are milestones. Arrows are the dependencies, including the 2-day lag into SM2, the 2-day lead on A21 and the SS and FF links on A27 and A30. Bars use the early start and early finish from the critical path table.

![Gantt chart](Milestone_2_Gantt_Chart.svg)

The project starts on 4 January 2027 and finishes on Tuesday 4 May 2027, which is working day 86.67 in week 18.

| ID | Name | Start | Finish | Weeks |
|---|---|---|---|---|
| A01 | Develop the project charter | 4 Jan 2027 | 6 Jan 2027 | W1 |
| A02 | Collect requirements from stakeholders | 7 Jan 2027 | 14 Jan 2027 | W1 to W2 |
| SM1 | Charter approved | 6 Jan 2027 | 6 Jan 2027 | W1 |
| A03 | Write the scope statement, WBS and WBS dictionary | 14 Jan 2027 | 20 Jan 2027 | W2 to W3 |
| A04 | Write the requirements document | 14 Jan 2027 | 19 Jan 2027 | W2 to W3 |
| A06 | Write the quality plan | 19 Jan 2027 | 22 Jan 2027 | W3 |
| A05 | Build the schedule and budget baseline | 20 Jan 2027 | 27 Jan 2027 | W3 to W4 |
| A07 | Design the user interface | 22 Jan 2027 | 3 Feb 2027 | W3 to W5 |
| A08 | Design the architecture, database and access rules | 22 Jan 2027 | 1 Feb 2027 | W3 to W5 |
| A09 | Set up the development environment | 22 Jan 2027 | 27 Jan 2027 | W3 to W4 |
| SM2 | Requirements and scope approved | 22 Jan 2027 | 22 Jan 2027 | W3 |
| A10 | Build login and role access | 4 Feb 2027 | 12 Feb 2027 | W5 to W6 |
| A13 | Build the AI task extraction service | 4 Feb 2027 | 18 Feb 2027 | W5 to W7 |
| SM3 | Design complete | 3 Feb 2027 | 3 Feb 2027 | W5 |
| A11 | Build the company, project and department structure | 12 Feb 2027 | 19 Feb 2027 | W6 to W7 |
| A12 | Build the transcript input page | 19 Feb 2027 | 25 Feb 2027 | W7 to W8 |
| A17 | Build the material register | 19 Feb 2027 | 25 Feb 2027 | W7 to W8 |
| A18 | Build the worker register and assignment | 19 Feb 2027 | 25 Feb 2027 | W7 to W8 |
| SM4 | Platform ready | 19 Feb 2027 | 19 Feb 2027 | W7 |
| A14 | Build the task review and edit screen | 25 Feb 2027 | 4 Mar 2027 | W8 to W9 |
| A19 | Build budget tracking | 25 Feb 2027 | 3 Mar 2027 | W8 to W9 |
| A15 | Build task assignment and sub-tasks | 4 Mar 2027 | 15 Mar 2027 | W9 to W11 |
| A16 | Build deadline and progress tracking | 15 Mar 2027 | 25 Mar 2027 | W11 to W12 |
| A20 | Build report draft generation | 25 Mar 2027 | 2 Apr 2027 | W12 to W13 |
| A22 | Build the dashboard | 25 Mar 2027 | 1 Apr 2027 | W12 to W13 |
| A21 | Build the review and approval chain | 31 Mar 2027 | 7 Apr 2027 | W13 to W14 |
| A23 | Run functional and integration tests | 7 Apr 2027 | 16 Apr 2027 | W14 to W15 |
| A24 | Run usability and security tests | 7 Apr 2027 | 14 Apr 2027 | W14 to W15 |
| SM5 | Build complete | 7 Apr 2027 | 7 Apr 2027 | W14 |
| A27 | Write the user manual | 14 Apr 2027 | 22 Apr 2027 | W15 to W16 |
| A25 | Fix defects and retest | 16 Apr 2027 | 22 Apr 2027 | W15 to W16 |
| A26 | Deploy the system to hosting | 22 Apr 2027 | 27 Apr 2027 | W16 to W17 |
| A30 | Prepare the final report and presentation | 26 Apr 2027 | 4 May 2027 | W17 to W18 |
| A28 | Train site and office users | 27 Apr 2027 | 30 Apr 2027 | W17 |
| SM6 | System deployed | 27 Apr 2027 | 27 Apr 2027 | W17 |
| A29 | Hand over the system and obtain sponsor acceptance | 30 Apr 2027 | 4 May 2027 | W17 to W18 |
| SM7 | Project closed | 4 May 2027 | 4 May 2027 | W18 |

## 5. Critical path

The critical path is the longest path through the network, and it sets the shortest possible project duration. The calculation uses the course method.

Forward pass (earliest dates): the first activity has ES = 0, `EF = ES + duration`, and ES is the largest EF of the predecessors, adjusted for any lag, lead or link type.

Backward pass (latest dates): the last activity has LF equal to the project end, `LS = LF - duration`, and LF is the smallest LS of the successors, adjusted in the same way.

Total float is `LS - ES`. Critical activities have zero float.

| ID | Activity or milestone | Dur | ES | EF | LS | LF | Float | Critical |
|---|---|---:|---:|---:|---:|---:|---:|---|
| A01 | Develop the project charter | 3.00 | 0.00 | 3.00 | 0.00 | 3.00 | 0.00 | yes |
| A02 | Collect requirements from stakeholders | 5.50 | 3.00 | 8.50 | 3.00 | 8.50 | 0.00 | yes |
| SM1 | Charter approved | 0.00 | 3.00 | 3.00 | 3.00 | 3.00 | 0.00 | yes |
| A03 | Write the scope statement, WBS and WBS dictionary | 4.17 | 8.50 | 12.67 | 8.50 | 12.67 | 0.00 | yes |
| A04 | Write the requirements document | 3.17 | 8.50 | 11.67 | 9.50 | 12.67 | 1.00 |  |
| A06 | Write the quality plan | 3.00 | 11.67 | 14.67 | 20.00 | 23.00 | 8.33 |  |
| A05 | Build the schedule and budget baseline | 5.17 | 12.67 | 17.84 | 17.83 | 23.00 | 5.16 |  |
| A07 | Design the user interface | 8.33 | 14.67 | 23.00 | 14.67 | 23.00 | 0.00 | yes |
| A08 | Design the architecture, database and access rules | 6.17 | 14.67 | 20.84 | 16.83 | 23.00 | 2.16 |  |
| A09 | Set up the development environment | 3.17 | 14.67 | 17.84 | 19.83 | 23.00 | 5.16 |  |
| SM2 | Requirements and scope approved | 0.00 | 14.67 | 14.67 | 14.67 | 14.67 | 0.00 | yes |
| A10 | Build login and role access | 6.33 | 23.00 | 29.33 | 23.00 | 29.33 | 0.00 | yes |
| A13 | Build the AI task extraction service | 10.67 | 23.00 | 33.67 | 28.00 | 38.67 | 5.00 |  |
| SM3 | Design complete | 0.00 | 23.00 | 23.00 | 23.00 | 23.00 | 0.00 | yes |
| A11 | Build the company, project and department structure | 5.17 | 29.33 | 34.50 | 29.33 | 34.50 | 0.00 | yes |
| A12 | Build the transcript input page | 4.17 | 34.50 | 38.67 | 34.50 | 38.67 | 0.00 | yes |
| A17 | Build the material register | 4.17 | 34.50 | 38.67 | 50.00 | 54.17 | 15.50 |  |
| A18 | Build the worker register and assignment | 4.17 | 34.50 | 38.67 | 54.17 | 58.34 | 19.67 |  |
| SM4 | Platform ready | 0.00 | 34.50 | 34.50 | 34.50 | 34.50 | 0.00 | yes |
| A14 | Build the task review and edit screen | 5.17 | 38.67 | 43.84 | 38.67 | 43.84 | 0.00 | yes |
| A19 | Build budget tracking | 4.17 | 38.67 | 42.84 | 54.17 | 58.34 | 15.50 |  |
| A15 | Build task assignment and sub-tasks | 6.17 | 43.84 | 50.01 | 43.84 | 50.01 | 0.00 | yes |
| A16 | Build deadline and progress tracking | 8.33 | 50.01 | 58.34 | 50.01 | 58.34 | 0.00 | yes |
| A20 | Build report draft generation | 6.33 | 58.34 | 64.67 | 58.34 | 64.67 | 0.00 | yes |
| A22 | Build the dashboard | 5.17 | 58.34 | 63.51 | 62.67 | 67.84 | 4.33 |  |
| A21 | Build the review and approval chain | 5.17 | 62.67 | 67.84 | 62.67 | 67.84 | 0.00 | yes |
| A23 | Run functional and integration tests | 6.33 | 67.84 | 74.17 | 67.84 | 74.17 | 0.00 | yes |
| A24 | Run usability and security tests | 4.17 | 67.84 | 72.01 | 70.00 | 74.17 | 2.16 |  |
| SM5 | Build complete | 0.00 | 67.84 | 67.84 | 67.84 | 67.84 | 0.00 | yes |
| A27 | Write the user manual | 6.00 | 72.67 | 78.67 | 75.67 | 81.67 | 3.00 |  |
| A25 | Fix defects and retest | 4.50 | 74.17 | 78.67 | 74.17 | 78.67 | 0.00 | yes |
| A26 | Deploy the system to hosting | 3.00 | 78.67 | 81.67 | 78.67 | 81.67 | 0.00 | yes |
| A30 | Prepare the final report and presentation | 6.17 | 80.50 | 86.67 | 80.50 | 86.67 | 0.00 | yes |
| A28 | Train site and office users | 3.00 | 81.67 | 84.67 | 81.67 | 84.67 | 0.00 | yes |
| SM6 | System deployed | 0.00 | 81.67 | 81.67 | 81.67 | 81.67 | 0.00 | yes |
| A29 | Hand over the system and obtain sponsor acceptance | 2.00 | 84.67 | 86.67 | 84.67 | 86.67 | 0.00 | yes |
| SM7 | Project closed | 0.00 | 86.67 | 86.67 | 86.67 | 86.67 | 0.00 | yes |

The critical path is A01, SM1, A02, A03, SM2, A07, SM3, A10, A11, SM4, A12, A14, A15, A16, A20, A21, SM5, A23, A25, A26, SM6, A28, A29 and SM7. A30 is also critical, because it must finish together with A29. The project duration is 86.67 working days, so the finish date is Tuesday 4 May 2027. Of the 30 activities, 18 are critical.

A delay of one day on any critical activity moves the end date by one day. The 12 non-critical activities have float, and the smallest is 1.00 day (A04), so even they need watching.

| ID | Activity | Total float (days) |
|---|---|---:|
| A04 | Write the requirements document | 1.00 |
| A08 | Design the architecture, database and access rules | 2.16 |
| A24 | Run usability and security tests | 2.16 |
| A27 | Write the user manual | 3.00 |
| A22 | Build the dashboard | 4.33 |
| A13 | Build the AI task extraction service | 5.00 |
| A05 | Build the schedule and budget baseline | 5.16 |
| A09 | Set up the development environment | 5.16 |
| A06 | Write the quality plan | 8.33 |
| A17 | Build the material register | 15.50 |
| A19 | Build budget tracking | 15.50 |
| A18 | Build the worker register and assignment | 19.67 |

A27 can slip by up to 3.00 days without moving the end date, because the FF link to A25 sets when it must finish.

## 6. Resource estimation

This section follows PMBOK basics. The course files do not cover resource estimation.

The project needs four people, one for each role, plus four non-labor items. The team names which member holds which role. The hourly rates are planning assumptions for a team of this size, and the sponsor confirms them when approving the baseline. Hours come from the duration of each activity (8 hours a day) multiplied by the share of time the role spends on it.

| Role | Title | Rate per hour | Hours | Labor cost | Average load over the project |
|---|---|---:|---:|---:|---:|
| R1 | Project manager and analyst | $30 | 252.1 | $7,562.40 | 36% |
| R2 | UX designer and frontend developer | $24 | 325.4 | $7,810.56 | 47% |
| R3 | Backend developer | $28 | 407.4 | $11,407.20 | 59% |
| R4 | AI and integration developer | $28 | 271.4 | $7,599.20 | 39% |
|  | Total |  | 1,256.3 | $34,379.36 |  |

At no point in the early schedule is a role assigned more than 100% of its time, so the schedule needs no resource levelling. R3 is the busiest role.

The total effort is 1,256.3 hours.

| ID | Activity | Assigned (units) | Hours by role | Total hours |
|---|---|---|---|---:|
| A01 | Develop the project charter | R1 100% | R1 24.0 | 24.0 |
| A02 | Collect requirements from stakeholders | R1 100%, R2 50% | R1 44.0, R2 22.0 | 66.0 |
| A03 | Write the scope statement, WBS and WBS dictionary | R1 100% | R1 33.4 | 33.4 |
| A04 | Write the requirements document | R2 100% | R2 25.4 | 25.4 |
| A05 | Build the schedule and budget baseline | R1 100% | R1 41.4 | 41.4 |
| A06 | Write the quality plan | R2 100% | R2 24.0 | 24.0 |
| A07 | Design the user interface | R2 100% | R2 66.6 | 66.6 |
| A08 | Design the architecture, database and access rules | R3 100% | R3 49.4 | 49.4 |
| A09 | Set up the development environment | R4 100% | R4 25.4 | 25.4 |
| A10 | Build login and role access | R3 100% | R3 50.6 | 50.6 |
| A11 | Build the company, project and department structure | R3 100% | R3 41.4 | 41.4 |
| A12 | Build the transcript input page | R2 100% | R2 33.4 | 33.4 |
| A13 | Build the AI task extraction service | R4 100% | R4 85.4 | 85.4 |
| A14 | Build the task review and edit screen | R2 100% | R2 41.4 | 41.4 |
| A15 | Build task assignment and sub-tasks | R3 100% | R3 49.4 | 49.4 |
| A16 | Build deadline and progress tracking | R3 100% | R3 66.6 | 66.6 |
| A17 | Build the material register | R4 100% | R4 33.4 | 33.4 |
| A18 | Build the worker register and assignment | R3 100% | R3 33.4 | 33.4 |
| A19 | Build budget tracking | R4 100% | R4 33.4 | 33.4 |
| A20 | Build report draft generation | R4 100% | R4 50.6 | 50.6 |
| A21 | Build the review and approval chain | R3 100% | R3 41.4 | 41.4 |
| A22 | Build the dashboard | R2 100% | R2 41.4 | 41.4 |
| A23 | Run functional and integration tests | R3 50%, R4 50% | R3 25.3, R4 25.3 | 50.6 |
| A24 | Run usability and security tests | R1 50%, R2 50% | R1 16.7, R2 16.7 | 33.4 |
| A25 | Fix defects and retest | R2 50%, R3 50%, R4 50% | R2 18.0, R3 18.0, R4 18.0 | 54.0 |
| A26 | Deploy the system to hosting | R3 100% | R3 24.0 | 24.0 |
| A27 | Write the user manual | R1 100% | R1 48.0 | 48.0 |
| A28 | Train site and office users | R1 50%, R2 50% | R1 12.0, R2 12.0 | 24.0 |
| A29 | Hand over the system and obtain sponsor acceptance | R1 50%, R3 50% | R1 8.0, R3 8.0 | 16.0 |
| A30 | Prepare the final report and presentation | R1 50%, R2 50% | R1 24.7, R2 24.7 | 49.4 |

Non-labor resources:

| Activity | Item | Cost |
|---|---|---:|
| A09 | Hosting for development and production (5 months at $25) and domain with SSL certificate ($20) | $145.00 |
| A13 | AI model service usage during development and testing | $120.00 |
| A24 | Refreshments for five usability test participants | $50.00 |
|  | Total non-labor | $315.00 |

## 7. Cost breakdown

This section follows PMBOK basics, using bottom-up estimating. The cost of an activity is its labor (hours multiplied by the hourly rate of each assigned role) plus its non-labor cost. The base cost of the project is $34,694.36: $34,379.36 labor and $315.00 non-labor.

By deliverable (WBS level 1):

| WBS | Deliverable | Labor | Non-labor | Total | Share |
|---|---|---:|---:|---:|---:|
| 1.0 | Project management documents | $4,870.32 | $0.00 | $4,870.32 | 14.0% |
| 2.0 | Requirements and design | $5,438.08 | $0.00 | $5,438.08 | 15.7% |
| 3.0 | Platform foundation | $3,286.08 | $145.00 | $3,431.08 | 9.9% |
| 4.0 | Meeting input and AI task extraction | $4,183.36 | $120.00 | $4,303.36 | 12.4% |
| 5.0 | Task assignment and tracking | $3,248.00 | $0.00 | $3,248.00 | 9.4% |
| 6.0 | Materials, workers and budget tracking | $2,802.24 | $0.00 | $2,802.24 | 8.1% |
| 7.0 | Reports and dashboard | $3,568.64 | $0.00 | $3,568.64 | 10.3% |
| 8.0 | Testing, deployment and training | $6,982.64 | $50.00 | $7,032.64 | 20.3% |
|  | Total | $34,379.36 | $315.00 | $34,694.36 | 100.0% |

By sub-deliverable (WBS level 2). An activity is estimated for all of its work packages together, so cost is shown down to this level:

| WBS | Sub-deliverable (level 2) | Activities | Cost |
|---|---|---|---:|
| 1.1 | Project charter | A01 | $720.00 |
| 1.2 | Scope baseline | A03 | $1,000.80 |
| 1.3 | Schedule and budget baseline | A05 | $1,240.80 |
| 1.4 | Quality plan | A06 | $576.00 |
| 1.5 | Final report and presentation | A30 | $1,332.72 |
| 2.1 | Requirements document | A02, A04 | $2,456.64 |
| 2.2 | User interface design | A07 | $1,599.36 |
| 2.3 | Architecture and database design | A08 | $1,382.08 |
| 3.1 | Development environment | A09 | $855.08 |
| 3.2 | Login and roles | A10 | $1,417.92 |
| 3.3 | Company, project and department structure | A11 | $1,158.08 |
| 4.1 | Transcript input page | A12 | $800.64 |
| 4.2 | AI task extraction service | A13 | $2,510.08 |
| 4.3 | Task review and edit screen | A14 | $992.64 |
| 5.1 | Task assignment and sub-tasks | A15 | $1,382.08 |
| 5.2 | Deadline and progress tracking | A16 | $1,865.92 |
| 6.1 | Material register | A17 | $934.08 |
| 6.2 | Worker register and assignment | A18 | $934.08 |
| 6.3 | Budget tracking | A19 | $934.08 |
| 7.1 | Report draft generation | A20 | $1,417.92 |
| 7.2 | Review and approval chain | A21 | $1,158.08 |
| 7.3 | Dashboard | A22 | $992.64 |
| 8.1 | Tested system | A23, A24, A25 | $3,808.64 |
| 8.2 | Deployed system | A26, A29 | $1,136.00 |
| 8.3 | User manual and training | A27, A28 | $2,088.00 |

## 8. Project budget

This section follows PMBOK basics. The budget starts from the base cost and adds two reserves.

- The contingency reserve is 10% of the base cost. It covers the risks listed in the charter that the team can already name.
- The management reserve is 5% of the cost baseline. It covers unknown problems, and the sponsor controls it.

The cost baseline is the base cost plus the contingency reserve. The project budget is the cost baseline plus the management reserve.

| Line | Amount |
|---|---:|
| Labor | $34,379.36 |
| Non-labor | $315.00 |
| Base cost (activity estimates) | $34,694.36 |
| Contingency reserve (10% of base cost) | $3,469.44 |
| Cost baseline | $38,163.80 |
| Management reserve (5% of cost baseline) | $1,908.19 |
| Project budget | $40,071.99 |

The planned cost of the activities is spread over the working days of each activity, as in the table below. Reserves are not spread, because they are spent only when a risk happens.

| Period | Planned cost | Cumulative | Cumulative share |
|---|---:|---:|---:|
| Weeks 1 to 4 | $9,066.60 | $9,066.60 | 26% |
| Weeks 5 to 8 | $9,072.32 | $18,138.92 | 52% |
| Weeks 9 to 12 | $5,312.00 | $23,450.92 | 68% |
| Weeks 13 to 16 | $8,424.64 | $31,875.56 | 92% |
| Weeks 17 to 18 | $2,818.80 | $34,694.36 | 100% |

The planned value (PV) at each milestone is the planned cost of the work scheduled up to that day. Milestone 3 uses these values to measure schedule performance.

| ID | Milestone | Working day | Planned value (PV) | Share of base cost |
|---|---|---:|---:|---:|
| SM1 | Charter approved | 3.00 | $720.00 | 2% |
| SM2 | Requirements and scope approved | 14.67 | $5,233.44 | 15% |
| SM3 | Design complete | 23.00 | $9,830.76 | 28% |
| SM4 | Platform ready | 34.50 | $14,916.84 | 43% |
| SM5 | Build complete | 67.84 | $26,329.00 | 76% |
| SM6 | System deployed | 81.67 | $32,502.36 | 94% |
| SM7 | Project closed | 86.67 | $34,694.36 | 100% |
