# revdep-rebuild(1) — list broken reverse dependencies

## NAME

`sestante revdep-rebuild` lists the installed ELF files with a missing
library and the packages to rebuild.

## SYNOPSIS

```
usage: revdep-rebuild -p  : list the installed ELF files with a missing library and the packages to rebuild
```

## DESCRIPTION

`revdep-rebuild` scans `/lib`, `/usr/lib`, `/lib64` and `/usr/lib64`
for installed libraries and executables whose needed libraries are
gone (firmware and other data in ELF form is not checked), honours
`SEARCH_DIRS_MASK` and `LD_LIBRARY_MASK` from the environment and
`/etc/revdep-rebuild`, and reports
the owning packages so they can be rebuilt. `-p` is required: without
it the original would run the package manager, and sestante never runs
the package manager.

Exit status is `0` when nothing is broken and `1` when something is.

## OPTIONS

- `-p, --pretend` — required: list the breakage without rebuilding anything
- `--json` — the shared option: print the packages to rebuild as JSON
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: the rebuild itself is out of scope by design (sestante never runs
the package manager), not queued.

## EXAMPLES

```
$ sestante revdep-rebuild -p --json
{"rebuild":[]}
```

```
$ sestante revdep-rebuild
revdep-rebuild: without -p this would run emerge, and sestante never runs the package manager
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-p`, `--pretend` | different | required here; in Gentoo it only previews the rebuild (unverified) |
| rebuild | missing | refused: Gentoo rebuilds through emerge; sestante only lists |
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

sestante(1), qcheck(1), and the `revdep-rebuild` tool from Gentoo gentoolkit.
