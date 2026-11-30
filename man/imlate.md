# imlate(1) — find packages that are late on an architecture

## NAME

`imlate` lists packages whose newest version is not yet stable (or
keyworded) on the main architecture although the target architecture
has it.

## SYNOPSIS

```
usage: imlate [-m ARCH] [-t ARCH] [--mtime DAYS] [-s] [-k] [-M MAINTAINER] [-C CATEGORIES] [-f FILE] [package]...  : find packages that are late on an architecture
  -f, --file FILE        write the result into FILE [stdout]
  -m, --main ARCH        set the main architecture [amd64]
  -t, --target ARCH      set the target architecture [x86]
  --mtime DAYS           minimum age of the ebuild in days [30]
  -s, --stable           show only stable candidates
  -k, --keyword          show only keyword candidates (-s and -k together is the default)
  -M, --maintainer M     show only packages of that maintainer
  -C, --category, --categories CATS  only these categories (comma separated)
  --version              show the version
  -h, --help             show this help
```

## DESCRIPTION

`imlate` reads the repository tree and compares, for every package,
the best version stable (or keyworded) on the target architecture
with the newest version stable (or keyworded) on the main
architecture. A package is late when the target is ahead: the report
shows the maintainer's version against the best version. Only
ebuilds older than `--mtime` days count, so brand-new versions do
not flood the report. With no `-s` or `-k` both stable and keyword
candidates are shown.

Exit status is `0` when the report was written and `2` for a usage
error or an unreadable tree.

## OPTIONS

- `-m, --main ARCH` — the main architecture (default `amd64`)
- `-t, --target ARCH` — the target architecture (default `x86`)
- `- --mtime DAYS` — minimum age of the ebuild in days (default `30`)
- `-s, --stable` — show only stable candidates
- `-k, --keyword` — show only keyword candidates
- `-M, --maintainer M` — show only packages of that maintainer
- `-C, --category, --categories CATS` — only these categories (comma separated)
- `-f, --file FILE` — write the result into `FILE` instead of standard output
- `- --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

```
$ sestante imlate -C app-shells
Generated on: Mon Nov 30 00:27:49 GMT 2026
============================================================
0 Stable and 0 Keyword(~) candidates for 'gentoo' on 'amd64'
============================================================

category/package[:SLOT]) our version best version
-------------------------------------------------
```

On this host no `app-shells` package is late; the report body after
the dashes is empty. The date line follows the host clock.

```
$ sestante imlate -s -C app-shells
Generated on: Mon Nov 30 00:27:49 GMT 2026
===========================================
0 Stable candidates for 'gentoo' on 'amd64'
===========================================

category/package[:SLOT]) our version best version
-------------------------------------------------
```

```
$ sestante imlate -C app-shells -f /tmp/imlate-out.txt
```

With `-f` the table goes to the file and the command prints
nothing; `/tmp/imlate-out.txt` then holds the full report
including the column headings.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-m`, `--main` | supported | sets the main architecture, as in Gentoo (unverified) |
| `-t`, `--target` | supported | sets the target architecture, as in Gentoo (unverified) |
| `--mtime` | supported | minimum ebuild age in days, as in Gentoo (unverified) |
| `-s`, `--stable`, `-k`, `--keyword` | supported | restrict to stable or keyword candidates, as in Gentoo (unverified) |
| `-M`, `--maintainer` | supported | restrict to one maintainer, as in Gentoo (unverified) |
| `-C`, `--category`, `--categories` | supported | restrict to categories, as in Gentoo (unverified) |
| `-f`, `--file` | supported | writes the report to a file, as in Gentoo (unverified) |
| `--version` | supported | prints the version, as in Gentoo (unverified) |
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

sestante(1), eshowkw(1), and the `imlate` tool from Gentoo app-portage/imlate.
