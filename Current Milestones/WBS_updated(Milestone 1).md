# WBS_updated(Milestone 1) (converted from docx)

Made by :Mohamud Abdi Hassan (241007967)
                 Mohamed Mustafa Fathi(241014370)
                 MohamedElghali Elrasheed(241012821)
                Nour El Deen Mahmoud said(241005501)

Construction Project Management Dashboard: Scope & WBS

# The big picture

Construction teams often juggle spreadsheets, calls and chat messages just to answer one question: where does this project stand? This project builds a single web dashboard where managers and site teams can see materials, workers, budget, progress and delay risks together, so problems show up earlier and reporting stops being a scramble.

We start with a web-based MVP: a first version that gets the basics right (reliable data entry and clear visibility) before anything fancy.

# What we want to achieve

One place to see the status and key numbers of every project.

Track materials from planned to requested, received, used and remaining.

Plan who works where and when, and spot clashes.

Compare the planned budget with what has actually been spent or committed.

Flag projects and activities that may be running late.

Produce clear progress reports for management and stakeholders.

# Who will use it

Administrators, project managers, site engineers and supervisors, store and materials staff, and management viewers. Exact permissions will be settled during requirements discovery.

# What the MVP includes
| Area | What it does |
|---|---|
| Projects and dashboard | Create, edit, archive and search projects; portfolio view with alerts; login and role-based access. |
| Area | What it does |
| Material tracking | Material register; requests, deliveries, usage and remaining stock; warnings for low stock and late deliveries. |
| Worker scheduling | Worker and crew records; assignments by project and date; calendar view showing overlaps. |
| Budget monitoring | Approved budget by category; actual and committed costs; remaining budget, variance and warning thresholds. |
| Delay prediction (AI-assisted) | Estimates delay risk per project or activity, shows the main factors, the date and the data's limits. / People still make the call. |
| Progress reports | Progress updates, planned vs reported progress, and a standard exportable report (e.g. PDF). |
| Shared basics | Works on desktop and tablet, clear validation messages, timestamps and who-changed-what, search, filter and sort. |

# Quality expectations

Secure login and role-based access, simple screens that non-technical site and office staff can use, acceptable load times, backups and sensible error handling, a modular and documented codebase with tests on critical flows, and an audit trail of key changes.

# Deliverables
| ID | Deliverable | In plain words |
|---|---|---|
| D1 | Approved requirements and scope baseline | Agreed roles, requirements, priorities and acceptance criteria |
| D2 | UX/UI design | Screen flows, dashboard layouts and key forms |
| D3 | Web application foundation | Login, roles, project setup, navigation, shared services |
| D4 | Material tracking module | Register, status updates, project material views |
| D5 | Worker scheduling module | Worker/crew records, assignments, schedule views |
| D6 | Budget monitoring module | Budget setup, cost records, variance indicators |
| D7 | AI delay-risk feature | First risk estimates, with documented inputs and limits |
| D8 | Progress reporting module | Updates, project summary, report export |
| D9 | Tested and deployed MVP | Test results and a staging or production release |
| D10 | Handover documentation | User guide, technical overview, known limitations |

# Work Breakdown Structure (WBS)

The tree below groups the same tasks by project management process; the nested list that follows carries the descriptions.

1.0 Initiating — authorize the project and identify who is involved

1.1 Project kickoff — goals, stakeholders, owner, channels, decision process

1.2 Stakeholder discovery — interview managers, PMs and site staff

2.0 Planning — define scope, requirements, design and the plan for the work and testing

2.1 Delivery planning — schedule, resources, risks, dependencies, milestones

2.2 Scope and change control — approve the baseline and how changes get approved

2.3 Workflow analysis — map setup, materials, scheduling, costs and reporting

2.4 Functional requirements — user stories, permissions, validations, acceptance criteria

2.5 Data and AI feasibility — core data model; is there enough data to predict delays?

2.6 Requirements approval — baseline the MVP requirements with stakeholders

2.7 Information architecture — navigation, dashboards, modules, user journeys

2.8 UI design — layouts, forms, tables, charts, responsive behavior

2.9 Architecture and data design — app architecture, database, API boundaries

2.10 Security design — authentication, authorization, access rules, audit events

2.11 Test planning — scenarios, test data, entry and exit criteria

3.0 Execution — build the application and its modules, then prepare and release the MVP

3.1 Development environment — source control, environments, build and deploy pipeline

3.2 Authentication and roles — login, sessions, permissions, account admin

3.3 Project management core — create, edit, status, ownership, search, overview

3.4 Shared dashboard components — cards, charts, alerts, filters, reusable UI

3.5 Data validation and audit trail — validation, error handling, timestamps, attribution

3.6 Material tracking — register, requests, receipts, usage, stock indicators

3.7 Worker scheduling — records, assignments, calendar, conflict indicators

3.8 Budget monitoring — categories, cost entry, actual vs committed, variance, alerts

3.9 Delay-risk data preparation — pick inputs, clean data, define rules, note limits

3.10 Baseline risk logic / model — rules-based baseline, or a trained model if data allows

3.11 Prediction integration — show score, category and contributing factors on records

3.12 Progress updates — progress entry, milestone and activity status, update history

3.13 Progress report generation — standard report layout, summaries, export

3.14 Deployment preparation — hosting, environment, database, backups, monitoring

3.15 Production / staging release — deploy the approved build and verify it's up

4.0 Controlling — track progress and prove the work meets the agreed requirements

4.1 Project monitoring — track progress, issues, risks, decisions, feedback

4.2 Functional and integration testing — all workflows tested together

4.3 Security and permission testing — logins, role limits, data access

4.4 Usability and responsive testing — key workflows on desktop and tablet

4.5 Defect resolution and acceptance — fix bugs, regression test, get sign-off

5.0 Closing — hand over the finished product and close the project

5.1 Documentation and training — user guides, technical notes, walkthroughs

5.2 Final handover — access, known issues, support notes, project closure