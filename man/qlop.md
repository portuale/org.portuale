# qlop(1) — emerge log analyser

## NAME

`sestante qlop` analyses the emerge log: merge times, averages,
predictions, syncs and unmerges.

## SYNOPSIS

```
usage: qlop [-ctapHMmuUsElerv] [-d DATE] [-f FILE] [-w FILE] [-F FORMAT] [-q] [atom]...  : emerge log analyser
```

## DESCRIPTION

`qlop` reads the emerge log (`/var/log/emerge.log`, or the file named
by `-f`) and reports on past emerges. With no mode flag it shows merge
times and syncs; mode flags select summaries instead: `-c` averages per
package, `-a` averages across the selection, `-p` predicts the time of
the next merge, `-t` lists merge times, `-m`/`-u`/`-U` restrict to
merges, unmerges and autocleans, `-s` lists syncs, `-E` combines the
merge-like views, `-e` shows end times and `-l` shows the last merge.

The optional atoms restrict every view to matching packages; `-w`
reads additional atoms from a file. `-d` keeps only log entries after
a date (give twice for a date range). Exit status is `0` when
something was shown and `1` when nothing matched.

## OPTIONS

- `-r, --running` — show the merges running now: unfinished starts in the log matched with the sandbox processes under `<root>/proc`
- `-c, --summary` — average time per package, with a total
- `-t, --time` — list the time of each merge
- `-a, --average` — average time across the selection
- `-p, --predict` — predict the time of the next merge from the average
- `-H, --human` — spell out durations (`3 minutes, 57 seconds`)
- `-M, --machine` — print raw seconds instead of formatted durations
- `-m, --merge` — restrict to merges
- `-u, --unmerge` — restrict to unmerges
- `-U, --autoclean` — restrict to autocleans
- `-s, --sync` — list syncs
- `-E, --emerge` — combine the merge, unmerge, autoclean and last-merge views
- `-e, --endtime` — show end times instead of start times
- `-l, --lastmerge` — show only the last merge
- `-d, --date DATE` — keep only entries after `DATE`; give twice for a range
- `-f, --logfile FILE` — read `FILE` instead of the default emerge log
- `-w, --atoms FILE` — read additional package atoms from `FILE`
- `-F, --format FORMAT` — print package names with `%{X}`/`<unset>` and `%[X]` placeholders instead of `category/name`
- `-v, --verbose` — print full `category/package-version` names
- `-q, --quiet` — print less (also silences dropped-flag warnings)
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every option of the usage line is handled.

## EXAMPLES

```
$ sestante qlop -c app-shells/bash
app-shells/bash: 2′28″ average for 24 merges
total: 59′18″ for 24 merges
```

```
$ sestante qlop -l
2026-11-29T16:17:54 >>> dev-perl/Date-Manip: 32s
2026-11-29T16:18:26 >>> app-portage/genlop: 8s
```

```
$ sestante qlop -u
2025-02-23T21:59:41 <<< dev-python/zstandard
2025-02-23T21:59:42 <<< dev-lang/rust-bin
2025-02-23T21:59:44 <<< llvm-core/lld-toolchain-symlinks
```

The last example shows the first three unmerge lines.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-c`, `-t`, `-a`, `-p` | supported | summaries, times, averages and predictions, as in Gentoo (unverified) |
| `-H`, `-M` | supported | spelled-out and raw-seconds durations, as in Gentoo (unverified) |
| `-m`, `-u`, `-U`, `-s`, `-E` | supported | merge, unmerge, autoclean, sync and combined views, as in Gentoo (unverified) |
| `-e`, `-l` | supported | end times and last merge, as in Gentoo (unverified) |
| `-d`, `-f`, `-w` | supported | date range, log file and atoms file, as in Gentoo (unverified) |
| `-F`, `--format` | supported | `%{X}`/`<unset>` and `%[X]` name placeholders, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | full versions, as in Gentoo (unverified) |
| `-q`, `--quiet` | supported | quieter output, as in Gentoo (unverified) |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-r`, `--running` | supported | running merges, as in Gentoo (unverified); the ETA is shown as unknown |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qlop (sestante) VERSION` |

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

sestante(1), and the `qlop` tool from Gentoo portage-utils.
