import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INS = "MilestoneInstructions/project milestones.md"
CC = "Course Content/"
W1 = CC + "week1_intro_pm_short.md"
W2 = CC + "week2_slides.md"
SC = CC + "tutorial_scope.md"
PG = CC + "tutorial_pg_integration.md"
W8 = CC + "week8_time_tutorial.md"
CM = "Current Milestones/"
M1 = CM + "WBS_updated(Milestone 1).md"
M2 = CM + "Milestone_2_Time_Management_BW.md"
M3 = CM + "milestone 3.md"

nodes, edges = {}, []

def N(i, label, src, ft="concept"):
    nodes[i] = {"id": i, "label": label, "file_type": ft, "source_file": src,
                "source_location": None, "source_url": None, "captured_at": None,
                "author": None, "contributor": None}

def E(a, b, rel, src, conf="EXTRACTED", score=1.0):
    assert a in nodes and b in nodes, (a, b)
    edges.append({"source": a, "target": b, "relation": rel, "confidence": conf,
                  "confidence_score": score, "source_file": src, "source_location": None, "weight": 1.0})

# ---- instruction document (source of truth) ----
N("ins_m1", "Milestone 1: Project Initiation & Planning (30%)", INS, "document")
N("ins_m2", "Milestone 2: Project Scheduling & Budgeting (35%)", INS, "document")
N("ins_m3", "Milestone 3: Quality Management & Final Submission (35%)", INS, "document")
req = {
 "ins_charter": ("Project Charter", "ins_m1"),
 "ins_scopestmt": ("Scope Statement", "ins_m1"),
 "ins_objectives": ("Project Objectives", "ins_m1"),
 "ins_wbs": ("Work Breakdown Structure (WBS)", "ins_m1"),
 "ins_deliverables": ("Project Deliverables", "ins_m1"),
 "ins_actlist": ("Activity List", "ins_m2"),
 "ins_actdeps": ("Activity Dependencies", "ins_m2"),
 "ins_durations": ("Duration Estimates", "ins_m2"),
 "ins_gantt": ("Gantt Chart", "ins_m2"),
 "ins_cp": ("Critical Path", "ins_m2"),
 "ins_resest": ("Resource Estimation", "ins_m2"),
 "ins_costbd": ("Cost Breakdown", "ins_m2"),
 "ins_budget": ("Project Budget", "ins_m2"),
 "ins_qobj": ("Quality Objectives", "ins_m3"),
 "ins_qmetrics": ("Quality Metrics", "ins_m3"),
 "ins_qa": ("Quality Assurance Plan", "ins_m3"),
 "ins_qc": ("Quality Control Plan", "ins_m3"),
 "ins_final": ("Final Integrated Report", "ins_m3"),
 "ins_pres": ("Presentation", "ins_m3"),
}
for k, (lab, ms) in req.items():
    N(k, lab + " (required)", INS, "document")
    E(ms, k, "requires_deliverable", INS)
N("ins_topic1", "Topic: Scope Management", INS); E("ins_m1", "ins_topic1", "covers_topic", INS)
N("ins_topic2", "Topic: Time & Cost Management", INS); E("ins_m2", "ins_topic2", "covers_topic", INS)
N("ins_topic3", "Topic: Quality Management & Integration", INS); E("ins_m3", "ins_topic3", "covers_topic", INS)

