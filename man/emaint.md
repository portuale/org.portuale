# emaint(1) — check and repair the package manager's state files

## NAME

`emaint` checks the package manager's own state files and, with
`--fix`, repairs them.

## SYNOPSIS

```
usage: emaint [-c|--check] [-f|--fix] [-t DAYS] world|cleanresume|cleanconfmem|logs|merges|binhost
       emaint [-c|--check] [-f|--fix] [-t DAYS] all
       emaint sync [-a|--auto] [-A|--allrepos] [-r|--repo NAME]...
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
itself on every run, so those commands are refused.

`emaint sync` syncs the repositories named in
`etc/portage/repos.conf` below the root, using the `sync-type`
each section declares (`git`, `rsync`, or `webrsync` through
`emerge-webrsync`), and records the run in
`var/cache/sestante/last-sync`. It writes at once: there is no
`--check` and no dry run, and `--check`/`--fix` cannot be combined
with it. Without a selection it syncs the repositories whose
`auto-sync` is not `no` or `false`; `-A` syncs every repository
with a `sync-type`, and `-r` names one (repeatably). Signature
checks run when the repository asks for them
(`sync-git-verify-commit-signature`, `sync-openpgp-key-path`).
Every repository path stays below the root: anything else exits
`2` before anything runs.

Exit status is `0` when nothing is wrong or everything
was fixed, `1` when `--check` found problems, and `2` for a usage
error or a file that cannot be read or written.

## OPTIONS

- `-c, --check` — list the findings and exit `1` when something is stale (not with `sync`)
- `-f, --fix` — remove what can be repaired, reporting `removed` instead of `stale` (not with `sync`)
- `-t, --time, --clean-logs-older-than DAYS` — with `logs`, only files older than `DAYS` days (default `7`); `0` lists every file
- `-a, --auto` — with `sync`, sync the `auto-sync` repositories (the default); cannot be combined with `-A` or `-r`
- `-A, --allrepos` — with `sync`, sync every repository with a `sync-type`
- `-r, --repo NAME` — with `sync`, sync the repository `NAME` (repeatable)
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

The `movebin` and `moveinst` commands are refused: portuale
applies package moves itself on every run. Portuale's own
`--sync` stays a non-goal; only the sestante `sync` command above
syncs.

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

```
$ sestante emaint sync --root /tmp/r
sync: synced: gentoo: git file:///srv/repos/gentoo
```

With a `repos.conf` whose `gentoo` section declares
`sync-type = git`, the command clones or fast-forwards the tree
below the root and appends the run to
`var/cache/sestante/last-sync`, exiting `0`.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-c`, `--check` | supported | reports stale state with exit `1`, as in Gentoo (unverified) |
| `-f`, `--fix` | supported | repairs what can be repaired, as in Gentoo (unverified) |
| `-t` | different | takes days and only affects `logs`; Gentoo's `-t`/`--time` behaves differently (unverified) |
| `--clean-logs-older-than` | supported | long form of `-t` for the log age limit (Gentoo behavior unverified) |
| `world`, `cleanresume`, `cleanconfmem`, `logs`, `merges`, `binhost`, `all` | supported | the state commands, as in Gentoo (unverified) |
| `sync`, `-a`, `-A`, `-r` | supported | syncs `repos.conf` repositories as child processes with a `last-sync` stamp, as in Gentoo (unverified) |
| `sync` dry run | different | none: `sync` writes at once, and `--check`/`--fix` cannot be combined with it |
| `sync` outside `--root` | different | refused with exit `2` before anything runs |
| `movebin`, `moveinst` | different | refused: moves are applied by portuale itself |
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
