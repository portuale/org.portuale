# emirrordist(1) — verify a distfiles mirror against the Manifests

## NAME

`sestante emirrordist` checks that a distfiles directory holds what
the repository Manifests name. Nothing is ever fetched: a missing or
damaged distfile is reported, and a real run that would have to fetch
stops with exit `2`.

## SYNOPSIS

```
usage: emirrordist --mirror --distfiles DIR [--repo NAME] [--dry-run] [--delete] [--recycle-dir DIR] [--layout-conf FILE] [--whitelist-from FILE] [--success-log F] [--failure-log F] [--deletion-log F]
```

## DESCRIPTION

`emirrordist` walks the Manifests of `--repo` (default: the main
repository) and compares each named distfile with the file under
`--distfiles` (required), following `layout.conf` (flat or hashed
layout). With `--dry-run` (the safe default to reach for first) it
only reports; `--delete` also removes the files no Manifest names.
Logs record successes, failures and deletions. Nothing is deleted
from a tree that can only be read in part.

Exit status is `0` when the directory holds what the Manifests name,
`1` when a dry run found a missing or bad distfile, and `2` for a
usage error, an I/O error, an unsupported layout, or a real run that
would need a fetch.

## OPTIONS

- `--mirror` — the mirroring action, named in the usage line
- `--distfiles DIR` — the distfiles directory to check (required)
- `--repo NAME` — check the Manifests of repository `NAME`
- `--dry-run` — report only; change and delete nothing
- `--delete` — delete the files no Manifest names
- `--recycle-dir DIR` — move deleted files to `DIR` instead of removing them
- `--layout-conf FILE` — read the directory layout from `FILE`
- `--whitelist-from FILE` — never delete the files listed in `FILE`
- `--success-log F`, `--failure-log F`, `--deletion-log F` — write the reports to `F`
- `--changed-log`, `--scheduled-deletion-log`, `-j`, `--jobs`, `--fetch-log-dir`, `--distfiles-db`, `--distfiles-local`, `--restrict-mirror-exemptions`, `--deletion-db`, `--deletion-delay`, `--temp-dir`, `--recycle-db`, `--recycle-deletion-delay`, `--load-average`, `--tries` — accepted and ignored: scheduling and database options of the original that change nothing here
- `--ignore-use`, `--verify-existing-digest` — accepted for compatibility; change nothing
- `-v, --verbose` — verbose output
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None parked: fetching is refused by design (a real run that would have
to fetch stops with exit `2`), not queued.

## EXAMPLES

```
$ sestante emirrordist --distfiles /nonexistent --dry-run
emirrordist: /nonexistent: no such directory
```

```
$ sestante emirrordist --help
usage: emirrordist --mirror --distfiles DIR [--repo NAME] [--dry-run] [--delete] [--recycle-dir DIR] [--layout-conf FILE] [--whitelist-from FILE] [--success-log F] [--failure-log F] [--deletion-log F]
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `--distfiles`, `--repo` | supported | what and where to check (unverified against Gentoo spellings) |
| `--dry-run`, `--delete` | supported | report, or report and delete, as in Gentoo (unverified) |
| fetching | missing | refused: Gentoo fetches missing files; sestante reports them and stops with exit `2` |
| scheduling/database flags | different | accepted and ignored; they change nothing here |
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

sestante(1) and the `emirrordist` tool from Gentoo Portage.
