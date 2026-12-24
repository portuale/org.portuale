# qtbz2(1) — split tbz2 packages

## NAME

`sestante qtbz2` splits old-style `.tbz2` binpkgs into their tarball
and `xpak` halves, or joins the halves back together.

## SYNOPSIS

```
usage: qtbz2 [-s|-t|-x] [-d DIR] [-O] <tbz2> [<out tar.bz2> <out xpak>]  : split tbz2 packages
```

## DESCRIPTION

`sestante qtbz2` converts between the single-file `.tbz2` binpkg form
and its two halves: the compressed tarball and the `xpak` metadata
archive. With `-s` (the default) both halves are written out; `-t`
writes only the tarball and `-x` only the `xpak`. The output names
default to the input stem with `.tar.bz2` and `.xpak` extensions, or
pass explicit names after the input. `-d` writes into a directory and
`-O` writes the selected half to standard output instead of a file.

Going the other way, `-j` joins a `.tar.bz2` tarball and an `.xpak`
file back into one `.tbz2`. Exit status is `0` when the conversion
worked and `2` for usage errors, bad input and I/O errors.

## OPTIONS

- `-s, --split` — write out both halves (the default for `.tbz2` input)
- `-t, --tarbz2` — write only the tarball half (the last of `-t`/`-x` wins)
- `-x, --xpak` — write only the `xpak` half (the last of `-t`/`-x` wins)
- `-j, --join` — join a `.tar.bz2` tarball and an `.xpak` file into one `.tbz2`
- `-d, --dir DIR` — read and write the halves under `DIR`
- `-O, --stdout` — write the selected half to standard output
- `-v, --verbose` — print each half written, with its byte size
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

The examples stage a small package below `/tmp/qtx2` first, so
splitting only touches the staging copy. The files are given a fixed
modification time before archiving, so the byte counts reproduce
exactly (`printf` the contents, `touch -d '2020-01-01 00:00:00'`
both files, `tar -cjf demo.tar.bz2 one.txt two.txt`, then `qxpak -c
demo.xpak one.txt two.txt` and `qtbz2 -j demo.tar.bz2 demo.xpak
demo.tbz2`):

```
$ sestante qtbz2 -s -v demo.tbz2
output tar.bz2: ./demo.tar.bz2 (164 bytes)
output xpak: ./demo.xpak (80 bytes)
```

```
$ sestante qtbz2 -t -v demo.tbz2 half.tar.bz2
output tar.bz2: ./half.tar.bz2 (164 bytes)
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-s`, `-t`, `-x` | supported | split both halves or one half, as in Gentoo (unverified) |
| `-j`, `--join` | supported | joins a tarball and an `xpak` file, as in Gentoo (unverified) |
| `-d`, `--dir` | supported | reads and writes under the directory, as in Gentoo (unverified) |
| `-O`, `--stdout` | supported | selected half to standard output, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | prints each half with its byte size, as in Gentoo (unverified) |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qtbz2 (sestante) VERSION` |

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

sestante(1), qxpak(1), qpkg(1), and the `qtbz2` tool from Gentoo portage-utils.
