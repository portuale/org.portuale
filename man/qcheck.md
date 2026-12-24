# qcheck(1) — verify installed files against CONTENTS

## NAME

`sestante qcheck` verifies installed files against the hashes and times
recorded in the installed-package database (VDB).

## SYNOPSIS

```
usage: qcheck [-s REGEX] [-A] [-B] [-H] [-T] [-P] [-p] [-v] [-F FORMAT] [pkgname]...  : verify installed files against CONTENTS
```

## DESCRIPTION

`qcheck` reads the `CONTENTS` of each matching installed package and
re-checks every entry on disk: missing files are reported as `AFK`,
regular files fail with `MD5-DIGEST` (or `SHA1-DIGEST`) when the digest
differs and with `MTIME` when the modification time differs. Symlinks
and directories are checked for presence. With no package arguments
every installed package is checked.

Exit status is `0` when every checked file is good and `1` when any
file fails. `qcheck` never writes: `-u` is refused because it would
rewrite `CONTENTS`.

## OPTIONS

- `-s, --skip REGEX` — skip files whose path matches the regular expression; may be given more than once
- `-A, --noafk` — do not report files missing from disk (`AFK`)
- `-B, --badonly` — print only the names of packages with failures
- `-H, --nohash` — skip the digest check
- `-T, --nomtime` — skip the modification-time check
- `-v, --verbose` — print full `category/package-version` names; give twice to also list each skipped path
- `-P, --skip-protected` — skip paths under `$CONFIG_PROTECT` (minus `$CONFIG_PROTECT_MASK`)
- `-p, --prelink` — undo `prelink` on ELF files before hashing (plain hash otherwise)
- `-F, --format FORMAT` — accepted for compatibility; currently has no effect
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante qcheck app-alternatives/awk
Checking app-alternatives/awk ...
  * 7 out of 7 files are good
```

```
$ sestante qcheck -B app-shells/bash
```

The second example prints nothing because every file is good, and exits
with status `0`; a package with failures would have its name printed
and the exit status would be `1`.

```
$ sestante qcheck -u app-shells/bash
qcheck: -u would rewrite CONTENTS; sestante only reads the database
```

The last example exits with status `2`.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-s`, `--skip` | supported | path regular expression, as in Gentoo (unverified) |
| `-A`, `--noafk` | supported | missing files are not reported, as in Gentoo |
| `-B`, `--badonly` | supported | names of failing packages only, as in Gentoo (unverified) |
| `-H`, `--nohash` | supported | skips the digest check, as in Gentoo |
| `-T`, `--nomtime` | supported | skips the mtime check, as in Gentoo |
| `-v`, `--verbose` | supported | full versions; doubled `-v` lists skipped paths, as in Gentoo (unverified) |
| `-F`, `--format` | different | accepted; currently has no effect (Gentoo formats the report, unverified) |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-u` | different | Gentoo rewrites `CONTENTS`; sestante refuses with `would rewrite CONTENTS` |
| `-P`, `--skip-protected` | supported | protected paths are skipped, as in Gentoo (unverified) |
| `-p`, `--prelink` | supported | `prelink` undo before hashing, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qcheck (sestante) VERSION` |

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

sestante(1), qlist(1), qfile(1), and the `qcheck` tool from Gentoo portage-utils.
