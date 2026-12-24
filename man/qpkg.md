# qpkg(1) — binary packages in PKGDIR

## NAME

`sestante qpkg` lists and cleans the binary packages in `PKGDIR`.

## SYNOPSIS

```
usage: qpkg [-c|-E|-l] [-p] [-P pkgdir] [atom]...  : binary packages in PKGDIR
```

## DESCRIPTION

`sestante qpkg` works with the binpkg files (`.gpkg.tar`, `.tbz2`)
below the packages directory. `-l` lists the binpkgs, optionally
restricted to atoms. `-c` lists the binpkgs with no installed package
left and `-E` the binpkgs with no ebuild left in the tree; without
`-p` those two delete the files they list, with `-p` they only pretend
and report the space that would be freed. With atoms but no mode flag
`qpkg` shows what building would do — without `-p` that form is
refused, because it would write files.

`-P` points at another packages directory. Exit status is `0` on
success, `1` when nothing matched, and `2` on a usage error or a form
that would write.

## OPTIONS

- `-c, --clean` — list (and without `-p`, delete) binpkgs with no installed package left
- `-E, --eclean` — list (and without `-p`, delete) binpkgs with no ebuild left in the tree
- `-l, --list` — list binpkgs, optionally restricted to atoms
- `-p, --pretend` — do not delete anything; with atoms, show what building would do
- `-P, --pkgdir PKGDIR` — use `PKGDIR` instead of the configured packages directory
- `-v, --verbose` — accepted for compatibility; currently changes nothing
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

```
$ sestante qpkg -l 'app-text/libspectre'
app-text/libspectre-0.2.12
```

```
$ sestante qpkg -p app-shells/bash
 - app-shells/bash-5.3_p20-r1:
 * Packages can be found in /.gentoo/cache/binpkgs
```

```
$ sestante qpkg -E -p
 * Total space that would be freed in packages directory: 0 KiB
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-c`, `--clean` | supported | outdated binpkgs are listed and, without `-p`, deleted, as in Gentoo (unverified) |
| `-E`, `--eclean` | supported | binpkgs missing from the tree are listed and, without `-p`, deleted, as in Gentoo (unverified) |
| `-l`, `--list` | supported | lists binpkgs for the atoms, as in Gentoo (unverified) |
| `-p`, `--pretend` | supported | nothing is deleted and the freed space is reported, as in Gentoo (unverified) |
| `-P`, `--pkgdir` | supported | another packages directory, as in Gentoo (unverified) |
| `-v`, `--verbose` | different | accepted; currently has no visible effect |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qpkg (sestante) VERSION` |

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

sestante(1), qtbz2(1), qxpak(1), and the `qpkg` tool from Gentoo portage-utils.
