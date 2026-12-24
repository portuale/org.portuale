# emirrordist(1) — mirror the distfiles the Manifests name

## NAME

`sestante emirrordist` mirrors the distfiles of a repository: it checks
every file the Manifests name, fetches the missing and damaged ones, and
with `--delete` removes the unused ones.

## SYNOPSIS

```
usage: emirrordist --mirror --distfiles DIR [--repo NAME] [--dry-run] [--delete] [--recycle-dir DIR] [--layout-conf FILE] [--whitelist-from FILE] [--success-log F] [--failure-log F] [--deletion-log F]
```

## DESCRIPTION

`emirrordist` walks the Manifests of `--repo` and compares each named
distfile with the file under `--distfiles` (required), following
`layout.conf` (flat, hashed or content-hash layout). A missing or damaged
distfile is fetched, from the filesystem mirrors first and then from the
URIs of `SRC_URI`, with `wget`. With `--dry-run`, the safe option to
reach for first, it only reports. `--delete` also removes the files no
Manifest names, at once or, with a deletion database and `--deletion-delay`,
after a delay. Nothing is deleted from a tree that can only be read in
part.

## OPTIONS

- `--mirror` — the mirroring action, named in the usage line
- `--distfiles DIR` — the distfiles directory (required)
- `--repo NAME` — check the Manifests of repository `NAME`
- `--dry-run` — report only; change and delete nothing
- `--delete` — delete the files no Manifest names
- `--recycle-dir DIR` — move deleted files to `DIR` instead of removing them
- `--layout-conf FILE` — read the directory layout from `FILE`
- `--whitelist-from FILE` — never delete the files listed in `FILE`
- `--success-log F`, `--failure-log F`, `--deletion-log F` — write the reports to `F`
- `-j, --jobs N` — check the files on `N` threads
- `-l, --load-average N` — use one thread while the load is above `N`
- `--tries N` — attempts per file (default `10`, `0` for no limit)
- `--fetch-log-dir DIR`, `--temp-dir DIR` — where fetch logs and partial downloads go
- `--distfiles-local DIR` — take files from this directory instead of downloading them
- `--mirror-overrides FILE`, `--mirror-skip NAMES` — change or skip entries of the mirror list
- `--restrict-mirror-exemptions LICENSES` — mirror restricted files of these exemptions
- `--distfiles-db FILE`, `--content-db FILE`, `--deletion-db FILE`, `--recycle-db FILE` — the databases of the mirror
- `--deletion-delay SECONDS`, `--recycle-deletion-delay SECONDS` — delay removal of unused and recycled files
- `--scheduled-deletion-log FILE` — write what is due to be deleted
- `--strict-manifests y|n` — how strictly the Manifests are read
- `--ignore-use`, `--verify-existing-digest`, `--changed-log FILE` — accepted for compatibility; change nothing
- `-v, --verbose` — verbose output
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None parked. `--ignore-use`, `--verify-existing-digest` and
`--changed-log` are accepted and change nothing.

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
| fetching | supported | missing and damaged files are fetched, as in Gentoo (unverified) |
| `--ignore-use`, `--verify-existing-digest`, `--changed-log` | different | accepted and ignored |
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