# ---- course content ----
cc = {
 "cc_project_def": ("Project: temporary endeavour creating a unique result", W1),
 "cc_smart": ("SMART objectives", W2),
 "cc_constraints": ("Competing constraints (scope, schedule, cost, quality, resources, risk)", W2),
 "cc_stakeholders": ("Stakeholders and power/interest grid", W2),
 "cc_value_chain": ("Output -> outcome -> benefit chain", W2),
 "cc_success": ("Success criteria vs completion", W2),
 "cc_charter": ("Project charter (issued by sponsor, authorises project)", PG),
 "cc_integration": ("Integration management (PM's core responsibility)", PG),
 "cc_change_control": ("Integrated change control (request, impact, CCB, update, communicate)", PG),
 "cc_process_groups": ("Five process groups", PG),
 "cc_selection": ("Project selection: weighted scoring, NPV, ROI, payback", PG),
 "cc_scope_mgmt": ("Scope management: all the work, and only the work", SC),
 "cc_scope_stmt": ("Project scope statement (deliverables, acceptance criteria, exclusions, assumptions)", SC),
 "cc_requirements": ("Requirements and RTM", SC),
 "cc_wbs": ("WBS: deliverable-oriented, 100% rule, work packages as nouns", SC),
 "cc_wbs_dict": ("WBS dictionary and scope baseline", SC),
 "cc_validate_control": ("Control Quality -> Validate Scope; Control Scope vs scope creep", SC),
 "cc_activities": ("Work packages (nouns) -> activities (verbs); milestones zero duration", W8),
 "cc_dependencies": ("Dependencies FS/SS/FF/SF; mandatory, discretionary, external; leads and lags", W8),
 "cc_pert": ("Duration estimating: analogous, parametric, three-point PERT, bottom-up", W8),
 "cc_network": ("Activity-on-node network diagram", W8),
 "cc_cpm": ("Critical path method: forward/backward pass, float", W8),
 "cc_gantt": ("Gantt chart (critical, non-critical, float)", W8),
 "cc_compression": ("Schedule compression: crashing vs fast tracking", W8),
 "cc_spi": ("Schedule control: SPI = EV / PV", W8),
}
for k, (lab, s) in cc.items():
    N(k, lab, s, "rationale")
N("cc_gap_cost", "GAP: no course file on cost, resources or budget", CC + "(missing)", "concept")
N("cc_gap_quality", "GAP: no course file on quality management", CC + "(missing)", "concept")
N("cc_gap_report", "GAP: no course file on final report or presentation format", CC + "(missing)", "concept")
N("cc_pres_format", "Presentation guide: 10 min, 10 slides max, rubric (week-3 checkpoint)", PG, "rationale")

# ---- current milestones (what exists) ----
cur = {
 "m1_bigpic": ("M1: big picture and goals", M1),
 "m1_users": ("M1: who will use it", M1),
 "m1_mvp": ("M1: MVP scope table", M1),
 "m1_qualexp": ("M1: quality expectations", M1),
 "m1_deliv": ("M1: deliverables D1-D10", M1),
 "m1_wbs": ("M1: WBS 1.0-5.0 (process-group based)", M1),
 "m2_plan": ("M2: schedule plan and approach", M2),
 "m2_acts": ("M2: activity list and predecessors", M2),
 "m2_leadlag": ("M2: leads and lags (FS+2, FS-2)", M2),
 "m2_milestones": ("M2: 8 milestones (Day 24.67 ... 87.33)", M2),
 "m2_pert": ("M2: three-point estimates table", M2),
 "m2_network": ("M2: AON network diagram", M2),
 "m2_gantt": ("M2: Gantt chart + MS Project XML", M2),
 "m2_cpm": ("M2: CPM table and two critical paths (87.33 days)", M2),
 "m2_pertproj": ("M2: project-level PERT probabilities", M2),
 "m3_qobj": ("M3: quality objectives QO1-QO9", M3),
 "m3_metrics": ("M3: 14 quality metrics", M3),
 "m3_qa": ("M3: QA plan, 7 quality gates", M3),
 "m3_qc": ("M3: QC plan, tests, defects, exit criteria", M3),
 "m3_integrated": ("M3: final integrated report (sections 6-11)", M3),
 "m3_risks": ("M3: integrated risk table", M3),
 "m3_costnote": ("M3: placeholder 'Cost and resources' note", M3),
}
for k, (lab, s) in cur.items():
    N(k, lab, s, "document")

