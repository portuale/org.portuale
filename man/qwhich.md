# qwhich(1) — find path to the installed pkg

## NAME

`sestante qwhich` prints where an installed package lives in the
installed-package database (VDB).

## SYNOPSIS

```
usage: qwhich -[Ibt] [-d] [-p] <pkg>...  : find path to pkg
```

## DESCRIPTION

`qwhich` matches each argument against the installed packages,
the binpkgs, or the repository tree, and
prints the path of the package's ebuild file inside the database. One
location flag is required: `-I` for installed packages, `-b` for
binpkgs under `$PKGDIR`, `-t` for the tree. `-d` prints the package directory rather
than the ebuild file, and `-p` prints the package name instead of a
path.

Exit status is `0` when a package matched and `1` when none did.

## OPTIONS

- `-I, --vdb` — look in the installed-package database
- `-b, --binpkg` — look in the binpkgs under `$PKGDIR`
- `-t, --tree` — look in the repository tree
- `-d, --dir` — print the package directory instead of the ebuild path
- `-p, --pretty` — print the package name instead of a path
- `-v, --verbose` — accepted for compatibility; currently changes nothing
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-R, --repo` — needs the repository layer and is not implemented yet
- `-f, --first` — needs the repository layer and is not implemented yet
- `-l, --latest` — needs the repository layer and is not implemented yet
- `-T, --novirtual` — needs the repository layer and is not implemented yet
- `-A, --noacct` — needs the repository layer and is not implemented yet
- `-F, --format` — needs the repository layer and is not implemented yet

## EXAMPLES

```
$ sestante qwhich -I app-shells/bash
/var/db/pkg/app-shells/bash-5.3_p20-r1/bash-5.3_p20-r1.ebuild
```

```
$ sestante qwhich -I -d app-shells/bash
/var/db/pkg/app-shells/bash-5.3_p20-r1
```

```
$ sestante qwhich -I -p app-shells/bash
app-shells/bash
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-I` | supported | installed packages are reported, as in Gentoo (unverified) |
| `-b`, `--binpkg` | supported | the file the package really is under `$PKGDIR`, as in Gentoo except on a gpkg tree (Gentoo rebuilds a `.tbz2` name there; unverified) |
| `-t`, `--tree` | supported | ebuild paths in the tree, as in Gentoo (unverified) |
| `-d`, `--dir` | supported | package directory, as in Gentoo (unverified) |
| `-p`, `--pretty` | supported | package name, as in Gentoo (unverified) |
| `-v`, `--verbose` | different | accepted; currently has no visible effect |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-R`, `-f`, `-l`, `-T`, `-A`, `-F` | missing | rejected with `needs the repository layer and is not implemented yet` (Gentoo behavior unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qwhich (sestante) VERSION` |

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

sestante(1), qlist(1), qfile(1), and the `qwhich` tool from Gentoo portage-utils.
