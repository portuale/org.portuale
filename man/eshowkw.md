# eshowkw(1) — show the keywords of each version of a package

## NAME

`eshowkw` shows the keywords of every version of a package as a table.

## SYNOPSIS

```
usage: eshowkw [-a ARCH[,ARCH...]] [-A {top,bottom}] [-T {archlist,versionlist}] [-B] [-C] [-P] [-O] [-S] [-v] <package>...  : show the keywords of each version of a package
```

## DESCRIPTION

`eshowkw` reads the repository tree and prints one row per version
of each named package: the stability of every architecture (`+`
stable, `~` testing, `-` masked, `o` missing), the slot, and the
repository. Architectures that never differ across the versions are
hidden unless `-O` keeps the overlay column or the set is narrowed
with `-a`. equery(1) `keywords` shows the same table for installed
packages.

Exit status is `0` when every name matched something and `2` for a
usage error or an unreadable tree.

## OPTIONS

- `-a, --arch ARCH[,ARCH...]` — only these architectures (comma separated)
- `-P, --prefix` — also show the `*-prefixed` architectures
- `-O, --overlays` — keep the repository column even when every row shares it
- `-S, --ignore-slot` — judge redundancy over all slots together
- `-C, --color` — force colour
- `-A, --align {top,bottom}` — header alignment
- `-T, --top-position {archlist,versionlist}` — which list goes across the top
- `-B, --bold` — bold every other column when colour is on
- `-v` — print the sestante version
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every option of the usage line is handled.

## EXAMPLES

```
$ sestante eshowkw app-shells/bash
Keywords for app-shells/bash:
                          |                             |   u       |  
                          | a   a   p   a   l   r   s   |   n       |  
                          | m   r   p   l h o m i s p m | e u s     | r
                          | d a m p c x p p o i s 3 a 6 | a s l     | e
                          | 6 r 6 p 6 8 h p n p c 9 r 8 | p e o     | p
```

Only the first rows are shown; the full table lists every version of
bash with its slot and repository.

```
$ sestante eshowkw -a amd64 app-shells/bash
Keywords for app-shells/bash:
                          |   |   u       |  
                          | a |   n       |  
                          | m | e u s     | r
                          | d | a s l     | e
                          | 6 | p e o     | p
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-a`, `--arch` | supported | narrows the table to the named architectures, as in Gentoo (unverified) |
| `-P`, `--prefix` | supported | also shows the prefix architectures, as in Gentoo (unverified) |
| `-O`, `--overlays` | supported | keeps the repository column, as in Gentoo (unverified) |
| `-S`, `--ignore-slot` | supported | redundancy judged over all slots together, as in Gentoo (unverified) |
| `-C`, `--color` | different | forces colour, with bold-only escapes |
| `-A`, `-T`, `-B` | different | supported; `-A` and `-T` need a value, and `-T versionlist` does not interleave slots |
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

sestante(1), equery(1), and the `eshowkw` tool from Gentoo app-portage/eshowkw.