# ---- edges: instruction -> course content (what teaching supports what) ----
S = "graph-build (derived from the .md files)"
E("ins_scopestmt", "cc_scope_stmt", "supported_by", SC)
E("ins_wbs", "cc_wbs", "supported_by", SC)
E("ins_wbs", "cc_wbs_dict", "supported_by", SC)
E("ins_deliverables", "cc_scope_stmt", "supported_by", SC)
E("ins_charter", "cc_charter", "supported_by", PG)
E("ins_objectives", "cc_smart", "supported_by", W2)
E("ins_objectives", "cc_value_chain", "supported_by", W2)
E("ins_actlist", "cc_activities", "supported_by", W8)
E("ins_actdeps", "cc_dependencies", "supported_by", W8)
E("ins_durations", "cc_pert", "supported_by", W8)
E("ins_gantt", "cc_gantt", "supported_by", W8)
E("ins_cp", "cc_cpm", "supported_by", W8)
E("ins_cp", "cc_network", "supported_by", W8)
E("ins_resest", "cc_gap_cost", "lacks_course_support", INS, "INFERRED", 0.85)
E("ins_costbd", "cc_gap_cost", "lacks_course_support", INS, "INFERRED", 0.85)
E("ins_budget", "cc_gap_cost", "lacks_course_support", INS, "INFERRED", 0.85)
for q in ["ins_qobj", "ins_qmetrics", "ins_qa", "ins_qc"]:
    E(q, "cc_gap_quality", "lacks_course_support", INS, "INFERRED", 0.85)
E("ins_final", "cc_integration", "supported_by", PG, "INFERRED", 0.75)
E("ins_final", "cc_gap_report", "lacks_course_support", INS, "INFERRED", 0.75)
E("ins_pres", "cc_pres_format", "supported_by", PG, "INFERRED", 0.75)
E("ins_final", "cc_change_control", "supported_by", PG, "INFERRED", 0.65)

# course concept relationships
E("cc_wbs", "cc_activities", "feeds", W8)
E("cc_activities", "cc_dependencies", "precedes_in_method", W8)
E("cc_dependencies", "cc_network", "feeds", W8)
E("cc_pert", "cc_network", "feeds", W8)
E("cc_network", "cc_cpm", "feeds", W8)
E("cc_cpm", "cc_gantt", "feeds", W8)
E("cc_cpm", "cc_compression", "feeds", W8)
E("cc_gantt", "cc_spi", "monitored_by", W8, "INFERRED", 0.75)
E("cc_charter", "cc_scope_stmt", "elaborated_into", SC)
E("cc_scope_stmt", "cc_wbs", "feeds", SC)
E("cc_wbs", "cc_wbs_dict", "part_of_baseline", SC)
E("cc_requirements", "cc_scope_stmt", "feeds", SC)
E("cc_smart", "cc_charter", "feeds", PG)
E("cc_value_chain", "cc_success", "feeds", W2)
E("cc_constraints", "cc_change_control", "balanced_through", PG, "INFERRED", 0.75)
E("cc_integration", "cc_charter", "includes", PG)
E("cc_integration", "cc_change_control", "includes", PG)
E("cc_project_def", "cc_constraints", "bounded_by", W1)
E("cc_stakeholders", "cc_charter", "listed_in", PG)
E("cc_validate_control", "cc_scope_mgmt", "part_of", SC)
E("cc_process_groups", "cc_integration", "framed_by", PG)

