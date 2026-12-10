# tutorial_scope (converted from PDF)

  PROJECT MANAGEMENT · TUTORIAL

  Project Scope Management

Requirements · Scope statement · WBS · Validate & control scope

  Running case: University Event Management System (UEMS)

---page break---

Tutorial plan

Part A Foundations  Part B Planning scope  Part C Managing scope

The 6 scope processes · prod-  Requirements · traceability ·  Validate vs. control · scope
  scope statement · WBS  creep · gold plating · scenarios
uct vs. project scope

Tutor note Keep recaps short and spend the time on the tasks. Answers appear on the next click, so

let teams commit before you reveal. Teams should reuse their UEMS charter from the last tutorial.

Tutorial · Project Scope Management  2 / 26

---page break---

Part A  Foundations

---page break---

Quick recap: what is scope management?

  Simple: making sure the project does all the work needed  and only that work.
  Denition Project scope management includes the processes required to ensure that the project
  includes all the work required, and only the work required, to complete the project successfully.

  Process  Process group  Key output

  Plan Scope Management  Planning  Scope & requirements mgmt
  plans
  Collect Requirements  Planning  Requirements documentation,
  RTM
  Dene Scope  Planning  Project scope statement
  Create WBS  Planning  Scope baseline
  Validate Scope  Monitoring &  Accepted deliverables
  Controlling
  Control Scope  Monitoring &  Change requests, work
  Controlling  performance info
Tutorial · Project Scope Management
  Part A  Foundations  4 / 26

---page break---

Product scope vs. project scope

Product scope The features and functions of  Project scope The work needed to deliver that

the product, service or result. Measured against  product. Measured against the project manage-
  ment plan.
the requirements.
  Answer
Exercise A1 (3 min): product scope or project scope?
  # Item

1 Students can join a waitlist when an event is full

2 Run weekly demos with event organisers

3 Organisers can export attendance to Excel

4 Train facilities sta before launch

5 Check-in works by scanning a QR code

Tutorial · Project Scope Management  Part A  Foundations  5 / 26

---page break---

Product scope vs. project scope

Product scope The features and functions of  Project scope The work needed to deliver that

the product, service or result. Measured against  product. Measured against the project manage-

the requirements.  ment plan.

Exercise A1 (3 min): product scope or project scope?

# Item  Answer

1 Students can join a waitlist when an event is full  Product
2 Run weekly demos with event organisers  Project
3 Organisers can export attendance to Excel  Product
4 Train facilities sta before launch  Project
5 Check-in works by scanning a QR code  Product

Tutorial · Project Scope Management  Part A  Foundations  5 / 26

---page break---

Part B  Planning Scope

---page break---

Collecting requirements

A requirement is a condition or capability that must be present in a product, service or result
to satisfy a need.

Common techniques  Types of requirements

   Interviews & focus groups   Business  why the project exists
   Questionnaires & surveys   Stakeholder  needs of a group
   Workshops (e.g. JAD sessions)   Functional  what the product does
   Observation (job shadowing)   Non-functional  how well it does it (speed,

 Prototypes & mock-ups    Transition security, usability)
 Document analysis   moving from current to future

  state (training, data migration)

Common misconception Users know exactly what they want  just ask once. Requirements are

discovered over time, which is why several techniques and prototypes are used.

Tutorial · Project Scope Management  Part B  Planning Scope  7 / 26

---page break---

Exercise B1  Classify the UEMS requirements  Type

  # Requirement

  1 Reduce venue double-bookings to zero within one semester
  2 Students can register for an event with one click
  3 Pages load in under 2 seconds with 500 users online
  4 Club leaders need to see who registered for their events
  5 Import last year's events from the old spreadsheets
  6 Only sta can approve venue bookings
  7 Student personal data is stored encrypted
  8 Train organisers before launch

Tutorial · Project Scope Management  Part B  Planning Scope  8 / 26

---page break---

Exercise B1  Classify the UEMS requirements

# Requirement  Type

1 Reduce venue double-bookings to zero within one semester  Business
2 Students can register for an event with one click  Functional
3 Pages load in under 2 seconds with 500 users online  Non-functional
4 Club leaders need to see who registered for their events  Stakeholder
5 Import last year's events from the old spreadsheets  Transition
6 Only sta can approve venue bookings  Functional
7 Student personal data is stored encrypted  Non-functional
8 Train organisers before launch  Transition

Tutor note Item 6 is functional because it describes what the system does (a permission rule); item

7 is non-functional because it describes a quality (security).

Tutorial · Project Scope Management  Part B  Planning Scope  8 / 26

