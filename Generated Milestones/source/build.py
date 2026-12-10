import re, sys, json, datetime as dt
from pathlib import Path
from xml.sax.saxutils import escape
sys.path.insert(0, str(Path(__file__).parent))
from model import *

OUT = Path(__file__).resolve().parent.parent
SRC = Path(__file__).resolve().parent / "tpl"
OUT.mkdir(exist_ok=True)

A, topo, T, succ = compute()
assert not conflicts(A, topo)
START = dt.date(2027, 1, 4)

def d2(x): return f"{x/100:.0f}"
def money(x): return f"${x:,.0f}"
def money0(x): return f"${x:,.0f}"

def workday(n):
    return START + dt.timedelta(days=(n // 5) * 7 + (n % 5))

def clock(off, finish):
    day, frac = off // 100, off % 100
    if finish and frac == 0 and off > 0:
        return workday(day - 1), 17 * 60
    m = round(frac * 4.8)
    return workday(day), (8 * 60 + m) if m < 240 else (13 * 60 + (m - 240))

def dstr(off, finish):
    d, _ = clock(off, finish)
    return d.strftime("%d %b %Y").lstrip("0")

def dtiso(off, finish):
    d, mins = clock(off, finish)
    return f"{d.isoformat()}T{mins//60:02d}:{mins%60:02d}:00"

def iso_dur(h):  # h = hundredths of day
    mins = round(h * 4.8)
    return f"PT{mins//60}H{mins%60}M0S"

def iso_work(hours):
    mins = round(hours * 60)
    return f"PT{mins//60}H{mins%60}M0S"

def table(headers, rows, align=None):
    out = ["| " + " | ".join(headers) + " |", "|" + "|".join(("---:" if (align and align[i] == "r") else "---") for i in range(len(headers))) + "|"]
    for r in rows:
        out.append("| " + " | ".join(str(c) for c in r) + " |")
    return "\n".join(out)

acts = [i for i in topo if not A[i]["ms"]]
mss = sorted([i for i in topo if A[i]["ms"]], key=lambda x: int(x[2:]))
acts_sorted = sorted(acts, key=lambda x: int(x[1:]))
V = {}
V["START_DATE"] = START.strftime("%d %B %Y").lstrip("0")
V["TOTAL_DAYS"] = d2(T)
V["WEEKS"] = f"{T/100/5:.0f}"
V["FINISH_WEEK"] = str(int((T-1)//500) + 1)
V["END_DATE"] = dstr(T, True)
_d = clock(T, True)[0]; V["END_DATE_LONG"] = f"{_d:%A} {_d.day} {_d:%B} {_d.year}"
V["N_ACT"] = str(len(acts)); V["N_MS"] = str(len(mss)); V["N_WP"] = str(len(WP3)); V["N_SUB"] = str(len(WP))
crit_acts = [i for i in acts_sorted if A[i]["crit"]]
V["N_CRIT"] = str(len(crit_acts))

# ---------- money ----------
labor = round(sum(A[i]["labor"] for i in acts), 2)
nonlab = round(sum(A[i]["nonlabor"] for i in acts), 2)
base = round(labor + nonlab, 2)
cont = round(base * 0.10)
baseline = round(base + cont, 2)
mres = round(baseline * 0.05)
budget = round(baseline + mres, 2)
hours_total = sum(sum(A[i]["hours"].values()) for i in acts)
V.update(LABOR=money(labor), NONLABOR=money(nonlab), BASE_COST=money(base), CONTINGENCY=money(cont),
         COST_BASELINE=money(baseline), MGMT_RESERVE=money(mres), BUDGET=money(budget), BUDGET0=money0(budget),
         HOURS_TOTAL=f"{hours_total:,.0f}")

# ---------- milestones table ----------
def ms_rows():
    rows = []
    for m in mss:
        a = A[m]
        rows.append((m.replace("SM", "SM"), a["name"], d2(a["EF"]), dstr(a["EF"], True)))
    return rows
V["T_MILESTONES"] = table(["ID", "Milestone", "Working day", "Date"], ms_rows(), "llrl")

# ---------- deliverables ----------
def l1_acts(n): return [i for i in acts if A[i]["wp"].split(".")[0] == n]
fin_l1 = {n: max(A[i]["EF"] for i in l1_acts(n)) for n in L1}
fin_wp = {w: max(A[i]["EF"] for i in acts if A[i]["wp"] == w) for w in WP}
DELIV = {
 "1": ("Charter, scope baseline, schedule and budget baseline, quality plan, final report and presentation.", "The sponsor approves the charter (SM1), the scope baseline (SM2) and the final report.", "Sponsor approval"),
 "2": ("Requirements document, user interface design, architecture and database design.", "The sponsor approves the requirements (SM2) and the designs pass review (SM3).", "Sponsor approval, design review"),
 "3": ("Development environment, login and roles, company, project and department structure.", "Role permission tests pass for every role (AC1) and users can create the company, project and department structure (AC2).", "AC1, AC2"),
 "4": ("Page to paste a meeting transcript, AI service that proposes tasks, screen to review and edit them.", "AC3, AC4 and AC5 pass.", "AC3, AC4, AC5"),
 "5": ("Assignment of tasks to departments with sub-tasks, and deadline and progress tracking with the status rule.", "AC6 and AC7 pass.", "AC6, AC7"),
 "6": ("Registers for materials and workers, and budget tracking linked to tasks.", "AC8 passes.", "AC8"),
 "7": ("Auto-drafted reports, the review and approval chain, and the dashboard.", "AC9 passes.", "AC9"),
 "8": ("Tested and deployed system, user manual and user training.", "No open critical or high defect, system is deployed, users are trained and the sponsor signs the acceptance (AC10).", "AC10"),
}
rows = []
for n in sorted(L1):
    d = DELIV[n]
    rows.append((f"D{n}", f"{n}.0 {L1[n]}", d[0], d[1], d2(fin_l1[n]) + " (" + dstr(fin_l1[n], True) + ")"))
V["T_DELIVERABLES"] = table(["ID", "WBS element", "What is delivered", "Accepted when", "Finish (working day, date)"], rows)

# ---------- WBS tree + dictionary ----------
def ckey(s): return tuple(int(x) for x in s.split("."))
tree = []
for n in sorted(L1):
    tree.append(f"- {n}.0 {L1[n]}")
    for w in sorted([w for w in WP if w.startswith(n + ".")], key=ckey):
        tree.append(f"  - {w} {WP[w]}")
        for c in sorted([c for c in WP3 if c.startswith(w + ".")], key=ckey):
            tree.append(f"    - {c} {WP3[c][0]}")
V["WBS_TREE"] = "\n".join(tree)

def owner_role(act):
    hrs = A[act]["hours"]
    return max(hrs, key=hrs.get)

rows = []
for c in sorted(WP3, key=ckey):
    nm, ds, ac, act = WP3[c]
    rows.append((c, nm, ds, owner_role(act), ac))
V["T_WBS_DICT"] = table(["Code", "Work package", "Description", "Owner role", "Acceptance criteria"], rows)
V["T_ROLES"] = table(["Role", "Title"], [(r, RES[r][0]) for r in RES])

# ---------- activity list ----------
def wp3_range(i):
    cs = [r[0] for r in ACT_WP3[i]]
    return cs[0] if len(cs) == 1 else (f"{cs[0]} and {cs[1]}" if len(cs) == 2 else f"{cs[0]} to {cs[-1]}")
rows = [(i, A[i]["name"], A[i]["wp"] + " " + WP[A[i]["wp"]], wp3_range(i)) for i in acts_sorted]
V["T_ACTLIST"] = table(["ID", "Activity", "WBS element (level 2)", "Work packages (level 3)"], rows)
rows = [(m, A[m]["name"], "Milestone (zero duration)") for m in mss]
V["T_MSLIST"] = table(["ID", "Milestone", "Defined by"], [(m, A[m]["name"], ", ".join(p[0] for p in A[m]["preds"])) for m in mss])

# ---------- dependencies ----------
CAT = {"M": "Mandatory", "D": "Discretionary", "E": "External"}
def lagtxt(t, lag):
    if lag == 0: return "none"
    return f"+{lag} days (lag)" if lag > 0 else f"{lag} days (lead of {-lag})"
rows = []
for i in sorted(topo, key=lambda x: (A[x]["ms"], int(re.sub(r"\D", "", x)))) if False else sorted(topo, key=lambda x: (A[x]["ES"], x)):
    for (p, t, lag, cat) in A[i]["preds"]:
        rows.append((i, p, t, lagtxt(t, lag), CAT[cat]))
V["T_DEPS"] = table(["Activity", "Predecessor", "Type", "Lead or lag", "Kind"], rows)
V["N_DEPS"] = str(len(rows))
V["N_LINKS"] = str(sum(len(A[i]["preds"]) for i in topo))

# ---------- durations ----------
rows = []
for i in acts_sorted:
    o, m, p = A[i]["est"]
    sd = (p - o) / 6
    rows.append((i, o, m, p, d2(A[i]["d"]), f"{sd:.0f}", f"{sd*sd:.0f}"))
V["T_DURATIONS"] = table(["ID", "Optimistic (O)", "Most likely (M)", "Pessimistic (P)", "Expected (PERT)", "SD", "Variance"], rows, "lrrrrrr")
ex = A["A13"]; o, m, p = ex["est"]
V["EX_A13"] = f"(8 + 4 x 10 + 16) / 6 = {o+4*m+p} / 6, which rounds to {int((o+4*m+p)/6+0.5)}"
V["SUM_DUR"] = d2(sum(A[i]["d"] for i in acts))

# ---------- CPM ----------
rows = []
for i in sorted(topo, key=lambda x: (A[x]["ES"], int(re.sub(r"\D", "", x)) + (1000 if A[x]["ms"] else 0))):
    a = A[i]
    rows.append((i, a["name"], d2(a["d"]), d2(a["ES"]), d2(a["EF"]), d2(a["LS"]), d2(a["LF"]), d2(a["float"]), "yes" if a["crit"] else ""))
V["T_CPM"] = table(["ID", "Activity or milestone", "Dur", "ES", "EF", "LS", "LF", "Float", "Critical"], rows, "llrrrrrrl")
# critical path chain (driving)
chain = [i for i in sorted(topo, key=lambda x: (A[x]["ES"], x)) if A[i]["crit"]]
V["CRIT_PATH"] = " → ".join(chain).replace("→", "to")
V["CRIT_ACTS"] = ", ".join(i for i in chain if not A[i]["ms"])
nc = [i for i in acts_sorted if not A[i]["crit"]]
rows = [(i, A[i]["name"], d2(A[i]["float"])) for i in sorted(nc, key=lambda x: A[x]["float"])]
V["T_FLOAT"] = table(["ID", "Activity", "Total float (days)"], rows, "llr")
V["N_NONCRIT"] = str(len(nc))
V["MIN_FLOAT"] = d2(min(A[i]["float"] for i in nc))
V["A27_FLOAT"] = d2(A["A27"]["float"])
# dates
rows = []
for i in sorted(topo, key=lambda x: (A[x]["ES"], x)):
    a = A[i]
    w1 = a["ES"] // 500 + 1; w2 = (max(a["EF"] - 1, 0)) // 500 + 1
    wk_txt = f"W{w2}" if (a["ms"] or w1 == w2) else f"W{w1} to W{w2}"
    rows.append((i, a["name"], dstr(a["EF"], True) if a["ms"] else dstr(a["ES"], False), dstr(a["EF"], True), wk_txt))
V["T_DATES"] = table(["ID", "Name", "Start", "Finish", "Weeks"], rows)

# ---------- resources & costs ----------
rows = []
rh = defaultdict(float); rc = defaultdict(float)
for i in acts:
    for r, h in A[i]["hours"].items():
        rh[r] += h; rc[r] += round(h * RES[r][1], 2)
for r in RES:
    util = rh[r] / (T / 100 * HPD) * 100
    rows.append((r, RES[r][0], f"${RES[r][1]:.0f}", f"{rh[r]:,.0f}", money(rc[r]), f"{util:.0f}%"))
rows.append(("", "Total", "", f"{sum(rh.values()):,.0f}", money(sum(rc.values())), ""))
V["T_RESOURCES"] = table(["Role", "Title", "Rate per hour", "Hours", "Labor cost", "Average load over the project"], rows, "llrrrr")
rows = []
for i in acts_sorted:
    a = A[i]
    rs = ", ".join(f"{r} {int(u*100)}%" for r, u in a["res"].items())
    hs = ", ".join(f"{r} {a['hours'][r]:.0f}" for r in a["res"])
    rows.append((i, a["name"], rs, hs, f"{sum(a['hours'].values()):.0f}"))
V["T_ASSIGN"] = table(["ID", "Activity", "Assigned (units)", "Hours by role", "Total hours"], rows, "llllr")
V["PEAK"] = "100%"

NL = {"A09": "Hosting for development and production (5 months at $25) and domain with SSL certificate ($20)",
      "A13": "AI model service usage during development and testing",
      "A24": "Refreshments for five usability test participants"}
rows = [(i, NL[i], money(A[i]["nonlabor"])) for i in ("A09", "A13", "A24")]
rows.append(("", "Total non-labor", money(nonlab)))
V["T_NONLABOR"] = table(["Activity", "Item", "Cost"], rows, "llr")
rows = []
tl = tn = 0
_raw = {n: sum(A[i]["cost"] for i in l1_acts(n)) / base * 100 for n in sorted(L1)}
_sh = {n: int(v) for n, v in _raw.items()}   # largest remainder, so the shares add to 100
for n in sorted(_raw, key=lambda k: _raw[k] - int(_raw[k]), reverse=True)[:100 - sum(_sh.values())]: _sh[n] += 1
for n in sorted(L1):
    ia = l1_acts(n)
    l = round(sum(A[i]["labor"] for i in ia), 2); nn = round(sum(A[i]["nonlabor"] for i in ia), 2)
    tl += l; tn += nn
    rows.append((f"{n}.0", L1[n], money(l), money(nn), money(l + nn), f"{_sh[n]}%"))
rows.append(("", "Total", money(tl), money(tn), money(tl + tn), "100%"))
V["T_COST_DELIV"] = table(["WBS", "Deliverable", "Labor", "Non-labor", "Total", "Share"], rows, "llrrrr")
rows = []
for w in sorted(WP, key=lambda s: tuple(int(x) for x in s.split("."))):
    ia = [i for i in acts if A[i]["wp"] == w]
    rows.append((w, WP[w], ", ".join(ia), money(sum(A[i]["cost"] for i in ia))))
V["T_COST_WP"] = table(["WBS", "Sub-deliverable (level 2)", "Activities", "Cost"], rows, "lllr")
rows = []
for i in acts_sorted:
    a = A[i]
    rows.append((i, a["name"], money(a["labor"]), money(a["nonlabor"]) if a["nonlabor"] else "", money(a["cost"])))
V["T_COST_ACT"] = table(["ID", "Activity", "Labor", "Non-labor", "Cost"], rows, "llrrr")

rows = [("Labor", money(labor)), ("Non-labor", money(nonlab)), ("Base cost (activity estimates)", money(base)),
        ("Contingency reserve (10% of base cost)", money(cont)), ("Cost baseline", money(baseline)),
        ("Management reserve (5% of cost baseline)", money(mres)), ("Project budget", money(budget))]
V["T_BUDGET"] = table(["Line", "Amount"], rows, "lr")
# time phased (activity costs only), 4-week periods
wk = defaultdict(float)
for i in acts:
    a = A[i]
    if a["d"] == 0: continue
    per_day = a["cost"] / (a["d"] / 100)
    for off in range(a["ES"], a["EF"]):
        wk[off // 500] += per_day * 0.01
nweeks = max(wk) + 1
periods = [(k, min(k + 4, nweeks)) for k in range(0, nweeks, 4)]
rows = []; cum = 0
tot_phased = sum(wk.values())
for (s, e) in periods:
    prev = round(cum); cum += sum(wk[w] for w in range(s, e))
    rows.append((f"Weeks {s+1} to {e}", money(round(cum) - prev), money(round(cum)), f"{cum/tot_phased*100:.0f}%"))
V["T_PHASED"] = table(["Period", "Planned cost", "Cumulative", "Cumulative share"], rows, "lrrr")
V["PV_CHECK"] = money(tot_phased)
assert abs(tot_phased - base) < 1.0, (tot_phased, base)

# ---------- M3 integration ----------
QOMAP = {"1": "QO8", "2": "QO1, QO8", "3": "QO1, QO2", "4": "QO1, QO3, QO4", "5": "QO1, QO7", "6": "QO1, QO7", "7": "QO1, QO5, QO6", "8": "QO1, QO4, QO5"}
SMOF = {"1": "SM7", "2": "SM3", "3": "SM4", "4": "SM5", "5": "SM5", "6": "SM5", "7": "SM5", "8": "SM7"}
rows = []
for n in sorted(L1):
    ia = l1_acts(n)
    rows.append((f"D{n}", L1[n], ", ".join(ia), d2(fin_l1[n]), money(sum(A[i]["cost"] for i in ia)), DELIV[n][2], QOMAP[n]))
V["T_INTEGRATION"] = table(["ID", "Deliverable", "Activities", "Finish day", "Cost", "Acceptance criteria", "Quality objectives"], rows, "lllrrll")

# process groups mapping
PG = {
 "Initiating": ["A01", "SM1"],
 "Planning": ["A02", "A03", "A04", "A05", "A06", "SM2"],
 "Executing": ["A07", "A08", "SM3", "A09", "A10", "A11", "SM4", "A12", "A13", "A14", "A15", "A16", "A17", "A18", "A19", "A20", "A21", "A22", "SM5", "A25", "A26", "SM6", "A27", "A28"],
 "Monitoring and controlling": ["A23", "A24"],
 "Closing": ["A29", "A30", "SM7"],
}
assert sorted(sum(PG.values(), [])) == sorted(topo)
PGOUT = {"Initiating": "Project charter, stakeholder list",
         "Planning": "Requirements, scope baseline, schedule and budget baselines, quality plan",
         "Executing": "Designs, the eight features, the deployed system, the user manual, trained users",
         "Monitoring and controlling": "Test results, defect log, performance reports, approved changes (milestone reviews, change control and the SPI check run through the whole project)",
         "Closing": "Sponsor acceptance, final report, presentation, lessons learned"}
V["T_PG"] = table(["Process group", "Activities and milestones", "Key output"], [(g, ", ".join(sorted(ids, key=lambda x: (x[:2] == "SM", int(re.sub(r"\D", "", x))))), PGOUT[g]) for g, ids in PG.items()])
for i in topo:
    V[i + "_DAY"] = d2(A[i]["EF"]); V[i + "_END"] = dstr(A[i]["EF"], True); V[i + "_START"] = dstr(A[i]["ES"], False)
V["_PG"] = PG

# per-milestone cumulative planned cost (PV) at milestone date
def pv_at(off):
    tot = 0.0
    for i in acts:
        a = A[i]
        if a["d"] == 0 or off <= a["ES"]: continue
        done = min(off, a["EF"]) - a["ES"]
        tot += a["cost"] * done / a["d"]
    return tot
rows = []
for m in mss:
    off = A[m]["EF"]
    pv = pv_at(off)
    rows.append((m, A[m]["name"], d2(off), money(pv), f"{pv/base*100:.0f}%"))
V["T_PV"] = table(["ID", "Milestone", "Working day", "Planned value (PV)", "Share of base cost"], rows, "llrrr")

# ---------- SVG: Gantt (Microsoft Project layout) ----------
def gantt_rows():
    """Same order as the Microsoft Project file: 8 deliverable summaries with their activities, then the milestone summary."""
    rows = []
    for n in sorted(L1):
        ia = sorted([i for i in acts_sorted if A[i]["wp"].split(".")[0] == n], key=lambda x: (A[x]["ES"], x))
        rows.append(dict(kind="sum", key=f"{n}.0", name=f"{n}.0 {L1[n]}", es=min(A[i]["ES"] for i in ia), ef=max(A[i]["EF"] for i in ia), crit=False))
        for i in ia:
            rows.append(dict(kind="act", key=i, name=f"{i} {A[i]['name']}", es=A[i]["ES"], ef=A[i]["EF"], crit=A[i]["crit"]))
    rows.append(dict(kind="sum", key="9.0", name="9.0 Schedule milestones", es=A[mss[0]]["EF"], ef=T, crit=False))
    for m in mss:
        rows.append(dict(kind="ms", key=m, name=f"{m} {A[m]['name']}", es=A[m]["EF"], ef=A[m]["EF"], crit=A[m]["crit"]))
    for k, r in enumerate(rows, 1): r["row"] = k
    return rows

def mdy(d): return f"{d.month}/{d.day}/{d.strftime('%y')}"
def wdmdy(d): return f"{d.strftime('%a')} {mdy(d)}"

def gantt_svg():
    rows = gantt_rows()
    rid = {r["key"]: r["row"] for r in rows}
    rowh, hdr = 16, 44
    cols = [("ID", 26), ("Task Name", 292), ("Duration", 64), ("Start", 70), ("Finish", 70), ("Predecessors", 104)]
    xs = [0]
    for _, w in cols: xs.append(xs[-1] + w)
    left = xs[-1]
    pxw = 34.0; scale = pxw / 5
    nweeks_ = int((T - 1) // 500) + 1
    W = int(left + nweeks_ * pxw + 60); H = hdr + rowh * len(rows) + 30
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, sans-serif" font-size="9">',
         f'<defs><marker id="ga" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0,0 L6,3 L0,6 z" fill="#000"/></marker></defs>',
         f'<rect width="{W}" height="{H}" fill="white"/>']
    # header
    s.append(f'<rect x="0" y="0" width="{W}" height="{hdr}" fill="#fff"/>')
    s.append(f'<line x1="0" y1="{hdr}" x2="{W}" y2="{hdr}" stroke="#000"/>')
    for k, (nm, w) in enumerate(cols):
        s.append(f'<text x="{xs[k] + (w/2 if k != 1 else 8)}" y="{hdr/2+4}" font-weight="bold" text-anchor="{"middle" if k != 1 else "start"}">{nm}</text>')
        s.append(f'<line x1="{xs[k+1]}" y1="0" x2="{xs[k+1]}" y2="{hdr + rowh*len(rows)}" stroke="#000" stroke-width="0.5"/>')
    # month header: month starts at the first working day on or after the 1st
    months = []
    for n in range(0, int(T // 100) + 2):
        d = workday(n)
        if not months or (d.year, d.month) != months[-1][0]: months.append(((d.year, d.month), n))
    for k, (ym, n0) in enumerate(months):
        n1 = months[k+1][1] if k + 1 < len(months) else nweeks_ * 5
        x0 = left + n0 * pxw / 5; x1 = left + min(n1, nweeks_ * 5) * pxw / 5
        s.append(f'<line x1="{x0:.1f}" y1="0" x2="{x0:.1f}" y2="{hdr/2}" stroke="#000" stroke-width="0.5"/>')
        s.append(f'<text x="{(x0+x1)/2:.1f}" y="{hdr/4+4}" text-anchor="middle">{dt.date(ym[0], ym[1], 1).strftime("%B %Y")}</text>')
    s.append(f'<line x1="{left}" y1="{hdr/2}" x2="{W}" y2="{hdr/2}" stroke="#000" stroke-width="0.5"/>')
    for w in range(nweeks_ + 1):
        x = left + w * pxw
        s.append(f'<line x1="{x}" y1="{hdr/2}" x2="{x}" y2="{hdr + rowh*len(rows)}" stroke="#000" stroke-width="0.4" stroke-dasharray="1 3"/>')
        if w < nweeks_:
            s.append(f'<text x="{x+pxw/2}" y="{hdr-7}" text-anchor="middle">W{w+1}</text>')
    # rows
    ymid = lambda r: hdr + (r["row"] - 1) * rowh + rowh / 2
    for r in rows:
        y = hdr + (r["row"] - 1) * rowh
        s.append(f'<line x1="0" y1="{y+rowh}" x2="{W}" y2="{y+rowh}" stroke="#000" stroke-width="0.3" stroke-dasharray="1 3"/>')
        bold = ' font-weight="bold"' if r["kind"] == "sum" else ""
        indent = 6 if r["kind"] == "sum" else 18
        nm = r["name"] if len(r["name"]) <= 58 else r["name"][:56] + "..."
        s.append(f'<text x="{xs[0]+13}" y="{y+11}" text-anchor="middle">{r["row"]}</text>')
        s.append(f'<text x="{xs[1]+indent}" y="{y+11}"{bold}>{escape(nm)}</text>')
        dur = (r["ef"] - r["es"]) / 100
        dtxt = "0 days" if r["kind"] == "ms" else f"{dur:.0f} days"
        s.append(f'<text x="{xs[3]-6}" y="{y+11}" text-anchor="end"{bold}>{dtxt}</text>')
        st = clock(r["es"], False)[0] if r["kind"] != "ms" else clock(r["ef"], True)[0]
        fi = clock(r["ef"], True)[0]
        s.append(f'<text x="{xs[3]+5}" y="{y+11}"{bold}>{wdmdy(st)}</text>')
        s.append(f'<text x="{xs[4]+5}" y="{y+11}"{bold}>{wdmdy(fi)}</text>')
        if r["kind"] != "sum":
            ps = []
            for (p, t, lag, cat) in A[r["key"]]["preds"]:
                tx = "" if t == "FS" else t
                lg = "" if lag == 0 else (f"{lag:+d} d" if lag == int(lag) else f"{lag:+g} d")
                if t == "FS" and lag: tx = "FS"
                ps.append(f"{rid[p]}{tx}{lg}")
            s.append(f'<text x="{xs[5]+5}" y="{y+11}">{",".join(ps)}</text>')
    # bars
    X = lambda off: left + off / 100 * scale
    for r in rows:
        yc = ymid(r)
        if r["kind"] == "sum":
            x0, x1 = X(r["es"]), X(r["ef"])
            s.append(f'<rect x="{x0:.1f}" y="{yc-5}" width="{x1-x0:.1f}" height="5" fill="#000"/>')
            s.append(f'<polygon points="{x0:.1f},{yc} {x0+5:.1f},{yc} {x0:.1f},{yc+5}" fill="#000"/>')
            s.append(f'<polygon points="{x1:.1f},{yc} {x1-5:.1f},{yc} {x1:.1f},{yc+5}" fill="#000"/>')
        elif r["kind"] == "ms":
            cx = X(r["ef"])
            s.append(f'<polygon points="{cx:.1f},{yc-6} {cx+6:.1f},{yc} {cx:.1f},{yc+6} {cx-6:.1f},{yc}" fill="#000"/>')
            s.append(f'<text x="{cx+9:.1f}" y="{yc+3}">{mdy(clock(r["ef"], True)[0])}</text>')
        else:
            x0, x1 = X(r["es"]), X(r["ef"])
            fill = "#000" if r["crit"] else "#fff"
            s.append(f'<rect x="{x0:.1f}" y="{yc-4.5}" width="{x1-x0:.1f}" height="9" fill="{fill}" stroke="#000" stroke-width="1"/>')
    # links
    rmap = {r["key"]: r for r in rows}
    def ends(r):
        if r["kind"] == "ms": return X(r["ef"]) - 6, X(r["ef"]) + 6
        return X(r["es"]), X(r["ef"])
    for r in rows:
        if r["kind"] == "sum": continue
        for (p, t, lag, cat) in A[r["key"]]["preds"]:
            q = rmap[p]
            ps_, pe_ = ends(q); ss_, se_ = ends(r)
            yp, ys = ymid(q), ymid(r)
            ym = yp + rowh / 2 if ys > yp else yp - rowh / 2
            if t == "FS":
                if ss_ >= pe_ + 9:
                    pts = [(pe_, yp), (pe_ + 5, yp), (pe_ + 5, ys), (ss_, ys)]
                else:
                    pts = [(pe_, yp), (pe_ + 5, yp), (pe_ + 5, ym), (ss_ - 6, ym), (ss_ - 6, ys), (ss_, ys)]
            elif t == "SS":
                pts = [(ps_, yp), (min(ps_, ss_) - 6, yp), (min(ps_, ss_) - 6, ys), (ss_, ys)]
            else:  # FF
                xr = max(pe_, se_) + 6
                pts = [(pe_, yp), (xr, yp), (xr, ys), (se_, ys)]
            s.append('<polyline points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in pts) + '" fill="none" stroke="#000" stroke-width="0.7" marker-end="url(#ga)"/>')
    ly = hdr + rowh * len(rows) + 18
    s.append(f'<rect x="8" y="{ly-9}" width="22" height="9" fill="#000" stroke="#000"/><text x="36" y="{ly-1}">Critical activity</text>')
    s.append(f'<rect x="120" y="{ly-9}" width="22" height="9" fill="#fff" stroke="#000"/><text x="148" y="{ly-1}">Non-critical activity</text>')
    s.append(f'<rect x="262" y="{ly-6}" width="22" height="5" fill="#000"/><text x="290" y="{ly-1}">Deliverable summary</text>')
    s.append(f'<polygon points="410,{ly-9} 416,{ly-4} 410,{ly+1} 404,{ly-4}" fill="#000"/><text x="422" y="{ly-1}">Milestone</text>')
    s.append(f'<text x="490" y="{ly-1}">Arrows are the dependencies (FS unless marked SS or FF). Dates assume a Monday 4 January 2027 start with no holidays.</text>')
    s.append("</svg>")
    return "\n".join(s)
(OUT / "Milestone_2_Gantt_Chart.svg").write_text(gantt_svg(), encoding="utf-8")

# ---------- SVG: network (activity on node, course style) ----------
def wrap(text, n=26):
    words, lines, cur = text.split(), [], ""
    for w in words:
        if len(cur) + len(w) + (1 if cur else 0) <= n: cur = (cur + " " + w).strip()
        else: lines.append(cur); cur = w
    lines.append(cur)
    return lines

def drives(p, i, t, lag):
    q, a = A[p], A[i]; lg = round(lag * 100)
    return {"FS": q["EF"] + lg == a["ES"], "SS": q["ES"] + lg == a["ES"], "FF": q["EF"] + lg == a["EF"], "SF": q["ES"] + lg == a["EF"]}[t]

LAYERS_PER_ROW = 6
def network_svgs():
    layer = {}
    for i in topo:
        layer[i] = 0 if not A[i]["preds"] else 1 + max(layer[p[0]] for p in A[i]["preds"])
    L = max(layer.values()) + 1
    chunks = [(lo, min(lo + LAYERS_PER_ROW, L)) for lo in range(0, L, LAYERS_PER_ROW)]
    bw, bh, gx, gy, dh = 176, 60, 54, 24, 10
    colw = bw + gx
    n_parts = len(chunks)
    def row(lo, hi, y0, part):
        cols = defaultdict(list)
        for i in topo:
            if lo <= layer[i] < hi: cols[layer[i]].append(("n", i))
        # dummy nodes for edges that stay inside this row and skip layers
        edges = []
        for i in topo:
            if not (lo <= layer[i] < hi): continue
            for (p, t, lag, cat) in A[i]["preds"]:
                if lo <= layer[p] < hi:
                    chain = [("n", p)] + [("d", (p, i, k)) for k in range(layer[p] + 1, layer[i])] + [("n", i)]
                    for k, node in enumerate(chain[1:-1]): cols[layer[p] + 1 + k].append(node)
                    edges.append((p, i, t, lag, chain))
        for c in cols: cols[c].sort(key=lambda n: (A[n[1]]["ES"], n[1]) if n[0] == "n" else (A[n[1][0]]["ES"], n[1][0]))
        nbr = defaultdict(list)
        for (p, i, t, lag, chain) in edges:
            for u, v in zip(chain, chain[1:]): nbr[u].append(v); nbr[v].append(u)
        for sweep in range(6):
            order = range(lo, hi) if sweep % 2 == 0 else range(hi - 1, lo - 1, -1)
            for c in order:
                pos = {n: k for cc in cols for k, n in enumerate(cols[cc])}
                def bary(n):
                    ns = [pos[m] for m in nbr[n] if m in pos and any(m in cols[x] for x in (c - 1, c + 1))]
                    return sum(ns) / len(ns) if ns else pos[n]
                cols[c].sort(key=bary)
        H = lambda n: bh if n[0] == "n" else dh
        colh = {c: sum(H(n) for n in cols[c]) + gy * (len(cols[c]) - 1) for c in cols}
        maxh = max(colh.values())
        cen = {}
        for c in range(lo, hi):
            y = (maxh - colh[c]) / 2
            for n in cols[c]:
                cen[n] = y + H(n) / 2; y += H(n) + gy
        colof = {n: c for c in cols for n in cols[c]}
        # long edges: put each dummy on the straight line between its end boxes, then step round any box in the way
        for (p, i, t_, lag_, chain) in edges:
            m = len(chain) - 2
            for k, n in enumerate(chain[1:-1], 1):
                want = cen[chain[0]] + (cen[chain[-1]] - cen[chain[0]]) * k / (m + 1)
                boxes = sorted((cen[r] - bh / 2 - 8, cen[r] + bh / 2 + 8) for r in cols[colof[n]] if r[0] == "n")
                moved = True
                while moved:
                    moved = False
                    for (u, v) in boxes:
                        if u < want < v:
                            want = u if want - u < v - want else v; moved = True
                cen[n] = want
        top = min(cen[n] - H(n) / 2 for n in cen)
        pos = {}
        for n in cen:
            pos[n] = (30 + (colof[n] - lo) * colw, y0 + 40 + cen[n] - H(n) / 2 - top, H(n))
        maxh = max(pos[n][1] + pos[n][2] for n in pos) - y0 - 40
        s = [f'<text x="10" y="{y0+16}" font-size="14" font-weight="bold">Network diagram, part {part} of {n_parts} (activity on node, durations in working days)</text>']
        out_stub = defaultdict(list); in_stub = defaultdict(list)
        for i in topo:
            for (p, t, lag, cat) in A[i]["preds"]:
                if lo <= layer[i] < hi and not (lo <= layer[p] < hi): in_stub[i].append(p)
                if lo <= layer[p] < hi and not (lo <= layer[i] < hi): out_stub[p].append(i)
        for (p, i, t, lag, chain) in edges:
            crit = A[p]["crit"] and A[i]["crit"] and drives(p, i, t, lag)
            pts = []
            for k, n in enumerate(chain):
                x, y, h = pos[n]
                if k == 0: pts.append((x + bw, y + h / 2))
                elif k == len(chain) - 1: pts.append((x, y + h / 2))
                else: pts.append((x + bw / 2, y + h / 2))
            sw = 2.6 if crit else 1
            s.append('<polyline points="' + " ".join(f"{x:.1f},{y:.1f}" for x, y in pts) + f'" fill="none" stroke="#000" stroke-width="{sw}" marker-end="url(#ar)"/>')
            if t != "FS" or lag:
                lab = t + (f" {lag:+d} d" if lag else "")
                (xa, ya), (xb, yb) = pts[-2], pts[-1]
                xm, ym = (xa + xb) / 2, (ya + yb) / 2
                lw = len(lab) * 5.4
                s.append(f'<rect x="{xm-lw/2-2:.1f}" y="{ym-9:.1f}" width="{lw+4:.1f}" height="12" fill="#fff"/><text x="{xm:.1f}" y="{ym:.1f}" font-size="10" text-anchor="middle">{lab}</text>')
        for n, (x, y, h) in pos.items():
            if n[0] != "n": continue
            i = n[1]; a = A[i]
            sw = 3.2 if a["crit"] else 1
            s.append(f'<rect x="{x}" y="{y}" width="{bw}" height="{bh}" rx="5" fill="#fff" stroke="#000" stroke-width="{sw}"/>')
            head = f'{i}  {"0 d" if a["ms"] else str(int(a["d"]/100)) + " d"}'
            s.append(f'<text x="{x+bw/2}" y="{y+16}" text-anchor="middle" font-weight="bold" font-size="12">{head}</text>')
            for k, ln in enumerate(wrap(a["name"])[:3]):
                s.append(f'<text x="{x+bw/2}" y="{y+31+k*13}" text-anchor="middle" font-size="11">{escape(ln)}</text>')
            if in_stub[i]:
                ym = y + h / 2
                s.append(f'<line x1="{x-24}" y1="{ym}" x2="{x}" y2="{ym}" stroke="#000" marker-end="url(#ar)"/>')
                s.append(f'<text x="{x-26}" y="{y-5}" font-size="9">from {escape(", ".join(sorted(set(in_stub[i]))))}</text>')
            if out_stub[i]:
                ym = y + h / 2
                s.append(f'<line x1="{x+bw}" y1="{ym}" x2="{x+bw+24}" y2="{ym}" stroke="#000" marker-end="url(#ar)"/>')
                s.append(f'<text x="{x+bw+24}" y="{y+h+11}" font-size="9" text-anchor="end">to {escape(", ".join(sorted(set(out_stub[i]))))}</text>')
        return "\n".join(s), 40 + maxh + 40
    figs = []
    for k in range(0, n_parts, 2):
        body, y0 = [], 0
        for part in range(k, min(k + 2, n_parts)):
            svg, h = row(*chunks[part], y0, part + 1); body.append(svg); y0 += h
        W = int(30 + LAYERS_PER_ROW * colw + 30); H = int(y0 + 10)
        figs.append(f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Arial, sans-serif" font-size="11">'
                    '<defs><marker id="ar" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="8" refX="9" refY="4" orient="auto"><path d="M0,0 L10,4 L0,8 z" fill="#000"/></marker></defs>'
                    f'<rect width="{W}" height="{H}" fill="white"/>' + "\n".join(body) + "</svg>")
    return figs, n_parts
(figs_net, N_NET) = network_svgs()
f1, f2 = figs_net
(OUT / "Milestone_2_Network_Diagram_Part1.svg").write_text(f1, encoding="utf-8")
(OUT / "Milestone_2_Network_Diagram_Part2.svg").write_text(f2, encoding="utf-8")
V["N_NET"] = str(N_NET)

# ---------- MS Project XML ----------
def build_xml():
    uid = {}; nxt = 1
    summ = {}
    for n in sorted(L1):
        summ[n] = nxt; nxt += 1
    msum = nxt; nxt += 1
    for i in topo:
        uid[i] = nxt; nxt += 1
    wbs_of = {i: ACT_WP3[i][0][0] for i in acts_sorted}
    out = ['<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', '<Project xmlns="http://schemas.microsoft.com/project">',
           "<SaveVersion>14</SaveVersion>", "<Name>CMTS_Schedule.xml</Name>", "<Title>Construction Meeting-to-Task System (CMTS) schedule</Title>",
           f"<CreationDate>{dt.date(2026,12,10).isoformat()}T09:00:00</CreationDate>", "<ScheduleFromStart>1</ScheduleFromStart>",
           f"<StartDate>{dtiso(0, False)}</StartDate>", f"<FinishDate>{dtiso(T, True)}</FinishDate>", "<FYStartDate>1</FYStartDate>",
           "<CriticalSlackLimit>0</CriticalSlackLimit>", "<CurrencyDigits>2</CurrencyDigits>", "<CurrencySymbol>$</CurrencySymbol>",
           "<CurrencyCode>USD</CurrencyCode>", "<CurrencySymbolPosition>0</CurrencySymbolPosition>", "<CalendarUID>1</CalendarUID>",
           "<DefaultStartTime>08:00:00</DefaultStartTime>", "<DefaultFinishTime>17:00:00</DefaultFinishTime>", "<MinutesPerDay>480</MinutesPerDay>",
           "<MinutesPerWeek>2400</MinutesPerWeek>", "<DaysPerMonth>20</DaysPerMonth>", "<DefaultTaskType>1</DefaultTaskType>",
           "<DefaultFixedCostAccrual>3</DefaultFixedCostAccrual>", "<DefaultStandardRate>0</DefaultStandardRate>", "<DefaultOvertimeRate>0</DefaultOvertimeRate>",
           "<DurationFormat>7</DurationFormat>", "<WorkFormat>2</WorkFormat>", "<EditableActualCosts>0</EditableActualCosts>", "<HonorConstraints>0</HonorConstraints>",
           "<EarnedValueMethod>0</EarnedValueMethod>", "<CalculateMultipleCriticalPaths>1</CalculateMultipleCriticalPaths>", "<NewTasksAreManual>0</NewTasksAreManual>",
           "<Calendars><Calendar><UID>1</UID><Name>Standard</Name><IsBaseCalendar>1</IsBaseCalendar><BaseCalendarUID>-1</BaseCalendarUID><WeekDays>"]
    out.append("<WeekDay><DayType>1</DayType><DayWorking>0</DayWorking></WeekDay>")
    for dtp in range(2, 7):
        out.append(f"<WeekDay><DayType>{dtp}</DayType><DayWorking>1</DayWorking><WorkingTimes>"
                   "<WorkingTime><FromTime>08:00:00</FromTime><ToTime>12:00:00</ToTime></WorkingTime>"
                   "<WorkingTime><FromTime>13:00:00</FromTime><ToTime>17:00:00</ToTime></WorkingTime></WorkingTimes></WeekDay>")
    out.append("<WeekDay><DayType>7</DayType><DayWorking>0</DayWorking></WeekDay></WeekDays></Calendar></Calendars>")
    # tasks
    out.append("<Tasks>")
    tid = 0
    def task(u, name, wbs, outline, level, start, finish, dur, work, ms, summary, crit, extra="", cost=0.0, fixed=0.0):
        nonlocal tid
        tid += 1
        return (f"<Task><UID>{u}</UID><ID>{tid}</ID><Name>{escape(name)}</Name><Type>1</Type><IsNull>0</IsNull><WBS>{wbs}</WBS>"
                f"<OutlineNumber>{outline}</OutlineNumber><OutlineLevel>{level}</OutlineLevel><Priority>500</Priority>"
                f"<Start>{start}</Start><Finish>{finish}</Finish><Duration>{dur}</Duration><DurationFormat>7</DurationFormat><Work>{work}</Work>"
                f"<EffortDriven>0</EffortDriven><Estimated>0</Estimated><Milestone>{1 if ms else 0}</Milestone><Summary>{1 if summary else 0}</Summary>"
                f"<Critical>{1 if crit else 0}</Critical><ConstraintType>0</ConstraintType><FixedCost>{fixed:.2f}</FixedCost><FixedCostAccrual>3</FixedCostAccrual>"
                f"<Cost>{cost:.2f}</Cost>{extra}</Task>")
    def links(i):
        tmap = {"FF": 0, "FS": 1, "SF": 2, "SS": 3}
        s = ""
        for (p, t, lag, cat) in A[i]["preds"]:
            s += (f"<PredecessorLink><PredecessorUID>{uid[p]}</PredecessorUID><Type>{tmap[t]}</Type><CrossProject>0</CrossProject>"
                  f"<LinkLag>{int(lag*4800)}</LinkLag><LagFormat>7</LagFormat></PredecessorLink>")
        return s
    for n in sorted(L1):
        ia = [i for i in acts_sorted if A[i]["wp"].split(".")[0] == n]
        smin = min(A[i]["ES"] for i in ia); fmax = max(A[i]["EF"] for i in ia)
        wk = sum(sum(A[i]["hours"].values()) for i in ia)
        out.append(task(summ[n], f"{n}.0 {L1[n]}", f"{n}", f"{n}", 1, dtiso(smin, False), dtiso(fmax, True), iso_dur(fmax - smin), iso_work(wk), False, True, False,
                        cost=sum(A[i]["cost"] for i in ia)))
        k = 0
        for i in sorted(ia, key=lambda x: (A[x]["ES"], x)):
            k += 1
            a = A[i]
            out.append(task(uid[i], f"{i} {a['name']}", wbs_of[i], f"{n}.{k}", 2, dtiso(a["ES"], False), dtiso(a["EF"], True), iso_dur(a["d"]),
                            iso_work(sum(a["hours"].values())), False, False, a["crit"], extra=links(i), cost=a["cost"], fixed=a["nonlabor"]))
    out.append(task(msum, "9.0 Schedule milestones", "9", "9", 1, dtiso(A[mss[0]]["EF"], True), dtiso(T, True), iso_dur(T - A[mss[0]]["EF"]), iso_work(0), False, True, False))
    for k, m in enumerate(mss, 1):
        a = A[m]
        out.append(task(uid[m], f"{m} {a['name']}", f"9.{k}", f"9.{k}", 2, dtiso(a["EF"], True), dtiso(a["EF"], True), "PT0H0M0S", "PT0H0M0S", True, False, a["crit"], extra=links(m)))
    out.append("</Tasks><Resources>")
    out.append("<Resource><UID>0</UID><ID>0</ID><Name></Name><Type>1</Type><IsNull>1</IsNull></Resource>")
    ruid = {}
    for k, r in enumerate(RES, 1):
        ruid[r] = k
        out.append(f"<Resource><UID>{k}</UID><ID>{k}</ID><Name>{r} {escape(RES[r][0])}</Name><Type>1</Type><IsNull>0</IsNull><Initials>{r}</Initials>"
                   f"<Group>Team</Group><MaxUnits>1.00</MaxUnits><CalendarUID>1</CalendarUID><StandardRate>{RES[r][1]:.2f}</StandardRate>"
                   f"<StandardRateFormat>2</StandardRateFormat><OvertimeRate>0</OvertimeRate><OvertimeRateFormat>2</OvertimeRateFormat><CostPerUse>0</CostPerUse><AccrueAt>3</AccrueAt></Resource>")
    out.append("</Resources><Assignments>")
    au = 0
    for i in acts_sorted:
        a = A[i]
        for r, u in a["res"].items():
            au += 1
            cost = round(a["hours"][r] * RES[r][1], 2)
            out.append(f"<Assignment><UID>{au}</UID><TaskUID>{uid[i]}</TaskUID><ResourceUID>{ruid[r]}</ResourceUID><Units>{u:.2f}</Units>"
                       f"<Work>{iso_work(a['hours'][r])}</Work><Cost>{cost:.2f}</Cost><Start>{dtiso(a['ES'], False)}</Start><Finish>{dtiso(a['EF'], True)}</Finish></Assignment>")
    out.append("</Assignments></Project>")
    return "\n".join(out), au
xml, n_assign = build_xml()
(OUT / "Milestone_2_Schedule_MSProject.xml").write_text(xml, encoding="utf-8")
V["N_ASSIGN"] = str(n_assign)
V["N_TASKS_XML"] = str(xml.count("<Task>"))
V["N_RES_XML"] = str(len(RES))


V["SM5_DATE"] = dstr(A["SM5"]["EF"], True)
V["A24_DATE"] = dstr(A["A24"]["EF"], True)
cnt = defaultdict(int)
for i in topo:
    for (p, t, lag, cat) in A[i]["preds"]:
        cnt[t] += 1; cnt[cat] += 1
V["N_FS"], V["N_SS"], V["N_FF"] = str(cnt["FS"]), str(cnt["SS"]), str(cnt["FF"])
V["N_MAND"], V["N_DISC"], V["N_EXT"] = str(cnt["M"]), str(cnt["D"]), str(cnt["E"])
main_path = [i for i in topo if A[i]["crit"] and i != "A30"]
V["CRIT_PATH_TEXT"] = ", ".join(main_path[:-1]) + " and " + main_path[-1]
V["N_SUMMARY"] = "9"

# ---------- fill templates ----------
def fill(name, outname):
    t = (SRC / name).read_text(encoding="utf-8")
    def rep(m):
        k = m.group(1)
        assert k in V, f"missing placeholder {k} in {name}"
        return V[k]
    res = re.sub(r"\{\{([A-Z0-9_]+)\}\}", rep, t)
    (OUT / outname).write_text(res, encoding="utf-8")
    return res

if __name__ == "__main__":
    json.dump({k: v for k, v in V.items() if not k.startswith("_")}, open(Path(__file__).resolve().parent / "values.json", "w", encoding="utf-8"), indent=1, ensure_ascii=False)
    for tpl, outn in [("m1.md", "Milestone_1_Project_Initiation_and_Planning.md"), ("m2.md", "Milestone_2_Scheduling_and_Budgeting.md"), ("m3.md", "Milestone_3_Quality_and_Final_Submission.md")]:
        if (SRC / tpl).exists():
            fill(tpl, outn); print("wrote", outn)
    print("T", T/100, "end", V["END_DATE_LONG"], "budget", V["BUDGET"], "base", V["BASE_COST"], "hours", V["HOURS_TOTAL"], "crit", V["N_CRIT"], "tasks", V["N_TASKS_XML"], "assign", V["N_ASSIGN"])
