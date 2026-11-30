# env-update(1) — regenerate the system environment files

## NAME

`sestante env-update` regenerates the loader configuration and the
shell environment files from the installed packages.

## SYNOPSIS

```
usage: env-update [-n|--no-ldconfig] [-c|--check]
```

## DESCRIPTION

`env-update` rebuilds the files the dynamic loader and the login
shells read (`ld.so.conf`, `profile.env` and friends) from the
`env.d` directories of the installed packages. `--check` only reports
whether files would change. A failing `ldconfig` is only a warning.

Exit status is `0` when done (or, with `--check`, nothing to change),
`1` when `--check` found files that would change, and `2` for a usage
error or a file that cannot be read or written.

## OPTIONS

- `-n, --no-ldconfig` — skip running `ldconfig` after writing the files
- `-c, --check` — report whether files would change without writing them
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante env-update --check
```

Nothing needs changing, so the command prints nothing and exits `0`.
A host with pending changes would exit `1` instead.

```
$ sestante env-update -n --check
```

Same report without running `ldconfig` afterwards.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-n`, `--no-ldconfig` | supported | skips `ldconfig`, as in Gentoo (unverified) |
| `-c`, `--check` | extra | no Gentoo equivalent (unverified); reports pending changes with exit `1` |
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

sestante(1) and the `env-update` tool from Gentoo Portage.
