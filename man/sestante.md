# sestante(1) — many small Gentoo tools in one binary

## NAME

`sestante` is one multicall binary holding an applet for each small Gentoo
tool it replaces. The applet is named by the first argument or, when the
binary is called through a symlink, by the name it was called as.

## SYNOPSIS

```
sestante <applet> [--vdb=files|sqlite:PATH|redb:PATH] [--host=NAME] [--json] [--root=PATH] [args]
```

## DESCRIPTION

`sestante` dispatches to the applet named by its first argument
(`sestante qlist ...`). When the binary is invoked through a symlink named
after an applet, that applet runs and the first argument is already one of
its options. The shared options stay available to every applet and are
taken off the command line before the applet sees it. Each applet reads the
installed-package database (VDB), the repository tree, or log files,
depending on what it reports.

The applets, in the order `sestante` with no arguments prints them:

```
etc-update
dispatch-conf
eclean-dist
eclean-pkg
profile
eread
elogv
revdep-rebuild
env-update
catalyst
crossdev
mirrorselect
emaint
emirrordist
gemato
qtegrity
qmanifest
qtbz2
qxpak
qpkg
quickpkg
overlay-prune
freeze
enalyze
eix-update
eix
euse
epkginfo
imlate
eshowkw
qkeyword
qsearch
equery
genlop
qatom
qcheck
qdepends
qfile
qgrep
qlist
qlop
qsize
quse
qwhich
```

Each applet documents its own options on its page; qlist(1) and qfile(1)
are complete examples. freeze(1) and overlay-prune(1) are not in a
tagged release yet: they are on the `main` branch of the public repository.

## OPTIONS

- `--vdb=files|sqlite:PATH|redb:PATH` — which installed-package database to read (default `files`)
- `--host=NAME` — run the applet on another machine over SSH and relay its output
- `--json` — print one JSON object per result line instead of text
- `--root=PATH` — relocate every path lookup (or set `$ROOT`)

A directory or file that cannot be read is reported as a warning,
because the answer may then be incomplete.

## NOT YET IMPLEMENTED

The multicall layer itself parks nothing; each applet page lists the flags
it still rejects.

## EXAMPLES

```
$ sestante qlist --json -I app-shells/bash
{"cpv":"app-shells/bash-5.3_p20-r1","slot":"0","repo":"gentoo"}
```

```
$ sestante
usage: sestante [--vdb=files|sqlite:PATH|redb:PATH] [--host=NAME] [--json] [--root=PATH] <applet> [args]
applets: etc-update dispatch-conf eclean-dist eclean-pkg profile eread elogv revdep-rebuild env-update catalyst crossdev mirrorselect emaint emirrordist gemato qtegrity qmanifest qtbz2 qxpak qpkg quickpkg overlay-prune freeze enalyze eix-update eix euse epkginfo imlate eshowkw qkeyword qsearch equery genlop qatom qcheck qdepends qfile qgrep qlist qlop qsize quse qwhich
```

```
$ sestante qlist nosuchpkg-xyz; echo "exit=$?"
exit=1
$ sestante frobnicate; echo "exit=$?"
sestante: unknown applet "frobnicate"
usage: sestante [--vdb=files|sqlite:PATH|redb:PATH] [--host=NAME] [--json] [--root=PATH] <applet> [args]
applets: etc-update dispatch-conf eclean-dist eclean-pkg profile eread elogv revdep-rebuild env-update catalyst crossdev mirrorselect emaint emirrordist gemato qtegrity qmanifest qtbz2 qxpak qpkg quickpkg overlay-prune freeze enalyze eix-update eix euse epkginfo imlate eshowkw qkeyword qsearch equery genlop qatom qcheck qdepends qfile qgrep qlist qlop qsize quse qwhich
exit=2
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| multicall dispatch | different | Gentoo ships one binary per tool; sestante dispatches on the first argument or `argv[0]` |
| shared options | different | given after the applet name and shared by every applet; a shared option before the applet name fails as an unknown applet |
| `-V`, `--version` | different | the portage-utils applets print `NAME (sestante) VERSION`; `eshowkw` uses `-v` for it |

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

qlist(1), qfile(1), and the man-page index.