---page break---

Requirements traceability matrix (RTM)

The RTM links each requirement to its source, the deliverable that meets it, and how it is
tested  so nothing is lost and nothing extra is added.

ID Requirement  Source  WBS deliverable Test  Status

R1 One-click registration  Student survey  1.2 Registration  Test case T-04  Built
R2 Venue clash detection  Facilities oce

R3 QR check-in  Club leaders

Exercise B2 (5 min) Complete rows R2 and R3, then add one requirement of your own. Why would

an RTM help when a stakeholder asks  was my request ever built?

Tutorial · Project Scope Management  Part B  Planning Scope  9 / 26

---page break---

Requirements traceability matrix (RTM)

The RTM links each requirement to its source, the deliverable that meets it, and how it is
tested  so nothing is lost and nothing extra is added.

ID Requirement  Source  WBS deliverable Test  Status

R1 One-click registration  Student survey  1.2 Registration  Test case T-04  Built
R2 Venue clash detection  Facilities oce
  1.3 Venue  Test case T-09  Testing
R3 QR check-in  Club leaders  booking
  1.4 Check-in  Test case T-12  Planned

Exercise B2 (5 min) Complete rows R2 and R3, then add one requirement of your own. Why would

an RTM help when a stakeholder asks  was my request ever built?

The RTM shows the requirement's status and the test that proves it  a traceable answer instead of
guessing.

Tutorial · Project Scope Management  Part B  Planning Scope  9 / 26

---page break---

The project scope statement

Typical contents  Exercise B3 (5 min)  x the vague statements

   Product scope description  Rewrite each so it can be veried.
   Project deliverables  1. The system should be fast.
   Acceptance criteria  2. Registration must be easy.

  Exclusions (what is out of scope)  3. Payments may be added.

   Assumptions & constraints

 Charter vs. scope statement The charter is

  high-level; the scope statement is detailed and
  is elaborated from it.

Tutorial · Project Scope Management  Part B  Planning Scope  10 / 26

---page break---

The project scope statement

Typical contents  Exercise B3 (5 min)  x the vague statements

   Product scope description  Rewrite each so it can be veried.
   Project deliverables
   Acceptance criteria  1. The system should be fast.

  Exclusions (what is out of scope)  → Pages load in < 2 s with 500 concurrent users.

   Assumptions & constraints  2. Registration must be easy.

 Charter vs. scope statement The charter is  → A student can register in ≤ 3 clicks / under 2

  high-level; the scope statement is detailed and  minutes.
  is elaborated from it.
  Exclusion: 3. Payments may be added.→
  online payments are out of scope for

  release 1.

Tutorial · Project Scope Management  Part B  Planning Scope  10 / 26

---page break---

The work breakdown structure (WBS)

Denition A deliverable-oriented hierarchical decomposition of the total scope of work to be carried

out by the project team.

Decomposition    breaking deliverables into smaller, manageable parts.
Work package 
100% rule    the lowest level of the WBS; can be estimated, scheduled and assigned.

   the WBS includes all the work (and only the work); each level sums to the level

  above.   detail for each element: description, owner, acceptance criteria, estimates.
  = approved scope statement + WBS + WBS dictionary.
WBS dictionary 
Scope baseline 

Common misconception The WBS is a list of tasks. A WBS shows deliverables (nouns); activities

(verbs) are derived later when building the schedule.

Tutorial · Project Scope Management  Part B  Planning Scope  11 / 26

---page break---

Exercise B4  Build the UEMS WBS

  Task (15 min, teams) Decompose the UEMS into 56 level-1 deliverables, then 24 work packages

  each. Use nouns. Number them (1.1, 1.2, . . . ).

Tutorial · Project Scope Management  Part B  Planning Scope  12 / 26

---page break---

Exercise B4  Build the UEMS WBS

Task (15 min, teams) Decompose the UEMS into 56 level-1 deliverables, then 24 work packages

each. Use nouns. Number them (1.1, 1.2, . . . ).

  University Event Management System

1 Project 2 Event 3 Registration 4 Venue  5 Check-in & 6 Deployment
management publishing  booking  reports & training

1.1 Charter  2.1 Event form  3.1 Sign-up page 4.1 Room list  5.1 QR check-in 6.1 Data import
1.2 Plans  2.2 Calendar  3.2 Waitlist 4.2 Clash check  5.2 Attendance 6.2 User training
1.3 Status reports 2.3 Approval ow 3.3 Notications 4.3 Approval  5.3 Export 6.3 Handover

Tutorial · Project Scope Management  Part B  Planning Scope  12 / 26

