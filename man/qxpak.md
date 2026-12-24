# qxpak(1) — xpak archives

## NAME

`sestante qxpak` lists, extracts and creates `xpak` metadata archives.

## SYNOPSIS

```
usage: qxpak [-l | -x [-d DIR] [-O] | -c] <archive> [member... | file...]  : xpak archives
```

## DESCRIPTION

`sestante qxpak` works with the `xpak` archives that carry a binpkg's
metadata (environment, ebuild, `CONTENTS`). Exactly one action is
given: `-l` lists the member names, `-x` extracts members (all of them
when none is named), and `-c` creates an archive from files and
directories. With `-x`, `-d` extracts under a directory and `-O`
writes the members to standard output instead of files.

Exit status is `0` when the action worked, `1` when a named member is
missing, and `2` for usage and I/O errors.

## OPTIONS

- `-l, --list` — list the member names of the archive
- `-x, --extract` — extract the named members, or all of them when none is named
- `-d, --dir DIR` — extract under `DIR` (which must already exist)
- `-O, --stdout` — with `-x`, write the members to standard output
- `-c, --create` — create an archive from the named files and directories
- `-v, --verbose` — print each member handled
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

The examples use a small archive staged below `/tmp/qtx` (built with
`qxpak -c demo.xpak one.txt two.txt`), so extracting touches only the
staging copy:

```
$ sestante qxpak -l demo.xpak
one.txt
two.txt
```

```
$ sestante qxpak -x -O demo.xpak one.txt
demo one
```

```
$ sestante qxpak -x -O demo.xpak nosuch.txt
qxpak: Could not locate 'nosuch.txt' in archive
```

The last example exits with status `1`.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-l`, `--list` | supported | lists member names, as in Gentoo (unverified) |
| `-x` | supported | extracts named members or the whole archive, as in Gentoo (unverified) |
| `-d`, `--dir` | supported | extracts under the directory, as in Gentoo (unverified) |
| `-O`, `--stdout` | supported | members to standard output, as in Gentoo (unverified) |
| `-c`, `--create` | supported | creates archives from files and directories, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | prints each member handled, as in Gentoo (unverified) |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qxpak (sestante) VERSION` |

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

sestante(1), qtbz2(1), qpkg(1), and the `qxpak` tool from Gentoo portage-utils.
