# quickpkg(1) — build binary packages from installed packages

## NAME

`sestante quickpkg` builds binary packages out of what is installed,
with the command line of Portage's `quickpkg`.

## SYNOPSIS

```
usage: quickpkg [--include-config=y|n] [--include-unmodified-config=y|n] [--umask=MODE] [--ignore-default-opts] <atom>...
```

## DESCRIPTION

Each installed package matching an atom is packed into `$PKGDIR`, in
the format `BINPKG_FORMAT` selects, and the `Packages` index is
written. Files under `CONFIG_PROTECT` are left out unless asked for.
`QUICKPKG_DEFAULT_OPTS` is read first, so the command line wins.

Exit status is `0` when the selected packages were built, `1` when
nothing matched or a package failed, and `2` for a usage or database
error.

## OPTIONS

- `--include-config=y|n` — also pack the protected configuration files
- `--include-unmodified-config=y|n` — also pack the protected files that were not modified
- `--umask=MODE` — umask of the files written
- `--ignore-default-opts` — ignore `QUICKPKG_DEFAULT_OPTS`
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every option of the usage line is handled.

## EXAMPLES

```
$ sestante quickpkg app-shells/bash
```

Writes a binary package of the installed `bash` below `$PKGDIR`.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| command line | supported | the options of Portage's `quickpkg` (unverified) |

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

sestante(1), qpkg(1), and the `quickpkg` tool from Gentoo Portage.
