# qlist(1) — list files owned by installed packages

## NAME

`qlist` lists the files an installed package owns, or just the installed
package names. It reads the installed-package database (VDB).

## SYNOPSIS

```
usage: qlist [-I] [-S[S]] [-R] [-e] [-d] [-o] [-s] [-v] [-q] [--showdebug] <pkgname>...  : list files owned by pkgname
```

## DESCRIPTION

`qlist` matches each package argument against every installed package and
prints the files that package installed (from `CONTENTS`), or, with `-I`,
the package names. Without a type filter it prints everything but
directories; `-d`, `-o` and `-s` narrow the listing to one entry type.
Debug paths under `/usr/lib/debug` and `/usr/src/debug` stay hidden unless
`--showdebug` is given.

## OPTIONS

- `-k, --binpkgs` — with `-I`, list the packages in `$PKGDIR` instead of the installed ones
- `-t, --tree` — with `-I`, list the ebuilds of the repository tree instead of the installed packages
- `-I, --installed` — just show installed package names, not files
- `-S, --slots` — with `-I`, append the slot (`:0`); give twice for the full slot and subslot (`:0/1`)
- `-R, --repo` — with `-I`, append the repository (`::gentoo`)
- `-e, --exact` — match only `category/package` or a bare package name, never a substring or a version
- `-d, --dir` — only show directories, printed with a trailing `/`
- `-o, --obj` — only show objects (regular files)
- `-s, --sym` — only show symlinks
- `-v, --verbose` — with `-I`, report full `category/package-version` names
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-U, --umap` — with `-I`, append the `USE` flags in use (`IUSE` ∩ active `USE`), disabled ones `-`-prefixed with `-v`
- `-c, --columns` — with `-I`, print columns: `CAT PN[-PVR] ` plus one trailing-space column per option
- `-m, --masks` — accepted for compatibility; profile-mask filtering needs `-t` and changes nothing with `-I`
- `-F, --format ARG` — with `-I`, print each match with `%{CATEGORY|PN|PV|PR|PVR|PF|P|SLOT|SUBSLOT|REPO}` placeholders
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `--showdebug` — also list files under `/usr/lib/debug` and `/usr/src/debug`
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-k, --binpkgs` with no name option — listing the files of a binary package is not implemented yet
- `-t, --tree` with no name option — listing the files of an ebuild in the tree is not implemented yet
- `-m, --masks` together with `-t` — needs the profile masks

## EXAMPLES

```
$ sestante qlist -I app-shells/bash
app-shells/bash
```

```
$ sestante qlist -IS app-arch/brotli
app-arch/brotli:0
$ sestante qlist -ISS app-arch/brotli
app-arch/brotli:0/1
```

```
$ sestante qlist -s app-shells/bash
/bin/rbash
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-I`, `--installed` | supported | names only, one per line, as in Gentoo |
| `-S`, `--slots` | supported | once for the slot, twice for slot and subslot, as in Gentoo |
| `-R`, `--repo` | supported | appends `::repository`, as in Gentoo |
| `-e`, `--exact` | supported | exact `category/package` or bare-name match, as in Gentoo |
| `-d`, `-o`, `-s` | supported | directory, object and symlink filters; the default lists everything but directories |
| `--showdebug` | supported | reveals `/usr/lib/debug` and `/usr/src/debug`, as in Gentoo |
| `-v`, `--verbose` | different | full versions with `-I`; no effect on file listings (Gentoo file-mode elaboration unverified) |
| `-q`, `--quiet` | different | accepted; currently no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-k`, `-t` | different | package names with `-I`; their file listing is not implemented |
| `-U`, `--umap` | supported | `USE` flags in use appended, as in Gentoo (unverified) |
| `-c`, `--columns` | supported | column view, as in Gentoo (unverified) |
| `-m`, `--masks` | different | accepted; no visible effect without `-t` |
| `-F`, `--format` | supported | `%{X}` placeholders in `-I` mode, as in Gentoo (unverified) |
| `-D` | different | Gentoo prints its usage text; sestante rejects `-D` as unknown |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qlist (sestante) VERSION` |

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

sestante(1), qfile(1), and the `qlist` tool from Gentoo portage-utils.
