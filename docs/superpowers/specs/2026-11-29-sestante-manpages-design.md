# sestante manpages + site converter — design

Date: 2026-11-29. Status: draft (Sections 1–4 approved in chat).

## 1. Intent

Build manpages for every utility in the `sestante` multicall binary and a
converter that publishes them on portuale.org.

- Intended outcome: 29 manpages (multicall overview + 28 applets), each
  documenting every command-line option, 2+ usage examples (1 only with
  justification for trivial tools), and the differences vs the Gentoo
  pre-existing command of the same name.
- Audience: Gentoo users evaluating `sestante` as a replacement for
  `portage-utils` / `eix` / `genlop` / `gemato` family tools, plus portuale
  contributors checking parity.
- Success: `make man` builds clean roff + themed HTML; `make man-check`
  passes; pages are navigable, searchable, in `sitemap.xml`; examples were
  executed against the real binary; deltas are code-derived with
  `(unverified)` marks where the Gentoo original was not run.
- Constraint: `../portuale` is read-only. All new files live in this
  (`org.portuale`) repo. Static-site philosophy holds: plain HTML+CSS,
  optional client JS, no server programs, stdlib-only tooling.

## 2. Context (read-only exploration)

- Site: `index.html`, `compare.html`, `architecture.html`, `docs.html`,
  `404.html`, `assets/css/style.css`, `assets/js/site.js`,
  `assets/data/docs-index.json`, `tools/build-docs-index.py`,
  `Makefile` (`serve`/`index`/`deploy`/`deploy-dry`), `sitemap.xml` (4 URLs),
  `rsync-exclude.txt` (excludes `.git*`, `graft/`, `tools/`, `Makefile`,
  `README.md`, `rsync-exclude.txt`). Nav: Home / vs Portage / How it works /
  Docs / GitHub. Search: `docs.html [data-docs-search]` over
  `docs-index.json` (README + `docs/**/*.md` from `../portuale@main`).
- Core repo: `man/*.1,*.5` roff + `meson.build`; `sestante` multicall in
  `crates/sestante/src/` — `main.rs` (thin `run` wrapper), `lib.rs`
  (multicall dispatch + `--vdb/--host/--json/--root` in `common.rs`),
  `applets/mod.rs` (28 applets), `applets/args.rs` (shared option scanner),
  per-applet `USAGE` / `KNOWN` / `LATER` constants. Applet list:
  `gemato qtegrity qmanifest qtbz2 qxpak qpkg enalyze eix-update eix euse
  epkginfo imlate eshowkw qkeyword qsearch equery genlop qatom qcheck
  qdepends qfile qgrep qlist qlop qsize quse qwhich`.
- Each applet is `sestante <applet> [args]` or via symlink `argv[0]`;
  exit codes 0 match / 1 no-match / 2 error (`EXIT_ERROR`).

## 3. Decisions (approved)

- D1 sources: Markdown-canonical (`man/*.md`), stdlib-only converter emits
  both roff (`man/*.1`) and HTML (`man/*.html`). (Switched from roff-canonical
  on user approval: authoring 28 pages in roff is error-prone; one Markdown
  subset maps 1:1 to both outputs.)
- D2 granularity: one page per applet (28) + `sestante(1)` overview = 29
  pages. `equery` modules and `gemato` subcommands are subsections, not
  separate pages.
- D3 integration: generated HTML checked in (`man/*.html` + `man.html`
  index + `assets/data/man-index.json`); stdlib Python converter; nav link,
  `sitemap.xml`, search wiring included.
- D4 deltas: code-derived (`KNOWN`/`LATER`/`USAGE` vs Gentoo `--help`/`man`
  spot-check); unverified rows explicitly marked.

## 4. Architecture

```
man/*.md  ──▶ tools/build-manpages.py ──┬──▶ man/*.1 (roff, checked in)
   (canonical,      │ stdlib only        ├──▶ man/*.html (themed, checked in)
    hand-edited)    │                    ├──▶ man.html (index, checked in)
                    │                    └──▶ assets/data/man-index.json
                    ▼
              make man / make man-check / make index
                    ▼
              nav + sitemap.xml + site.js (additive) + style.css (~15 lines)
```

