# enalyze(1) — analyse the installed USE flags and keywords

## NAME

`enalyze` reports how installed packages use USE flags and keywords,
or shows the `package.use` and `package.keywords` lines they need.
It only reads; whatever would save a file is refused.

## SYNOPSIS

```
usage: enalyze [-h] [-q] [-V] analyze|rebuild [options] TARGET
  analyze (a)  use | keywords | packages    report how installed packages use USE flags and keywords
    -u, --unset         also list unset USE flags
    -v, --verbose       list the packages too
    -P, --prepend STR   put STR in front of every line (use and keywords reports: not the packages one)
    -W, --width N       wrap `packages` lines at N columns [80]
  rebuild (r)  use | keywords               show the package.use / package.keywords lines the installed packages need
    -p, --pretend       required: this tool never writes a file
    -e, --exact         write =cat/pkg-version atoms
    -s, --slot          write cat/pkg:slot atoms
    -v, --verbose       more counts
```

## DESCRIPTION

`enalyze` reads the installed-package database (VDB) and the active
configuration. `analyze use` tabulates every USE flag with the
system default and the number of installed packages using it;
`analyze keywords` does the same for keywords; `analyze packages`
lists every installed package with its USE flags. `rebuild use`
and `rebuild keywords` print the `package.use` and
`package.keywords` lines the installed set needs — but only with
`-p`: without it the command is refused because it would write
files, and this tool never writes.

`pkguse` and `unmask` targets are not implemented yet. Exit status
is `0` when the report was printed, `1` when nothing matched, and
`2` for a usage error, a refused write, or an unreadable database.

## OPTIONS

- `-h, --help` — print the usage line and exit
- `-q, --quiet` — print less; with `analyze` the totals are skipped
- `-C, --nocolor, --no-color` — accepted for compatibility; output is never colored
- `-N, --no-pipe` — accepted for compatibility; currently changes nothing
- `- --debug` — accepted for compatibility; currently changes nothing
- `-V, --version` — print the version and exit
- `-u, --unset` — with `analyze use`, also list unset USE flags
- `-v, --verbose` — with `analyze`, also list the packages; with `rebuild`, print more counts
- `-P, --prepend STR` — put `STR` in front of every line (`use` and `keywords` reports, not `packages`)
- `-W, --width N` — wrap `packages` lines at `N` columns (default `80`)
- `-G` — accepted for compatibility; currently changes nothing
- `-p, --pretend` — required with `rebuild`: this tool never writes a file
- `-e, --exact` — with `rebuild`, write `=category/package-version` atoms
- `-s, --slot` — with `rebuild`, write `category/package:slot` atoms

## NOT YET IMPLEMENTED

- `-p, --prefix` — with `analyze`: rejected with `is not implemented yet` (Gentoo behavior unverified)

The `pkguse` and `unmask` targets are rejected with `is not
implemented yet` (Gentoo behavior unverified), and `rebuild`
without `-p` is refused because it would write files.

## EXAMPLES

```
$ sestante enalyze analyze use
 Flag                                 System  #pkgs
+10bit .............................. .......     2
+12bit .............................. .......     1
+24bpp .............................. .......     1
+8bit ............................... .......     1
+X .................................. default   105
-X .................................. .......     1
+a52 ................................ default     2
```

Only the first lines are shown; the full report tabulates every
USE flag on the system.

```
$ sestante enalyze analyze use -v
 Flag                                 System  #pkgs   cat/pkg-ver
+10bit .............................. .......     2 media-libs/dav1d-1.5.4
                                                    media-libs/x265-4.3
+12bit .............................. .......     1 media-libs/x265-4.3
+24bpp .............................. .......     1 net-libs/libvncserver-0.9.15-r1
+8bit ............................... .......     1 media-libs/dav1d-1.5.4
+X .................................. default   105 app-accessibility/at-spi2-core-2.60.7
                                                    app-admin/keepassxc-2.8.0
```

The report is long; only the first flag groups are shown, each
with its first two packages.

```
$ sestante enalyze rebuild use -p
```

The `rebuild` report opens with a header (omitted here) and then
lists the `package.use` lines the installed packages need, for
example `app-admin/keepassxc -keyring -network -ssh-agent`. The
full list follows the installed database on this host.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `analyze use`, `analyze keywords`, `analyze packages` | supported | the three reports, as in Gentoo (unverified) |
| `rebuild use`, `rebuild keywords` | supported | with `-p` only, as in Gentoo (unverified) |
| `-u`, `--unset` | supported | also lists unset flags, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | lists packages / more counts, as in Gentoo (unverified) |
| `-P`, `--prepend` | supported | prefixes every line, as in Gentoo (unverified) |
| `-W`, `--width` | supported | wraps `packages` lines, as in Gentoo (unverified) |
| `-q`, `--quiet` | supported | prints less, as in Gentoo (unverified) |
| `-C`, `--nocolor`, `--no-color`, `-N`, `--no-pipe`, `-G` | different | accepted; currently have no visible effect |
| `--prefix`, `pkguse`, `unmask` | missing | rejected with `is not implemented yet` (Gentoo behavior unverified) |
| `rebuild` without `-p` | different | refused because it would write files; Gentoo writes them (unverified) |
| `-V`, `--version` | supported | prints the version, as in Gentoo (unverified) |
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

sestante(1), quse(1), euse(1), and the `enalyze` tool from Gentoo app-portage/enalyze.
