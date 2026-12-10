# week8_time_tutorial (converted from PDF)

  PROJECT MANAGEMENT · WEEK 8 TUTORIAL

  Project Time Management

  (Project Schedule Management)

Activities · Dependencies · Network diagrams · Critical path · Compression

  Running case: University Event Management System (UEMS)

---page break---

Tutorial plan

Part A Foundations  Part B Sequence & estimate  Part C Develop & control

The 6 schedule processes · ac-  Dependencies · leads & lags ·  Critical path · oat · Gantt ·
  network diagram · PERT
tivities & milestones  crashing & fast tracking

Tutor note The critical-path exercises (C1C3) are the core of the session and the most-tested topic

 protect at least 40 minutes for them. Teams reuse their UEMS WBS from the Scope tutorial.

Answers appear on the next click.

Week 8 Tutorial · Project Time Management  2 / 27

---page break---

Part A  Foundations

---page break---

Quick recap: what is time (schedule) management?

  Simple: working out what must be done, in what order, how long it takes  and making sure
  the project nishes on time.
  Denition Project schedule management includes the processes required to manage the timely com-
  pletion of the project.

Process  Process group  Key output

Plan Schedule Management  Planning  Schedule management plan
Dene Activities  Planning  Activity list, milestone list
Sequence Activities  Planning  Network diagram
Estimate Activity Durations  Planning  Duration estimates
Develop Schedule  Planning  Schedule baseline, project
  schedule
Control Schedule  Monitoring &  Forecasts, change requests
  Controlling

Week 8 Tutorial · Project Time Management  Part A  Foundations  4 / 27

---page break---

Work packages, activities & milestones

   A work package (from the WBS) is a deliverable  a noun.
   An activity is the work needed to produce it  a verb. Activities are what we schedule.
   A milestone is a signicant point or event. It has zero duration.
  Exercise A1 (5 min, pairs) Decompose the UEMS work package 3.2 Waitlist into activities, and add

  one milestone.

Week 8 Tutorial · Project Time Management  Part A  Foundations  5 / 27

---page break---

Work packages, activities & milestones

 A work package (from the WBS) is a deliverable  a noun.
 An activity is the work needed to produce it  a verb. Activities are what we schedule.
 A milestone is a signicant point or event. It has zero duration.

Exercise A1 (5 min, pairs) Decompose the UEMS work package 3.2 Waitlist into activities, and add

one milestone.

Possible activities Write waitlist rules with organisers  Milestone Waitlist accepted by the spon-

· Design the waitlist screen · Code the waitlist logic ·  sor  a point in time, 0 days.
Code automatic e-mail oers · Test the waitlist

Week 8 Tutorial · Project Time Management  Part A  Foundations  5 / 27

---page break---

Part B  Sequence & Estimate

---page break---

Dependency types

Logical relationships  Kinds of dependency

Type  Meaning   Mandatory (hard logic)  required by nature
  or contract.
FS  B can't start until A nishes
  (most common)   Discretionary (soft logic)  team's preferred
SS  B can't start until A starts  order; can be changed.
FF  B can't nish until A nishes
SF  B can't nish until A starts   External  depends on something outside the
  (rare)  project.

   Internal  between project activities.

Leads & lags Lead  the successor starts early (overlap).  Lag  a required wait before the

successor starts.

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  7 / 27

---page break---

Exercise B1  Classify the dependency

# Situation  Answer
1 Testing the registration module can't start until it is built

2 The team prefers to nish all UI designs before any coding

3 Go-live must wait for the university's new campus login to be
  released

4 User-manual writing starts when coding starts

5 Testing can only nish when coding nishes

6 Training must wait 5 days after invitations are sent

7 Testing starts 3 days before coding ends, to save time

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  8 / 27

---page break---

Exercise B1  Classify the dependency

# Situation  Answer
1 Testing the registration module can't start until it is built
  FS, mandatory
2 The team prefers to nish all UI designs before any coding  Discretionary
  External
3 Go-live must wait for the university's new campus login to be
  released  SS
  FF
4 User-manual writing starts when coding starts  Lag (5 d)
  Lead (3 d)
5 Testing can only nish when coding nishes

6 Training must wait 5 days after invitations are sent

