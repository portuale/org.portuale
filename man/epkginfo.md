# epkginfo(1) — show information about a package

## NAME

`epkginfo` shows what the repository tree knows about a package:
description, keywords, license, maintainer, USE flags and upstream data.

## SYNOPSIS

```
usage: epkginfo [-d] [-k] [-l] [-m] [-r] [-u] [-U] [-x] <package>...  : show information about a package
```

## DESCRIPTION

`epkginfo` matches each argument against the ebuilds in the
repository tree and prints what the tree knows: the maintainers from
`metadata.xml`, the upstream rows (changelog, bug address, remote
identifiers), the homepage, the keywords of every version, the
license, and the local USE flags with their descriptions. With no
display flag the full report is printed; each display flag narrows
it to one part. `-r` lists the keyword table newest-first.

Matching is by exact `category/package` or bare package name, with
`--root=PATH` relocating the tree. Exit status is `0` when every
name matched something and `1` when a name matched no package.

## OPTIONS

- `-d, --description` — only the short description
- `-k, --keywords` — only the per-version keyword rows (`version:slot: keywords`)
- `-l, --license` — only the license
- `-m, --maintainer` — only the maintainer addresses
- `-r, --reverse` — list the keyword table newest-first
- `-u, --useflags` — only the local USE flags with their descriptions
- `-U, --upstream` — only the upstream rows (changelog, bugs, remote identifiers)
- `-x, --xml` — only the raw `metadata.xml`
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-N, --no-pipe` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-S, --stablereq` — needs the bug tracker data and is not implemented yet

## EXAMPLES

```
$ sestante epkginfo -d app-shells/bash
The standard GNU Bourne again shell
```

```
$ sestante epkginfo -l app-shells/bash
GPL-3+
```

```
$ sestante epkginfo -m app-shells/bash
base-system@gentoo.org
```

```
$ sestante epkginfo -u app-shells/bash
bashlogger
Log ALL commands typed into bash; should ONLY be used in restricted environments such as honeypots

mem-scramble
Build with custom malloc/free overwriting allocated/freed memory
```

Only the first two flags are shown; the full list of bash USE flags
follows in the real output.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-d`, `--description` | supported | short description, as in Gentoo (unverified) |
| `-k`, `--keywords` | supported | per-version keyword rows, as in Gentoo (unverified) |
| `-l`, `--license` | supported | license, as in Gentoo (unverified) |
| `-m`, `--maintainer` | supported | maintainer addresses, as in Gentoo (unverified) |
| `-r`, `--reverse` | supported | newest version first in the keyword table, as in Gentoo (unverified) |
| `-u`, `--useflags` | supported | local USE flags with descriptions, as in Gentoo (unverified) |
| `-U`, `--upstream` | supported | upstream rows, as in Gentoo (unverified) |
| `-x`, `--xml` | supported | raw `metadata.xml`, as in Gentoo (unverified) |
| `-q`, `--quiet`, `-N`, `--no-pipe` | different | accepted; currently have no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-S`, `--stablereq` | missing | rejected with `needs the bug tracker data and is not implemented yet` (Gentoo behavior unverified) |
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

sestante(1), equery(1), and the `epkginfo` tool from Gentoo app-portage/epkginfo.
