# Builds the study guide PDF and a PDF of each generated milestone with Edge (headless).
import argparse
import re
import subprocess
from pathlib import Path
from tempfile import NamedTemporaryFile, TemporaryDirectory

import markdown

EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
GM = Path(__file__).resolve().parent.parent
CSS = """
@page { size: A4; margin: 15mm 14mm; }
@page wide { size: A4 landscape; margin: 8mm; }
@page wbs { size: A3 landscape; margin: 10mm 12mm; }
body{font-family:"Segoe UI",Calibri,Arial,sans-serif;font-size:10pt;line-height:1.4;color:#000}
h1{font-size:21pt;color:#000;margin:0 0 6pt}
h2{font-size:14pt;color:#000;border-bottom:2px solid #000;padding-bottom:2pt;margin:18pt 0 6pt;break-after:avoid}
h3{font-size:11pt;color:#000;margin:12pt 0 3pt;break-after:avoid}
table{border-collapse:collapse;width:100%;font-size:8.4pt;margin:4pt 0 8pt}
th{background:#fff;color:#000;border-bottom:1.5px solid #000;border-top:1.5px solid #000;text-align:left;padding:3pt 5pt}
td{border-bottom:0.5px solid #000;padding:2.5pt 5pt;vertical-align:top}
tr{break-inside:avoid}
code{font-family:Consolas,monospace;padding:0 2px}
p{margin:0 0 6pt}ul{margin:0 0 6pt;padding-left:17pt}
p.fig{page:wide;break-before:page;break-after:page;text-align:center;margin:0}
p.fig img{max-width:100%;max-height:185mm}
.wbs-plate{page:wbs;break-before:page;break-after:page;break-inside:avoid}
.wbs-plate h2{font-size:16pt;margin:0 0 4mm;border-bottom:1px solid #cbd5e1}
.wbs-plate img{display:block;width:100%;height:auto;max-height:263mm;object-fit:contain}
.m1-deliverables{break-inside:avoid}
table.dictionary{table-layout:fixed;line-height:1.32}
.dictionary th:nth-child(1){width:16%}
.dictionary th:nth-child(2){width:23%}
.dictionary th:nth-child(3){width:11%}
.dictionary th:nth-child(4){width:25%}
.dictionary th:nth-child(5){width:25%}
.dictionary td,.dictionary th{vertical-align:top;overflow-wrap:anywhere;padding-top:2px;padding-bottom:2px}
"""


def print_pdf(out, source, profile):
    candidate = out.with_name(out.stem + ".tmp.pdf")
    try:
        subprocess.run(
            [EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
             "--no-default-browser-check", "--disable-background-networking",
             "--no-pdf-header-footer", f"--user-data-dir={profile}",
             f"--print-to-pdf={candidate}", source.as_uri()],
            check=True, capture_output=True, timeout=60,
        )
        if not candidate.exists() or candidate.stat().st_size == 0:
            raise RuntimeError(f"Edge did not write {candidate}")
        candidate.replace(out)
    finally:
        candidate.unlink(missing_ok=True)


def milestone_body(md):
    body = markdown.markdown(md.read_text(encoding="utf8"), extensions=["tables", "sane_lists"])
    if md.name.startswith("Milestone_1_"):
        body, plates = re.subn(
            r'(<h2>4\. Work Breakdown Structure \(WBS\)</h2>)\s*'
            r'<p>(<img [^>]*src="\.\./WBS%20PNG/Milestone_1_WBS_Tree\.svg"[^>]*>)</p>',
            r'<section class="wbs-plate">\1\2</section>', body,
        )
        if plates != 1:
            raise ValueError("Milestone 1 must start Section 4 with exactly one complete WBS figure")
        body = re.sub(
            r'(<h2>5\. Project deliverables</h2>\s*<p>.*?</p>\s*<table>.*?</table>)',
            r'<section class="m1-deliverables">\1</section>', body, flags=re.S,
        )
    body = re.sub(r'<p>(<img [^>]*>)</p>', r'<p class="fig">\1</p>', body)
    return re.sub(r'<table>(\s*<thead>\s*<tr>\s*<th>Work package</th>)',
                  r'<table class="dictionary">\1', body)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--milestone", choices=("1", "2", "3"),
                        help="render one milestone without rebuilding the other PDFs")
    selected = parser.parse_args().milestone
    with TemporaryDirectory() as profile:
        if selected is None:
            guide = GM / "Study Guide" / "CMTS_PM_Study_Guide.html"
            print_pdf(guide.with_suffix(".pdf"), guide, profile)
        pattern = f"Milestone_{selected}_*.md" if selected else "Milestone_*.md"
        for md in sorted(GM.glob(pattern)):
            body = milestone_body(md)
            with NamedTemporaryFile(dir=GM, suffix=".html", mode="w", encoding="utf8", delete=False) as file:
                file.write(f"<!DOCTYPE html><meta charset=utf-8><style>{CSS}</style>{body}")
            html = Path(file.name)
            try:
                print_pdf(md.with_suffix(".pdf"), html, profile)
            finally:
                html.unlink()
            print("built", md.stem)


if __name__ == "__main__":
    main()
