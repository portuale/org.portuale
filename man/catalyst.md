# catalyst(1) — check a stage spec file, show config, print the plan

## NAME

`sestante catalyst` checks a stage spec file, shows the catalyst
configuration, or prints the build plan. It never builds: this applet
only checks, shows and plans.

## SYNOPSIS

```
usage: catalyst [-f SPEC] [--check] [--show-config] [--plan] [-c CONF] [-C key=value]... [-d] [-v] [-V]
```

## DESCRIPTION

`catalyst` works in three read-only modes. `--check` validates the
stage spec (`-f` is required with it) and reports every problem with
its key, line and kind. `--show-config` prints the effective
`catalyst.conf` with `-c` and `-C` applied. `--plan` prints the build
steps the spec would run. Asking for anything else — including a bare
`-f SPEC` — is refused with `is not done`.

Exit status is `0` when the check is clean (or the show/plan printed)
and `2` for a usage error or a refused action.

## OPTIONS

- `-f, --file SPEC` — the stage spec file to check or plan
- `--check` — validate the spec (the default when `-f` is given without `--show-config` or `--plan`)
- `--show-config` — print the effective configuration and exit
- `--plan` — print the build steps the spec would run
- `-c, --config CONF` — read configuration from `CONF`
- `-C, --cli key=value` — set one configuration key (repeatable)
- `-s, --snapshot SNAP` — use snapshot `SNAP`
- `-a, --clear-autoresume` — clear autoresume state handling
- `-p, --purge` — purge handling
- `-P, --purgeonly` — purge-only handling
- `-d, --debug` — debug output
- `-v, --verbose` — verbose output
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None parked: building is refused by design (this applet only checks,
shows and plans), not queued.

## EXAMPLES

```
$ sestante catalyst --check
catalyst: a spec file (-f) is needed
usage: catalyst [-f SPEC] [--check] [--show-config] [--plan] [-c CONF] [-C key=value]... [-d] [-v] [-V]
```

```
$ sestante catalyst --help
usage: catalyst [-f SPEC] [--check] [--show-config] [--plan] [-c CONF] [-C key=value]... [-d] [-v] [-V]
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-f`, `--check`, `--show-config`, `--plan` | supported | the read-only subset (unverified against Gentoo flag spellings) |
| build actions | missing | refused: Gentoo's `catalyst` builds stages; sestante only checks, shows and plans |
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

sestante(1) and the `catalyst` tool from Gentoo.
