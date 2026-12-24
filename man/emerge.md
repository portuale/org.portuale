# emerge(1) — Command-line interface to the Portuale package manager

## NAME

`emerge` resolves dependencies and builds, merges or unmerges
packages. Any Portage emerge option or action not listed here is
recognized by name: using one reports that it is not yet implemented,
rather than a generic error.

## SYNOPSIS

```
emerge [options] <target> ...            build and merge the targets, resolving dependencies
emerge --pretend [options] <target> ...  show what would be merged; change nothing
emerge --unmerge <atom> ...              remove matching packages
emerge <action> [options]                run one of the actions listed below
```

A `<target>` is an atom, an `@set`, or an installed file, ebuild,
tbz2 or gpkg. With no action the targets are built and merged.

## DESCRIPTION

`emerge` is the package-manager front end: dependency resolution
(atoms, slots, USE flags, blockers, backtracking), real ebuild phases,
fetching with Manifest checks, and filesystem merge/unmerge with
`CONFIG_PROTECT`, collision-protect, preserve-libs and binary
packages (xpak and gpkg, `--getbinpkg`, `--buildpkg`).

Exit status is `0` on success and `1` on failure.

## OPTIONS

### Actions

- `-C, --unmerge` — remove matching packages with no dependency check (`CLEAN_DELAY` countdown)
- `--rage-clean` — like `--unmerge`, with `CLEAN_DELAY=0`
- `-c, --depclean` — remove packages that nothing explicitly installed still needs
- `-P, --prune` — remove all but the highest installed version of a package
- `--clean` — remove all but the most recently installed version in each slot
- `--config` — run `pkg_config` for an installed package
- `-W, --deselect[=y|n]` — drop atoms / sets from the world favourites (implied by the removals above)
- `-s, --search` — search package names; `-S` / `--searchdesc` also matches `DESCRIPTION`
- `--info` — print the configuration / build-environment block for bug reports
- `--list-sets` — list the available package sets
- `--check-news` — report how many unread GLEP 42 news items there are
- `--regen` — regenerate every repo's metadata/md5-cache (runs each depend phase)
- `--metadata` — no-op here (md5-cache is read directly); prints Portage's header only
- `-r, --resume [--skipfirst]` — replay the merge list saved by the last failed run (`--skipfirst` drops entry 1)
- `-h, --help` — show the help message and exit

### Dependency and target selection

- `-u, --update` — pull a newer visible version even if the installed one satisfies the atom
- `-D, --deep[=N]` — also recurse through installed packages' dependencies (optionally `N` levels)
- `-N, --newuse` — reinstall an installed package whose USE settings changed
- `-U, --changed-use` — like `-N`, but ignore flags newly added to or removed from IUSE
- `-e, --emptytree` — rebuild the whole dependency tree, treating nothing as installed
- `-n, --noreplace` — leave a directly named, still satisfied installed atom alone
- `--selective[=y|n]` — same as `--noreplace`; `=n` cancels it
- `-1, --oneshot` — merge without recording the target in world / world_sets
- `-o, --onlydeps` — merge the targets' dependencies but not the targets themselves
- `--onlydeps-with-rdeps[=y|n]` — include runtime deps under `--onlydeps` (default `y`)
- `--onlydeps-with-ideps[=y|n]` — include install-time deps under `--onlydeps --onlydeps-with-rdeps=n` (default `n`)
- `-O, --nodeps` — ignore dependencies entirely
- `-X, --exclude ATOMS` — never act on a matching package (repeatable, space separated)
- `--newrepo` — reinstall if the package would now come from a different repo
- `--changed-deps[=y|n], --changed-deps-report[=y|n]` — react to a `*DEPEND` differing from the vdb record
- `--changed-slot[=y|n]` — reinstall if the ebuild's SLOT differs from the vdb record
- `--with-bdeps <y|n>, --with-bdeps-auto <y|n>` — keep DEPEND/BDEPEND when `--deep` walks installed packages
- `--with-test-deps[=y|n]` — also pull a target's `test?`-gated dependencies
- `--root-deps[=rdeps|True]` — resolve build dependencies against the running root
- `--reinstall-atoms ATOMS` — force-reinstall matching installed packages
- `--rebuild-if-unbuilt, -new-rev, -new-ver, -new-slot` — rebuild an installed package when a build dep is merged
- `--rebuild-exclude ATOMS, --rebuild-ignore ATOMS` — keep packages out of the rebuild triggers
- `--complete-graph[=y|n], --complete-graph-if-new-use, --complete-graph-if-new-ver` — force a full deep graph walk
- `--ignore-world[=y|n]` — ignore the `@world` set and its dependencies (complete-graph walks args only)
- `--dynamic-deps[=y|n]` — walk the ebuild (`y`, default) or the vdb snapshot (`n`) during `--deep`
- `--backtrack N` — maximum resolver backtracking passes (default `20`; `0` disables)
- `--package-moves[=y|n]` — apply profiles/updates/ package moves (default `y`)
- `--misspell-suggestions[=y|n]` — suggest close names for a missing cat/pkg
- `--implicit-system-deps[=y|n]` — order as if `@system` packages were implicit deps (default `y`)

