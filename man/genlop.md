# genlop(1) — the merge, unmerge and sync history from emerge.log

## NAME

`genlop` lists the merges, unmerges and syncs recorded in
`emerge.log`.

## SYNOPSIS

```
usage: genlop [-c] [-e] [-f LOGFILE]... [-g] [-i] [-l] [-p] [-q] [-r] [-s|-S] [-t] [-u] [-n] [--date DATE [--date DATE]] [category/package]...
```

## DESCRIPTION

`genlop` parses the finished merge and unmerge operations in
`emerge.log` (by default `<root>/var/log/emerge.log`, or the files
named with `-f`) and prints the events for the named packages in
time order. With `-l` it lists every merge, with `-u` every
unmerge, with `-r` the syncs and git pulls instead, and with `-t`
each merge is followed by how long it took. `--date` restricts the
events to a date or range. `-s` matches package names
case-insensitively, `-S` case-sensitively. `-c` reports the merge
running now (sandbox processes under `<root>/proc` joined to the
unfinished starts in the log), `-i` prints totals, the average and the
installed ebuilds for the matching packages, `-p` predicts pending
merges from the named arguments or piped `emerge -p` lines, and `-q`
parses as a no-op (Gentoo queries a now-dead web service).

Exit status is `0` when something was shown, `1` when nothing
matched, and `2` for a usage error or an unreadable log.

## OPTIONS

- `-e` — accepted for compatibility; currently changes nothing
- `-f LOGFILE` — read this log file instead of the default; may be given more than once
- `-g, --gmt` — print the times in UTC instead of local time
- `-l, --list` — list every merge in the log
- `-r, --rsync` — list the syncs and git pulls instead of merges
- `-s, --search` — match package names case-insensitively
- `-S` — match package names case-sensitively
- `-t, --time` — also print how long each merge took
- `-u, --unmerge` — list unmerges (with `-l`, both merges and unmerges)
- `-c, --current` — show the merge running now instead of the log
- `-i, --info` — totals, average merge time and installed ebuilds for the matching packages
- `-p, --pretend` — predict pending merges from the arguments or piped `emerge -p` lines
- `-q` — accepted for compatibility; changes nothing
- `-n, --nocolor` — accepted for compatibility; output is never colored
- `- --date DATE` — only events on this date (or between two dates); takes the date words off the command line
- `-h, -?, --help` — print the usage line and exit
- `-v, --version` — print the version line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante genlop app-shells/bash
 * app-shells/bash

     Sat Feb 22 23:28:51 2025 >>> app-shells/bash-5.2_p37
     Sat Mar 15 09:06:42 2025 >>> app-shells/bash-5.2_p37
     Fri Mar 21 00:43:36 2025 >>> app-shells/bash-5.2_p37
     Sun May 11 15:41:55 2025 >>> app-shells/bash-5.2_p37-r3
```

Only the first merges are shown; the full list follows the log on
this host, and the dates are in local time.

```
$ sestante genlop -t app-shells/bash
 * app-shells/bash

     Sat Feb 22 23:28:51 2025 >>> app-shells/bash-5.2_p37
       merge time: 3 minutes and 57 seconds.

     Sat Mar 15 09:06:42 2025 >>> app-shells/bash-5.2_p37
       merge time: 2 minutes and 4 seconds.
```

```
$ sestante genlop -l
 * packages merged:

     Sat Feb 22 22:50:18 2025 >>> sys-devel/gnuconfig-20240728
     Sat Feb 22 22:50:23 2025 >>> virtual/libintl-0-r2
     Sat Feb 22 22:50:29 2025 >>> virtual/libiconv-0-r2
     Sat Feb 22 22:50:35 2025 >>> dev-libs/libffi-3.4.7
```

Only the first merges are shown; the log holds tens of thousands
of events on this host.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-l`, `--list` | supported | lists every merge, as in Gentoo (unverified) |
| `-u`, `--unmerge` | supported | lists unmerges, as in Gentoo (unverified) |
| `-t`, `--time` | supported | prints the merge time, as in Gentoo (unverified) |
| `-r`, `--rsync` | supported | lists syncs and git pulls, as in Gentoo (unverified) |
| `-f` | supported | reads the named log files, oldest first, as in Gentoo (unverified) |
| `-s`, `--search`, `-S` | supported | case-insensitive and case-sensitive matching, as in Gentoo (unverified) |
| `-g`, `--gmt` | supported | UTC times, as in Gentoo (unverified) |
| `--date` | supported | restricts to a date or range, as in Gentoo (unverified) |
| `-e`, `-n`, `--nocolor` | different | accepted; currently have no visible effect |
| `-c`, `--current` | supported | the merge running now, from `<root>/proc` and the log, as in Gentoo (unverified) |
| `-i`, `--info` | supported | totals, average and installed ebuilds, as in Gentoo (unverified) |
| `-p`, `--pretend` | supported | pending-merge prediction, as in Gentoo (unverified) |
| `-q` | different | accepted; the Gentoo web query is dead, so it is a no-op |
| `-v`, `--version` | supported | prints `genlop (sestante), behaviour of genlop 0.30.12`, as in Gentoo (unverified) |
| `-h`, `-?`, `--help` | supported | prints the usage line, as in Gentoo |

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

sestante(1), qlop(1), and the `genlop` tool from Gentoo app-portage/genlop.