7 Testing starts 3 days before coding ends, to save time

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  8 / 27

---page break---

Exercise B2  Draw the network diagram

  Task (10 min, teams)  activity-on-node (AON), FS relationships A Requirements (5 d, start) · B

  Database design (4 d, after A) · C UI design (6 d, after A) · D Build registration (8 d, after B & C) · E Build
  venue booking (7 d, after B) · F Integrate & test (5 d, after D & E) · G Train users (3 d, after C) · H Launch
  (1 d, after F & G)

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  9 / 27

---page break---

Exercise B2  Draw the network diagram

Task (10 min, teams)  activity-on-node (AON), FS relationships A Requirements (5 d, start) · B

Database design (4 d, after A) · C UI design (6 d, after A) · D Build registration (8 d, after B & C) · E Build
venue booking (7 d, after B) · F Integrate & test (5 d, after D & E) · G Train users (3 d, after C) · H Launch

(1 d, after F & G)

A Requirements  B Database design  E Build venue  F Integrate  H Launch
  5d  4d  booking 7 d  & test 5 d  1d
  D Build
  C UI design  registration 8 d
  6d  G Train users

  3d

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  9 / 27

---page break---

Duration estimating & Exercise B3  PERT

Techniques (same ideas as cost)  Exercise B3 (5 min) Activity E (venue booking): op-
   Analogous  similar past activity.
   Parametric  rate × quantity (e.g. 2 days  timistic 4 d, most likely 7 d, pessimistic 16 d. Find
  per screen).
   Three-point / PERT  for uncertainty.  the PERT estimate and SD.
   Bottom-up  estimate parts, then add.

Formulas PERT = O + 4M + P
  6

SD = P − O

  6

 Common misconception Duration = eort. Eort is person-days of work; duration is calendar

  time. 10 person-days by 2 people can take 5 days.

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  10 / 27

---page break---

Duration estimating & Exercise B3  PERT

Techniques (same ideas as cost)  Exercise B3 (5 min) Activity E (venue booking): op-
   Analogous  similar past activity.
   Parametric  rate × quantity (e.g. 2 days  timistic 4 d, most likely 7 d, pessimistic 16 d. Find
  per screen).  the PERT estimate and SD.
   Three-point / PERT  for uncertainty.
   Bottom-up  estimate parts, then add.  Solution PERT = (4 + 28 + 16)/6 = 8 days
  SD = (16 − 4)/6 = 2 days
 Formulas PERT = O + 4M + P
  6  About 68% chance of nishing in 8 ± 2 days (610).

  SD = P − O

  6

Common misconception Duration = eort. Eort is person-days of work; duration is calendar

time. 10 person-days by 2 people can take 5 days.

Week 8 Tutorial · Project Time Management  Part B  Sequence & Estimate  10 / 27

---page break---

Part C  Develop & Control the Schedule

---page break---

Critical path method (CPM)

Denitions Critical path  the longest path through the network; it sets the shortest possible project

duration.

Total oat (slack)  how long an activity can be delayed without delaying the project. Critical
activities have zero oat.

Forward pass (earliest dates)  Backward pass (latest dates)
   ES of rst activity = 0   LF of last activity = project end
   EF = ES + duration   LS = LF − duration
   ES = largest EF of predecessors   LF = smallest LS of successors

  Float = LS − ES = LF − EF

Common misconception The critical path is the most important or riskiest work. It is simply the

longest path  any delay on it delays the whole project.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  12 / 27

---page break---

Exercise C1  Find the critical path

A Requirements  B Database design  E Build venue  F Integrate  H Launch
  5d  4d  booking 7 d  & test 5 d  1d
  D Build
  C UI design  registration 8 d
  6d  G Train users

  3d

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  13 / 27

---page break---

Exercise C1  Find the critical path

A Requirements  B Database design  E Build venue  F Integrate  H Launch
  5d  4d  booking 7 d  & test 5 d  1d
  D Build
  C UI design  registration 8 d
  6d  G Train users

  3d

ABDFH = 23 ABEFH = 22 ACDFH = 25 ACGH = 15
  Critical path: ACDFH. Project duration: 25 days.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  13 / 27

---page break---

Exercise C2  Forward & backward pass

