Made by :Mohamud Abdi Hassan (241007967)
                 Mohamed Mustafa Fathi(241014370)
                 MohamedElghali Elrasheed(241012821)
                Nour El Deen Mahmoud said(241005501)

Ahmed mohamed Hussein(241014310)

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

1.1.1 Define project goals and MVP scope

1.1.2 Identify stakeholders and the project owner

1.1.3 Set communication channels

1.1.4 Agree on the decision-making process

1.2 Stakeholder discovery — interview managers, PMs and site staff

1.2.1 Prepare interview questions

1.2.2 Interview managers and project managers

1.2.3 Interview site staff

1.2.4 Consolidate findings and pain points

2.0 Planning — define scope, requirements, design and the plan for the work and testing

2.1 Delivery planning — schedule, resources, risks, dependencies, milestones

2.1.1 Build the project schedule and milestones

2.1.2 Assign resources and responsibilities

2.1.3 Log risks and mitigation actions

2.1.4 Map task dependencies

2.2 Scope and change control — approve the baseline and how changes get approved

2.2.1 Define the scope baseline

2.2.2 Set up the change request process

2.2.3 Get baseline approval from stakeholders

2.3 Workflow analysis — map setup, materials, scheduling, costs and reporting

2.3.1 Map project setup workflow

2.3.2 Map material and worker scheduling workflows

2.3.3 Map cost tracking and reporting workflows

2.4 Functional requirements — user stories, permissions, validations, acceptance criteria

2.4.1 Write user stories

2.4.2 Define user roles and permissions

2.4.3 Define validation rules

2.4.4 Write acceptance criteria

2.5 Data and AI feasibility — core data model; is there enough data to predict delays?

2.5.1 Define the core data model

2.5.2 Assess available data for delay prediction

2.5.3 Decide on rules-based or trained model approach

2.6 Requirements approval — baseline the MVP requirements with stakeholders

2.6.1 Review requirements with stakeholders

2.6.2 Resolve comments and change requests

2.6.3 Sign off the MVP requirements baseline

2.7 Information architecture — navigation, dashboards, modules, user journeys

2.7.1 Define navigation structure

2.7.2 Define dashboards and modules

2.7.3 Map user journeys

2.8 UI design — layouts, forms, tables, charts, responsive behavior

2.8.1 Design page layouts

2.8.2 Design forms and tables

2.8.3 Design charts and alerts

2.8.4 Define responsive behavior

2.9 Architecture and data design — app architecture, database, API boundaries

2.9.1 Define application architecture

2.9.2 Design the database schema

2.9.3 Define API boundaries

2.10 Security design — authentication, authorization, access rules, audit events

2.10.1 Design authentication

2.10.2 Design authorization and access rules

2.10.3 Define audit events

2.11 Test planning — scenarios, test data, entry and exit criteria

2.11.1 Write test scenarios

2.11.2 Prepare test data

2.11.3 Define entry and exit criteria

3.0 Execution — build the application and its modules, then prepare and release the MVP

3.1 Development environment — source control, environments, build and deploy pipeline

3.1.1 Set up source control

3.1.2 Set up development and staging environments

3.1.3 Set up build and deploy pipeline

3.2 Authentication and roles — login, sessions, permissions, account admin

3.2.1 Build login and sessions

3.2.2 Implement role-based permissions

3.2.3 Build account administration

3.3 Project management core — create, edit, status, ownership, search, overview

3.3.1 Build create and edit project screens

3.3.2 Implement status and ownership

3.3.3 Build search and project overview

3.4 Shared dashboard components — cards, charts, alerts, filters, reusable UI

3.4.1 Build cards and charts

3.4.2 Build alerts and filters

3.4.3 Build reusable UI components

3.5 Data validation and audit trail — validation, error handling, timestamps, attribution

3.5.1 Implement input validation

3.5.2 Implement error handling

3.5.3 Record timestamps and user attribution

3.6 Material tracking — register, requests, receipts, usage, stock indicators

3.6.1 Build material register

3.6.2 Build material requests and receipts

3.6.3 Track usage and stock indicators

3.7 Worker scheduling — records, assignments, calendar, conflict indicators

3.7.1 Build worker records

3.7.2 Build assignments and calendar

3.7.3 Add conflict indicators

3.8 Budget monitoring — categories, cost entry, actual vs committed, variance, alerts

3.8.1 Build budget categories and cost entry

3.8.2 Calculate actual vs committed cost

3.8.3 Show variance and budget alerts

3.9 Delay-risk data preparation — pick inputs, clean data, define rules, note limits

3.9.1 Select input data

3.9.2 Clean and prepare the data

3.9.3 Define rules and note data limits

3.10 Baseline risk logic / model — rules-based baseline, or a trained model if data allows

3.10.1 Implement rules-based baseline

3.10.2 Train and evaluate a model if data allows

3.10.3 Document assumptions and accuracy

3.11 Prediction integration — show score, category and contributing factors on records

3.11.1 Show risk score and category on records

3.11.2 Show contributing factors

3.11.3 Connect predictions to dashboard alerts

3.12 Progress updates — progress entry, milestone and activity status, update history

3.12.1 Build progress entry

3.12.2 Track milestone and activity status

3.12.3 Keep update history

3.13 Progress report generation — standard report layout, summaries, export

3.13.1 Design the standard report layout

3.13.2 Generate summaries

3.13.3 Build report export

3.14 Deployment preparation — hosting, environment, database, backups, monitoring

3.14.1 Set up hosting and environment

3.14.2 Set up the production database

3.14.3 Configure backups and monitoring

3.15 Production / staging release — deploy the approved build and verify it's up

3.15.1 Deploy the approved build

3.15.2 Run smoke checks

3.15.3 Confirm the release is live

4.0 Controlling — track progress and prove the work meets the agreed requirements

4.1 Project monitoring — track progress, issues, risks, decisions, feedback

4.1.1 Track progress against the schedule

4.1.2 Track issues and risks

4.1.3 Record decisions and stakeholder feedback

4.2 Functional and integration testing — all workflows tested together

4.2.1 Run workflow test scenarios

4.2.2 Run integration tests across modules

4.2.3 Log defects

4.3 Security and permission testing — logins, role limits, data access

4.3.1 Test login and sessions

4.3.2 Test role limits

4.3.3 Test data access

4.4 Usability and responsive testing — key workflows on desktop and tablet

4.4.1 Test key workflows on desktop

4.4.2 Test key workflows on tablet

4.4.3 Collect usability feedback

4.5 Defect resolution and acceptance — fix bugs, regression test, get sign-off

4.5.1 Fix reported defects

4.5.2 Run regression tests

4.5.3 Get stakeholder acceptance sign-off

5.0 Closing — hand over the finished product and close the project

5.1 Documentation and training — user guides, technical notes, walkthroughs

5.1.1 Write user guides

5.1.2 Write technical notes

5.1.3 Run training walkthroughs

5.2 Final handover — access, known issues, support notes, project closure

5.2.1 Hand over access and credentials

5.2.2 Document known issues and support notes

5.2.3 Close the project formally