# ---- current milestone <-> instruction mapping ----
E("m1_bigpic", "ins_objectives", "partially_satisfies", M1, "INFERRED", 0.75)
E("m1_mvp", "ins_scopestmt", "partially_satisfies", M1, "INFERRED", 0.75)
E("m1_qualexp", "ins_scopestmt", "partially_satisfies", M1, "INFERRED", 0.65)
E("m1_deliv", "ins_deliverables", "satisfies", M1)
E("m1_wbs", "ins_wbs", "satisfies", M1)
E("m1_users", "cc_stakeholders", "weakly_covers", M1, "INFERRED", 0.65)
E("m2_acts", "ins_actlist", "satisfies", M2)
E("m2_acts", "ins_actdeps", "satisfies", M2)
E("m2_leadlag", "ins_actdeps", "satisfies", M2)
E("m2_pert", "ins_durations", "satisfies", M2)
E("m2_gantt", "ins_gantt", "satisfies", M2)
E("m2_cpm", "ins_cp", "satisfies", M2)
E("m2_network", "ins_cp", "supports", M2)
E("m2_pertproj", "ins_cp", "extends_beyond_instructions", M2, "INFERRED", 0.75)
E("m3_qobj", "ins_qobj", "satisfies", M3)
E("m3_metrics", "ins_qmetrics", "satisfies", M3)
E("m3_qa", "ins_qa", "satisfies", M3)
E("m3_qc", "ins_qc", "satisfies", M3)
E("m3_integrated", "ins_final", "satisfies", M3)
E("m3_costnote", "ins_budget", "unfinished", M3)
E("m3_costnote", "ins_costbd", "unfinished", M3)
E("m3_costnote", "ins_resest", "unfinished", M3)
# missing M1 items flagged: charter has no counterpart
N("flag_m1_charter_missing", "FLAG: no explicit Project Charter section in current M1", M1, "concept")
E("flag_m1_charter_missing", "ins_charter", "missing_for", M1, "INFERRED", 0.85)
N("flag_m1_scope_missing", "FLAG: no section titled Scope Statement / Objectives in current M1", M1, "concept")
E("flag_m1_scope_missing", "ins_scopestmt", "missing_for", M1, "INFERRED", 0.65)
N("flag_pres_missing", "FLAG: no Presentation among current milestone files", M3, "concept")
E("flag_pres_missing", "ins_pres", "missing_for", M3, "INFERRED", 0.85)

# internal consistency chain between current milestones
E("m1_wbs", "m2_acts", "feeds", M2)
E("m1_deliv", "m3_qobj", "traced_to", M3)
E("m2_milestones", "m3_qa", "reused_as_gates", M3)
E("m2_cpm", "m3_integrated", "summarised_in", M3)
E("m1_qualexp", "m3_qobj", "turned_into", M3)
E("m2_cpm", "m3_risks", "drives", M3)
E("m3_qobj", "m3_metrics", "measured_by", M3)
E("m3_qa", "m3_qc", "precedes", M3)
E("m2_plan", "m2_pert", "uses", M2)
E("m2_pert", "m2_cpm", "feeds", M2)
E("m2_cpm", "m2_pertproj", "feeds", M2)
E("m2_cpm", "m2_gantt", "feeds", M2)
E("m1_wbs", "cc_wbs", "should_follow", M1, "INFERRED", 0.75)

# ---- confirmed product concept (user, 2026-12-10) ----
AG = "AGENTS.md"
N("pc_concept", "Product concept: meeting-to-tasks tracker for construction companies", AG, "document")
feats = {
 "pc_f1": "F1 Accounts, roles, company/project/department structure",
 "pc_f2": "F2 Meeting transcript input (English or Egyptian Arabic)",
 "pc_f3": "F3 AI task extraction with human review and edit",
 "pc_f4": "F4 Task assignment to departments with sub-tasks",
 "pc_f5": "F5 Deadline and progress tracking (on track, at risk, overdue)",
 "pc_f6": "F6 Tracking of materials, workers and budget",
 "pc_f7": "F7 Auto-drafted reports with approval chain",
 "pc_f8": "F8 Dashboard",
}
for k, lab in feats.items():
    N(k, lab, AG)
    E("pc_concept", k, "has_mvp_feature", AG)
    E(k, "ins_wbs", "to_be_decomposed_in", AG, "INFERRED", 0.8)
