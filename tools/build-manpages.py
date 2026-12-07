#!/usr/bin/env python3
"""Markdown-canonical sestante manpages: one subset Markdown AST, two emitters.

Usage: tools/build-manpages.py [build|check] [--portuale P] [--out DIR] [files...]

With no files, all man/*.md are used ("_"-prefixed drafts and README.md
are skipped). build also writes man.html, assets/data/man-index.json and
the man URLs in sitemap.xml (to --out DIR instead, sitemap skipped, when
--out is given). See man/README.md for the authoring subset and the check
contract.
"""

import html
import json
import os
import re
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"

# The nine required sections, in order. No page counts are asserted here:
# every rule below is per-file (missing-section checks never count files).
SECTIONS = (
    "NAME",
    "SYNOPSIS",
    "DESCRIPTION",
    "OPTIONS",
    "NOT YET IMPLEMENTED",
    "EXAMPLES",
    "DIFFERENCES FROM GENTOO",
    "COMMON OPTIONS",
    "SEE ALSO",
)

# Required sections for file-format (section 5) pages. The tool-centric
# sections (OPTIONS, NOT YET IMPLEMENTED, DIFFERENCES, COMMON OPTIONS)
# are optional there: parsed and rendered when present, never required.
SECTIONS_5 = (
    "NAME",
    "SYNOPSIS",
    "DESCRIPTION",
    "EXAMPLES",
    "SEE ALSO",
)


def _required(doc_section):
    return SECTIONS if doc_section == "1" else SECTIONS_5

TITLE_RE = re.compile(r"^#\s+([A-Za-z0-9][\w+.\-]*)\((\d)\)\s+[-\u2013\u2014]\s*(.+?)\s*$")
SECTION_RE = re.compile(r"^##\s+(.*?)\s*$")
SUB_RE = re.compile(r"^###\s+(.*?)\s*$")
FENCE_RE = re.compile(r"^```(.*)$")
OPT_SEP_RE = re.compile(r"\s+(\u2014|\u2013|--)\s+")
OPT_FLAG_RE = re.compile(r"(?<![\w-])-{1,2}[A-Za-z]")
TABLE_SEP_RE = re.compile(r"^\|[\s:\-|]+\|\s*$")
TABLE_HEADER = ["option", "status", "notes"]
TOOL_RE = re.compile(r"\b([A-Za-z0-9][\w+.\-]*)\(([15])\)")
INLINE_RE = re.compile(r"(\*\*.+?\*\*|`[^`\n]+`|\*[^*\n]+?\*)")
# Block-level constructs outside the subset (a paragraph line matching one
# of these is a build error, reported as path:line).
BAD_BLOCK_RES = (
    re.compile(r"^#{1,6}\s"),  # stray heading (checked separately for ##)
    re.compile(r"^>\s?"),  # blockquote
    re.compile(r"^[*+]\s"),  # non-option bullet
    re.compile(r"^\d+[.)]\s"),  # ordered list
    re.compile(r"^~~~"),  # tilde fence
    re.compile(r"^(=+|-{3,})\s*$"),  # setext underline
)


class ManError(Exception):
    """A path:line build error. Raised for any subset violation."""

    def __init__(self, path, line, msg):
        super().__init__(f"{path}:{line}: {msg}")
        self.path = path
        self.line = line
        self.msg = msg


def _lines(path):
    return Path(path).read_text(encoding="utf-8-sig").splitlines()


def _parse_opt(line, path, lineno):
    body = line[1:].strip()
    m = OPT_SEP_RE.search(body)
    if not m:
        raise ManError(path, lineno, "not an option bullet (want `-s, --long ARG \u2014 desc`)")
    head = body[: m.start()].strip()
    if OPT_FLAG_RE.search(head):
        return head, body[m.end():].strip()
    # Operand bullet: `- `word` — desc` for positional commands/arguments.
    if re.fullmatch(r"`[^`\n]+`", head):
        return head, body[m.end():].strip()
    raise ManError(path, lineno, "not an option bullet (want `-s, --long ARG \u2014 desc`)")


