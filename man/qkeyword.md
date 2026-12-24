# qkeyword(1) — list packages by keyword

## NAME

`sestante qkeyword` lists repository packages by their testing status
for an architecture.

## SYNOPSIS

```
usage: qkeyword [-p NAME] [-c CATEGORY] [-m MAINTAINER] [-F FORMAT] [-v] [-q] <-a|-n|-i|-d|-t|-S|-T|-s|-A> [ARCH]  : list packages by keyword
```

## DESCRIPTION

`qkeyword` reads the ebuild repository tree and groups packages by the
keywording for one architecture (the system profile's architecture when
no `ARCH` is given). Exactly one action flag is required: `-a` lists
every package with its keywords for the architecture, `-n` lists
packages missing the architecture, `-i` lists packages with untidy
(imlate) keywords, `-d` lists packages that dropped the architecture,
`-t` lists packages that still need stabilization, `-S` lists stable
packages, `-T` lists testing (`~arch`) packages, and `-s` prints a
general-statistics table instead of a package list. `-A` prints the
current architecture name and takes no other action.

The `-p`, `-c` and `-m` filters restrict the listing to one package
name, category or maintainer. Exit status is `0` when something was
printed and `1` when nothing was.

## OPTIONS

- `-p, --matchpkg NAME` — only consider the package named `NAME`
- `-c, --matchcat CATEGORY` — only consider `CATEGORY`
- `-m, --matchmaint MAINTAINER` — only consider packages maintained by `MAINTAINER`
- `-F, --format FORMAT` — print each package with `%{X}`/`<unset>` and `%[X]` placeholders instead of `category/package-version`
- `-a, --all` — list every package with its keywords for the architecture
- `-n, --not` — list packages missing the architecture keyword
- `-i, --imlate` — list packages with untidy keywords
- `-d, --dropped` — list packages that dropped the architecture keyword
- `-t, --needsstable` — list packages that still need stabilization
- `-S, --stable` — list stable packages for the architecture
- `-T, --testing` — list testing (`~arch`) packages for the architecture
- `-s, --stats` — print the general-statistics table instead of a package list
- `-A, --showarch` — print the current architecture name and exit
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
$ sestante qkeyword -A
amd64
```

```
$ sestante qkeyword -s amd64
+-------------------------+
|   general statistics    |
+-------------------------+
| architectures |      17 |
|    categories |     176 |
|      packages |     19527 |
|       ebuilds |     33971 |
+-------------------------+

+----------------------------------------------------------+
|            keyword distribution                          |
+----------------------------------------------------------+
| architecture |  stable |   ~arch |   total | total/#pkgs |
|              |         |    only |         |             |
+----------------------------------------------------------+
|        alpha |       0 |    5478 |    5478 |      28.05% |
|        amd64 |   13734 |    5604 |   19338 |      99.03% |
|          arm |    5863 |    2185 |    8048 |      41.21% |
|        arm64 |    7379 |    3327 |   10706 |      54.83% |
|         hppa |       0 |    5487 |    5487 |      28.10% |
|        loong |       0 |    5323 |    5323 |      27.26% |
|         m68k |       0 |    2692 |    2692 |      13.79% |
|         mips |       0 |    4527 |    4527 |      23.18% |
|          ppc |    6632 |    2165 |    8797 |      45.05% |
|        ppc64 |    6658 |    2670 |    9328 |      47.77% |
|        riscv |       0 |    8758 |    8758 |      44.85% |
|         s390 |       0 |    4089 |    4089 |      20.94% |
|        sparc |       2 |    6630 |    6632 |      33.96% |
|          x86 |   10908 |    5672 |   16580 |      84.91% |
|  arm64-macos |       0 |    1558 |    1558 |       7.98% |
|    x64-macos |       0 |    2665 |    2665 |      13.65% |
|  x64-solaris |       0 |    2074 |    2074 |      10.62% |
+----------------------------------------------------------+
```

```
$ sestante qkeyword -c dev-libs -S amd64
dev-libs/9libs-1.0-r5
dev-libs/FXdiv-2020.12.09-r1
dev-libs/Ice-3.7.10-r2
dev-libs/OpenNI-1.5.7.10-r4
```

The last example shows the first four of 534 lines.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-p`, `-c`, `-m` | supported | package, category and maintainer filters, as in Gentoo (unverified) |
| `-F`, `--format` | supported | `%{X}`/`<unset>` and `%[X]` placeholders, as in Gentoo (unverified) |
| `-a`, `-n`, `-i`, `-d`, `-t`, `-S`, `-T`, `-s` | supported | one action flag lists the matching packages, as in Gentoo (unverified) |
| `-A`, `--showarch` | supported | prints the profile architecture, as in Gentoo (unverified) |
| `-v`, `--verbose` | different | accepted; currently has no visible effect |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qkeyword (sestante) VERSION` |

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

sestante(1), qsearch(1), and the `qkeyword` tool from Gentoo portage-utils.
