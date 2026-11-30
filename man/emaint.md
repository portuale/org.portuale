# emaint(1) — check and repair the package manager's state files

## NAME

`emaint` checks the package manager's own state files and, with
`--fix`, repairs them.

## SYNOPSIS

```
usage: emaint [-c|--check] [-f|--fix] [-t DAYS] world|cleanresume|cleanconfmem|logs|merges|binhost
       emaint [-c|--check] [-f|--fix] [-t DAYS] all
```

## DESCRIPTION

`emaint` runs one or more named commands against the state under
the root: `world` checks the world file for entries with no
installed package, `cleanresume` finds stale resume lists,
`cleanconfmem` finds stale config-file backups, `logs` lists build
logs older than the limit, `merges` checks the merge history, and
`binhost` checks the binary-package index. Giving `all` runs every
command in the order `binhost`, `cleanconfmem`, `cleanresume`,
`logs`, `merges`, `world`.

With neither `--check` nor `--fix` the findings are only listed.
`--check` exits `1` when a command found something stale;
`--fix` removes what can be repaired and reports `removed`
instead of `stale`. `--check` and `--fix` cannot be combined.
Package moves (`movebin`, `moveinst`) are applied by portuale
itself on every run and syncing is out of scope, so those commands
are refused. Exit status is `0` when nothing is wrong or everything
was fixed, `1` when `--check` found problems, and `2` for a usage
error or a file that cannot be read or written.

## OPTIONS

- `-c, --check` — list the findings and exit `1` when something is stale
- `-f, --fix` — remove what can be repaired, reporting `removed` instead of `stale`
- `-t, --time, --clean-logs-older-than DAYS` — with `logs`, only files older than `DAYS` days (default `7`); `0` lists every file
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

The `movebin` and `moveinst` commands are refused: portuale
applies package moves itself on every run. The `sync` command is
refused too: syncing is out of scope for portuale, so for sestante
as well.

## EXAMPLES

```
$ sestante emaint --check world
```

The world file on this host is clean: the command prints nothing
and exits with status `0`.

```
$ sestante emaint --check logs
logs: stale: /var/log/portage/build/acct-group/adm-0-r3:20250222-224527.log.gz: log file is older than the limit
logs: stale: /var/log/portage/build/acct-group/adm-0-r3:20250222-225458.log.gz: log file is older than the limit
logs: stale: /var/log/portage/build/acct-group/adm-0-r3:20250222-225530.log.gz: log file is older than the limit
```

Only the first stale logs are shown; the full list follows the log
directory on this host. The command exits with status `1`.

```
$ sestante emaint --check binhost
binhost: stale: /.gentoo/cache/binpkgs/Packages: the index is missing
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-c`, `--check` | supported | reports stale state with exit `1`, as in Gentoo (unverified) |
| `-f`, `--fix` | supported | repairs what can be repaired, as in Gentoo (unverified) |
| `-t` | different | takes days and only affects `logs`; Gentoo's `-t`/`--time` behaves differently (unverified) |
| `--clean-logs-older-than` | supported | long form of `-t` for the log age limit (Gentoo behavior unverified) |
| `world`, `cleanresume`, `cleanconfmem`, `logs`, `merges`, `binhost`, `all` | supported | the state commands, as in Gentoo (unverified) |
| `movebin`, `moveinst`, `sync` | different | refused: moves are applied by portuale itself, syncing is out of scope |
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

sestante(1), genlop(1), and the `emaint` tool from Gentoo portage.
