# catalyst(1) — check specs, plan builds and run stage steps

## NAME

`sestante catalyst` checks a stage spec file, shows the catalyst
configuration, prints the build plan, explains a target, makes a
repository snapshot, and runs the prepare, setup, run and finish
steps of a stage build. Purging, fetching and entering the chroot
are refused.

## SYNOPSIS

```
usage: catalyst [-f SPEC] [--check] [--show-config] [--plan] [--explain TARGET] [-s TREEISH [--repo-uri URI]] [--prepare [--no-root-check]] [--setup] [--run [--builder-dir DIR]] [--finish [--no-root-check]] [-c CONF]... [--versioned-cachedir] [-V]
```

## DESCRIPTION

`catalyst` follows catalyst 4.2.0. `--check` validates the stage
spec (`-f` is required with it) and reports every problem with its
key, line and kind. `--show-config` prints the effective
`catalyst.conf` with every `-c` applied. `--plan` prints the
directories and files a run of the spec would use. `--explain
TARGET` prints the steps catalyst runs for `TARGET` in order:
`snapshot`, `stage1`, `stage2`, `stage3`, `stage4`, `embedded`,
`livecd-stage1`, `livecd-stage2`, `diskimage-stage1`,
`diskimage-stage2` or `netboot`.

`-s TREEISH` makes a SquashFS snapshot of the ebuild repository,
as the `snapshot` target does: it clones the repository bare (or
fetches into it), checks the signature when
`repo_openpgp_key_path` is set, and pipes `git archive` into
`tar2sqfs`. `--repo-uri URI` selects where `stable` clones from.
Only below `storedir` is written; no root and no chroot is needed.

`--prepare` runs the first four steps of a stage build
(`unpack`, `config_profile_link`, `setup_confdir`,
`process_repos`): it unpacks the seed into the chroot directory
and writes the profile link and the repository configuration
there. It mounts nothing, enters no chroot and runs no package
manager. `--setup` binds the host directories and file systems
into the chroot in a private mount namespace and writes
`make.conf`, `resolv.conf`, `hosts` and the rest, then stops; no
mount outlives the run and nothing is built. `--run` copies the
`portuale` and `sestante` builders into the chroot and performs
the `run_local` and `preclean` steps of a stage1, stage2 or
stage3 build from the host. `--finish` runs `clean` and
`capture` after the build: it takes the build files out of the
stage, writes the stage tarball with its `.CONTENTS.gz` (and
`.DIGESTS` with `digests`), then removes the autoresume points
and the chroot. Finishing a stage needs root so the tarball
keeps its owners; `--no-root-check` allows a trial run whose
result is not a usable stage. `--finish` cannot be combined with
`--prepare`, `--setup` or `--run`.

The configuration layers are every `-c` file, else the default
`etc/catalyst/catalyst.conf` below the root when there is one.
A missing `options` list is reported as a warning, since
catalyst 4.2.0 stops without one.

Exit status is `0` when the check is clean (or the show, plan,
explain, snapshot or step printed), `1` when a problem was found
or a step failed, and `2` for a usage error, an unreadable file
or a refused action.

## OPTIONS

- `-f, --file SPEC` — the stage spec file to check, plan or build
- `--check` — validate the spec (the default when `-f` is given without `--show-config`, `--plan`, `--prepare`, `--finish` or `--explain`)
- `--show-config` — print the effective configuration and exit
- `--plan` — print the directories and files a run of the spec would use
- `--explain TARGET` — print the steps catalyst runs for `TARGET` in order
- `-s, --snapshot TREEISH` — make a SquashFS snapshot of the ebuild repository at `TREEISH`
- `--repo-uri URI` — where the `stable` treeish clones from (with `-s` only)
- `--prepare` — unpack the seed and write the profile link and repository configuration (needs `-f`)
- `--setup` — bind the host directories into the chroot in a private mount namespace (needs `-f`; implied by `--run`)
- `--run` — perform the `run_local` and `preclean` steps of a stage1, stage2 or stage3 build (needs `-f`)
- `--builder-dir DIR` — where the `portuale` and `sestante` builder binaries live (with `--run`)
- `--finish` — clean the stage and capture the tarball (needs `-f`; not with `--prepare`, `--setup` or `--run`)
- `--no-root-check` — allow `--prepare` or a trial `--finish` without root
- `-c, --config CONF` — read configuration from `CONF` (repeatable)
- `--versioned-cachedir` — carry the version stamp in the package and kernel cache paths
- `--unversioned-cachedir` — accepted for compatibility; the caches carry no version stamp without `--versioned-cachedir`
- `-a, --clear-autoresume` — refused: clearing the autoresume state is not done
- `-p, --purge` — refused: purging is not done
- `-P, --purgeonly` — refused: purging is not done
- `-T, --purgetmponly` — refused: purging is not done
- `-F, --fetchonly` — refused: fetching is not done
- `--enter-chroot` — refused: entering the chroot is not done
- `-d, --debug` — accepted for compatibility; currently changes nothing
- `-v, --verbose` — accepted for compatibility; currently changes nothing
- `--log-level, --log-file, --color, --nocolor, --trace, --profile` — accepted for compatibility; currently change nothing
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

