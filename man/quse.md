# quse(1) — find installed pkgs using useflags

## NAME

`sestante quse` finds installed packages that use the named USE flags.

## SYNOPSIS

```
usage: quse [-a] [-e] [-L] [-D] [-I] [-p ATOM] [-R] [-F FORMAT] [-v] [-q] <useflag>... : find pkgs using useflags
```

## DESCRIPTION

`quse` reads the `IUSE` of every installed package from the
installed-package database (VDB), or of every ebuild in the
repository tree without `-I`, and prints the packages using any of
the named flags, each with its full flag list (`+` marks an enabled
flag). `-a` lists every ebuild (or every installed package with
`-I`) instead of matching flags, `-L` matches `LICENSE` instead of
`IUSE`, `-D` prints flag descriptions from the profile files, and
`-F` formats rows with atom placeholders. `-e` matches the whole flag name exactly, `-p`
restricts the search to packages matching the atom, and `-R` appends
the repository.

Exit status is `0` when a package has the flag and `1` when none does.

## OPTIONS

- `-I, --installed` — search installed packages instead of the tree
- `-a, --all` — list every ebuild (or every installed package with `-I`) instead of matching flags
- `-L, --license` — match `LICENSE` instead of `IUSE`
- `-D, --describe` — print flag descriptions from the profile files
- `-F, --format FORMAT` — format rows with atom `%[X]`/`%{X}` placeholders
- `-e, --exact` — match the whole flag name exactly instead of a substring
- `-p, --package ATOM` — only consider packages matching `ATOM`
- `-R, --repo` — append the repository (`::gentoo`)
- `-v, --verbose` — print full `category/package-version` names
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante quse -I mem-scramble
app-shells/bash: afs bashlogger examples mem-scramble +net nls plugins pgo +readline verify-sig
```

```
$ sestante quse -I -e readline -p app-shells/bash
app-shells/bash: afs bashlogger examples mem-scramble +net nls plugins pgo +readline verify-sig
```

```
$ sestante quse -I nosuchflag
```

The last example prints nothing and exits with status `1`.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-I`, `--installed` | supported | installed packages are searched, as in Gentoo |
| `-e`, `--exact` | supported | whole-name matching, as in Gentoo (unverified) |
| `-p`, `--package` | supported | restricts to matching packages, as in Gentoo (unverified) |
| `-R`, `--repo` | supported | appends `::repository`, as in Gentoo |
| `-v`, `--verbose` | supported | full versions, as in Gentoo (unverified) |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-a`, `-L`, `-D`, `-F` | supported | tree search, license matching, descriptions and formatting, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `quse (sestante) VERSION` |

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

sestante(1), qlist(1), and the `quse` tool from Gentoo portage-utils.
