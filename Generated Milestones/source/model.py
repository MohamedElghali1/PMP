"""Single source of truth for the CMTS plan: activities, CPM, resources, costs.
Time unit inside: hundredths of a working day (int). Cost in cents avoided: costs rounded to 2 decimals."""
from collections import defaultdict

RES = {
    "R1": ("Project manager and analyst", 30.0),
    "R2": ("UX designer and frontend developer", 24.0),
    "R3": ("Backend developer", 28.0),
    "R4": ("AI and integration developer", 28.0),
}
HPD = 8  # working hours per day

# milestone nodes have kind "M"
# pred tuple: (id, type, lag_days, category) ; type in FS SS FF SF ; category M mandatory, D discretionary, E external
ACTS = [
 # id, name, wp, (O,M,P), preds, resources{R:units}, nonlabor
 ("A01","Develop the project charter","1.1",(2,3,4),[],{"R1":1.0},0),
 ("A02","Collect requirements from stakeholders","2.1",(4,5,9),[("SM1","FS",0,"M")],{"R1":1.0,"R2":0.5},0),
 ("A03","Write the scope statement, WBS and WBS dictionary","1.2",(3,4,6),[("A02","FS",0,"M")],{"R1":1.0},0),
 ("A04","Write the requirements document","2.1",(2,3,5),[("A02","FS",0,"M")],{"R2":1.0},0),
 ("SM2","Requirements and scope approved","",None,[("A03","FS",2,"E"),("A04","FS",2,"E")],{},0),
 ("A05","Build the schedule and budget baseline","1.3",(4,5,7),[("A03","FS",0,"M")],{"R1":1.0},0),
 ("A06","Write the quality plan","1.4",(2,3,4),[("A04","FS",0,"M")],{"R2":1.0},0),
 ("A07","Design the user interface","2.2",(6,8,12),[("SM2","FS",0,"M")],{"R2":1.0},0),
 ("A08","Design the architecture, database and access rules","2.3",(5,6,8),[("SM2","FS",0,"M")],{"R3":1.0},0),
 ("SM3","Design complete","",None,[("A07","FS",0,"M"),("A08","FS",0,"M")],{},0),
 ("A09","Set up the development environment","3.1",(2,3,5),[("SM2","FS",0,"D")],{"R4":1.0},145),
 ("A10","Build login and role access","3.2",(5,6,9),[("SM3","FS",0,"M"),("A09","FS",0,"M"),("A05","FS",0,"M"),("A06","FS",0,"M")],{"R3":1.0},0),
 ("A11","Build the company, project and department structure","3.3",(4,5,7),[("A10","FS",0,"M")],{"R3":1.0},0),
 ("SM4","Platform ready","",None,[("A11","FS",0,"M")],{},0),
 ("A12","Build the transcript input page","4.1",(3,4,6),[("SM4","FS",0,"M")],{"R2":1.0},0),
 ("A13","Build the AI task extraction service","4.2",(8,10,16),[("SM3","FS",0,"M"),("A09","FS",0,"M")],{"R4":1.0},120),
 ("A14","Build the task review and edit screen","4.3",(4,5,7),[("A12","FS",0,"M"),("A13","FS",0,"M")],{"R2":1.0},0),
 ("A15","Build task assignment and sub-tasks","5.1",(5,6,8),[("SM4","FS",0,"M"),("A14","FS",0,"M")],{"R3":1.0},0),
 ("A16","Build deadline and progress tracking","5.2",(6,8,12),[("A15","FS",0,"M")],{"R3":1.0},0),
 ("A17","Build the material register","6.1",(3,4,6),[("SM4","FS",0,"M")],{"R4":1.0},0),
 ("A18","Build the worker register and assignment","6.2",(3,4,6),[("SM4","FS",0,"M")],{"R3":1.0},0),
 ("A19","Build budget tracking","6.3",(3,4,6),[("SM4","FS",0,"M"),("A17","FS",0,"D")],{"R4":1.0},0),
 ("A20","Build report draft generation","7.1",(5,6,9),[("A16","FS",0,"M"),("A17","FS",0,"M"),("A18","FS",0,"M"),("A19","FS",0,"M")],{"R4":1.0},0),
 ("A21","Build the review and approval chain","7.2",(4,5,7),[("A20","FS",-2,"D")],{"R3":1.0},0),
 ("A22","Build the dashboard","7.3",(4,5,7),[("A16","FS",0,"M"),("A17","FS",0,"M"),("A18","FS",0,"M"),("A19","FS",0,"M")],{"R2":1.0},0),
 ("SM5","Build complete","",None,[("A20","FS",0,"M"),("A21","FS",0,"M"),("A22","FS",0,"M")],{},0),
 ("A23","Run functional and integration tests","8.1",(5,6,9),[("SM5","FS",0,"M")],{"R3":0.5,"R4":0.5},0),
 ("A24","Run usability and security tests","8.1",(3,4,6),[("SM5","FS",0,"M")],{"R1":0.5,"R2":0.5},50),
 ("A25","Fix defects and retest","8.1",(3,4,8),[("A23","FS",0,"M"),("A24","FS",0,"M")],{"R2":0.5,"R3":0.5,"R4":0.5},0),
 ("A26","Deploy the system to hosting","8.2",(2,3,4),[("A25","FS",0,"M")],{"R3":1.0},0),
 ("SM6","System deployed","",None,[("A26","FS",0,"M")],{},0),
 ("A27","Write the user manual","8.3",(4,6,8),[("A20","SS",0,"D"),("A25","FF",0,"M")],{"R1":1.0},0),
 ("A28","Train site and office users","8.3",(2,3,4),[("SM6","FS",0,"M"),("A27","FS",0,"M")],{"R1":0.5,"R2":0.5},0),
 ("A29","Hand over the system and obtain sponsor acceptance","8.2",(1,2,3),[("A28","FS",0,"M")],{"R1":0.5,"R3":0.5},0),
 ("A30","Prepare the final report and presentation","1.5",(5,6,8),[("A25","FS",0,"M"),("A29","FF",0,"M")],{"R1":0.5,"R2":0.5},0),
 ("SM1","Charter approved","",None,[("A01","FS",0,"E")],{},0),
 ("SM7","Project closed","",None,[("A29","FS",0,"M"),("A30","FS",0,"M")],{},0),
]