E("pc_concept", "ins_deliverables", "defines_scope_of", AG)
E("pc_concept", "ins_objectives", "defines_scope_of", AG, "INFERRED", 0.8)
E("pc_concept", "ins_scopestmt", "defines_scope_of", AG, "INFERRED", 0.8)
E("pc_f3", "pc_f4", "feeds", AG)
E("pc_f4", "pc_f5", "feeds", AG)
E("pc_f5", "pc_f7", "feeds", AG)
E("pc_f6", "pc_f7", "feeds", AG)
E("pc_f1", "pc_f4", "supports", AG)
N("pc_roles", "Roles: company admin, project manager, department head, member, viewer", AG)
E("pc_concept", "pc_roles", "has_roles", AG)
N("pc_outscope", "Out of MVP scope: speech-to-text, mobile app, offline mode, integrations", AG)
E("pc_concept", "pc_outscope", "excludes", AG)
N("flag_drafts_old_concept", "FLAG: current M1/M2/M3 drafts describe the older dashboard concept (delay-risk AI, 10 deliverables D1-D10)", AG)
for d in ("m1_deliv", "m1_wbs", "m2_acts"):
    E("flag_drafts_old_concept", d, "outdated_by", AG, "INFERRED", 0.85)
E("pc_concept", "flag_drafts_old_concept", "supersedes", AG)


# ---- generated milestones (2026-12-10) ----
GD = "Generated Milestones/"
G1 = GD + "Milestone_1_Project_Initiation_and_Planning.md"
G2 = GD + "Milestone_2_Scheduling_and_Budgeting.md"
G3 = GD + "Milestone_3_Quality_and_Final_Submission.md"
GX = GD + "Milestone_2_Schedule_MSProject.xml"
gen = {
 "gen_charter": ("Generated M1 section 1: Project charter", G1, "ins_charter", ["cc_charter", "cc_stakeholders", "cc_constraints"]),
 "gen_scopestmt": ("Generated M1 section 2: Scope statement (AC1-AC10, exclusions, change control)", G1, "ins_scopestmt", ["cc_scope_stmt", "cc_change_control"]),
 "gen_objectives": ("Generated M1 section 3: Project objectives (O1-O4, value chain)", G1, "ins_objectives", ["cc_smart", "cc_value_chain", "cc_success"]),
 "gen_wbs": ("Generated M1 section 4: WBS (8 deliverables, 25 sub-deliverables, 77 work packages, dictionary)", G1, "ins_wbs", ["cc_wbs", "cc_wbs_dict"]),
 "gen_deliverables": ("Generated M1 section 5: Project deliverables D1-D8", G1, "ins_deliverables", ["cc_scope_stmt"]),
 "gen_actlist": ("Generated M2 section 1: Activity list (30 activities, 7 milestones)", G2, "ins_actlist", ["cc_activities"]),
 "gen_actdeps": ("Generated M2 section 2: Activity dependencies (57 links, lag, lead, SS, FF)", G2, "ins_actdeps", ["cc_dependencies", "cc_network"]),
 "gen_durations": ("Generated M2 section 3: Duration estimates (PERT)", G2, "ins_durations", ["cc_pert"]),
 "gen_gantt": ("Generated M2 section 4: Gantt chart (SVG and MS Project XML)", G2, "ins_gantt", ["cc_gantt"]),
 "gen_cp": ("Generated M2 section 5: Critical path (85 days, one path)", G2, "ins_cp", ["cc_cpm"]),
 "gen_resest": ("Generated M2 section 6: Resource estimation (PMBOK basics)", G2, "ins_resest", ["cc_gap_cost"]),
 "gen_costbd": ("Generated M2 section 7: Cost breakdown (PMBOK basics)", G2, "ins_costbd", ["cc_gap_cost"]),
 "gen_budget": ("Project budget (PMBOK basics): quoted in M1 charter and M3 report; M2 no longer has a budget section (user decision)", G2, "ins_budget", ["cc_gap_cost"]),
 "gen_qobj": ("Generated M3 section 1: Quality objectives QO1-QO8 (PMBOK basics)", G3, "ins_qobj", ["cc_gap_quality"]),
 "gen_qmetrics": ("Generated M3 section 2: Quality metrics QM1-QM13, SPI", G3, "ins_qmetrics", ["cc_gap_quality", "cc_spi"]),
 "gen_qa": ("Generated M3 section 3: Quality assurance plan QA1-QA8", G3, "ins_qa", ["cc_gap_quality"]),
 "gen_qc": ("Generated M3 section 4: Quality control plan QC1-QC8, defect severity", G3, "ins_qc", ["cc_gap_quality"]),
 "gen_final": ("Generated M3 section 5: Final integrated report", G3, "ins_final", ["cc_integration", "cc_change_control", "cc_process_groups"]),
 "gen_pres": ("Generated M3 section 6: Presentation (10 slides, 4 presenters)", G3, "ins_pres", ["cc_pres_format"]),
}
for k, (lab, f, ins, ccs) in gen.items():
    N(k, lab, f, "document")
    E(k, ins, "satisfies", f)
    for c in ccs:
        E(k, c, "follows", f)
    E("pc_concept", k, "described_by", f, "INFERRED", 0.8)