### Autounmask (read-only)

Autounmask prints the required changes and stops; it never writes
config. `--autounmask-only` resolves, prints the merge list and the
change block, and exits `0`.

- `--autounmask[=y|n], --autounmask-use[=y|n], --autounmask-keep-keywords[=y|n]` — suggest unmasking
- `--autounmask-license[=y|n], --autounmask-keep-masks[=y|n]` — suggest unmasking
- `--autounmask-only[=y|n]` — resolve, print the merge list and the change block, and exit 0
- `--autounmask-backtrack<y|n>` — keep re-resolving after autounmask changes (off by default)
- `--autounmask-continue[=y|n]` — recognized; implies `--autounmask-backtrack=y`

### Binary packages

- `-b, --buildpkg[=y|n]` — also build a binary package for each merged package
- `-B, --buildpkgonly` — build binary packages only; never merge
- `--buildpkg-exclude ATOMS` — skip the binary package for matching packages
- `-k, --usepkg` / `-K, --usepkgonly` — use a usable binary package when one exists (`-K`: only, never build)
- `-g, --getbinpkg` / `-G, --getbinpkgonly` — also fetch binary packages from a remote binhost (`-G`: only)
- `--getbinpkg-exclude ATOMS, --getbinpkg-include ATOMS` — filter remote binhost entries like `--exclude`; binrepos.conf keys fold in
- `--usepkg-exclude ATOMS, --usepkg-include ATOMS` — narrow which packages may come from a binary
- `--binpkg-respect-use[=y|n]` — reject a binary package built with the wrong USE
- `--binpkg-respect-user-patches[=y|n]` — reject a binary built with different user patches
- `--binpkg-changed-deps[=y|n]` — reject a binary whose recorded deps differ from the ebuild (auto unless `-K`)
- `--use-ebuild-visibility[=y|n]` — apply ebuild visibility checks to built packages even under `-K`
- `--rebuilt-binaries[=y|n], --rebuilt-binaries-timestamp N` — prefer / bound rebuilt binary packages
- `--useoldpkg-atoms ATOMS` — prefer an existing binary package for matching atoms
- `--quickpkg-direct[=y|n], --quickpkg-direct-root DIR` — reuse another root's installed packages as binaries

### Build scheduling

- `-j, --jobs[=N]` — run up to `N` package builds in parallel; with `--depclean` / `--prune` also unmerge in parallel, each package after the ones that depend on it (`--unmerge` stays sequential)
- `--cycle-break[=y|n]` — build one package of a circular dependency twice, first with USE flags that drop the dependency, then as requested (default `n`)
- `-l, --load-average N` — hold new builds while the load average exceeds `N`
- `-a, --ask[=y|n]` — prompt for confirmation before a real merge or removal
- `--ask-enter-invalid` — with `--ask`: a bare Enter is not accepted as Yes
- `--read-news[=y|n]` — with `--ask`: offer to read unread news via eselect
- `--ignore-default-opts` — ignore the EMERGE_DEFAULT_OPTS variable for this run
- `--keep-going` — on a build failure, drop that package's dependents and carry on
- `--merge-wait-scope <deep|system|toolchain|none>` — which merges wait for idle builders (`deep` is the default)
- `--quiet-build[=y|n]` — redirect a build's phase output to `${T}/build.log` (implied by `-j >1` and `-q`)

### Output

