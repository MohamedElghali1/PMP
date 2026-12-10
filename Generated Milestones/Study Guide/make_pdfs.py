# Builds the study guide PDF and a PDF of each generated milestone with Edge (headless).
import re, time, subprocess, pathlib, tempfile, markdown
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
GM = pathlib.Path(__file__).resolve().parent.parent
CSS = """
@page { size: A4; margin: 15mm 14mm; }
@page wide { size: A4 landscape; margin: 8mm; }
body{font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:10pt;line-height:1.4;color:#000}
h1{font-size:21pt;color:#000;margin:0 0 6pt}
h2{font-size:14pt;color:#000;border-bottom:2px solid #000;padding-bottom:2pt;margin:18pt 0 6pt;break-after:avoid}
h3{font-size:11pt;color:#000;margin:12pt 0 3pt;break-after:avoid}
table{border-collapse:collapse;width:100%;font-size:8.4pt;margin:4pt 0 8pt}
th{background:#e6e6e6;color:#000;border-bottom:1.5px solid #000;text-align:left;padding:3pt 5pt}
td{border-bottom:1px solid #bbb;padding:2.5pt 5pt;vertical-align:top}
tr{break-inside:avoid}
tr:nth-child(even) td{background:#f5f5f5}
code{font-family:Consolas,monospace;background:#f0f0f0;padding:0 2px}
p{margin:0 0 6pt}ul{margin:0 0 6pt;padding-left:17pt}
p.fig{page:wide;break-before:page;break-after:page;text-align:center;margin:0}
p.fig img{max-width:100%;max-height:185mm}
"""
PROFILE = tempfile.mkdtemp()
def run_edge(out, url):
    out = pathlib.Path(out); out.unlink(missing_ok=True)
    subprocess.run([EDGE, "--headless=old", "--disable-gpu", "--no-pdf-header-footer", f"--user-data-dir={PROFILE}",
                    f"--print-to-pdf={out}", url], check=True, capture_output=True)
    for _ in range(40):
        if out.exists() and out.stat().st_size > 0: return
        time.sleep(0.5)
    raise SystemExit(f"Edge did not write {out}")
def pdf(html, out):
    h = GM / "_tmp.html"; h.write_text(html, encoding="utf8")
    run_edge(out, h.as_uri())
    h.unlink()
run_edge(GM/'Study Guide'/'CMTS_PM_Study_Guide.pdf', (GM/'Study Guide'/'CMTS_PM_Study_Guide.html').as_uri())
for md in sorted(GM.glob("Milestone_*.md")):
    body = markdown.markdown(md.read_text(encoding="utf8"), extensions=["tables", "sane_lists"])
    body = re.sub(r'<p>(<img [^>]*>)</p>', r'<p class="fig">\1</p>', body)
    pdf(f"<!DOCTYPE html><meta charset=utf-8><style>{CSS}</style>{body}", GM / (md.stem + ".pdf"))
    print("built", md.stem)
