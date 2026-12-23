#!/usr/bin/env python3
"""Render assets/data/bench-pretend.json into the table of benchmarks.html.

Usage: tools/render-bench.py     (run after assets/bench/bench-pretend.py)
The table is static HTML, so the page needs no JavaScript.
"""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
data = json.loads((SITE / "assets/data/bench-pretend.json").read_text())


def t(x):
    return f"{x:.2f}&nbsp;s" if x < 10 else f"{x:.1f}&nbsp;s"


def cp(cpv):
    """category/name without the version, the revision or the binary build number."""
    return re.sub(r"-\d.*$", "", cpv)


def cell(r):
    if not r:
        return '<td class="num">timeout</td>'
    return (f'<td class="num">{t(r["median"])}'
            f'<small> ({r["min"]:.1f}–{r["max"]:.1f})</small></td>')


rows = []
for c in data["cases"]:
    pm, pu = c["portage"], c["portuale"]
    speed = ""
    failed = bool(pm and pu) and pm["rc"] == 0 and pu["rc"] != 0
    if pm and pu and pu["median"] > 0 and not failed:
        speed = f'{pm["median"] / pu["median"]:.1f}×'
    if failed:
        same = (f'<span class="badge no">portuale failed</span> <small>exit code {pu["rc"]}, no merge '
                f'list; Portage lists {len(pm["list"])} entries, so the times do not compare</small>')
    elif pm and pu and pm["rc"] == 0 and not pm["list"] and not pu["list"] and "@world" in c["args"]:
        same = '<span class="badge ok">same list</span> <small>both empty: nothing to merge</small>'
    elif pm and pu and pm["list"] is not None and pu["list"] is not None and (pm["list"] or pu["list"]):
        a, b = {cp(x) for x in pm["list"]}, {cp(x) for x in pu["list"]}
        if c.get("same_order"):
            same = '<span class="badge ok">same list</span>'
        elif c.get("same_set"):
            same = '<span class="badge partial">same set, other order</span>'
        elif a == b:
            same = ('<span class="badge partial">same packages</span> <small>'
                    'other versions or binary builds in some entries</small>')
        else:
            same = (f'<span class="badge na">differs</span> <small>{len(pm["list"])} vs '
                    f'{len(pu["list"])} entries; {len(a - b)} package(s) only in Portage, '
                    f'{len(b - a)} only in portuale</small>')
    elif pm and pu:
        same = f'<small>not compared; exit codes {pm["rc"]} / {pu["rc"]}</small>'
    else:
        same = ""
    rows.append(
        f'<tr><td>{html.escape(c["name"])}<br><code>emerge {html.escape(c["args"])}</code></td>'
        f'{cell(pm)}{cell(pu)}<td class="num">{speed}</td><td>{same}</td></tr>')

table = f"""<div class="table-wrap">
          <table>
            <thead><tr><th>Command</th><th>Portage</th><th>portuale</th><th>Speed-up</th><th>Merge lists</th></tr></thead>
            <tbody>
              {chr(10).join(rows)}
            </tbody>
          </table>
        </div>
        <p class="note">Median of {data["runs"]} runs after one warm-up; the range is in brackets.
          Measured on {data["date"]}: {html.escape(data["portage"].split(" (")[0])} against portuale
          ({html.escape(data["portuale"])}), on a machine with {data["host"]["cpus"]} CPUs and
          {data["host"]["installed_packages"]} installed packages.</p>"""

page = SITE / "benchmarks.html"
s = page.read_text()
a, b = "<!-- bench:start -->", "<!-- bench:end -->"
i, j = s.index(a) + len(a), s.index(b)
page.write_text(s[:i] + "\n        " + table + "\n        " + s[j:])