WP = {
 "1.1":"Project charter","1.2":"Scope baseline","1.3":"Schedule and budget baseline","1.4":"Quality plan","1.5":"Final report and presentation",
 "2.1":"Requirements document","2.2":"User interface design","2.3":"Architecture and database design",
 "3.1":"Development environment","3.2":"Login and roles","3.3":"Company, project and department structure",
 "4.1":"Transcript input page","4.2":"AI task extraction service","4.3":"Task review and edit screen",
 "5.1":"Task assignment and sub-tasks","5.2":"Deadline and progress tracking",
 "6.1":"Material register","6.2":"Worker register and assignment","6.3":"Budget tracking",
 "7.1":"Report draft generation","7.2":"Review and approval chain","7.3":"Dashboard",
 "8.1":"Tested system","8.2":"Deployed system","8.3":"User manual and training",
}
L1 = {"1":"Project management documents","2":"Requirements and design","3":"Platform foundation","4":"Meeting input and AI task extraction",
      "5":"Task assignment and tracking","6":"Materials, workers and budget tracking","7":"Reports and dashboard","8":"Testing, deployment and training"}

def compute():
    A = {}
    order = []
    for (i, name, wp, est, preds, res, nl) in ACTS:
        d = 0
        o = m = p = None
        if est:
            o, m, p = est
            d = round((o + 4*m + p) / 6 * 100)  # hundredths of a day
        A[i] = dict(id=i, name=name, wp=wp, est=est, preds=preds, res=res, nonlabor=nl, d=d,
                    ms=(est is None))
        order.append(i)
    # topological order check / sort
    done, topo = set(), []
    pending = list(order)
    while pending:
        progressed = False
        for i in list(pending):
            if all(pr[0] in done for pr in A[i]["preds"]):
                topo.append(i); done.add(i); pending.remove(i); progressed = True
        assert progressed, pending
    succ = defaultdict(list)
    for i in topo:
        for (pi, t, lag, cat) in A[i]["preds"]:
            succ[pi].append((i, t, lag))
    for i in topo:
        a = A[i]; es = 0
        for (pi, t, lag, cat) in a["preds"]:
            q = A[pi]; lg = round(lag*100)
            if t == "FS": c = q["EF"] + lg
            elif t == "SS": c = q["ES"] + lg
            elif t == "FF": c = q["EF"] + lg - a["d"]
            else: c = q["ES"] + lg - a["d"]
            es = max(es, c)
        a["ES"] = es; a["EF"] = es + a["d"]
    T = max(A[i]["EF"] for i in topo)
    for i in reversed(topo):
        a = A[i]; lf = T
        for (j, t, lag) in succ[i]:
            b = A[j]; lg = round(lag*100)
            if t == "FS": c = b["LS"] - lg
            elif t == "SS": c = b["LS"] - lg + a["d"]
            elif t == "FF": c = b["LF"] - lg
            else: c = b["LF"] - lg + a["d"]
            lf = min(lf, c)
        a["LF"] = lf; a["LS"] = lf - a["d"]
        a["float"] = min(a["LS"] - a["ES"], a["LF"] - a["EF"])
        a["crit"] = a["float"] == 0
    # costs
    for i in topo:
        a = A[i]
        a["hours"] = {}; a["labor"] = 0.0
        for r, u in a["res"].items():
            h = a["d"] / 100 * HPD * u
            a["hours"][r] = h
            a["labor"] += round(h * RES[r][1], 2)
        a["cost"] = round(a["labor"] + a["nonlabor"], 2)
    return A, topo, T, succ

def conflicts(A, topo):
    """resource over-allocation at early dates"""
    out = []
    for r in RES:
        ev = []
        for i in topo:
            a = A[i]
            if r in a["res"] and a["d"] > 0:
                ev.append((a["ES"], a["EF"], a["res"][r], i))
        pts = sorted({e[0] for e in ev} | {e[1] for e in ev})
        for k in range(len(pts)-1):
            s, e = pts[k], pts[k+1]
            use = [(x[3], x[2]) for x in ev if x[0] <= s and x[1] >= e]
            tot = sum(u for _, u in use)
            if tot > 1.0 + 1e-9:
                out.append((r, s/100, e/100, tot, [i for i, _ in use]))
    return out

if __name__ == "__main__":
    A, topo, T, succ = compute()
    print("T =", T/100)
    for i in topo:
        a = A[i]
        print(i, a["d"]/100, a["ES"]/100, a["EF"]/100, a["LS"]/100, a["LF"]/100, a["float"]/100, "CRIT" if a["crit"] else "")
    print("conflicts:")
    for c in conflicts(A, topo):
        print(c)
    tot = sum(A[i]["cost"] for i in topo)
    print("base cost", round(tot, 2))
