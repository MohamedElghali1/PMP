"""Generate the approved WBS tree and export the WBS diagram set."""
import subprocess
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory
from textwrap import wrap
from xml.etree import ElementTree as ET

from PIL import Image

from model import (
    DELIVERABLE_GROUPS, PROCESS_GROUPS, WBS_ROOT, WORK_PACKAGES,
    groups_in, packages_in,
)


PALETTES = dict(zip(PROCESS_GROUPS, (
    ("#204a70", "#edf3f9"),
    ("#286aa2", "#ecf4fb"),
    ("#386646", "#eef5ee"),
    ("#a54d16", "#fcf2e9"),
    ("#654582", "#f3eef8"),
), strict=True))

WIDTH = 1480
PANEL_TOP = 94
HEADER_HEIGHT = 43
PADDING = 12
COLUMN_GAP = 13
GROUP_GAP = 14
SVG_DPI = 96
PNG_DPI = 384
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"


def label(x, y, content, size, fill="#202d3b", weight=400, anchor="start"):
    return (f'<text x="{x}" y="{y}" font-size="{size}" fill="{fill}" '
            f'font-weight="{weight}" text-anchor="{anchor}">{escape(content)}</text>')


def rect(x, y, width, height, fill, stroke="none", radius=7):
    return (f'<rect x="{x}" y="{y}" width="{width}" height="{height}" rx="{radius}" '
            f'fill="{fill}" stroke="{stroke}" stroke-width="1.1"/>')


def connector(points, color):
    return f'<polyline points="{points}" fill="none" stroke="{color}" stroke-width="1.6"/>'


def node(code, name, parent, content):
    return "\n".join([
        f'<g data-wbs="{code}" data-parent="{parent}">',
        f'<title>{escape(f"{code} {name}" if code != "0" else name)}</title>',
        *content, "</g>",
    ])


def lines_for(name, width, group=False):
    # Leave room for the code and the indentation before wrapping the label.
    return wrap(name, max(12, int((width - (47 if group else 74)) / 9)),
                break_long_words=False, break_on_hyphens=False)


def group_card(group, process, x, y, width):
    ink, tint = PALETTES[process]
    name = DELIVERABLE_GROUPS[group]
    group_lines = lines_for(name, width, group=True)
    head_height = 17 + 21 * len(group_lines)
    header = [rect(x, y, width, head_height, tint),
              label(x + 10, y + 24, group, 17, ink, 700)]
    header.extend(label(x + 45, y + 24 + i * 21, text, 17, weight=700)
                  for i, text in enumerate(group_lines))
    leaf_nodes = []
    links = []
    row_y = y + head_height + 6
    spine_x = x + 10
    for code in packages_in(group):
        name = WORK_PACKAGES[code].name
        leaf_lines = lines_for(name, width)
        height = 14 + 19 * len(leaf_lines)
        mid_y = row_y + height // 2
        links.append(connector(f"{spine_x},{mid_y} {x+21},{mid_y}", ink))
        content = [rect(x + 21, row_y, width - 21, height, "#ffffff", "#dee5eb", 5),
                   label(x + 29, row_y + 22, code, 15, ink, 600)]
        content.extend(label(x + 77, row_y + 22 + i * 19, text, 16)
                       for i, text in enumerate(leaf_lines))
        leaf_nodes.append(node(code, name, group, content))
        row_y += height + 5
    links.append(connector(f"{spine_x},{y+head_height} {spine_x},{mid_y}", ink))
    return [node(group, DELIVERABLE_GROUPS[group], process, header), *links, *leaf_nodes], row_y


def panel(process, x, y, width, columns):
    ink, _ = PALETTES[process]
    col_width = (width - 2 * PADDING - (len(columns) - 1) * COLUMN_GAP) // len(columns)
    cards = []
    bottoms = []
    for i, column in enumerate(columns):
        col_x = x + PADDING + i * (col_width + COLUMN_GAP)
        next_y = y + HEADER_HEIGHT + PADDING
        for group in column:
            card, bottom = group_card(group, process, col_x, next_y, col_width)
            cards.extend(card)
            next_y = bottom + GROUP_GAP
        bottoms.append(bottom)
    bottom = max(bottoms) + PADDING - 5
    name = PROCESS_GROUPS[process]
    header = [rect(x, y, width, HEADER_HEIGHT, ink),
              label(x + 14, y + 28, f"{process}  {name}", 21, "#ffffff", 700)]
    return [rect(x, y, width, bottom - y, "#fff", "#ccd6df", 9),
            node(process, name, "0", header), *cards], bottom


