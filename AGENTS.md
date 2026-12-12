# AGENTS.md

Instructions for any AI agent (Codex, Claude Code, others) working on this project. Read this whole file before doing anything.

## The project

A university Project Management course project (term 5). The team of four is building the plan for a web app that helps construction companies organize their work after meetings. The deliverables are three written milestones. The product is a plan only, so the milestones describe it and do not build it.

### Product concept (confirmed by the user)

A user pastes a meeting transcript (speech-to-text is done by another tool; meetings are in English or Egyptian Arabic). The AI proposes tasks with an owner or department, a deadline and a priority. People review and can edit every proposed task. Tasks go to departments. Each department is a sub-workspace with its own meetings and sub-tasks. Progress on sub-tasks rolls up to the parent task, so whoever assigned it sees the real state against the deadline. Reports are auto-drafted from the task data, reviewed and approved by the department head, then sent up to the manager above. Materials, workers and budget are tracked as part of this.

Hierarchy in the MVP: company, project, department. Core features: AI task extraction and tracking with reports.

Roles: company admin, project manager, department head, member (engineer, foreman, storekeeper) and viewer (upper management).

MVP features:

1. Accounts, roles and the company, project and department structure.
2. Meeting transcript input.
3. AI task extraction with a review and edit step.
4. Task assignment to departments, with sub-tasks.
5. Tracking of deadlines and progress, with on track, at risk and overdue status.
6. Tracking of materials, workers and budget.
7. Auto-drafted reports with an approval chain.
8. A dashboard for the above.

Out of scope for the MVP: speech-to-text, a mobile app, offline mode and integrations.

Construction-specific points to keep in the text: departments cross projects, tasks depend on the trade sequence, site vocabulary (pours, deliveries, inspections, permits, RFIs), reports shaped like daily and weekly site reports, and subcontractors who may only use a simple link.

The drafts in `Current Milestones/` describe the earlier dashboard idea (AI delay risk, deliverables D1 to D10). They are source material for structure and method only. Where they conflict with this concept, the concept wins.

Write the plan as a real project (user decision, 12 December 2026). The sponsor is the managing director of the client construction company, not the course instructor.

## The most important rule

`MilestoneInstructions/project milestones.md` is the most important document. Every milestone must match it exactly. Do not add anything that is not in its "Required Deliverables" column. If something seems useful but is not listed, leave it out and mention it to the user instead.

One exception (team decision, 12 December 2026): Milestone 3 keeps section 5, project risk management, which follows `Course Content/Project_Risk_Management_Tutorial.pdf`. It is not in the table below. Do not remove it. The rule above still applies to everything else.

Milestone 2 includes the project budget in section 8. Its totals match the Milestone 1 charter and the Milestone 3 final report.

| Milestone | Topic | Required deliverables | Weight |
|---|---|---|---|
| 1: Project Initiation & Planning | Scope Management | Project Charter, Scope Statement, Project Objectives, Work Breakdown Structure (WBS), Project Deliverables | 30% |
| 2: Project Scheduling & Budgeting | Time & Cost Management | Activity List, Activity Dependencies, Duration Estimates, Gantt Chart, Critical Path, Resource Estimation, Cost Breakdown, Project Budget | 35% |
| 3: Quality Management & Final Submission | Quality Management & Integration | Quality Objectives, Quality Metrics, Quality Assurance Plan, Quality Control Plan, Final Integrated Report, Presentation | 35% |

## Stay inside the course

The course content is what we follow. Do not go beyond it.

- Course material lives in `Course Content/`. Read the .md files there (converted from the PDFs): `week1_intro_pm_short.md`, `week2_slides.md`, `tutorial_scope.md`, `tutorial_pg_integration.md`, `week8_time_tutorial.md`. Read them thoroughly before writing. Use their terms, formulas and methods (for example PERT = (O + 4M + P) / 6, forward and backward pass, float, FS/SS/FF/SF dependencies, leads and lags, the 100% rule for the WBS).
- The course has nothing on cost, resource estimation, budget or quality management, and nothing on the final report or presentation content. For cost, resources, budget and quality the user decided to use standard PMBOK basics. State in the text that this part follows PMBOK basics. Keep it to the instruction list only, with no extra techniques or sections.
- Do not invent course material, formulas, templates or requirements that are not in the files or in basic PMBOK.

## Folders

| Folder | Use |
|---|---|
| `MilestoneInstructions/` | The instructions. Read `project milestones.md`. Never edit. |
| `Course Content/` | Course PDFs and their .md versions. Read only. |
| `Current Milestones/` | The team's earlier drafts (M1 WBS, M2 time schedule, M3 quality and report) and their .md versions. Read only. They are source material, not the final answer. |
| `Generated Milestones/` | The only place to write generated milestones. Holds the three milestone .md files, the MS Project XML and the Gantt and network SVGs. Each milestone also has a PDF, and `Study Guide/` holds the course study guide (HTML and PDF). `python "Generated Milestones/Study Guide/make_pdfs.py"` rebuilds all PDFs after `build.py`. `source/` has the model (`model.py`), the generator (`build.py`) and the text templates (`tpl/`). |
| `graphify-out/` | The consistency graph (`graph.json`) and `build_graph.py`, which rebuilds it. |
| `WBS PNG/` | Approved WBS tree and supplementary WBS diagrams in SVG, with their 384 DPI PNG exports. |