---page break---

Exercise B5  What's wrong with this WBS?

  Task (5 min) A team submitted this WBS for the UEMS. Find four problems.
 1 UEMS

  1.1 Design the database
  1.2 Registration

  1.2.1 Sign-up page
  1.2.2 Sign-up page form
  1.3 Venue booking
  1.4 Coee for team meetings
  1.5 Check-in

Tutorial · Project Scope Management  Part B  Planning Scope  13 / 26

---page break---

Exercise B5  What's wrong with this WBS?

Task (5 min) A team submitted this WBS for the UEMS. Find four problems.

1 UEMS  1. 1.1 is an activity (verb), not a deliverable → Database

  1.1 Design the database  design.
  1.2 Registration
  2. 1.2.1 and 1.2.2 overlap  the same work appears twice.
  1.2.1 Sign-up page  3. 1.4 is out of scope  it isn't project work for the UEMS.
  1.2.2 Sign-up page form  4. 100% rule broken  no project management, training or
  1.3 Venue booking
  1.4 Coee for team meetings  deployment.

1.5 Check-in

Tutorial · Project Scope Management  Part B  Planning Scope  13 / 26

---page break---

Part C  Managing Scope

---page break---

Validate scope vs. control scope (vs. control quality)

Question  Validate Scope  Control Scope

Who  Does the customer accept the  Is the scope changing? Is it under
Output  deliverable?  control?
  Customer / sponsor with the PM  PM and team
Comes after  Accepted deliverables  Change requests, scope variance
  info
  Control Quality (correctness  Runs throughout
  checked rst)

Order to remember Control Quality (is it correct?) → Validate Scope (is it accepted?). Quality is

about correctness; validation is about acceptance.

Common misconception Validate scope happens only once, at the end.  It happens whenever

deliverables are ready  e.g. after each UEMS module or release.

Tutorial · Project Scope Management  Part C  Managing Scope  15 / 26

---page break---

Exercise C1  Scope creep, gold plating, or progressive elaboration?

Denitions Scope creep  uncontrolled growth of scope without approved changes. Gold plating
 the team adds extras the customer didn't ask for. Progressive elaboration  adding detail to

agreed scope as you learn.

# Situation  Answer

1 A developer adds dark mode because it looks nicer

2 Clubs keep emailing developers small feature requests, which get
  built without approval

3 Workshops reveal the waitlist needs automatic email oers  detail
  of an agreed feature

4 The team adds animations to the calendar to impress the sponsor

Tutorial · Project Scope Management  Part C  Managing Scope  16 / 26

---page break---

Exercise C1  Scope creep, gold plating, or progressive elaboration?

Denitions Scope creep  uncontrolled growth of scope without approved changes. Gold plating
 the team adds extras the customer didn't ask for. Progressive elaboration  adding detail to

agreed scope as you learn.

# Situation  Answer

1 A developer adds dark mode because it looks nicer  Gold plating
  Scope creep
2 Clubs keep emailing developers small feature requests, which get  Progressive elab.
  built without approval  Gold plating

3 Workshops reveal the waitlist needs automatic email oers  detail
  of an agreed feature

4 The team adds animations to the calendar to impress the sponsor

Tutorial · Project Scope Management  Part C  Managing Scope  16 / 26

---page break---

Scope in agile projects

Predictive  Adaptive / agile

   Scope dened in detail up front.   Scope evolves; captured as a product backlog.
   Scope baseline: statement + WBS +
   Product owner prioritises the backlog.
  dictionary.
   Accepted at each iteration review (denition
   Changes go through formal change control.
  of done).

UEMS A hybrid UEMS could x the data-security requirements up front (predictive) while delivering

registration and calendar features from a prioritised backlog (agile).

Tutorial · Project Scope Management  Part C  Managing Scope  17 / 26

---page break---

Scenario 1

  The QA team conrms the UEMS registration module meets all its specications. What should
  happen NEXT?

  A) Close the project.
  B) The sponsor reviews the module for formal acceptance (Validate Scope).
  C) Update the WBS.
  D) Start Control Scope.

Tutorial · Project Scope Management  Part C  Managing Scope  18 / 26

---page break---

Scenario 1

  The QA team conrms the UEMS registration module meets all its specications. What should
  happen NEXT?

  A) Close the project.
  B) The sponsor reviews the module for formal acceptance (Validate Scope).
  C) Update the WBS.
  D) Start Control Scope.

  Answer: B Control Quality checks correctness rst; Validate Scope then obtains formal acceptance

  from the customer or sponsor. One module accepted does not mean the project can close.