def whole_tree():
    left_x, left_width = 26, 347
    center_x, center_width = 396, 676
    right_x, right_width = 1095, 359
    middle = WIDTH // 2

    init, init_bottom = panel("1.0", left_x, PANEL_TOP, left_width, [groups_in("1.0")])
    plan_y = init_bottom + 17
    plan, plan_bottom = panel("2.0", left_x, plan_y, left_width, [groups_in("2.0")])
    exec_groups = groups_in("3.0")
    execution, exec_bottom = panel("3.0", center_x, PANEL_TOP, center_width,
                                   [exec_groups[:4], exec_groups[4:]])
    monitoring, monitor_bottom = panel("4.0", right_x, PANEL_TOP, right_width, [groups_in("4.0")])
    close_y = monitor_bottom + 17
    closing, close_bottom = panel("5.0", right_x, close_y, right_width, [groups_in("5.0")])
    height = max(plan_bottom, exec_bottom, close_bottom) + 12

    root = node("0", WBS_ROOT, "", [
        rect(middle - 282, 8, 564, 47, "#edf3f9", "#a4b5c7", 8),
        label(middle, 38, WBS_ROOT, 23, "#1b3652", 700, "middle"),
    ])
    rail_y = 74
    left_rail, right_rail = 12, WIDTH - 12
    left_mid = left_x + left_width // 2
    center_mid = center_x + center_width // 2
    right_mid = right_x + right_width // 2
    root_ink = "#8292a3"
    connectors = [
        connector(f"{middle},55 {middle},{rail_y}", root_ink),
        connector(f"{left_rail},{rail_y} {right_rail},{rail_y}", root_ink),
        connector(f"{left_mid},{rail_y} {left_mid},{PANEL_TOP}", root_ink),
        connector(f"{center_mid},{rail_y} {center_mid},{PANEL_TOP}", root_ink),
        connector(f"{right_mid},{rail_y} {right_mid},{PANEL_TOP}", root_ink),
        connector(f"{left_rail},{rail_y} {left_rail},{plan_y + 21} {left_x},{plan_y + 21}", root_ink),
        connector(f"{right_rail},{rail_y} {right_rail},{close_y + 21} {right_x + right_width},{close_y + 21}", root_ink),
    ]
    return "\n".join([
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{WIDTH}" height="{height}" '
        f'viewBox="0 0 {WIDTH} {height}" role="img" aria-labelledby="wbs-title" '
        'font-family="Segoe UI, Arial, sans-serif">',
        '<title id="wbs-title">Construction Meeting-to-Task System work breakdown structure</title>',
        rect(0, 0, WIDTH, height, "#ffffff", radius=0), *connectors, root,
        *init, *plan, *execution, *monitoring, *closing, "</svg>",
    ])


def export_png(svg, destination):
    root = ET.fromstring(svg)
    scale = PNG_DPI // SVG_DPI
    width = int(root.attrib["width"]) * scale
    height = int(root.attrib["height"]) * scale
    with TemporaryDirectory() as temp:
        work = Path(temp)
        page = work / "wbs.html"
        screenshot = work / "wbs.png"
        page.write_text(
            '<!doctype html><meta charset="utf-8">'
            '<style>body{margin:0;background:white}'
            f'svg{{display:block;width:{width}px;height:{height}px}}</style>'
            + svg,
            encoding="utf-8",
        )
        subprocess.run(
            [EDGE, "--headless=new", "--disable-gpu", "--no-first-run",
             "--no-default-browser-check", "--disable-background-networking",
             "--hide-scrollbars", "--force-device-scale-factor=1",
             f'--user-data-dir={work / "profile"}',
             f"--window-size={width},{height}", f"--screenshot={screenshot}", page.as_uri()],
            check=True, capture_output=True, timeout=60,
        )
        with Image.open(screenshot) as image:
            if image.size != (width, height):
                raise ValueError(f"WBS rasterization returned {image.size}, expected {(width, height)}")
            destination.parent.mkdir(parents=True, exist_ok=True)
            image.convert("RGB").save(destination, dpi=(PNG_DPI, PNG_DPI), optimize=True)


def build_wbs_figure(directory):
    diagrams = directory.parent / "WBS PNG"
    diagrams.mkdir(exist_ok=True)
    tree = diagrams / "Milestone_1_WBS_Tree.svg"
    tree.write_text(whole_tree(), encoding="utf-8")
    for svg in sorted(diagrams.glob("Milestone_1_WBS_*.svg")):
        export_png(svg.read_text(encoding="utf-8"), svg.with_suffix(".png"))
    return f"![Complete CMTS work breakdown structure](../WBS%20PNG/{tree.name})"
