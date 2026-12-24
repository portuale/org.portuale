# qgrep(1) — grep installed ebuilds

## NAME

`sestante qgrep` searches the ebuilds of installed packages for a
pattern, like `grep` scoped to the installed set.

## SYNOPSIS

```
usage: qgrep [-J|-E] [-I] [-i] [-e|-x] [-N] [-c|-l|-L] [-s] [-S SKIP] [-B N] [-A N] [-R] [-v] [-q] <pattern> [pkgname]...  : grep ebuilds, installed ebuilds (-J) or eclasses (-E)
```

## DESCRIPTION

`qgrep` scans ebuild files for the pattern and prints `path:line`
hits. Without `-J` or `-E` the repository tree is searched (every
ebuild of every configured repository); `-J` searches the ebuilds of
installed packages instead, and `-E` searches each repository's
eclass files. The
pattern is a plain substring unless `-e` or `-x` asks for a regular
expression.

Output selection flags change what is printed: `-c` prints per-file
hit counts, `-l` prints only the paths of files with a hit, `-L`
prints only the paths of files without one, and `-N` prefixes each hit
with the owning atom instead of the file path. Exit status is `0` when
a line (or, with `-l`/`-L`, a file) was reported and `1` otherwise.

## OPTIONS

- `-J, --installed` — search the ebuilds of installed packages instead of the tree
- `-E, --eclass` — search the eclass files of each repository instead of the tree
- `-I, --invert-match` — report lines that do not match
- `-i, --ignore-case` — match case-insensitively
- `-e, --regexp` — treat the pattern as a regular expression
- `-x, --extended` — treat the pattern as an extended regular expression
- `-N, --atom-name` — prefix hits with the owning atom instead of the file path (implies per-package grouping with `-R`)
- `-c, --count` — print per-file hit counts instead of matching lines
- `-l, --list` — print only the paths of files with a hit
- `-L, --invert-list` — print only the paths of files without a hit
- `-s, --skip-comments` — skip comment lines (starting with `#`)
- `-S, --skip SKIP` — skip files whose path contains `SKIP`
- `-B, --before N` — also print the `N` lines before each hit
- `-A, --after N` — also print the `N` lines after each hit
- `-R, --repo` — append the repository (`::gentoo`) to the hit prefix
- `-v, --verbose` — print matching line numbers; give twice for `path:lineno:line`
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante qgrep -J HOMEPAGE app-shells/bash
app-shells/bash/bash-5.3_p20-r1.ebuild:HOMEPAGE="https://tiswww.case.edu/php/chet/bash/bashtop.html https://git.savannah.gnu.org/cgit/bash.git"
```

```
$ sestante qgrep -J -l DESCRIPTION app-alternatives/awk
app-alternatives/awk/awk-4.ebuild
```

```
$ sestante qgrep -J -N -e 'HOMEPAGE=.*gnu' app-shells/bash
app-shells/bash-5.3_p20-r1:HOMEPAGE="https://tiswww.case.edu/php/chet/bash/bashtop.html https://git.savannah.gnu.org/cgit/bash.git"
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-J`, `--installed` | supported | installed ebuilds are searched, as in Gentoo |
| `-I`, `--invert-match` | supported | non-matching lines, as in Gentoo (unverified) |
| `-i`, `--ignore-case` | supported | case-insensitive matching, as in Gentoo |
| `-e`, `-x` | supported | regular and extended regular expressions, as in Gentoo (unverified) |
| `-N`, `--atom-name` | supported | atom prefix instead of the file path, as in Gentoo (unverified) |
| `-c`, `-l`, `-L` | supported | counts, file lists and inverted file lists, as in Gentoo (unverified) |
| `-s`, `--skip-comments` | supported | comment lines are skipped, as in Gentoo (unverified) |
| `-S`, `--skip` | supported | files whose path contains the argument are skipped, as in Gentoo (unverified) |
| `-B`, `-A` | supported | leading and trailing context lines, as in Gentoo (unverified) |
| `-R`, `--repo` | supported | appends `::repository`, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | line numbers once repeated, as in Gentoo (unverified) |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-E`, `--eclass` | supported | eclass files are searched, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qgrep (sestante) VERSION` |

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

sestante(1), qsearch(1), qlist(1), and the `qgrep` tool from Gentoo portage-utils.
