# qmanifest(1) — check Manifest files

## NAME

`sestante qmanifest` checks `Manifest` files against the files they
list, or generates them.

## SYNOPSIS

```
usage: qmanifest [-c] [-d|-o] [--distdir DIR] [-q] [repo|dir]...  : check Manifest files
       qmanifest -g [-s KEY] [-d|-o] repo|dir...  : generate Manifest files
```

## DESCRIPTION

`qmanifest` verifies or creates the `Manifest` files that record the
digests of ebuilds and distfiles. Without `-g` it checks: each named
repository or directory (or the main repository when none is named)
is verified and a `checked N Manifests, M files, K failures` summary
is printed; the exit status is `0` when everything verifies and `1`
when a file fails. With `-g` it writes fresh `Manifest` files for the
named repositories or directories instead.

`-d` treats the arguments as plain directories and `-o` as repository
overlays; `--distdir` points the check at a distfiles directory.
Passing a passphrase with `-p` is refused: sign with a key that
`gpg-agent` can unlock instead.

## OPTIONS

- `-c, --check` — check `Manifest` files (the default when `-g` is absent)
- `-d, --dir` — treat the arguments as plain directories
- `-o, --overlay` — treat the arguments as repository overlays
- `--distdir DIR` — look for distfiles under `DIR` when checking
- `-g, --generate` — write fresh `Manifest` files instead of checking
- `-s, --signas KEY` — sign the generated `Manifest` files as `KEY` (needs `-g`)
- `-q, --quiet` — print less
- `-v, --verbose` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-p, --passphrase` — read the signing passphrase from stdin for `-g -s` (ignored in check mode; warns and lets `gpg` ask again on empty input)
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

```
$ sestante qmanifest -c /var/db/repos/gentoo/sci-calculators/hcalc
verifying /var/db/repos/gentoo/sci-calculators/hcalc...
checked 1 Manifests, 0 files, 0 failures
```

The following stages a copy under `/tmp` first, so the check below
stays read-only while generating writes only the staging copy:

```
$ cp -r /var/db/repos/gentoo/sci-calculators/hcalc /tmp/qgen/ && sestante qmanifest -g /tmp/qgen/hcalc
generated /tmp/qgen/hcalc: 1 Manifests, 5 files hashed
```

```
$ sestante qmanifest -c /tmp/qgen/hcalc
verifying /tmp/qgen/hcalc...
checked 1 Manifests, 5 files, 0 failures
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-c`, `--check` | supported | verifies `Manifest` files, as in Gentoo (unverified) |
| `-d`, `-o` | supported | directory and overlay scoping, as in Gentoo (unverified) |
| `--distdir` | supported | distfiles directory, as in Gentoo (unverified) |
| `-g`, `-s` | supported | generates and optionally signs `Manifest` files, as in Gentoo (unverified) |
| `-q`, `--quiet` | supported | quieter output, as in Gentoo (unverified) |
| `-v`, `--verbose` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-p` | supported | passphrase from stdin for `-g -s`, ignored in check mode, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qmanifest (sestante) VERSION` |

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

sestante(1), and the `qmanifest` tool from Gentoo portage-utils.
