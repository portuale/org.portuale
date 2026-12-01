# mirrorselect(1) — benchmark mirrors and pick the fastest

## NAME

`sestante mirrorselect` downloads a test file from candidate mirrors,
ranks them by speed, and prints the best `GENTOO_MIRRORS` line,
optionally writing it to `make.conf`.

## SYNOPSIS

```
usage: mirrorselect -m FILE [-s N] [-b BYTES] [-t SECONDS] [-D] [-H|-F] [-c COUNTRY] [-R REGION] [-o] [-w] [-q] [-r]
```

## DESCRIPTION

`mirrorselect` reads the mirror list from `-m` (required), fetches a
probe of `-b` bytes from up to `-s` servers with a `-t` second timeout
each, and prints the winners as a `GENTOO_MIRRORS` line. `-H` keeps
only HTTP mirrors, `-F` only FTP ones; `-D` does a deep (slower,
full-file) test. `-o` prints the line only, while `-w` appends it to
`make.conf` under the root (refusing symlinks that escape the root).
With `-r` only `rsync://` mirrors are ranked and the fastest is
printed as a `sync-uri = rsync://...` line; `-r -o` writes that line
into `<root>/etc/portage/repos.conf/gentoo.conf` instead.

Exit status is `0` when a mirror was chosen, `1` when none answered,
and `2` for a usage error.

## OPTIONS

- `-m, --mirror-list FILE` — the mirror list file (required)
- `-s, --servers N` — probe at most `N` servers
- `-b, --blocksize BYTES` — probe size in bytes
- `-t, --timeout SECONDS` — timeout per server in seconds
- `-D, --deep` — deep test: fetch the whole file instead of the probe
- `-H, --http` — HTTP mirrors only (cannot be combined with `-F`)
- `-F, --ftp` — FTP mirrors only (cannot be combined with `-H`)
- `-c, --country COUNTRY` — only mirrors in `COUNTRY`
- `-R, --region REGION` — only mirrors in `REGION`
- `-o, --output` — print the chosen line only (`GENTOO_MIRRORS`, or `sync-uri` with `-r`)
- `-r, --rsync` — rank only `rsync://` mirrors and print the fastest `sync-uri` line (with `-o`, write it to `repos.conf/gentoo.conf`)
- `-q, --quiet` — print less
- `-i, --interactive` — accepted for compatibility; the ranking is printed, nothing is asked
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante mirrorselect --help
usage: mirrorselect -m FILE [-s N] [-b BYTES] [-t SECONDS] [-D] [-H|-F] [-c COUNTRY] [-R REGION] [-o] [-w] [-q] [-r]
```

```
$ sestante mirrorselect -m /nonexistent
mirrorselect: /nonexistent: No such file or directory (os error 2)
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-m`, `-s`, `-b`, `-t` | supported | mirror list and probing, as in Gentoo (unverified) |
| `-H`, `-F`, `-D` | supported | protocol filter and deep test, as in Gentoo (unverified) |
| `-c`, `-R` | supported | country and region filter, as in Gentoo (unverified) |
| `-o`, `-w` | supported | print only, or append to `make.conf`, as in Gentoo (unverified) |
| `-i` | different | accepted; the ranking is printed, nothing is asked |
| `-r` | supported | ranks `rsync://` mirrors, prints (or with `-o` writes) the fastest `sync-uri` |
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

sestante(1) and the `mirrorselect` tool from Gentoo.
