# mrg(1) — a modern front end for the Portuale package manager

## NAME

`mrg` accepts emerge's own options, with the same spellings, and runs
the same resolver and merge code as emerge(1). Only the options
described here are specific to `mrg`.

## SYNOPSIS

```
mrg [OPTIONS] [ATOM]...
```

## DESCRIPTION

`mrg` drives portuale's emerge code path through a clap option
surface: the same resolver and merge, plus remote merge over SSH
(`--remote-*`), selectable VDB backends (`--vdb-backend`,
`--vdb-path`), and future options (`--future-options`). See
`portuale mrg --help` for the full list, including the `--remote-*`
options.

The backend is chosen only when asked for; `mrg` never detects a
database on its own. The first of these that is set wins:
`--vdb-backend`, then `PORTUALE_VDB_BACKEND` in the environment, then
`PORTUALE_VDB_BACKEND` in make.conf(5), then `files`. The path follows
the same order with `--vdb-path` / `PORTUALE_VDB_PATH`, defaulting to
`ROOT/var/lib/portage/vdb.sqlite` or `vdb.redb`. A database that does
not exist is an error: make it first with
`portuale vdb convert` (see portuale-vdb(1)).

Exit status is `0` on success and `1` on failure.

## OPTIONS

### Actions

- `--clean` — remove all objects from the package cache (dangerous)
- `--config` — run the pkg_config phase for a package
- `-c, --depclean` — remove unused packages from the system
- `--info` — show system information for the package manager
- `--check-world` — list the `@world` slots no visible ebuild satisfies (exit 1 if any)
- `--plan-world[=<update|emptytree>]` — list what `@world` would install, without the resolver
- `--sort <alpha|depend|resolver>` — row order of `--plan-world` (default `alpha`)
- `--json` — JSON output for `--check-world`, `--plan-world` and the preflight-only remote run
- `--list-sets` — show all sets
- `--regen` — regenerate metadata cache, no questions asked
- `-s, --search` — search for a package by name (`-S` also matches descriptions)
- `--status` — show portage's view of the world
- `--sync` — sync the repos
- `-C, --unmerge` — remove packages from the system
- `-V, --version` — show the version of the package manager

### Resolver and merge options

- `-B, --buildpkgonly` — build binary packages only (never merge)
- `-e, --emptytree` — reinstall every atom in the resolved set, deep
- `-f, --fetchonly` — only fetch the distribution files
- `--noconfmem` — no CONFIG_PROTECT support
- `--newrepo` — reinstall packages whose repository has changed
- `-N, --newuse` — reinstall packages whose USE have changed
- `-O, --nodeps` — skip dependency resolution entirely
- `-n, --noreplace` — do not reinstall already-installed packages
- `-1, --oneshot` — do not add the packages to the world file
- `--nospinner` — suppress the spinner
- `-o, --onlydeps` — only merge the dependencies, not the packages
- `-p, --pretend` — only show what would be done (dry run)
- `-r, --resume` — resume the last merge operation
- `--skipfirst` — drop the first package on a `--resume` run
- `-S, --searchdesc` — search the descriptions too
- `-t, --tree` — display the dependency tree
- `-u, --update` — update packages to the best available version
- `-a, --ask` — prompt before performing any actions (`--read-news` with it)
- `-b, --buildpkg` — build binary packages (`--fail-clean` cleans temp files after failure)
- `-W, --deselect` — remove atoms/sets from the world file
- `--fuzzy-search` — enable fuzzy search (`--search-similarity N` sets the minimum similarity %)
- `-g, --getbinpkg` / `-G, --getbinpkgonly` — fetch binary packages (only)
- `--ignore-world` — ignore the `@world` set and its dependencies
- `--keep-going` — continue as much as possible after an error
- `-q, --quiet` — reduced output (`--quiet-build` redirects to logs, `--quiet-fail` hides the log)
- `-w, --select` — add specified packages to the world set
- `--use-ebuild-visibility` — use ebuild metadata for visibility checks on binpkgs
- `-k, --usepkg` / `-K, --usepkgonly` — use binary packages (only)
- `--usepkg-exclude-live` — do not use binary packages for live ebuilds
- `-v, --verbose` — verbose output
- `--with-test-deps` — pull in test deps for matched packages
- `--color <y|n>` — enable or disable color output
- `--misspell-suggestions <y|n>` — enable package name misspell suggestions
- `--with-bdeps <y|n>` / `--with-bdeps-auto <y|n>` — include / auto-include build-time dependencies
- `--search-index <y|n>` — enable or disable indexed search
- `--backtrack N` — how many times to backtrack if dep calculation fails
- `--solver <portage|pubgrub>` — which dependency solver resolves the graph (default `portage`)
- `--config-root DIR` — specify the portage configuration location
- `--prefix DIR` / `--root DIR` / `--sysroot DIR` — installation prefix, target root, build-dep sysroot
- `--quickpkg-direct-root DIR` — root to use as the quickpkg-direct source
- `-D, --deep[=N]` — how deep to recurse into dependencies
- `-j, --jobs[=N]` — number of packages to build simultaneously
- `-l, --load-average[=N]` — no new builds when the load average is at least this
- `-d, --debug` — enable debug output
- `-X, --exclude ATOMS` — space-separated atoms to exclude entirely
- `--reinstall-atoms ATOMS` — atoms to treat as if they were not installed
- `--columns` — lay the merge list out in columns
- `--rebuild-exclude ATOMS` / `--rebuild-ignore ATOMS` — atoms to never rebuild / never trigger on
- `--usepkg-exclude ATOMS` / `--usepkg-include ATOMS` — atoms to ignore / use from binary packages
- `--getbinpkg-exclude ATOMS` / `--getbinpkg-include ATOMS` — atoms to not fetch / fetch from remote repos
- `--buildpkg-exclude ATOMS` — space-separated atoms to never build as binpkgs
- `--useoldpkg-atoms ATOMS` — atoms to prefer old binpkgs over newer ebuilds

