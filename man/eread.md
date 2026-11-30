# eread(1) — list or print elog files

## NAME

`sestante eread` lists the elog files, newest first, or prints one of
them.

## SYNOPSIS

```
usage: eread [N|FILE]  : list the elog files, newest first, or print one
```

## DESCRIPTION

`eread` reads the elog files kept for package build logs. With no
argument it lists them, newest first; with a number it prints that
entry of the list, and with a path it prints that file.

Exit status is `0` when something was shown and `1` when there are no
elog files.

## OPTIONS

- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: `eread` takes no options besides `--help`.

## EXAMPLES

```
$ sestante eread
  1  dev-libs/elogmsgpkg-1.0  2026-10-11 21:10:55
  2  dev-libs/elogmsgpkg-1.0  2026-10-11 20:53:44
  3  acct-user/nginx-0-r2  2026-10-08 15:11:07
```

```
$ sestante eread 1
LOG: install
this package needs manual configuration
see /usr/share/doc for details
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `[N or FILE]` | supported | list, or print one entry, as in Gentoo (unverified) |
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

sestante(1), elogv(1), and the `eread` tool from Gentoo gentoolkit.
