# elogv(1) — list elog files with message counts

## NAME

`sestante elogv` lists the elog files with the number of
`INFO`/`WARN`/`ERROR`/`LOG`/`QA` messages each one holds.

## SYNOPSIS

```
usage: elogv [-f TEXT]  : list the elog files with the number of INFO/WARN/ERROR/LOG/QA messages
```

## DESCRIPTION

`elogv` summarizes every elog file: one line per file with the count
of each message class. `-f` keeps only the files whose text matches.
This applet only lists; the interactive viewer flags belong to Gentoo's
`elogv` and are rejected here.

Exit status is `0` when something was listed and `1` when nothing
matched.

## OPTIONS

- `-f, --filter TEXT` — only list files containing `TEXT`
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None parked: the interactive viewer flags are rejected (they belong to
the interactive viewer; sestante only lists), not queued.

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
| viewer flags | different | rejected: Gentoo's `elogv` is an interactive viewer; sestante only lists |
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