Activity Dur. ES EF LS LF Float

A  5

B  4

C  6

D  8

E  7

F  5

G  3

H  1

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  14 / 27

---page break---

Exercise C2  Forward & backward pass

  Activity Dur. ES EF LS LF Float
  A 5 0505 0
  B 4 5 9 7 11 2
  C 6 5 11 5 11 0
  D 8 11 19 11 19 0
  E 7 9 16 12 19 3
  F 5 19 24 19 24 0
  G 3 11 14 21 24 10
  H 1 24 25 24 25 0

  Tutor note Key steps: D starts at day 11 (the larger of B's EF 9 and C's EF 11). B's LF is 11 (the

  smaller of D's LS 11 and E's LS 12). Zero-oat activities = the critical path.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  14 / 27

---page break---

The schedule as a Gantt chart

  0  5  10  15  20  25 day

  A Requirements
  B Database design

  C UI design
 D Build registration
E Build venue booking
  F Integrate & test

  G Train users
  H Launch

  ■ critical activity ■ non-critical activity ■ total oat

Tutor note Ask: Training (G) is delayed by 4 days  does the launch move? No: G has 10 days

of oat. UI design (C) slips 2 days? Yes: launch moves to day 27.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  15 / 27

---page break---

Schedule compression

When the project must nish sooner, shorten the critical path:

Technique  How  Main drawback
Crashing  Increases cost
  Add resources (people, overtime) to

Fast tracking  critical activities  Increases risk and rework
  Do activities in parallel that were

  planned in sequence

 Only compress critical activities  shortening non-critical work doesn't change the end date.
 Crash the cheapest per day critical activity rst.
 Watch out: after compressing, a dierent path may become critical.

Common misconception Adding more people always nishes work faster. Not every activity can

be crashed, and adding people adds communication overhead.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  16 / 27

---page break---

Exercise C3  Crash the UEMS schedule

Task (10 min, teams) The Dean wants launch on day 22 instead of day 25. Which activities do you

crash, and what is the cheapest total cost?

Activity  Max days  Cost / day

  B  2  $200
  C  2  $500
  D  3  $800
  F  1  $300

Paths now: ACDFH 25, ABDFH 23, ABEFH 22,
ACGH 15.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  17 / 27

---page break---

Exercise C3  Crash the UEMS schedule

Task (10 min, teams) The Dean wants launch on day 22 instead of day 25. Which activities do you

crash, and what is the cheapest total cost?

Activity  Max days  Cost / day  Solution 1. Crash F by 1 day ($300)  on every long

  B  2  $200  path.
  C  2  $500
  D  3  $800  ACDFH 24, ABDFH 22, ABEFH 21
  F  1  $300  2. Crash C by 2 days ($1,000).

Paths now: ACDFH 25, ABDFH 23, ABEFH 22,  ACDFH 22, ABDFH 22 → day 22 ✓
ACGH 15.
  Total cost: $1,300.
  B is cheapest but not critical  crashing it saves nothing.
  Crashing D instead of C would cost $1,600.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  17 / 27

---page break---

Controlling the schedule (and agile)

Predictive control  Adaptive (agile) scheduling
   Compare progress with the schedule baseline.
   SPI = EV ÷ PV; below 1 means behind schedule.   Work is planned in xed-length iterations
   Focus rst on delays to critical activities.  (timeboxes).
   Changes to the baseline go through change
  control.   Velocity  work completed per iteration 
  forecasts the nish.

   Burndown charts show remaining work.
   Scope exes; the timebox stays xed.

UEMS If the UEMS team completes 20 story points per 2-week sprint and 100 points remain, expect

about 5 more sprints (10 weeks).

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  18 / 27

---page break---

Scenario 1

  In the UEMS network, activity E (Build venue booking) has a total oat of 3 days. It is delayed by 2
  days. What happens to the launch date?

  A) It is delayed by 2 days.
  B) It is delayed by 3 days.
  C) It does not change.
  D) It moves 1 day earlier.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  19 / 27

---page break---

Scenario 1

  In the UEMS network, activity E (Build venue booking) has a total oat of 3 days. It is delayed by 2
  days. What happens to the launch date?

  A) It is delayed by 2 days.
  B) It is delayed by 3 days.
  C) It does not change.
  D) It moves 1 day earlier.

  Answer: C A delay smaller than the oat is absorbed. E can slip up to 3 days without moving the

  end date; it now has 1 day of oat left.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  19 / 27

