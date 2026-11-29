# sestante manpages + converter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish 29 sestante manpages on portuale.org from Markdown sources via a stdlib-only converter.

**Architecture:** One Python converter (`tools/build-manpages.py`) parses a restricted Markdown subset into a small AST and dual-emits `man/*.1` roff and themed `man/*.html`, plus `man.html`, `man-index.json`, and `sitemap.xml` entries; content batches then fill in all 29 pages.

**Tech Stack:** Python 3 stdlib only (no new deps), groff/man used only as optional verification, plain static HTML + existing `style.css`/`site.js`, GNU Make.

**Spec:** `docs/superpowers/specs/2026-11-29-sestante-manpages-design.md`

## Global Constraints

- `../portuale` is read-only: never write there; read via `git -C ../portuale show` or the built `../portuale/target/release/sestante <applet> --help`.
- Converter is Python 3 stdlib only, mirroring `tools/build-docs-index.py` (no pip deps, no groff required to build).
- All 29 pages are man section 1: `sestante` overview + 28 applets (`gemato qtegrity qmanifest qtbz2 qxpak qpkg enalyze eix-update eix euse epkginfo imlate eshowkw qkeyword qsearch equery genlop qatom qcheck qdepends qfile qgrep qlist qlop qsize quse qwhich`).
- Every applet page contains the 9 `##` sections in order: NAME, SYNOPSIS, DESCRIPTION, OPTIONS, NOT YET IMPLEMENTED, EXAMPLES, DIFFERENCES FROM GENTOO, COMMON OPTIONS, SEE ALSO.
- Every `KNOWN` flag is documented in OPTIONS; every `LATER` flag appears in NOT YET IMPLEMENTED; never silently omit a flag.
- EXAMPLES: >=2 fenced invocations per page (1 only with written justification); every example executed against the real binary before commit.
- DIFFERENCES rows without a locally-run Gentoo original are marked `(unverified)`.
- Generated artifacts (`man/*.1`, `man/*.html`, `man.html`, `assets/data/man-index.json`, `sitemap.xml` entries) are checked in together with their `man/*.md` sources.
- `tools/` stays rsync-excluded; `man/*.md`, `man/*.1`, `man/*.html`, `man.html`, `man-index.json` ship.

## Review Focus