for a, b in [("gen_wbs", "gen_actlist"), ("gen_deliverables", "gen_wbs"), ("gen_actlist", "gen_actdeps"), ("gen_actdeps", "gen_durations"),
             ("gen_durations", "gen_cp"), ("gen_cp", "gen_gantt"), ("gen_cp", "gen_resest"), ("gen_resest", "gen_costbd"), ("gen_costbd", "gen_budget"),
             ("gen_charter", "gen_objectives"), ("gen_scopestmt", "gen_qobj"), ("gen_qobj", "gen_qmetrics"), ("gen_qobj", "gen_qa"), ("gen_qa", "gen_qc"),
             ("gen_budget", "gen_final"), ("gen_cp", "gen_final"), ("gen_qc", "gen_final"), ("gen_final", "gen_pres"), ("gen_budget", "gen_charter")]:
    E(a, b, "feeds", G1)
N("gen_xml", "Generated MS Project XML (46 task records, 4 resources, 38 assignments, 57 links)", GX, "document")
E("gen_xml", "gen_gantt", "implements", GX)
E("gen_xml", "gen_cp", "implements", GX)
for a, b in [("gen_wbs", "m1_wbs"), ("gen_actlist", "m2_acts"), ("gen_qobj", "m3_qobj")]:
    E(a, b, "supersedes", G1, "INFERRED", 0.9)

hyper = [
 {"id": "time_method_chain", "label": "Time management method chain (WBS to Gantt)",
  "nodes": ["cc_wbs", "cc_activities", "cc_dependencies", "cc_pert", "cc_network", "cc_cpm", "cc_gantt"],
  "relation": "form", "confidence": "EXTRACTED", "confidence_score": 1.0, "source_file": W8},
 {"id": "scope_baseline", "label": "Scope baseline (statement + WBS + dictionary)",
  "nodes": ["cc_scope_stmt", "cc_wbs", "cc_wbs_dict"],
  "relation": "form", "confidence": "EXTRACTED", "confidence_score": 1.0, "source_file": SC},
 {"id": "uncovered_by_course", "label": "Instruction items with no course material",
  "nodes": ["ins_resest", "ins_costbd", "ins_budget", "ins_qobj", "ins_qmetrics", "ins_qa", "ins_qc"],
  "relation": "participate_in", "confidence": "INFERRED", "confidence_score": 0.85, "source_file": INS},
]
for h in hyper:
    for n in h["nodes"]:
        assert n in nodes, n

extraction = {"nodes": list(nodes.values()), "edges": edges, "hyperedges": hyper,
              "input_tokens": 0, "output_tokens": 0}
out = ROOT / "graphify-out"
out.mkdir(exist_ok=True)
(out / ".graphify_extract.json").write_text(json.dumps(extraction, indent=1, ensure_ascii=False), encoding="utf-8")
print(len(nodes), "nodes", len(edges), "edges")

from graphify.build import build_from_json
from graphify.cluster import cluster, score_all
from graphify.export import to_json
G = build_from_json(extraction, root=str(ROOT), directed=False)
comms = cluster(G)
ok = to_json(G, comms, str(out / "graph.json"), force=True)
print("graph:", G.number_of_nodes(), G.number_of_edges(), len(comms), "communities", "written" if ok else "NOT written")