def _parse_table_block(lines, start, path):
    """Parse consecutive `|` lines; returns (header, rows, next_index)."""
    raw = []
    i = start
    while i < len(lines) and lines[i].lstrip().startswith("|"):
        raw.append((i, lines[i].strip()))
        i += 1

    def cells(s):
        return [c.strip() for c in s.strip().strip("|").split("|")]

    header = cells(raw[0][1])
    if [c.lower() for c in header] != TABLE_HEADER:
        raise ManError(path, raw[0][0] + 1, "delta tables need `| Opt | Status | Notes |` header")
    if len(raw) < 2 or not TABLE_SEP_RE.match(raw[1][1]):
        raise ManError(path, raw[0][0] + 1, "delta table needs a `| --- | --- | --- |` line")
    rows = []
    for lineno0, text in raw[1:]:
        if TABLE_SEP_RE.match(text):
            continue
        row = cells(text)
        if len(row) != len(header):
            raise ManError(path, lineno0 + 1, f"table row has {len(row)} cells, want {len(header)}")
        rows.append(row)
    return header, rows, i


def parse_md(path):
    """Parse a subset Markdown page into a Doc dict.

    Doc = {"name", "section", "title", "sections": [(heading, blocks)]}.
    Blocks are ("para", text), ("opts", [(head, desc)]), ("sub", text),
    ("fence", (info, text)) or ("table", (header, rows)) — "sub" is a
    `###` subsection (`.SS` in roff, `<h3>` in HTML) for long pages
    like `equery` (one per module) and `gemato` (one per subcommand).
    `####` and deeper are rejected.
    """
    lines = _lines(path)
    n = len(lines)
    i = 0
    while i < n and not lines[i].strip():
        i += 1
    if i >= n:
        raise ManError(path, 1, "empty file: want `# name(1) \u2014 title` first")
    m = TITLE_RE.match(lines[i].strip())
    if not m:
        raise ManError(path, i + 1, "first line must be `# name(1) \u2014 title`")
    doc = {"name": m.group(1), "section": m.group(2), "title": m.group(3), "sections": [],
           "src": Path(path).name}
    i += 1

    cur = None  # [heading, blocks]
    order = -1
    paras, opts = [], []

    def flush():
        if paras:
            cur[1].append(("para", " ".join(paras)))
            paras.clear()
        if opts:
            cur[1].append(("opts", list(opts)))
            opts.clear()

    while i < n:
        raw, lineno = lines[i], i + 1
        s = raw.strip()
        if not s:
            flush()
            i += 1
            continue
        sm = SECTION_RE.match(s)
        if sm:
            flush()
            heading = sm.group(1)
            if heading not in SECTIONS:
                raise ManError(path, lineno, f"unknown section `## {heading}`")
            if SECTIONS.index(heading) <= order:
                raise ManError(path, lineno, f"section `## {heading}` out of order or repeated")
            order = SECTIONS.index(heading)
            cur = [heading, []]
            doc["sections"].append(cur)
            i += 1
            continue
        if cur is None:
            raise ManError(path, lineno, "content before the first `## NAME` section")
        fm = FENCE_RE.match(s)
        if fm:
            flush()
            j = i + 1
            while j < n and not lines[j].strip().startswith("```"):
                j += 1
            if j >= n:
                raise ManError(path, lineno, "fenced block never closed with ```")
            cur[1].append(("fence", (fm.group(1).strip(), "\n".join(lines[i + 1: j]))))
            i = j + 1
            continue
        if s.startswith("|"):
            flush()
            _header, rows, i = _parse_table_block(lines, i, path)
            cur[1].append(("table", (_header, rows)))
            continue
        if s.startswith("-") and (s == "-" or s[1] in " \t"):
            flush()
            opts.append(_parse_opt(s, path, lineno))
            i += 1
            continue
        if s.startswith("###"):
            if s.startswith("####") or not SUB_RE.match(s):
                raise ManError(path, lineno, "only `###` subsections are supported (no `####`)")
            flush()
            cur[1].append(("sub", SUB_RE.match(s).group(1)))
            i += 1
            continue
        if s.startswith("#") or any(r.match(s) for r in BAD_BLOCK_RES):
            raise ManError(path, lineno, f"unknown construct (not in the man subset): {s[:40]}")
        paras.append(s)
        i += 1
    flush()
    have = [h for h, _ in doc["sections"]]
    for want in _required(doc["section"]):
        if want not in have:
            raise ManError(path, n, f"missing section `## {want}`")
    return doc