### Remote merge (`--remote-*`)

With `--remote-hostname`, `mrg` installs gpkg binary packages on a
client over SSH; the client needs no package manager beforehand (the
server installs and verifies its own portuale binary there) and no
internet access. A `client:` VDB always stays a files tree: combining it with
`--vdb-backend` or `--vdb-path` is an error.

- `--remote-hostname HOST` — remote client hostname (selects remote execution)
- `--remote-user USER` — SSH login user on the client (must own the target ROOT)
- `--remote-port N` — SSH port on the client (default `22`)
- `--remote-key-file FILE` — private key file (ssh-agent recommended)
- `--remote-timeout N` — seconds to wait for the SSH connection (default `10`)
- `--remote-ssh-args ARGS` — extra arguments passed to every ssh invocation
- `--remote-strict-host-key-checking <accept-new|yes|no>` — host-key policy (default trust-on-first-use)
- `--remote-max-clock-skew N` — abort if clocks differ by more seconds (default `900`, `0` disables)
- `--remote-root DIR` — target ROOT on the client (default `/`)
- `--remote-workdir DIR` — per-unit work area on the client (default `/var/tmp/portage-remote`)
- `--remote-transport <ssh|local>` — how files reach the client (default `ssh`)
- `--remote-binpkg FILE` — bundle, stream and unpack one explicit binpkg file (bypasses resolution)
- `--remote-config-protect LIST` — CONFIG_PROTECT list for the client merge (default `/etc`)
- `--remote-config-protect-mask LIST` — CONFIG_PROTECT_MASK list (default `/etc/env.d`)
- `--remote-etc-portage <server:path|client:path>` — where /etc/portage resolves from (default `client:/etc/portage`)
- `--remote-vdb <server:path|client:path>` — where the client installed-db lives (default `client:<root>/var/db/pkg`)
- `--remote-edb <server:path>` — binhost index cache directory on the server (default its `ROOT/var/cache/edb`)
- `--remote-ledger-dir DIR` — server ledger directory override
- `--remote-require-ledger-match` — enforce ledger provenance match before merging
- `--remote-portuale-binary FILE` — portuale binary to install and verify on the client (default: this binary)
- `--remote-portuale-dir DIR` — client directory holding the portuale binary (default: the first writable of `/opt/bin`, `/usr/local/bin`)
- `--remote-list-installed` — print the packages installed on the client as a JSON array
- `--remote-list-ledger` — print the install ledger of the client as a JSON array

### What a remote run reads and writes

The plan is resolved against the installed state of the client, never
of the server, and package moves are applied on the client before the
first package. A successful install records the requested atoms and
sets in the client's world file. `--pretend` with `--remote-hostname`
previews the run: preflight, plan and read-only checks, with nothing
installed. `--unmerge` and `--depclean` remove packages from the
client (`--depclean` without atoms covers the whole client); they need
no `--getbinpkgonly`, which every remote install requires. An atom-less
run with `--remote-hostname` only performs the preflight.

### VDB selection and future options

- `--vdb-backend <files|sqlite|redb>` — installed-package database backend (default `files`); also `PORTUALE_VDB_BACKEND`
- `--vdb-path PATH` — database file for sqlite/redb (default `<ROOT>/var/lib/portage/vdb.sqlite` or `vdb.redb`); also `PORTUALE_VDB_PATH`; ignored with `files`
- `--future-options name[,other=value]` — switch on behaviour that is not a plain option yet (see docs/future-options.md); also `PORTUALE_FUTURE_OPTIONS`
- `-h, --help` — print help

## NOT YET IMPLEMENTED

`mrg` documents its own surface; anything it accepts but does not do
yet is reported at run time, not parked here.

## EXAMPLES

```
$ portuale mrg --pretend sys-apps/portage
[gentoo] Local copy of remote index is up-to-date and will be used.

These are the packages that would be merged, in order:

Calculating dependencies ... done!
```

```
$ portuale mrg --list-sets
changed-deps
changed-subslot
deprecated-live-rebuild
downgrade
golang-rebuild
installed
```

```
$ portuale mrg --remote-hostname=box --getbinpkgonly --pretend sys-apps/portage
$ portuale mrg --remote-hostname=box --depclean --pretend
$ portuale mrg --remote-hostname=box --remote-list-installed
```

The host `box` is a placeholder; these commands change nothing on it.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| emerge-style options | supported | same spellings as Portage emerge, driving the same code path |
| `--remote-*` | extra | no Gentoo equivalent: merge over SSH onto a bare client |
| `--vdb-backend`, `--vdb-path` | extra | sqlite/redb backends; Gentoo (and `emerge`) always use the files tree |
| `--future-options` | extra | no Gentoo equivalent: opt-in alpha behaviour |
| `--sync` | supported | syncs the repos (unlike `emerge --sync`, which refuses) |

## COMMON OPTIONS

`mrg` takes no shared multicall options beyond its own flags; the VDB
backend and path follow `--vdb-backend`, then `PORTUALE_VDB_BACKEND`,
then `make.conf(5)`, then `files` (and likewise for `--vdb-path`).

## SEE ALSO

portuale(1), emerge(1), portuale-vdb(1), portuale-portageq(1),
make.conf(5).
