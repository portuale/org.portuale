# dispatch-conf(1) — handle configuration file updates one by one

## NAME

`sestante dispatch-conf` shows each pending configuration update as a
diff and lets you pick what happens to it.

## SYNOPSIS

```
usage: dispatch-conf [--list] [--auto] [--protect-mask=DIR] [-h|--help] [--version] [config dirs]
```

## DESCRIPTION

`dispatch-conf` scans the configuration directories (or the given
ones) for pending updates. `--list` only lists them. `--auto` handles
them without asking. On a terminal, each update is shown as a diff
and you choose: `u` uses the new file (the current one is archived),
`z` deletes the update, `s` (or `n`) skips it, `q` quits leaving the
rest pending. `m` (merge) and `e` (edit) print `not implemented`.
Without a terminal nothing is written: `--auto` or a terminal is
needed. `--answers` is a test hook standing in for the terminal.

Exit status is `0` when updates were listed or handled and `1` when
there is nothing to do.

## OPTIONS

- `--list` — list the pending updates without handling them (cannot be combined with `--auto`)
- `--auto` — handle the updates without asking (cannot be combined with `--list`)
- `--protect-mask=DIR` — skip updates under `DIR` (repeatable)
- `--answers TEXT` — test hook: answers the prompts from `TEXT` instead of the terminal
- `--version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

The prompt answers `m` (merge) and `e` (edit) print
`not implemented` instead of merging or editing.

## EXAMPLES

```
$ sestante dispatch-conf --list
```

No updates are pending on this host: the command prints nothing and
exits `0`.

```
$ sestante dispatch-conf --version
```

Prints the applet version (`dispatch-conf (sestante) ...`) and exits.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `--list`, `--auto` | supported | list or handle without asking, as in Gentoo (unverified) |
| `--protect-mask` | supported | skipped directories, as in Gentoo (unverified) |
| interactive `u`/`z`/`s`/`q` | supported | same answers as Gentoo (unverified) |
| interactive `m`/`e` | missing | print `not implemented`; Gentoo merges or edits |
| `--answers` | extra | test hook with no Gentoo equivalent |
| `--version` | supported | prints the version, as in Gentoo (unverified) |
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

sestante(1), etc-update(1), and the `dispatch-conf` tool from Gentoo Portage.
