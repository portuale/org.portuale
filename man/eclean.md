# eclean(1) — clean stale distfiles and binary packages

## NAME

`sestante eclean` deletes stale source tarballs and binary packages.
`eclean-dist` and `eclean-pkg` are the same applet with the action
fixed to `distfiles` and `packages`.

## SYNOPSIS

```
usage: eclean distfiles|packages [-p] [-d] [-n] [-t TIME] [-s SIZE] [-f] [-e FILE] [-q]  (also eclean-dist, eclean-pkg)
```

## DESCRIPTION

`eclean distfiles` removes source tarballs from the download directory
that no ebuild references any more; `eclean packages` removes binary
packages from the package directory that no longer match the tree.
Without `-p` the files are deleted; there is no prompt, so `-p` shows
first what would go. Files a package index names are never removed.

Exit status is `0` when done (even when nothing needed cleaning) and
`2` for a usage error, a missing directory, or a file that could not
be removed.

## OPTIONS

- `-p, --pretend` — list what would be deleted without deleting it
- `-d, -D, --deep, --destructive` — also delete files that look usable but are not referenced (use with care)
- `-t, --time-limit TIME` — only consider files older than `TIME`
- `-n, --package-names` — print `category/package` names instead of file names
- `-e, --exclude-file FILE` — skip files whose path matches any regular expression listed in `FILE` (one per line)
- `-q, --quiet` — print less
- `-C, --nocolor` — do not use color (output is never colored)
- `-f, --fetch-restricted` — `distfiles` only: also delete fetch-restricted files
- `-s, --size-limit SIZE` — `distfiles` only: only consider files larger than `SIZE` (a number and one of `G M K B`, e.g. `10M`)
- `-i, --ignore-failure` — `packages` only: keep going when a file cannot be removed
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-i, --interactive` — refused: sestante never prompts; use `-p` to look first

## EXAMPLES

```
$ sestante eclean distfiles -p
 [   2 MiB ] 7z2606-linux-x64.tar.xz
 [   1 MiB ] 7z2606-src.tar.xz
 [ 102 KiB ] ARM_NEON_2_x86_SSE-a15b489e1222b2087007546b4912e21293ea86ff.tar.gz
```

```
$ sestante eclean-pkg -p -n
 * Total space that would be freed in packages directory: 0 KiB
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `distfiles`, `packages` | supported | the two clean actions, as in Gentoo (unverified) |
| `-p`, `--pretend` | supported | lists instead of deleting, as in Gentoo |
| `-d`, `-D`, `--deep`, `--destructive` | supported | deep clean, as in Gentoo (unverified) |
| `-t`, `--time-limit` | supported | age limit, as in Gentoo (unverified) |
| `-n`, `--package-names` | supported | package names instead of file names, as in Gentoo (unverified) |
| `-e`, `--exclude-file` | supported | exclusion file, as in Gentoo (unverified) |
| `-f`, `--fetch-restricted` | supported | fetch-restricted files, as in Gentoo (unverified) |
| `-s`, `--size-limit` | supported | size limit, as in Gentoo (unverified) |
| `-i`, `--ignore-failure` | supported | `packages` only, as in Gentoo (unverified) |
| `-i`, `--interactive` | different | refused: sestante never prompts; Gentoo asks per file |
| `-q`, `--quiet` | supported | quieter output, as in Gentoo (unverified) |
| `-C`, `--nocolor` | different | accepted; output is never colored |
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

sestante(1), qpkg(1), and the `eclean` tool from Gentoo gentoolkit.
