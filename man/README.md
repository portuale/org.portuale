# man/ — Markdown-canonical sestante manpages

Sources are `man/*.md` (hand-edited); `tools/build-manpages.py` emits
`man/*.1` (roff) and `man/*.html` (themed site pages). `tools/` is
rsync-excluded, so generated files are committed alongside sources.

## Subset cheat-sheet

- `# name(1) — title` first, then the 9 `##` sections in this order:
  NAME, SYNOPSIS, DESCRIPTION, OPTIONS, NOT YET IMPLEMENTED, EXAMPLES,
  DIFFERENCES FROM GENTOO, COMMON OPTIONS, SEE ALSO.
- `-s, --long ARG — desc` bullets (option flags only; `—`/`–`/`--` separator).
- `| Option | Status | Notes |` delta tables (header + `| --- |` line).
- Fenced ` ``` ` blocks, inline `**bold**`, `` `code` ``, `*italic*`,
  `tool(1)` tokens (→ `TOOL.html` links). Anything else is a `path:line` error.

## man-check contract

`python3 tools/build-manpages.py check` enforces: all 9 sections in order;
non-empty OPTIONS (bullets), EXAMPLES (fenced block), DIFFERENCES (table rows);
and SYNOPSIS first-line equality with `sestante <applet> --help` when the
binary exists (`../portuale/target/release/sestante` or `PATH`;
warning-only when absent; skipped for the `sestante(1)` overview).
`--portuale P` (or `$PORTUALE`, default `../portuale`) is read-only.
