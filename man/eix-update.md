# eix-update(1) — write the eix database from the repositories

## NAME

`eix-update` scans the configured repositories and writes the eix
database file that eix(1) searches.

## SYNOPSIS

```
usage: eix-update [-q] [-o FILE]  : write the eix database from the repositories
```

## DESCRIPTION

`eix-update` walks every repository configured for the root, sources
each ebuild for its metadata (`DESCRIPTION`, `HOMEPAGE`, `LICENSE`,
`IUSE`, dependencies and the rest), and writes the result as the eix
database. The default location is `<root>/var/cache/eix/portage.eix`;
`-o` chooses another file. The new database is written beside the
target and renamed over it, so a reader never sees half a file.

Ebuilds that fail to source are skipped with a warning on standard
error and listed from the cache when one exists. Without `-q` the
command prints how many packages were written. Exit status is `0`
when the database was written and `2` for a usage error or an
unreadable repository.

## OPTIONS

- `-q, --quiet` — print nothing on success; warnings still go to standard error
- `-o, --output FILE` — write the database to `FILE` instead of the default location
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `- -x` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -m` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -a` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -w` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -H` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -s` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -S` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -r` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -R` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -F` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -L` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -d` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -D` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -t` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -u` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -e` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -U` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -V` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -n` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --exclude-overlay` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --method` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --add-overlay` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --override-method` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --repo-name` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --test-non-matching` — rejected with `is not implemented yet` (Gentoo behavior unverified)

## EXAMPLES

```
$ sestante eix-update -o /tmp/eix-demo.eix 2>/dev/null
Wrote 19510 packages to /tmp/eix-demo.eix
```

The redirections hide the sourcing warnings, which go to standard
error; the `Wrote` line is the standard output. The package count
follows the repositories on this host.

```
$ sestante eix-update -q -o /tmp/eix-quiet.eix 2>/dev/null
```

The second example prints nothing and exits with status `0` when the
database was written.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-q`, `--quiet` | supported | suppresses the `Wrote` line, as in Gentoo (unverified) |
| `-o`, `--output` | supported | chooses the database file, as in Gentoo (unverified) |
| `-x`, `-m`, `-a`, `-w`, `-H`, `-s`, `-S`, `-r`, `-R`, `-F`, `-L`, `-d`, `-D`, `-t`, `-u`, `-e`, `-U`, `-V`, `-n` | missing | rejected with `is not implemented yet` (Gentoo behavior unverified) |
| `--exclude-overlay`, `--method`, `--add-overlay`, `--override-method`, `--repo-name`, `--test-non-matching` | missing | rejected with `is not implemented yet` (Gentoo behavior unverified) |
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

sestante(1), eix(1), and the `eix-update` tool from Gentoo app-portage/eix.