# --- inline formatting -----------------------------------------------------


def _split_inline(s):
    parts, pos = [], 0
    for m in INLINE_RE.finditer(s):
        if m.start() > pos:
            parts.append(("t", s[pos: m.start()]))
        tok = m.group(0)
        if tok.startswith("**"):
            parts.append(("b", tok[2:-2]))
        elif tok.startswith("`"):
            parts.append(("c", tok[1:-1]))
        else:
            parts.append(("i", tok[1:-1]))
        pos = m.end()
    if pos < len(s):
        parts.append(("t", s[pos:]))
    return parts


def _roff_esc(s):
    return s.replace("\\", "\\\\").replace("-", "\\-")


def inline_roff(s):
    """Inline subset to roff: \\fB/\\fI/\\f(CR, tool(1) bolded, \\- escaped."""
    out = []
    for kind, text in _split_inline(s):
        if kind == "b":
            out.append("\\fB" + _roff_esc(text) + "\\fR")
        elif kind == "i":
            out.append("\\fI" + _roff_esc(text) + "\\fR")
        elif kind == "c":
            out.append("\\f(CR" + _roff_esc(text) + "\\fR")
        else:
            pos, buf = 0, ""
            for m in TOOL_RE.finditer(text):
                buf += _roff_esc(text[pos: m.start()])
                buf += "\\fB" + _roff_esc(m.group(1)) + "\\fR(" + m.group(2) + ")"
                pos = m.end()
            out.append(buf + _roff_esc(text[pos:]))
    return "".join(out)


def inline_html(s, link_tools=True):
    """Inline subset to HTML: strong/em/code, tool(1)/(5) linked to TOOL.html."""
    out = []
    for kind, text in _split_inline(s):
        if kind == "b":
            out.append("<strong>" + html.escape(text) + "</strong>")
        elif kind == "i":
            out.append("<em>" + html.escape(text) + "</em>")
        elif kind == "c":
            out.append("<code>" + html.escape(text) + "</code>")
        else:
            esc = html.escape(text)
            if link_tools:
                esc = TOOL_RE.sub(_tool_link, esc)
            out.append(esc)
    return "".join(out)


def _tool_link(m):
    name, sec = m.group(1), m.group(2)
    href = f"{name}.html" if sec == "1" else f"{name}.{sec}.html"
    return f'<a href="{href}">{name}({sec})</a>'


# --- roff emit -------------------------------------------------------------


def _roff_text_lines(s):
    # A generated text line starting with . or ' would parse as a request.
    return [("\\&" + s) if s[:1] in (".", "'") else s]


def _utc_date():
    stamp = os.environ.get("SOURCE_DATE_EPOCH")
    if stamp and stamp.isdigit():
        return datetime.fromtimestamp(int(stamp), timezone.utc).strftime("%Y-%m-%d")
    return datetime.now(timezone.utc).strftime("%Y-%m-%d")


def _portuale_dir(portuale=None):
    if portuale:
        return Path(portuale)
    env = os.environ.get("PORTUALE")
    if env:
        return Path(env)
    return ROOT.parent / "portuale"