- Single converter, two emitters (roff + HTML) from one Markdown AST. No
  `tbl`, no groff dependency to build; groff/`man` used only as optional
  verification.
- `man.html` reuses `compare.html` badge/table CSS (`.table-wrap`,
  `.badge.ok/.partial/.no/.na`); tool pages reuse site header/footer/nav.
- Search: `man-index.json` mirrors `docs-index.json` shape
  (`{ref, commit, docs: [{path, url, title, h}]}`); `site.js` loads both
  (additive ~20 lines, progressive enhancement preserved).
- `../portuale` is read, never written: SYNOPSIS drift check runs the built
  `sestante` binary or `git -C ../portuale show` read-only, warning-only when
  absent.

## 5. Components

### 5.1 Sources: `man/*.md` (29 files)

File names: `sestante.md`, plus one per applet (`qlist.md`, `equery.md`, …).
All section 1. Required `##` sections in order (converter enforces):

1. `NAME` — `tool — one-line description`.
2. `SYNOPSIS` — fenced block, first line mirrors applet `--help` usage line.
3. `DESCRIPTION` — what it does; which DB it reads (VDB/tree/eix db/log).
4. `OPTIONS` — one bullet per `KNOWN` flag: `-s, --long ARG — description`
   (short+long, arg name, repeat semantics like `-S[S]`).
5. `NOT YET IMPLEMENTED` — every `LATER` flag (never silently omitted).
6. `EXAMPLES` — ≥2 fenced invocations with output/described result
   (1 only with justification).
7. `DIFFERENCES FROM GENTOO` — `| Option | Status | Notes |` table
   (supported / different / missing); `(unverified)` where the original was
   not run locally.
8. `COMMON OPTIONS` — shared snippet: `--vdb=files|sqlite:PATH|redb:PATH`,
   `--root=PATH`/`$ROOT`, `--host=NAME`, `--json`, `--` handling, exit codes
   0/1/2, multicall dispatch (`sestante <applet>` vs symlink).
9. `SEE ALSO` — `sestante(1)`, sibling applets, Gentoo original name/wiki.

### 5.2 Converter: `tools/build-manpages.py` (stdlib only)

Modes: `build` (default), `check`, `--help`. Usage:
`tools/build-manpages.py [build|check] [--portuale ../portuale] [--out .]`.

Input Markdown subset (anything else is a `file:line` build error):

- `# name(1) — title` → `.TH` / `<h1>`.
- `## SECTION` → `.SH` / `<h2>` (must be the 9 sections above, in order).
- Option bullets `-s, --long ARG — description` → `.TP` / `<dl
  class="man-opts">`.
- Delta tables `| Opt | Status | Notes |` → `.IP`-bulleted rows in roff
  (no `tbl` dependency) / real `<table>` in HTML.
