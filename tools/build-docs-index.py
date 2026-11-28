#!/usr/bin/env python3
"""Build assets/data/docs-index.json: every h1-h3 heading of the portuale docs,
read from a git ref (default: main) so the anchors match what GitHub shows.

Usage: tools/build-docs-index.py [path/to/portuale] [ref]
"""
import json
import re
import subprocess
import sys
from pathlib import Path

REPO = Path(sys.argv[1] if len(sys.argv) > 1 else "../portuale")
REF = sys.argv[2] if len(sys.argv) > 2 else "main"
OUT = Path(__file__).resolve().parent.parent / "site/assets/data/docs-index.json"
BLOB = "https://github.com/portuale/portuale/blob/main/"


def git(*args):
    return subprocess.run(["git", "-C", str(REPO), *args], check=True,
                          capture_output=True, text=True).stdout


def slug(text, seen):
    """GitHub's heading anchor: lowercase, drop punctuation, spaces to dashes."""
    s = re.sub(r"[^\w\- ]", "", text.strip().lower()).replace(" ", "-")
    n = seen.get(s, 0)
    seen[s] = n + 1
    return s if n == 0 else f"{s}-{n}"


def clean(text):
    text = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", text)  # [label](url) -> label
    return re.sub(r"[*_]{1,2}([^*_]+)[*_]{1,2}", r"\1", text).strip()


files = ["README.md"] + [
    f for f in git("ls-tree", "--name-only", REF, "docs/", "docs/diagrams/").split()
    if f.endswith(".md")
]

docs = []
for path in files:
    body = git("show", f"{REF}:{path}")
    seen, heads, fence, title = {}, [], False, None
    for line in body.splitlines():
        if line.lstrip().startswith(("```", "~~~")):
            fence = not fence
            continue
        m = None if fence else re.match(r"^(#{1,6})\s+(.*?)\s*#*\s*$", line)
        if not m:
            continue
        level, raw = len(m.group(1)), m.group(2)
        text = clean(raw)
        anchor = slug(re.sub(r"`", "", text), seen)
        if level == 1 and title is None:
            title = text.replace("`", "")
        if level <= 3:
            heads.append([level, text.replace("`", ""), anchor])
    docs.append({"path": path, "url": BLOB + path,
                 "title": title or Path(path).stem, "h": heads})

OUT.write_text(json.dumps({"ref": REF, "commit": git("rev-parse", "--short", REF).strip(),
                           "docs": docs}, ensure_ascii=False, separators=(",", ":")))
print(f"{OUT}: {len(docs)} docs, {sum(len(d['h']) for d in docs)} headings, "
      f"{OUT.stat().st_size // 1024} KiB")