Tutorial · Project Scope Management  Part C  Managing Scope  18 / 26

---page break---

Scenario 2

  During a demo, the Dean says the attendance report isn't what we agreed. The team believes it
  matches the requirements. Which document BEST resolves the disagreement?

  A) The project charter
  B) The scope baseline and the requirements documentation (with acceptance criteria)
  C) The lessons learned register
  D) The team's meeting notes

Tutorial · Project Scope Management  Part C  Managing Scope  19 / 26

---page break---

Scenario 2

During a demo, the Dean says the attendance report isn't what we agreed. The team believes it
matches the requirements. Which document BEST resolves the disagreement?

  A) The project charter
  B) The scope baseline and the requirements documentation (with acceptance criteria)
  C) The lessons learned register
  D) The team's meeting notes

Answer: B The scope baseline and documented acceptance criteria dene what was agreed.  The

charter (A) is too high-level to settle feature details.

Tutorial · Project Scope Management  Part C  Managing Scope  19 / 26

---page break---

Scenario 3

  A team member proposes adding social-media sharing to the UEMS. It is not in the scope statement.
  What should the PM do?

  A) Add it, since sharing will increase attendance.
  B) Reject it outright, since scope is frozen.
  C) Submit it as a change request so its impact can be analysed and decided.
  D) Add it after the project closes, without telling the sponsor.

Tutorial · Project Scope Management  Part C  Managing Scope  20 / 26

---page break---

Scenario 3

A team member proposes adding social-media sharing to the UEMS. It is not in the scope statement.
What should the PM do?

  A) Add it, since sharing will increase attendance.
  B) Reject it outright, since scope is frozen.
  C) Submit it as a change request so its impact can be analysed and decided.
  D) Add it after the project closes, without telling the sponsor.

Answer: C Anything outside the baseline goes through integrated change control.  A is scope

creep/gold plating; B ignores possibly valuable change; D bypasses governance.

Tutorial · Project Scope Management  Part C  Managing Scope  20 / 26

---page break---

Scenario 4

  Which item BEST describes a work package?
  A) The whole UEMS.
  B) Registration, a level-1 deliverable.
  C) Waitlist, small enough to estimate, schedule and assign to one owner.
  D) Write code, an activity done by developers.

Tutorial · Project Scope Management  Part C  Managing Scope  21 / 26

---page break---

Scenario 4

  Which item BEST describes a work package?
  A) The whole UEMS.
  B) Registration, a level-1 deliverable.
  C) Waitlist, small enough to estimate, schedule and assign to one owner.
  D) Write code, an activity done by developers.

  Answer: C A work package is the lowest WBS level, small enough to estimate cost and duration and

  assign. D is an activity, not a deliverable.

Tutorial · Project Scope Management  Part C  Managing Scope  21 / 26

---page break---

Scenario 5

  Which combination makes up the scope baseline?
  A) Charter, WBS, schedule
  B) Scope statement, WBS, WBS dictionary
  C) Requirements documentation, RTM, WBS
  D) Scope management plan, WBS, budget

Tutorial · Project Scope Management  Part C  Managing Scope  22 / 26

---page break---

Scenario 5

Which combination makes up the scope baseline?
  A) Charter, WBS, schedule
  B) Scope statement, WBS, WBS dictionary
  C) Requirements documentation, RTM, WBS
  D) Scope management plan, WBS, budget

Answer: B The scope baseline is the approved scope statement, WBS and WBS dictionary.  It is

changed only through formal change control.

Tutorial · Project Scope Management  Part C  Managing Scope  22 / 26

---page break---

Wrap-up

---page break---

Key takeaways

   Scope management = all the work required, and only that work.
   Product scope = features; project scope = the work to deliver them.
   Collect requirements with several techniques; trace them in an RTM.
   The scope statement adds detail to the charter  including exclusions.
   The WBS is deliverable-oriented, follows the 100% rule, and ends in work packages.
   Scope baseline = scope statement + WBS + WBS dictionary.
   Control Quality (correct?) → Validate Scope (accepted?); Control Scope prevents creep.

Tutorial · Project Scope Management  Wrap-up  24 / 26

---page break---

Before next session

Finish 1.  your team's UEMS WBS (Exercise B4) to work-package level.
Write 2.
Build 3.  a WBS dictionary entry for two work packages (description, owner, acceptance criteria).

Write 4.  an RTM with at least 8 UEMS requirements.

  your scope statement's exclusions list (at least 3 items).

Tutorial · Project Scope Management  Wrap-up  25 / 26

---page break---

End of Tutorial

Project Scope Management

---page break---