def _version(portuale_dir):
    override = os.environ.get("PORTUALE_VERSION")
    if override:
        return override
    try:
        out = subprocess.run(
            ["git", "-C", str(portuale_dir), "describe", "--tags", "--always"],
            capture_output=True, text=True, timeout=30, check=True,
        ).stdout.strip()
        if out:
            return out
    except (subprocess.SubprocessError, OSError):
        pass
    vf = Path(portuale_dir) / "VERSION"
    if vf.is_file():
        return vf.read_text(encoding="utf-8").strip()
    return "unknown"


def emit_roff(doc, date=None, version=None):
    """Render a Doc to man(7) source using only .TH/.SH/.TP/.IP/.LP/.RS/.RE/.nf/.fi."""
    date = date or _utc_date()
    version = version if version is not None else _version(_portuale_dir())
    name, sec = doc["name"], doc["section"]
    out = [f'.TH {name.upper()} {sec} "{date}" "Portuale {version}" "User Commands"']
    for heading, blocks in doc["sections"]:
        out.append(f".SH {heading}")
        first = True
        for kind, payload in blocks:
            if kind == "para":
                if not first:
                    out.append(".LP")
                out.extend(_roff_text_lines(inline_roff(payload)))
            elif kind == "sub":
                out.append(f".SS {inline_roff(payload)}")
            elif kind == "opts":
                for head, desc in payload:
                    out.append(".TP")
                    out.extend(_roff_text_lines(inline_roff(head)))
                    out.extend(_roff_text_lines(inline_roff(desc)))
            elif kind == "fence":
                _info, text = payload
                out.extend((".RS", ".nf"))
                for ln in text.split("\n"):
                    esc = _roff_esc(ln)
                    out.append(("\\&" + esc) if esc[:1] in (".", "'") else esc)
                out.extend((".fi", ".RE"))
            elif kind == "table":
                _header, rows = payload
                for row in rows:
                    opt, status = inline_roff(row[0]), inline_roff(row[1])
                    out.append('.IP "\\(bu" 4')
                    out.extend(_roff_text_lines(f"{opt} \\(em {status}"))
                    out.append(".RS")
                    out.extend(_roff_text_lines(inline_roff(row[2])))
                    out.append(".RE")
            first = False
    # Replace the SEE ALSO body with a .BR citation line when it names tools.
    return _with_see_also_br(doc, out)


def _with_see_also_br(doc, out):
    for heading, blocks in doc["sections"]:
        if heading != "SEE ALSO":
            continue
        tools = []
        for kind, payload in blocks:
            if kind == "para":
                for m in TOOL_RE.finditer(payload):
                    if (m.group(1), m.group(2)) not in tools:
                        tools.append((m.group(1), m.group(2)))
        if not tools:
            return "\n".join(out) + "\n"
        br = ".BR " + " ".join(
            f'{t} "({s}){", " if j < len(tools) - 1 else ""}"' for j, (t, s) in enumerate(tools)
        )
        start = out.index(".SH SEE ALSO")
        return "\n".join(out[: start + 1] + [br]) + "\n"
    return "\n".join(out) + "\n"


# --- HTML emit -------------------------------------------------------------

DEFAULT_NAV = (
    '<li><a href="/">Home</a></li>\n'
    '            <li><a href="/compare.html">vs Portage</a></li>\n'
    '            <li><a href="/benchmarks.html">Benchmarks</a></li>\n'
    '            <li><a href="/architecture.html">How it works</a></li>\n'
    '            <li><a href="/docs.html">Docs</a></li>\n'
    '            <li><a href="/man.html" aria-current="page">Man pages</a></li>\n'
    '            <li><a href="/ponte.html">ponte</a></li>\n'
    '            <li><a href="https://github.com/portuale/portuale">GitHub</a></li>'
)


def _slug(s):
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", s.lower())).strip("-")


