# qtegrity(1) — check IMA measurements against known-good digests

## NAME

`sestante qtegrity` checks IMA measurements against known-good digests.

## SYNOPSIS

```
usage: qtegrity [-i] [-s]  : check IMA measurements against known-good digests
```

## DESCRIPTION

`sestante qtegrity` reads the kernel's IMA runtime measurements and
compares each measured executable against the known-good digests kept
in `var/db/QTEGRITY` (and the user's `var/db/QTEGRITY_custom`, which
wins). Mismatching files and files with no known digest are reported;
matching files stay silent unless `-s` asks to see them. `-a` records
the SHA-256 of a file in the user's store instead of checking. `-i`
ignores measured files that no longer exist.

Without IMA the measurements cannot be read and `qtegrity` exits with
status `2`. Otherwise the exit status is `0` when nothing differs and
`1` when a digest does not match or has no known-good value.

## OPTIONS

- `-i, --ignore-non-existent` — ignore measured files that no longer exist
- `-s, --show-matches` — also print the files whose digest matched
- `-a, --add FILE` — record the SHA-256 of the executable `FILE` in the user's store instead of checking
- `-v, --verbose` — accepted for compatibility; currently changes nothing
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

The first two examples stage a tiny root below `/tmp/qteg` (an
executable `bin/tool`, its digest in `var/db/QTEGRITY_custom`, and one
measurement line), because this host runs without IMA:

```
$ sestante qtegrity --root=/tmp/qteg -s
Success! Digest matched for /bin/tool
```

```
$ sestante qtegrity --root=/tmp/qteg
Digest didn't match for /bin/tool
Known-good: '299001868fb8c02fd431c336c6d058f5558c5dff5b5af5e6fe04b870a6a9bba'...
Recorded: '0000000000000000000000000000000000000000000000000000000000000000'
```

The second example exits with status `1`.

```
$ sestante qtegrity
qtegrity: cannot read /sys/kernel/security/ima/ascii_runtime_measurements: No such file or directory (os error 2) (is IMA enabled?)
```

The last example exits with status `2` on a host without IMA.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-i`, `--ignore-non-existent` | supported | missing measured files are ignored, as in Gentoo (unverified) |
| `-s`, `--show-matches` | supported | matching files are printed, as in Gentoo (unverified) |
| `-a`, `--add` | supported | records the SHA-256 in the user's store, as in Gentoo (unverified) |
| `-v`, `--verbose` | different | accepted; currently has no visible effect |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qtegrity (sestante) VERSION` |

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

sestante(1), qcheck(1), and the `qtegrity` tool from Gentoo portage-utils.
