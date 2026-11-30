# man/ — Markdown-canonical portuale manpages

Sources are `man/*.md` (hand-edited); `tools/build-manpages.py` emits
`man/*.[15]` (roff) and `site/man/*.html` (themed site pages). `tools/` is
rsync-excluded, so generated files are committed alongside sources.

`build` also regenerates `site/man.html` (landing page: one table row and card
per page, overviews first, then commands, then file formats),
`site/assets/data/man-index.json` (search index in
`docs-index.json` shape), and the `/man*` URLs in `site/sitemap.xml` (other
entries kept, fully re-sorted). The set is derived from the sources every
run: adding a page is adding one `.md` file, never editing a count.

## Subset cheat-sheet

- `# name(1) — title` (or `# name(5)`) first, then the 9 `##` sections in this order:
  NAME, SYNOPSIS, DESCRIPTION, OPTIONS, NOT YET IMPLEMENTED, EXAMPLES,
  DIFFERENCES FROM GENTOO, COMMON OPTIONS, SEE ALSO.
- File-format pages (`(5)`) require only NAME, SYNOPSIS, DESCRIPTION,
  EXAMPLES, SEE ALSO; the other four sections are optional (parsed and
  rendered when present, never required).
- `-s, --long ARG — desc` bullets (option flags only; `—`/`–`/`--` separator).
  Operand bullets (``- `word` — desc``) document positional commands and
  arguments where an applet takes no flags.
- `| Option | Status | Notes |` delta tables (header + `| --- |` line).
- Fenced ` ``` ` blocks, inline `**bold**`, `` `code` ``, `*italic*`,
  `tool(1)` / `file(5)` tokens (→ `TOOL.html` links). Anything else is a `path:line` error.
- `###` subsections (`.SS` in roff, `<h3>` in HTML) are allowed inside any
  section for long pages (one per `equery` module, one per `gemato`
  subcommand); `####` and deeper are rejected.

## man-check contract

`python3 tools/build-manpages.py check` enforces: all 9 sections in order
(5 for file formats); non-empty OPTIONS (bullets) and DIFFERENCES (table
rows) for tool pages, non-empty EXAMPLES (fenced block) for all; and
SYNOPSIS first-line presence with `<applet> --help` when a binary exists
(`sestante` first, then `portuale` with the `portuale-` prefix stripped;
`../portuale/target/release/` or `PATH`; warning-only when absent; skipped
for overviews and file formats): the SYNOPSIS first line must appear
verbatim in the `--help` output.
`--portuale P` (or `$PORTUALE`, default `../portuale`) is read-only.
