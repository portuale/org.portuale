# qfile(1) — find which installed package owns a file

## NAME

`qfile` prints the installed package that owns each file or bare filename
given. It reads the installed-package database (VDB).

## SYNOPSIS

```
usage: qfile [-S] [-d] [-v] [-q] [-F FORMAT] [-o] [-x ATOM] <filename>...  : list all pkgs owning files
```

## DESCRIPTION

`qfile` looks up each argument in the `CONTENTS` of every installed
package. An argument containing a `/` is treated as a path: `.` and `..`
are folded, symlinks are not followed, and the lookup also tries the path
as seen through a symlinked parent directory. A bare filename matches any
installed file with that basename (directories only with `-d`). Exit status
is `0` when some argument has an owner and `1` when none has.

## OPTIONS

- `-F, --format FORMAT` — print the matched atom with `%{X}` (or `<unset>`) and `%[X]` (or empty) placeholders
- `-S, --slots` — append the main slot (`:0`)
- `-R, --root-prefix` — accepted for compatibility; currently has no effect
- `-d, --dir` — with a bare filename, also match directories
- `-P, --skip-plibreg` — accepted for compatibility; currently has no effect
- `-v, --verbose` — print full `category/package-version` names and, for symlinks, their targets (`-> target`)
- `-q, --quiet` — print only the package name, without `: path`; with `-o`, print nothing (the exit status alone tells)
- `-o, --orphans` — print each argument no installed package owns (as typed) instead of its owner; exit `1` when any is an orphan
- `-x, --exclude ARG` — skip package `ARG` when listing orphans
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante qfile /bin/bash
app-shells/bash: /bin/bash
```

```
$ sestante qfile -v /bin/rbash
app-shells/bash-5.3_p20-r1: /bin/rbash -> bash
```

```
$ sestante qfile -F '%{CATEGORY}/%{PN}:%{SLOT}' -q /bin/bash
app-shells/bash:0
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-F`, `--format` | supported | `%{X}` prints the part or `<unset>`, `%[X]` prints the part or nothing, as in Gentoo |
| `-S`, `--slots` | supported | appends the main slot only (`:0`), as in Gentoo |
| `-R`, `--root-prefix` | different | accepted; currently has no effect (Gentoo trusts `$ROOT`-prefixed arguments, unverified) |
| `-d`, `--dir` | supported | with a bare filename, also matches directories, as in Gentoo |
| `-o`, `--orphans`, `-x`, `--exclude` | supported | orphan arguments printed as typed, one package skipped, as in Gentoo (unverified) |
| `-P`, `--skip-plibreg` | different | accepted; currently has no effect (unverified) |
| `-v`, `--verbose` | supported | full versions and symlink targets, as in Gentoo |
| `-q`, `--quiet` | supported | package name only, as in Gentoo |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qfile (sestante) VERSION` |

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

sestante(1), qlist(1), and the `qfile` tool from Gentoo portage-utils.