Purging (`-a`, `-p`, `-P`, `-T`), fetching (`-F`) and
entering the chroot are refused by design, not queued: this
applet only checks, shows, plans, explains, snapshots and runs
the prepare, setup, run and finish steps.

## EXAMPLES

```
$ sestante catalyst --check
catalyst: a spec file (-f) is needed
usage: catalyst [-f SPEC] [--check] [--show-config] [--plan] [--explain TARGET] [-s TREEISH [--repo-uri URI]] [--prepare [--no-root-check]] [--setup] [--run [--builder-dir DIR]] [--finish [--no-root-check]] [-c CONF]... [--versioned-cachedir] [-V]
```

```
$ sestante catalyst --explain stage1
prepare: step: unpack
prepare: step: config_profile_link
prepare: step: setup_confdir
prepare: step: process_repos
build: step: bind
build: step: chroot_setup
build: step: setup_environment
build: step: enter_chroot (only with --enter-chroot)
build: step: run_local
build: step: preclean
finish: step: clean
finish: step: capture (not with -F)
```

```
$ sestante catalyst --help
usage: catalyst [-f SPEC] [--check] [--show-config] [--plan] [--explain TARGET] [-s TREEISH [--repo-uri URI]] [--prepare [--no-root-check]] [--setup] [--run [--builder-dir DIR]] [--finish [--no-root-check]] [-c CONF]... [--versioned-cachedir] [-V]
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-f`, `--check`, `--show-config`, `--plan` | supported | the read-only subset, as in Gentoo (unverified) |
| `--explain` | extra | no Gentoo equivalent: prints the steps a target would run |
| `-s`, `--repo-uri` | supported | the `snapshot` target, as in Gentoo (unverified) |
| `--prepare`, `--setup`, `--run`, `--finish` | supported | the stage build steps, as in Gentoo (unverified) |
| `-c`, `--versioned-cachedir` | supported | configuration layers and cache paths, as in Gentoo (unverified) |
| purge, fetch, enter-chroot | missing | refused: Gentoo purges, fetches and enters the chroot |
| `-d`, `-v` and the logging options | different | accepted; currently change nothing |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |

## COMMON OPTIONS

Every `sestante` applet accepts the same shared options, given after the
applet name: `sestante <applet> [shared] [applet args]`. A shared option
placed before the applet name is taken as the applet name and fails.

`--vdb=files` reads `<root>/var/db/pkg` (the default);
`--vdb=sqlite:PATH` and `--vdb=redb:PATH` read a SQLite or redb database
file instead. `--root=PATH` (or the `$ROOT` environment variable, default
`/`) relocates every path lookup. `--host=NAME` runs the applet on another
machine over SSH and relays its output. `--json` prints one JSON object per
result line instead of text. `--` ends option parsing: everything after it
is a positional argument.

The applet is the first argument (`sestante qlist ...`); when the binary is
invoked through a symlink named after an applet, that applet runs instead
and the first argument is already one of its options. Exit codes are `0`
when something matched, `1` when nothing matched, and `2` for a bad command
line or an unreadable database.

## SEE ALSO

sestante(1) and the `catalyst` tool from Gentoo.