- `--status` — show the running emerge jobs
- `-p, --pretend` — resolve and print the merge list; do nothing
- `-v, --verbose[=y|n]` — add the `USE="..."` column to each `[ebuild ...]` line; given twice (`-vv`), also echo the cgroup resource summary of background builds (needs `FEATURES=cgroup`)
- `-q, --quiet[=y|n]` — verbosity level 1: drop the mask column and the USE line
- `-t, --tree` — show the merge list as a dependency tree
- `--columns` — lay the merge list out in columns (not together with `--tree`)
- `--unordered-display, --alphabetical` — merge-list ordering variants
- `--color <y|n>` — force colour output on or off
- `--verbose-slot-rebuilds[=y|n]` — show the atoms forcing a slot-operator rebuild
- `--circular-deps-report[=text|json]` — accepted; the json format is inert until backlog 507
- `--verbose-conflicts` — list every parent of a slot conflict, not one per collision reason
- `--ignore-built-slot-operator-deps[=y|n]` — ignore recorded `:=` slot-operator dependencies
- `--depclean-lib-check[=y|n]` — with `--depclean`/`--prune`: scan for soname breakage (default `y`)
- `-d, --debug` — PORTAGE_DEBUG=1 in ebuild phases; resolver trace under `--pretend`

### Portuale extensions (not Portage emerge options)

- `--json` — dump the resolved graph as one JSON line instead of the display
- `--shell <bash|brush>` — which real shell runs a merge / unmerge / `--config` phase chain (default `bash`)
- `--solver <solver>` — which dependency solver resolves the graph: `portage` (default) or `pubgrub`

### MASKED_USE, running jobs and events

Flags an ebuild masks with `MASKED_USE` (see ebuild(5)) are left out of
`USE` and listed in a separate `MASKED_USE` column. `--status` shows the
jobs running now, for runs started with `FEATURES=observability`. With
`PORTUALE_EVENT_FD` set to an open file descriptor, a run writes one JSON
line per event to it: plan, package start and done, phase, fetch progress,
elog, prompts and news.

### Plans, removals and resume

A plan can contain `[uninstall]` rows, which are run in order.
`--resume` checks the saved rows again and recomputes the removals.

### Build logs and failures

Build logs go to the first of `PORTUALE_LOGDIR`, `PORTAGE_LOGDIR`
(or `PORT_LOGDIR`), else `<ROOT>/var/log/portuale`; an empty value
switches them off. Before the first build, installed dependencies that
were built against an outdated pinned version are rebuilt.
`FEATURES=fail-clean` removes the build directory of a failed build.
A blocker that cannot be solved refuses every run that would act, not
only the ones that print the merge list.

## NOT YET IMPLEMENTED

Every other Portage emerge option or action is recognized by name and
reports that it is not yet implemented; `--sync` is a permanent
non-goal and exits `1`.

## EXAMPLES

```
$ portuale emerge --pretend sys-apps/portage
[gentoo] Local copy of remote index is up-to-date and will be used.

These are the packages that would be merged, in order:

Calculating dependencies ... done!

[binary   Rg   ] sys-apps/portage-3.0.83-r1-5
```

```
$ portuale emerge --search sys-apps/portage
Searching...

[ Results for search key : sys-apps/portage ]
*  sys-apps/portage [ Masked ]
      Latest version available: 9999
      Latest version installed: 3.0.83-r1
      Homepage:      https://wiki.gentoo.org/wiki/Project:Portage
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| resolver, phases, merge | supported | full `--pretend`, real ebuild phases, merge/unmerge semantics as in Portage |
| unlisted options | different | recognized by name and reported as not yet implemented, instead of a generic error |
| `--cycle-break` | extra | no Gentoo equivalent: two builds of one package, the first marked as temporary in the merge list |
| build log directory | different | `/var/log/portuale` unless `PORTUALE_LOGDIR` or `PORTAGE_LOGDIR` says otherwise |
| `--sync` | missing | permanent non-goal: prints that functionality moved to `emaint sync`, exits `1` |
| `--json`, `--shell`, `--solver` | extra | no Gentoo equivalent: machine-readable graph, shell backend, alternate solver |
| `--autounmask-write` | missing | portuale never writes to `/etc/portage` |
| resolver trace line | different | shows backtrack counts, not wall-clock seconds |
| `--circular-deps-report=json` | different | accepted; the json format is inert until backlog 507 |

## COMMON OPTIONS

`emerge` takes no shared multicall options beyond its own flags and
always uses the files tree (`ROOT/var/db/pkg`): it has no
`--vdb-backend` / `--vdb-path` options (those are specific to mrg(1)
and portuale-vdb(1)).

## SEE ALSO

portuale(1), ebuild(1), mrg(1), portuale-vdb(1), make.conf(5), and the
`emerge` tool from Gentoo Portage.