Do not change files in any other folder. The only things you may create outside `Generated Milestones/` are .md conversions of source files, the graph and the WBS graphics in `WBS PNG/`.

### How the generated milestones are built

All numbers (activities, durations, CPM, hours, costs, dates, budget) come from `Generated Milestones/source/model.py`. `build.py` reads it and the templates in `source/tpl/`, then writes the three milestone .md files, the XML and the SVGs. The WBS, dictionary, trace links and deliverable families are defined in `model.py`. The WBS tree is drawn by `wbs_tree.py` from that model and written directly to `WBS PNG/`. The generator exports the tree and the supplementary WBS SVGs from that folder to matching 384 DPI PNGs using Microsoft Edge and Pillow. Install Pillow with `python -m pip install Pillow` if needed. To change a number, a dependency, an estimate or a sentence, edit `model.py` or a template and run `python "Generated Milestones/source/build.py"`. Do not edit the generated files by hand, or the three milestones drift apart. After a change, run `python graphify-out/build_graph.py`.

Current figures (all calculations are whole numbers: durations are PERT values rounded to whole days, money is whole dollars): 30 activities, 7 milestones, 85 working days (4 Jan 2027 to 30 Apr 2027), one critical path, budget $39,440 (cost baseline $37,562 with 10% contingency, plus 5% management reserve), 8 deliverable families, 5 process groups, 17 deliverable groups and 49 terminal work packages (three WBS levels, x.0, x.x and x.x.x), 10 acceptance criteria, 8 quality objectives, 13 quality metrics. Hourly rates, the reserves and the roles R1 to R4 are planning assumptions the team can change.

Always read the .md versions, not the xlsx, pdf or docx, to save tokens.

## Software: Microsoft Project

The team uses Microsoft Project for the schedule and budget work. The Gantt chart, critical path, resource estimation, cost breakdown and project budget in Milestone 2 must be consistent with what Microsoft Project would show: tasks with IDs and durations in working days, predecessors with FS/SS/FF/SF types plus lags and leads, resources with rates, and costs rolled up by task. The existing `Current Milestones/Milestone2_Time_Schedule_MSProject.xml` is the team's Microsoft Project file. Keep activity IDs, durations and dependencies identical to it unless the user says to change them.

## Known gaps in the old drafts (Current Milestones)

These describe the old dashboard drafts. The generated milestones in `Generated Milestones/` replace them and follow the confirmed concept above.

- M1 has no section named Project Charter, Scope Statement or Project Objectives. It has a big picture, goals, MVP scope, deliverables D1 to D10 and a WBS.
- M2 covers time only. It has no resource estimation, cost breakdown or project budget.
- M3 has a placeholder note where cost and resources should go, and no Presentation exists.
- The drafts also contain extras that are not on the instruction list (project-level PERT probabilities in M2, cost of quality, a defect Pareto chart and an integrated risk table in M3). Leave extras out unless the user says to keep them.

## Writing style: humanized text (very important)

All prose must read as written by a person. Use the rules from https://github.com/blader/humanizer (`SKILL.md`). The main ones:

- No "not X but Y" or "not just X, it's Y" contrasts.
- No one-line closers that repeat the point ("That is the real win").
- No staged openers ("Let's dive in", "Here's the thing").
- No forced groups of three that add nothing.
- No em dashes or en dashes. Use periods, commas, colons or parentheses.
- No bold labels on every list item, no decorative headings, no emojis. Use sentence case headings.
- Avoid stock AI words: additionally, crucial, pivotal, delve, landscape, showcase, underscore, testament, robust (when figurative), vibrant, key (as an adjective).
- Prefer plain "is" and "has" over "serves as" or "boasts".
- No inflated significance and no sales language. State the fact.
- No chatbot leftovers ("I hope this helps", "Let me know").
- Tables, formulas and numbers stay exactly as calculated.

After writing, reread each file for these patterns and fix them before presenting it.

## Keep it minimal

Use the ponytail idea (https://github.com/dietrichgebert/ponytail): write only what the task needs. Every section must map to a required deliverable in the instruction table. No filler sections, no bonus analysis, no repeated content between milestones beyond what the Final Integrated Report needs.

## Consistency

Consistency across the three milestones matters. The same project name, team, deliverable IDs, WBS numbers, activity IDs, dates and figures must match everywhere. Facts in M2 must follow from M1, and M3 must follow from both.

- The graph in `graphify-out/graph.json` links each required deliverable to its supporting course material and to the draft that currently covers it. Install graphify (`pip install graphifyy`, project: https://github.com/Graphify-Labs/graphify) and query it from the project root, for example `graphify query "cost breakdown"`, `graphify explain "WBS"` or `graphify path "A" "B"`.
- Check it before generating each milestone. If you change content that other milestones depend on, update the dependent files and the graph.

## Workflow

1. Read `MilestoneInstructions/project milestones.md` for the milestone.
2. Read the relevant .md files in `Course Content/` and `Current Milestones/`.
3. Check the graph for related items and gaps.
4. Write the milestone as a .md file in `Generated Milestones/` with only the required deliverables.
5. Humanize the text, check consistency with the other milestones, then report what was written and anything that could not be covered.

The first full set of milestones was generated on 2026-12-10 at the user's request. Regenerate or change them only when the user asks. Do not commit or push unless asked.

## Team

Mohamud Abdi Hassan (241007967), Mohamed Mustafa Fathi (241014370), MohamedElghali Elrasheed (241012821), Nour El Deen Mahmoud said (241005501).