---page break---

Scenario 2

  The sponsor wants the UEMS sooner but has no extra budget. Which compression technique is MOST

  appropriate?
  A) Crashing
  B) Fast tracking
  C) Adding the management reserve to the schedule
  D) Removing oat from non-critical activities

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  20 / 27

---page break---

Scenario 2

  The sponsor wants the UEMS sooner but has no extra budget. Which compression technique is MOST

  appropriate?
  A) Crashing
  B) Fast tracking
  C) Adding the management reserve to the schedule
  D) Removing oat from non-critical activities

  Answer: B Fast tracking overlaps activities without adding resources, so it doesn't increase cost 

  but it does increase risk and possible rework. Crashing adds cost.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  20 / 27

---page break---

Scenario 3

  Which statement about the critical path is TRUE?
  A) It is the path with the most activities.
  B) It is the shortest path, showing the fastest route.
  C) It is the longest path, and its activities have zero total oat.
  D) It never changes once the schedule is approved.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  21 / 27

---page break---

Scenario 3

  Which statement about the critical path is TRUE?
  A) It is the path with the most activities.
  B) It is the shortest path, showing the fastest route.
  C) It is the longest path, and its activities have zero total oat.
  D) It never changes once the schedule is approved.

  Answer: C The critical path is the longest path and determines the minimum project duration. It

  can change during the project, e.g. when other activities slip or after compression (D is false).

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  21 / 27

---page break---

Scenario 4

  Concrete for a new event hall must cure for 7 days before the oor can be laid. How should this be
  shown in the schedule?

  A) As a lead of 7 days
  B) As a lag of 7 days on the FS relationship
  C) As a milestone of 7 days
  D) As a discretionary dependency

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  22 / 27

---page break---

Scenario 4

  Concrete for a new event hall must cure for 7 days before the oor can be laid. How should this be
  shown in the schedule?

  A) As a lead of 7 days
  B) As a lag of 7 days on the FS relationship
  C) As a milestone of 7 days
  D) As a discretionary dependency

  Answer: B A required waiting time between activities is a lag. A lead is the opposite (starting early).

  Milestones have zero duration.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  22 / 27

---page break---

Scenario 5

  The team decides to start UEMS testing before coding is complete, to save two weeks. This is an
  example of:

  A) Crashing
  B) Fast tracking
  C) Resource levelling
  D) Progressive elaboration

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  23 / 27

---page break---

Scenario 5

  The team decides to start UEMS testing before coding is complete, to save two weeks. This is an
  example of:

  A) Crashing
  B) Fast tracking
  C) Resource levelling
  D) Progressive elaboration

  Answer: B Overlapping activities that were planned in sequence is fast tracking. It saves time but

  risks rework if testing nds problems in unnished code.

Week 8 Tutorial · Project Time Management  Part C  Develop & Control the Schedule  23 / 27

---page break---

Wrap-up

---page break---

Key takeaways

   Six processes: plan, dene activities, sequence, estimate durations, develop schedule, control.
   Work packages (nouns) become activities (verbs); milestones have zero duration.
   FS is the most common relationship; know mandatory, discretionary, external; leads overlap, lags

  wait.

   Critical path = longest path = shortest project duration; critical activities have zero oat.
   Forward pass uses the largest EF; backward pass uses the smallest LS.
   Crashing adds cost; fast tracking adds risk. Compress critical activities, cheapest rst.

Week 8 Tutorial · Project Time Management  Wrap-up  25 / 27

---page break---

Before next session

List 1.  the activities and milestones for two of your team's UEMS work packages.
Draw 2.
  an AON network diagram for your UEMS with at least 8 activities and durations.
Calculate 3.
Practise: 4.  ES, EF, LS, LF and oat, and identify your critical path.

  in Exercise C2, if activity D takes 10 days instead of 8, what is the new project duration

and critical path?

Week 8 Tutorial · Project Time Management  Wrap-up  26 / 27

---page break---

End of Week 8 Tutorial

  Project Time Management

---page break---

