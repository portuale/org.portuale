# qsize(1) — calculate size usage

## NAME

`sestante qsize` totals up the files and bytes of installed packages
from the installed-package database (VDB).

## SYNOPSIS

```
usage: qsize [-f] [-s] [-S] [-m|-k|-b] [-i REGEXP] [-F FORMAT] [-v] [pkgname]...  : calculate size usage
```

## DESCRIPTION

`qsize` measures each matching installed package: the file count
(hard links counted once in parentheses when they differ), the
non-file count, and the byte total in human units. With no package
arguments every installed package is measured. `-s` appends a `Totals`
line, `-S` prints only that line, and `-i` excludes files whose path
matches the regular expression.

Exit status is `0` when a package matched and `1` when none did.

## OPTIONS

- `-f, --filesystem` — add up the sizes of the files on disk instead of the sizes recorded in the database
- `-s, --sum` — append a `Totals` line for the whole selection
- `-S, --sum-only` — print only the `Totals` line
- `-m, --megabytes` — print sizes in whole MiB
- `-k, --kilobytes` — print sizes in whole KiB
- `-b, --bytes` — print sizes in bytes
- `-i, --ignore REGEXP` — skip files whose path matches the regular expression
- `-v, --verbose` — print full `category/package-version` names
- `-F, --format FORMAT` — print the per-package name with `%{X}` (or `<unset>`) and `%[X]` (or empty) placeholders
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante qsize app-alternatives/awk
app-alternatives/awk: 2 files, 5 non-files, 15
```

```
$ sestante qsize -s app-alternatives/awk app-alternatives/gzip
app-alternatives/awk: 2 files, 5 non-files, 15
app-alternatives/gzip: 6 files, 5 non-files, 87
Totals: 8 files, 10 non-files, 102
```

```
$ sestante qsize -S -b app-alternatives/awk app-alternatives/gzip
Totals: 8 files, 10 non-files, 102 bytes
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-f`, `--filesystem` | supported | sizes of the files on disk, as in Gentoo (unverified) |
| `-s`, `-S` | supported | `Totals` line appended or alone, as in Gentoo |
| `-m`, `-k`, `-b` | supported | MiB, KiB and byte units, as in Gentoo (unverified) |
| `-i`, `--ignore` | supported | path regular expression, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | full versions, as in Gentoo |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-F`, `--format` | supported | per-package name from the format, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qsize (sestante) VERSION` |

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

sestante(1), qlist(1), and the `qsize` tool from Gentoo portage-utils.