- Roff-unsafe output (`\`, `-`, `"`, non-ASCII) reaching `man/*.1` unescaped makes `man --local-file` warn or misrender; a reasonable person expects `man` to open every page warning-free.
- SYNOPSIS drift: `--help` text in `../portuale` evolves, so a copied usage line silently goes stale; a reasonable person expects `man-check` to catch it.
- Option-bullet lines that do not match the `-s, --long ARG — description` shape (e.g. combined `-ctap…` in `qlop`, `-S[S]` in `qlist`) getting dropped or mis-split; a reasonable person expects every flag from `--help` to appear.
- `equery` (12 modules) and `gemato` (subcommands) pages becoming unnavigable walls of text; a reasonable person expects per-module `###` anchors and an index list at the top.
- `man/` vs `man.html` and `sitemap.xml`/`site.js` drift (new page added but index, sitemap, or search not regenerated); a reasonable person expects every shipped `man/*.html` to be linked, indexed, and searchable.

---

### Task 1: Converter core (parse + dual emit + check)

**Files:**
- Create: `tools/build-manpages.py`
- Create: `man/README.md` (subset cheat-sheet + `man-check` contract, short)
- Test: `tools/build-manpages.py check` run against inline fixtures (no new test framework; repo has none)

**Interfaces:**
- Consumes: `man/*.md` (restricted subset per spec §5.2); `PORTUALE` env / `--portuale` path (default `../portuale`, read-only).
- Produces: `parse_md(path: str) -> Doc`, `emit_roff(doc: Doc) -> str`, `emit_html(doc: Doc, nav: str) -> str`, `build_all() -> int`, `check_all() -> int`; CLI `tools/build-manpages.py [build|check] [--portuale P]`; `Doc = {name, section, title, sections: [(heading, blocks)]}`.

- [ ] **Step 1: Write the failing check.** Create `tools/build-manpages.py` with only `usage()` + `sys.exit(2)` on any invocation, plus a 10-line sample `man/__fixture__.md` covering all 9 sections, one option bullet, one delta-table row, one fenced block. Run: `python3 tools/build-manpages.py build`. Expected: non-zero exit / no outputs.
- [ ] **Step 2: Run it to verify it fails.** Run: `python3 tools/build-manpages.py build; echo $?`. Expected: exit 2, no `man/*.1` or `man/*.html` created (delete the fixture from the tree after this step; it must not ship).
- [ ] **Step 3: Implement `parse_md`, `emit_roff`, `emit_html`, `build_all`, `check_all` in `tools/build-manpages.py`.** Subset only (`#`, `##` ×9 in order, `-s, --long ARG — desc` bullets, `| Opt | Status | Notes |` tables, fenced blocks, `**b**`/``c``/`*i*`, `tool(1)` tokens); anything else is a `path:line` error. Roff emit uses only `.TH .SH .TP .IP .LP .RS/.RE .nf/.fi` + `\fB \fI \f(CR` + `\-` escaping, no `tbl`; delta tables become `.IP` rows. HTML emit reuses site header/nav/footer snippet with `aria-current`. `check` enforces 9 sections in order, non-empty OPTIONS/EXAMPLES/DIFFERENCES, and SYNOPSIS first-line equality with `sestante <applet> --help` when the binary exists (warning-only when absent).
- [ ] **Step 4: Run checks to verify they pass.** Run: `python3 tools/build-manpages.py check` on a restored temp fixture (outside `man/`, e.g. `/tmp/mp-fixture.md` via `--portuale` irrelevant). Expected: exit 0. Then run: `printf '# qlist(1) — x\n## NAME\n…(all 9)…\n' > /tmp/mp-bad.md` missing sections and confirm `check` exits non-zero naming the file. Delete temp files.
- [ ] **Step 5: Verify roff cleanliness when groff exists.** Run: `python3 tools/build-manpages.py build` on temp fixture copied to a temp out dir (do not commit fixtures), then `groff -man -Tutf8 -z <out>`. Expected: no warnings. Clean up temp files.
- [ ] **Step 6: Commit.** `git add tools/build-manpages.py man/README.md; git commit -m "feat(man): Markdown-to-roff/HTML converter core"`. Expected: `git log --oneline -1` shows the commit; `git status --short` clean of fixtures.

### Task 2: Pilot end-to-end (sestante + qlist + qfile, site wiring)

**Files:**
- Create: `man/sestante.md`, `man/qlist.md`, `man/qfile.md`
- Create: `man.html` (generated, checked in), `man/sestante.html`, `man/qlist.html`, `man/qfile.html`, `man/sestante.1`, `man/qlist.1`, `man/qfile.1` (all via converter, not hand-written)
- Create: `assets/data/man-index.json` (generated)
- Modify: `index.html`, `compare.html`, `architecture.html`, `docs.html` (nav `<ul>` + `docs.html` cross-link entry), `sitemap.xml`, `Makefile`, `assets/js/site.js` (additive man-index loader), `assets/css/style.css` (~15 lines `dl.man-opts`), `rsync-exclude.txt` (add `docs/superpowers/` so the spec/plan never deploy — fixes spec O1)

**Interfaces:**
- Consumes: Task 1 `build_all`/`check_all`; read-only `../portuale` (`crates/sestante/src/applets/qlist.rs`, `qfile.rs`, `lib.rs`, `common.rs`; `../portuale/target/release/sestante qlist --help`).
- Produces: URL set `/man.html`, `/man/<name>.html`; `make man`, `make man-check` targets; search entries `{name, title, sections[]}`; COMMON OPTIONS snippet text reused verbatim by Tasks 3–4.

- [ ] **Step 1: Write pilot sources.** Author `man/sestante.md` (multicall dispatch, `--vdb/--root/--host/--json`, exit codes 0/1/2, applet table), `man/qlist.md` (all `KNOWN`: `I installed S slots R repo e exact d dir o obj s sym v verbose q quiet C nocolor color h help`; `LATER`: `k t U c m F format D`; `-S[S]` repeat semantics), `man/qfile.md` (all `KNOWN` incl. `F format S slots R root-prefix d dir P skip-plibreg v verbose q quiet C nocolor color h help`; `LATER`: `o orphans x exclude`). Each: DESCRIPTION (DB read), EXAMPLES ≥2 executed locally (paste trimmed real output), DIFFERENCES table with `(unverified)` where Gentoo was not run.
- [ ] **Step 2: Execute every pilot example.** Run each fenced command against `../portuale/target/release/sestante` (build with `cargo build -p sestante --release` read-only in `../portuale` if binary stale — building there writes only `target/`, allowed since it is not source). Expected: outputs match what the `.md` claims; fix `.md` where they differ.
- [ ] **Step 3: Generate and wire the site.** Run `python3 tools/build-manpages.py build` (creates the 3× `.1`/`.html`, `man.html`, `man-index.json`, sitemap entries). Hand-edit nav `<ul>` in the 4 pages + `docs.html` entry + `Makefile` (`man`, `man-check`, extend `index`) + `site.js` additive loader + `style.css` + `rsync-exclude.txt`. Keep header/nav markup byte-consistent with `docs.html`.
- [ ] **Step 4: Verify end-to-end.** Run in order, all must pass: `python3 tools/build-manpages.py check`; `groff -man -Tutf8 -z man/sestante.1 man/qlist.1 man/qfile.1` (no warnings); `man --local-file man/qlist.1 | head -20` renders; `python3 -m http.server 8000` + `curl -s localhost:8000/man.html` contains `qlist` and `qfile`; `curl -s localhost:8000/man/qlist.html` contains `NOT YET IMPLEMENTED` and `COMMON OPTIONS`; sitemap contains the 4 new URLs; `make deploy-dry` lists `man.html`/`man/*.html` and excludes `tools/`.
- [ ] **Step 5: Commit.** `git add man/ man.html assets/ index.html compare.html architecture.html docs.html sitemap.xml Makefile rsync-exclude.txt; git commit -m "feat(man): pilot pages (sestante, qlist, qfile) + site wiring"`. Expected: `make man-check` passes on a clean checkout.

### Task 3: q-batch (remaining q-tools + gemato + pkg utils)

**Files:**
- Create: `man/qatom.md`, `man/qcheck.md`, `man/qdepends.md`, `man/qgrep.md`, `man/qkeyword.md`, `man/qlop.md`, `man/qsearch.md`, `man/qsize.md`, `man/quse.md`, `man/qwhich.md`, `man/qmanifest.md`, `man/qtbz2.md`, `man/qxpak.md`, `man/qpkg.md`, `man/qtegrity.md` (15 pages)
- Regenerate (via converter): `man/*.1`, `man/*.html`, `man.html`, `assets/data/man-index.json`, `sitemap.xml`

**Interfaces:**
- Consumes: Task 1 converter + Task 2 COMMON OPTIONS snippet (verbatim reuse); read-only per-applet sources (`USAGE`/`KNOWN`/`LATER`/`with_value` in `crates/sestante/src/applets/<name>.rs`).
- Produces: 15 new URL entries; no converter or CSS changes (content-only task; if the subset proves insufficient, stop and file the gap against Task 1 instead of extending syntax inline).

- [ ] **Step 1: Author the 15 sources.** For each applet copy the SYNOPSIS first line verbatim from `sestante <applet> --help`, document every `KNOWN` flag, park every `LATER` flag in NOT YET IMPLEMENTED (e.g. `qcheck`: `P skip-protected p prelink`; `qdepends`: `t tree U use R resolve`; `qgrep`: `E eclass`; `qsize`: `F format`; `quse`: `a all L license D describe F format`), write ≥2 executed examples, and fill DIFFERENCES (Gentoo `portage-utils` family; `(unverified)` where not run).
- [ ] **Step 2: Execute every example.** Run all fenced commands against the release binary; fix `.md` to match real output/exit codes (0/1/2). Expected: zero unexecuted examples.
- [ ] **Step 3: Regenerate.** Run `python3 tools/build-manpages.py build`. Expected: 15 new `.1`/`.html` pairs, `man.html` lists 18 tools, sitemap grows by 15 URLs, no hand-edits to generated files.
- [ ] **Step 4: Verify.** Run `python3 tools/build-manpages.py check` (exit 0); `groff -man -Tutf8 -z man/q*.1` (no warnings); spot `man --local-file` on `qdepends.1` (multi-line SYNOPSIS renders); `curl` smoke on `man.html` (18 rows) + one new page with JS disabled mentally (content is static HTML). Expected: all pass.
- [ ] **Step 5: Commit.** `git add man/ man.html assets/data/man-index.json sitemap.xml; git commit -m "feat(man): q-batch (15 pages)"`. Expected: `make man-check` passes.

### Task 4: e-batch + misc (eix family, euse, equery, enalyze, misc)

**Files:**
- Create: `man/eix.md`, `man/eix-update.md`, `man/euse.md`, `man/epkginfo.md`, `man/imlate.md`, `man/eshowkw.md`, `man/qkeyword.md` (if not done in Task 3 — else skip), `man/equery.md` (12 modules as `###` subsections with anchor list), `man/gemato.md` (subcommands as `###` subsections), `man/enalyze.md`, `man/genlop.md` (11 pages; adjust count if `qkeyword` shipped in Task 3)
- Regenerate: `man/*.1`, `man/*.html`, `man.html`, `assets/data/man-index.json`, `sitemap.xml`

**Interfaces:**
- Consumes: Tasks 1–2 converter + COMMON OPTIONS snippet; read-only `crates/sestante/src/applets/eix.rs`, `equery/*.rs` (belongs/check/depends/depgraph/files/has/hasuse/keywords/list/meta/size/uses/which), `enalyze.rs`, `gemato/mod.rs`, `genlop.rs`, `imlate.rs`, `eshowkw.rs`, `euse.rs`, `epkginfo.rs`.
- Produces: full 29-page set; `man.html` complete; long-page anchor convention (`###` per module/subcommand) reused by search headings.

- [ ] **Step 1: Author the 11 sources.** `equery.md` has a module index list + one `###` per module with its own OPTIONS/EXAMPLES-mini + shared DIFFERENCES; `gemato.md` one `###` per subcommand (`verify hash openpgp-verify create update gpg-wrap-not-implemented`); `enalyze.md` documents `analyze|rebuild use|keywords|packages` + `-u -v -P -W -p -e -s`; `genlop.md` all `KNOWN` with `LATER` (`c current i info p pretend q`) parked; `imlate.md` all long flags (`--mtime --main --target -s -k -M -C -f`). All other pages follow the Task 2 shape.
- [ ] **Step 2: Execute every example.** Same gate as Task 3 Step 2 against the release binary, including one `equery <module>` and one `gemato <subcommand>` example per subsection. Expected: outputs match.
- [ ] **Step 3: Regenerate.** Run `python3 tools/build-manpages.py build`. Expected: 29 pages total (`ls man/*.md | wc -l` = 29), `man.html` lists all, sitemap = 4 + 30 URLs.
- [ ] **Step 4: Verify long pages.** Run `check` (exit 0); `groff -z` over new `.1` files (no warnings); `curl` smoke: `man/equery.html` contains 12 `###` anchors, `man/gemato.html` contains per-subcommand anchors, `man.html` badge counts look sane. Expected: all pass.
- [ ] **Step 5: Commit.** `git add man/ man.html assets/data/man-index.json sitemap.xml; git commit -m "feat(man): e-batch + misc (complete 29 pages)"`. Expected: `make man-check` passes.

### Task 5: Final audit + gates

**Files:**
- Modify (only if audit finds gaps): `man/*.md` + regenerated outputs; `man/README.md` (finalize contract)
- Test: full gate sequence below

**Interfaces:**
- Consumes: all Tasks 1–4 outputs.
- Produces: release-ready `man/` set; DONE criteria: `man-check` green, groff clean, preview smoke green, search smoke green, `deploy-dry` correct.

- [ ] **Step 1: Coverage audit.** For each of the 28 applets, diff `KNOWN`/`LATER` from its `.rs` against its `.md` (script or eyeball with `grep -h KNOWN/LATER`); confirm `ls man/*.md | wc -l` = 29 and every `.md` has all 9 `##` sections in order. Fix gaps by editing `.md` only, then rebuild. Expected: zero missing flags, zero missing sections.
- [ ] **Step 2: Examples + deltas audit.** Re-run a random sample of ≥10 fenced examples; confirm exit codes noted where relevant; `grep -rn unverified man/*.md` is reviewed line-by-line (each is either verified or genuinely un-runnable). Expected: sample passes; remaining `(unverified)` rows are justified.
- [ ] **Step 3: Run the full gate.** In order: `python3 tools/build-manpages.py check`; `groff -man -Tutf8 -z man/*.1`; `make index` (docs + man indexes rebuild); `python3 -m http.server 8000` smoke (`/man.html`, one short + one long page, `?q=` search hits a flag name); `make deploy-dry` (new HTML ships, `tools/` + `docs/superpowers/` excluded). Expected: all green.
- [ ] **Step 4: Commit.** `git add -A; git commit -m "feat(man): final audit, all 29 pages green"` (empty commit with `--allow-empty` + note if audit was already clean — tree must be green either way). Expected: `git log --oneline -6` shows Tasks 1–5 in order.