- Fenced ` ``` ` blocks → `.nf/.fi` / `<pre><code>`.
- Inline `**bold**` → `\fB` / `<strong>`; ``code`` → `\f(CR` / `<code>`;
  `*italic*` → `\fI` / `<em>`; `-` escaping (`\-`) in roff where needed.
- `SEE ALSO` `tool(1)` tokens → `.BR` / links (`man/tool.html` for siblings,
  Gentoo wiki for externals).

Outputs:

- `man/<name>.1`: `.TH` header (`Portuale`, UTC date, version from
  `git -C ../portuale describe` with file fallback, env-overridable);
  UTF-8; `groff -man -Tutf8 -z` clean.
- `man/<name>.html`: site header/nav/footer, `aria-current="page"`,
  `<main>` converted body, `Generated from man/<name>.md` banner,
  `data-man-search` hooks.
- `man.html`: hero + parity-summary table + per-tool cards.
- `assets/data/man-index.json`: `{name, title, sections[], headings[]}`.

Error handling: unknown construct, missing/misordered section, empty
OPTIONS/EXAMPLES/DIFFERENCES, roff-unsafe output → non-zero exit with
`file:line`. `check` additionally diffs SYNOPSIS vs
`sestante <applet> --help` when the binary exists (warning-only otherwise).

### 5.3 Site integration

- Nav: add `Man pages` link to the `<nav>` `<ul>` in `index.html`,
  `compare.html`, `architecture.html`, `docs.html`, generated `man.html`
  and `man/*.html` (converter injects identical snippet).
- `man.html` + `docs.html`: cross-link (new "Start here"-style entry).
- `Makefile`: `PORTUALE ?= ../portuale` reused; new `man`
  (`build-manpages.py build`), `man-check` (`... check`); `index` also
  rebuilds `man-index.json` (single call, no double traversal).
- `sitemap.xml`: add `man.html` + 29 `man/*.html` URLs, sorted, keeping the
  existing 4 entries.
- `site.js`: additive loader merging `docs-index.json` + `man-index.json`;
  pages readable without JS.
- `style.css`: reuse tokens; add ~15 lines for `dl.man-opts dt/dd`
  (light/dark via existing vars).
- Deploy: `man/*.md`, `man/*.1`, `man/*.html`, `man.html`,
  `assets/data/man-index.json` ship via rsync; `tools/` stays excluded per
  `rsync-exclude.txt`. NOTE (open, see §8): design spec itself lives at
  `docs/superpowers/specs/` and is currently *not* excluded — implementation
  must add `docs/superpowers/` (or equivalent) to `rsync-exclude.txt` or
  relocate deploy-excluded docs, otherwise the spec would publish.

## 6. Data flow

1. Author edits `man/<tool>.md`.
2. `make man` → converter parses subset Markdown → dual emit (roff + HTML)
   + regenerates `man.html`, `man-index.json`, `sitemap.xml` entries.
3. `make man-check` → lint + SYNOPSIS drift check; CI gate.
4. `make serve` → preview at `http://localhost:8000/man.html`.
5. `make index` → docs + man search indexes rebuilt from `../portuale@main`.
6. `make deploy-dry`/`deploy` → rsync ships new HTML, excludes `tools/`.

## 7. Testing / verification

- `python3 tools/build-manpages.py check` (required sections/order,
  subset-only, SYNOPSIS vs `--help` when binary present).
- `groff -man -Tutf8 -z man/*.1` when groff exists + `man --local-file`
  smoke on 2–3 pages (optional, never required to build).
- Browser/`curl` smoke via `make serve`: `man.html` + one tool page — nav
  `aria-current`, dark mode, no-JS readability.
- Search: query a flag name hits the right man heading.
- `make deploy-dry` shows new `man*.html` shipping, `tools/` excluded.
- Content audit: every example executed against `target/release/sestante`
  (paste real trimmed output); every `KNOWN` flag present; every `LATER`
  flag in NOT-YET-IMPLEMENTED; every DIFFERENCES row has status or
  `(unverified)`.

## 8. Open items / risks

- O1 `docs/superpowers/specs/` ships via rsync today — implementation plan
  must exclude it (or move specs out of the deploy root).
- O2 `tools/` is rsync-excluded, so `man/*.md → man/*.1` regeneration is
  contributor-side only; generated artifacts must always be committed
  together (plan needs a `check` gate for drift).
- O3 Gentoo-original spot-checks need a Gentoo host or cached mans; rows
  that cannot be verified stay `(unverified)` by policy.
- O4 `equery` (12 modules) and `gemato` (subcommands) as single pages risk
  long pages — accepted per D2; mitigate with per-module `###` subsections
  and anchor links.
- O5 Roff delta tables avoid `tbl` (portability) — rendering stays simple
  by design; revisit only if a table proves unreadable under `man`.

## 9. Rollout

1. Converter + `sestante.md` overview + pilots (`qlist.md`, `qfile.md`) +
   `man.html` + nav/sitemap/search wiring, end-to-end preview.
2. Remaining 26 applet pages in batches (q-tools → e-tools → misc),
   `man-check` each batch.
3. Final pass: examples-output audit, `(unverified)` sweep, sitemap/search
   check, `deploy-dry`.

## 10. Non-goals

- No section-5 pages (belongs to `../portuale/man`, read-only).
- No `man` translations, no PDF/PS output, no client-side roff rendering.
- No changes to `../portuale` (no meson, no Rust, no upstream man pages).
- No `write to /etc/portage`-style behavior documentation beyond noting it.
