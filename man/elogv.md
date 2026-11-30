# elogv(1) — browse elog files with message counts

## NAME

`sestante elogv` lists the elog files with the number of
`INFO`/`WARN`/`ERROR`/`LOG`/`QA` messages each one holds, and on a
terminal opens a viewer to browse them.

## SYNOPSIS

```
usage: elogv [-f TEXT] [--help]
```

## DESCRIPTION

Without a terminal, with `--json`, or with `-f TEXT`, `elogv`
summarizes every elog file: one line per file with the count
of each message class. `-f` keeps only the files whose text
matches.

On a terminal (standard input and standard output are both a
terminal) with no `--json` and no `-f`, `elogv` opens the
full-screen viewer instead: a search box at the top, a table of
the log files in the upper half with one row per log, and the
full text of the selected log in the lower half. The last line
shows the position, how many logs are shown out of the total,
the number of elog files, the sort order, the filter, and the
key hints.

Each row shows `Category`, `Package`, `Type` and `Date`. `Type`
is the highest message class the file holds (`ERROR`, `WARN`,
`LOG`, `QA`, `INFO`, in that order). The table starts sorted by
`Date`, newest first. Packages named in the world file print in
bold; every other package prints normally. The viewer keeps no
memory: every restart resets the sort, the search and the
selection, and nothing is written anywhere. The list refreshes
while it is open, so logs that appear in the filesystem show up,
keeping the selected log when it is still there.

Exit status is `0` when something was listed and `1` when nothing
matched.

## OPTIONS

- `-f, --filter TEXT` — only list files containing `TEXT` (no viewer)
- `-h, --help` — print the usage line and exit

Viewer keys:

```
/             edit the search (filters on category/package); Enter or Esc ends it, Ctrl-U clears it
j, k, arrows  move the selection
f, b, PgDn, PgUp  move the selection by ten
g, G, Home, End   first and last log
a, p, c, t   sort by Category, Package, Type, Date (press again to reverse)
r             reverse the current order
Space         scroll the selected log by one page (wraps at the end)
q, Esc        quit
```

## NOT YET IMPLEMENTED

Compressed logs are not read, and the viewer has no in-TUI help
screen: the keys above are the whole interface.

## EXAMPLES

```
$ sestante elogv
dev-libs/elogmsgpkg-1.0  2026-10-11 21:10:55  INFO=0 WARN=1 ERROR=0 LOG=1 QA=0
dev-libs/elogmsgpkg-1.0  2026-10-11 20:53:44  INFO=0 WARN=1 ERROR=0 LOG=1 QA=0
```

```
$ sestante elogv -f mesa
media-libs/mesa-26.0.4  2026-04-02 19:32:26  INFO=0 WARN=1 ERROR=0 LOG=0 QA=0
media-libs/mesa-26.0.3  2026-03-21 14:00:03  INFO=0 WARN=1 ERROR=0 LOG=0 QA=0
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-f`, `--filter` | supported | text filter, as in Gentoo (unverified) |
| viewer | different | one viewer joining Gentoo's `elogv` and `elogviewer`; columns, keys and status line per this page |
| `Type` column | different | highest class present; Gentoo's viewers order classes differently (unverified) |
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

sestante(1), eread(1), and the `elogv` tool from Gentoo gentoolkit.
