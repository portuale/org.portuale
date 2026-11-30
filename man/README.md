# man/ — Markdown-canonical sestante manpages

Sources are `man/*.md` (hand-edited); `tools/build-manpages.py` emits
`man/*.1` (roff) and `site/man/*.html` (themed site pages). `tools/` is
rsync-excluded, so generated files are committed alongside sources.

`build` also regenerates `site/man.html` (landing page: one table row and card
per page, overview first), `site/assets/data/man-index.json` (search index in
`docs-index.json` shape), and the `/man*` URLs in `site/sitemap.xml` (other
entries kept, fully re-sorted). The set is derived from the sources every
run: adding a page is adding one `.md` file, never editing a count.

## Subset cheat-sheet

- `# name(1) — title` first, then the 9 `##` sections in this order:
  NAME, SYNOPSIS, DESCRIPTION, OPTIONS, NOT YET IMPLEMENTED, EXAMPLES,
  DIFFERENCES FROM GENTOO, COMMON OPTIONS, SEE ALSO.
- `-s, --long ARG — desc` bullets (option flags only; `—`/`–`/`--` separator).
- `| Option | Status | Notes |` delta tables (header + `| --- |` line).
- Fenced ` ``` ` blocks, inline `**bold**`, `` `code` ``, `*italic*`,
  `tool(1)` tokens (→ `TOOL.html` links). Anything else is a `path:line` error.
- `###` subsections (`.SS` in roff, `<h3>` in HTML) are allowed inside any
  section for long pages (one per `equery` module, one per `gemato`
  subcommand); `####` and deeper are rejected.

## man-check contract

`python3 tools/build-manpages.py check` enforces: all 9 sections in order;
non-empty OPTIONS (bullets), EXAMPLES (fenced block), DIFFERENCES (table rows);
and SYNOPSIS first-line equality with `sestante <applet> --help` when the
binary exists (`../portuale/target/release/sestante` or `PATH`;
warning-only when absent; skipped for the `sestante(1)` overview).
`--portuale P` (or `$PORTUALE`, default `../portuale`) is read-only.