def emit_html(doc, nav=DEFAULT_NAV):
    """Render a Doc to a themed site page (site header/nav/footer + <main>)."""
    name, sec = doc["name"], doc["section"]
    title = f"{name}({sec}) \u2014 {doc['title']}"
    body = [f"<h1>{html.escape(name)}({html.escape(sec)}) \u2014 {inline_html(doc['title'])}</h1>"]
    for heading, blocks in doc["sections"]:
        body.append(f'<h2 id="{_slug(heading)}">{html.escape(heading)}</h2>')
        for kind, payload in blocks:
            if kind == "para":
                body.append(f"<p>{inline_html(payload)}</p>")
            elif kind == "sub":
                body.append(f'<h3 id="{_slug(payload)}">{inline_html(payload)}</h3>')
            elif kind == "opts":
                items = "".join(
                    f"<dt>{inline_html(h)}</dt><dd>{inline_html(d)}</dd>" for h, d in payload
                )
                body.append(f'<dl class="man-opts">{items}</dl>')
            elif kind == "fence":
                _info, text = payload
                body.append(f"<pre><code>{html.escape(text)}</code></pre>")
            elif kind == "table":
                header, rows = payload
                th = "".join(f"<th>{html.escape(c)}</th>" for c in header)
                tr = "".join(
                    "<tr>" + "".join(f"<td>{inline_html(c)}</td>" for c in r) + "</tr>"
                    for r in rows
                )
                body.append(
                    '<div class="table-wrap"><table><thead><tr>'
                    + th + "</tr></thead><tbody>" + tr + "</tbody></table></div>"
                )
    main = (
        f'<main id="main" data-man-search data-man-name="{html.escape(name)}">\n'
        "    <div class=\"container\">\n"
        f'      <p class="man-generated">Generated from <code>man/{html.escape(doc["src"])}</code>. '
        '<a href="/man.html">All man pages</a>.</p>\n'
        f"      {chr(10).join(body)}\n"
        "    </div>\n"
        "  </main>"
    )
    return _shell(title, f"Manual page for {name} ({sec}): {doc['title']}",
                  f"https://portuale.org/man/{name}.html", main, nav=nav)


def _shell(title_text, meta_desc, canonical, main_html, nav=DEFAULT_NAV):
    """Shared site chrome: <head>, header/nav, a caller <main> block, footer."""
    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>{html.escape(title_text)} \u00b7 portuale</title>
  <meta name="description" content="{html.escape(meta_desc)}">
  <link rel="canonical" href="{html.escape(canonical)}">
  <link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/assets/css/style.css">
  <script>try{{var t=localStorage.getItem("portuale-theme");if(t)document.documentElement.dataset.theme=t}}catch(e){{}}</script>
  <script src="/assets/js/site.js" defer></script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>

  <header class="site-header">
    <div class="container">
      <a class="brand" href="/"><img src="/assets/img/logo.svg" alt="" width="40" height="40">portuale</a>
      <div class="header-tools">
        <nav class="site-nav" aria-label="Main">
          <ul>
            {nav}
          </ul>
        </nav>
        <button class="theme-toggle" type="button" data-theme-toggle hidden></button>
      </div>
    </div>
  </header>

  {main_html}

  <footer class="site-footer">
    <div class="container">
      <p>portuale \u00b7 MIT License \u00b7 \u00a9 2026 Francesco Riosa</p>
      <p><a href="https://github.com/portuale/portuale">Source</a> · <a href="/docs.html">Docs</a> · <a href="https://wiki.gentoo.org/wiki/Project:Portage">Gentoo Portage</a></p>
    </div>
  </footer>
