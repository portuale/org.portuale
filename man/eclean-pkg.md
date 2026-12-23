# eclean-pkg(1) — clean stale binary packages

## NAME

`sestante eclean-pkg` deletes stale binary packages from the package
directory. Its options are listed below; `eclean-dist`
cleans distfiles instead.

## SYNOPSIS

```
usage: eclean-dist [-p] [-d] [-n] [-t TIME] [-s SIZE] [-f] [-e FILE] [-q]
       eclean-pkg [-p] [-d] [-n] [-t TIME] [-e FILE] [-q]
```

## DESCRIPTION

Without `-p` the unreferenced packages are deleted with no prompt, so
`-p` shows first what would go. Files a package index names are never
removed.

`/etc/eclean/packages.exclude` is read unless `-e` names another file;
a line that cannot be understood stops the run. The run also stops when a repository, or a directory in one, cannot
be read.

Exit status is `0` when done (even when nothing needed cleaning) and
`2` for a usage error, a missing directory, or a file that could not
be removed.

## OPTIONS

- `-p, --pretend` — list what would be deleted without deleting it
- `-d, -D, --deep, --destructive` — also delete files that look usable but are not referenced (use with care)
- `-t, --time-limit TIME` — only consider files older than `TIME`
- `-n, --package-names` — print `category/package` names instead of file names
- `-e, --exclude-file FILE` — read the exclusions from `FILE`, in gentoolkit's format, instead of `/etc/eclean/packages.exclude`
- `-q, --quiet` — print less
- `-C, --nocolor` — do not use color (output is never colored)
- `-i, --ignore-failure` — keep going when a file cannot be removed
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-i, --interactive` — refused: sestante never prompts; use `-p` to look first

## EXAMPLES

```
$ sestante eclean-pkg -p
 * Total space that would be freed in packages directory: 0 KiB
```

```
$ sestante eclean-pkg -p -n
 * Total space that would be freed in packages directory: 0 KiB
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| all options | supported | identical to `eclean-pkg` in Gentoo gentoolkit (unverified) |
| `-i`, `--interactive` | different | refused: sestante never prompts; Gentoo asks per file |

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

sestante(1), eclean-dist(1), and the `eclean` tool from Gentoo gentoolkit.