</body>
</html>
"""


def _html_name(doc):
    """Site file for a page: <name>.html, or <name>.<section>.html outside section 1."""
    return f"{doc['name']}.html" if doc["section"] == "1" else f"{doc['name']}.{doc['section']}.html"


def _ordered(docs):
    """Overviews first, then section 1 alphabetically, then section 5. Derived, never counted."""
    return sorted(
        docs,
        key=lambda d: (
            0 if d["name"] == "sestante" else 1 if d["name"] == "portuale" else 2,
            d["section"],
            d["name"],
        ),
    )


def emit_man_index(docs):
    """Render the man.html landing page: hero, one table row and card per page."""
    cmds = [d for d in _ordered(docs) if d["section"] == "1"]
    fmts = [d for d in _ordered(docs) if d["section"] != "1"]

    def rows(ds):
        return "".join(
            f'<tr><td><a href="/man/{_html_name(d)}">'
            f'{html.escape(d["name"])}({html.escape(d["section"])})</a></td>'
            f"<td>{inline_html(d['title'])}</td></tr>"
            for d in ds
        )

    def cards(ds):
        return "".join(
            f'<div class="card"><h3><a href="/man/{_html_name(d)}">'
            f'{html.escape(d["name"])}({html.escape(d["section"])})</a></h3>'
            f"<p>{inline_html(d['title'])}</p></div>"
            for d in ds
        )

    groups = """<h2>Commands</h2>
        <div class="table-wrap"><table><thead><tr><th>Page</th><th>Description</th></tr></thead>
        <tbody>""" + rows(cmds) + """</tbody></table></div>
        <div class="grid grid-3">""" + cards(cmds) + """</div>"""
    if fmts:
        groups += """<h2>File formats</h2>
        <div class="table-wrap"><table><thead><tr><th>Page</th><th>Description</th></tr></thead>
        <tbody>""" + rows(fmts) + """</tbody></table></div>
        <div class="grid grid-3">""" + cards(fmts) + """</div>"""
    main = """<main id="main" data-man-search data-man-name="index">
    <section class="hero">
      <div class="container" style="display:block">
        <span class="eyebrow">Reference</span>
        <h1>Man pages</h1>
        <p class="lead">Manual pages for <code>portuale</code> and
          <code>sestante</code>, the two multicall binaries, plus the file
          formats portuale reads. Every tool page documents each option,
          shows runnable examples, and lists the differences from the
          Gentoo original.</p>
      </div>
    </section>

    <section>
      <div class="container">
        """ + groups + """
      </div>
    </section>
  </main>"""
    return _shell("Man pages", "Manual pages for the portuale and sestante multicall binaries.",
                  "https://portuale.org/man.html", main)


def man_index_json(docs):
    """Search index mirroring docs-index.json: ref/commit plus per-page headings."""
    try:
        commit = subprocess.run(
            ["git", "-C", str(ROOT), "rev-parse", "--short", "HEAD"],
            capture_output=True, text=True, timeout=30, check=True,
        ).stdout.strip() or "unknown"
    except (subprocess.SubprocessError, OSError):
        commit = "unknown"
    return {
        "ref": "main",
        "commit": commit,
        "docs": [
            {
                "path": f"man/{d['src']}",
                "url": f"/man/{_html_name(d)}",
                "title": f"{d['name']}({d['section']}) \u2014 {d['title']}",
                "h": [
                    [lvl, t, _slug(t)]
                    for h, _blocks in d["sections"]
                    for lvl, t in [(2, h)] + [(3, p) for k, p in _blocks if k == "sub"]
                ],
            }
            for d in _ordered(docs)
        ],
    }


def _sync_sitemap(root, docs):
    """Add man.html + one URL per page to sitemap.xml, keeping other entries."""
    sp = Path(root) / "sitemap.xml"
    if not sp.is_file():
        print(f"{sp}: warning: no sitemap.xml; man URLs not registered",
              file=sys.stderr)
        return
    locs = re.findall(r"<loc>([^<]*)</loc>", sp.read_text(encoding="utf-8"))
    m = re.match(r"(https?://[^/]+)", locs[0]) if locs else None
    if not m:
        print(f"{sp}: warning: no usable <loc>; sitemap left alone",
              file=sys.stderr)
        return
    origin = m.group(1)
    keep = [l for l in locs
            if not re.match(re.escape(origin) + r"/man(\.html|/)", l)]
    man = [f"{origin}/man.html"] + [f"{origin}/man/{_html_name(d)}" for d in docs]
    final = sorted(set(keep) | set(man))
    sp.write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{l}</loc></url>\n" for l in final)
        + "</urlset>\n",
        encoding="utf-8",
    )


# --- build + check ---------------------------------------------------------


def _default_sources():
    mandir = ROOT / "man"
    if not mandir.is_dir():
        raise ManError(str(mandir), 0, "no man/ sources")
    return sorted(p for p in mandir.glob("*.md")
                  if not p.name.startswith(("_", ".")) and p.name != "README.md")


def build_all(portuale=None, out=None, files=None):
    """Build roff + HTML for every source, plus man.html/man-index/sitemap.

    Returns the page count. With --out DIR the index files land in DIR and
    the repo sitemap is left alone; otherwise man.html, man-index.json and
    sitemap.xml are written to their site/ locations. Roff stays in man/,
    HTML goes to site/man/.
    """
    pdir = _portuale_dir(portuale)
    date, version = _utc_date(), _version(pdir)
    srcs = [Path(f) for f in files] if files else _default_sources()
    if files:
        missing = [str(s) for s in srcs if not s.is_file()]
        if missing:
            raise ManError(missing[0], 0, "no such file")
    docs = []
    for src in srcs:
        doc = parse_md(str(src))
        docs.append(doc)
        dest = Path(out) if out else src.parent
        dest.mkdir(parents=True, exist_ok=True)
        (dest / f"{doc['name']}.{doc['section']}").write_text(
            emit_roff(doc, date=date, version=version), encoding="utf-8")
        htmldest = Path(out) if out else SITE / "man"
        htmldest.mkdir(parents=True, exist_ok=True)
        (htmldest / _html_name(doc)).write_text(
            emit_html(doc), encoding="utf-8")
    print(f"build: {len(srcs)} page(s) -> {out if out else 'man/ roff + site/ html'}")
    base = Path(out) if out else SITE
    (base / "man.html").write_text(emit_man_index(docs), encoding="utf-8")
    idx = base / "assets" / "data" / "man-index.json"
    if out:
        idx = base / "man-index.json"
    else:
        idx.parent.mkdir(parents=True, exist_ok=True)
    idx.write_text(json.dumps(man_index_json(docs), ensure_ascii=False,
                          separators=(",", ":")), encoding="utf-8")
    if out is None:
        _sync_sitemap(SITE, docs)
    return len(srcs)


def _find_binary(pdir, name):
    cand = Path(pdir) / "target" / "release" / name
    if cand.is_file() and os.access(cand, os.X_OK):
        return str(cand)
    which = shutil.which(name)
    if which:
        return which
    return None


def _find_binaries(pdir):
    return {"sestante": _find_binary(pdir, "sestante"),
            "portuale": _find_binary(pdir, "portuale")}


def _drift_candidates(doc, binaries):
    """(binary, argv) pairs whose --help first line the SYNOPSIS must match.

    File formats (section 5) and the sestante overview have no --help
    usage line to compare against. Tool pages try the sestante binary
    first, then the portuale binary (`portuale-vdb` maps to applet
    `vdb`); the first one that runs wins.
    """
    if doc["section"] != "1" or doc["name"] in ("sestante", "portuale"):
        return
    if binaries.get("sestante"):
        yield binaries["sestante"], [doc["name"]]
    applet = doc["name"]
    if applet.startswith("portuale-"):
        applet = applet[len("portuale-"):]
    if binaries.get("portuale"):
        yield binaries["portuale"], [applet]


def _synopsis_first(doc):
    for heading, blocks in doc["sections"]:
        if heading == "SYNOPSIS":
            for kind, payload in blocks:
                if kind == "fence":
                    text = payload[1].strip().splitlines()
                    return text[0].strip() if text else ""
    return ""


def _check_one(path, binaries):
    doc = parse_md(path)
    errors = 0

    def fail(msg):
        print(f"{path}: {msg}", file=sys.stderr)

    def section(name):
        for h, blocks in doc["sections"]:
            if h == name:
                return blocks
        return []

    if doc["section"] == "1" and not any(k == "opts" and v for k, v in section("OPTIONS")):
        fail("OPTIONS has no option bullets")
        errors += 1
    if not any(k == "fence" for k, v in section("EXAMPLES")):
        fail("EXAMPLES has no fenced block")
        errors += 1
    if doc["section"] == "1" and sum(len(v[1]) for k, v in section("DIFFERENCES FROM GENTOO") if k == "table") < 1:
        fail("DIFFERENCES FROM GENTOO has no table rows")
        errors += 1
    if doc["name"] != "sestante" and _synopsis_first(doc):
        cands = list(_drift_candidates(doc, binaries))
        if not cands:
            pass  # file formats and overviews: nothing to compare against
        else:
            want = _synopsis_first(doc)
            checked, matched = [], False
            for binary, argv in cands:
                checked.append(f"{Path(binary).name} {' '.join(argv)}")
                try:
                    proc = subprocess.run([binary, *argv, "--help"], capture_output=True,
                                          text=True, timeout=30)
                    got = next((ln.strip() for ln in proc.stdout.splitlines() if ln.strip()), "")
                except (subprocess.SubprocessError, OSError) as e:
                    print(f"{path}: warning: cannot run {binary}: {e}", file=sys.stderr)
                    continue
                if proc.returncode != 0 or not got:
                    continue
                matched = True
                if got != want and want not in proc.stdout:
                    fail(f"SYNOPSIS drift: page has {want!r}, "
                         f"`{' '.join(argv)} --help` has {got!r}")
                    errors += 1
                break
            if not matched:
                print(f"{path}: warning: {', '.join(checked)} failed; "
                      f"SYNOPSIS drift not checked", file=sys.stderr)
    return errors


def check_all(portuale=None, files=None):
    """Lint every source. Returns the error count (0 passes)."""
    pdir = _portuale_dir(portuale)
    srcs = [str(s) for s in ([Path(f) for f in files] if files else _default_sources())]
    binaries = _find_binaries(pdir)
    errors = 0
    for src in srcs:
        try:
            errors += _check_one(src, binaries)
        except ManError as e:
            print(e, file=sys.stderr)
            errors += 1
    print(f"check: {len(srcs)} file(s), {errors} error(s)")
    return errors


def main(argv):
    mode, portuale, out, files = "build", None, None, []
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in ("-h", "--help"):
            print(__doc__.strip())
            print("\nSections (in order): " + ", ".join(SECTIONS))
            print("Sections for file formats: " + ", ".join(SECTIONS_5))
            return 0
        if a in ("build", "check"):
            mode = a
        elif a in ("--portuale", "-p"):
            i += 1
            portuale = argv[i] if i < len(argv) else None
            if portuale is None:
                print("error: --portuale needs a path", file=sys.stderr)
                return 2
        elif a.startswith("--portuale="):
            portuale = a.split("=", 1)[1]
        elif a in ("--out", "-o"):
            i += 1
            out = argv[i] if i < len(argv) else None
            if out is None:
                print("error: --out needs a directory", file=sys.stderr)
                return 2
        elif a.startswith("--out="):
            out = a.split("=", 1)[1]
        elif a.startswith("-"):
            print(f"error: unknown flag {a}", file=sys.stderr)
            return 2
        else:
            files.append(a)
        i += 1
    try:
        if mode == "build":
            build_all(portuale=portuale, out=out, files=files or None)
            return 0
        return 0 if check_all(portuale=portuale, files=files or None) == 0 else 1
    except ManError as e:
        print(e, file=sys.stderr)
        return 1
    except BrokenPipeError:
        return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
