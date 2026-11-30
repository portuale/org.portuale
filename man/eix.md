# eix(1) — search the eix database

## NAME

`eix` searches the index file written by eix-update(1) for packages
matching the given patterns.

## SYNOPSIS

```
usage: eix [options] [PATTERN]...  : search the eix database
```

## DESCRIPTION

`eix` matches each pattern against the packages in the eix database
(by default `<root>/var/cache/eix/portage.eix`; see `--cache-file`)
and prints the matches in the normal multi-line form, one line per
package with `-c`, or as bare names with `-#`. Field flags (`-s`,
`-S`, `-A`, `-C`, `-H`, `-L`) choose which fields a pattern is tried
on; without one the name is searched. Match flags (`-r`,
`--regex-case`, `-e`, `-z`, `-b`, `--end`) choose how the pattern
matches; the default is a case-insensitive regular expression, and
the flags before a pattern belong to that pattern, so one invocation
can mix exact and fuzzy tests. A package must pass every test.

Installed versions, slots, USE flags and mask reasons come from the
installed-package database (VDB) and the profile when available.
The leading status mark is colored on a terminal unless disabled;
`--json`, `--format` and `--only-names` output never carries color.
Exit status is `0` when something matched, `1` when nothing matched,
and `2` for a bad command line or an unreadable database.

## OPTIONS

- `-n, --nocolor` — never use color, even on a terminal
- `-F, --force-color` — always use color, even when piped
- `- --color always|never|auto` — `always`/`never` force color on/off; `auto` (the default) colors only on a terminal without `NO_COLOR`; overrides `-F`/`-n`
- `-q, --quiet` — print nothing; the exit status alone tells whether something matched
- `-c, --compact` — print one line per package instead of the normal multi-line form
- `-N, --normal` — print the normal multi-line form even when `-c` is also given
- `-l, --versionlines` — in the normal form, print one version per line with its USE flags
- `-I, --installed` — only consider installed packages
- `-s, --name` — try the pattern on the package name
- `-S, --description` — try the pattern on the description
- `-A, --category-name` — try the pattern on `category/name`
- `-C, --category` — try the pattern on the category
- `-H, --homepage` — try the pattern on the homepage
- `-L, --license` — try the pattern on the license
- `-r, --regex` — the pattern is a regular expression (the default)
- `- --regex-case` — the regular expression is case-sensitive (otherwise it is not)
- `-e, --exact` — the pattern must equal the whole field
- `-z, --substring` — the pattern must occur inside the field
- `-b, --begin` — the field must start with the pattern
- `- --end` — the field must end with the pattern
- `- --cache-file FILE` — read the eix database from `FILE`
- `- --format FORMAT` — print each match with the given format string (`\n` and `\t` escapes, `<field>` placeholders)
- `- -*, --pure-packages` — print the matches without the `Found N matches` line
- `- -#, --only-names` — print only `category/name`, one per line
- `- --nowarn` — accepted for compatibility; currently changes nothing
- `-h, --help` — print the usage line and exit
- `-V, --version` — print the version and exit

## NOT YET IMPLEMENTED

- `- -y, --any` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -v, --verbose` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -x, --versionsort` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -p, --pattern` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -f, --fuzzy` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -t, -T` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -i, -d, -D, -u, -1, -2` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -O, -J, -U, -a, -o, -!` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --xml, --proto` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -0, --brief, --brief2` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --stable, --testing, --non-masked` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --system, --profile, --world, --selected` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --binary, --overlay, --slot, --fullslot` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --eapi, --use, --deps, --depend, --rdepend` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --pdepend, --bdepend, --idepend, --src-uri` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --dump, --print` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- -R, -Z, -Q, --care, --set` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --multi-installed, --dup-packages, --dup-versions, --slotted, --slots` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --upgrade, --test-obsolete, --pipe, --test-non-matching` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --installed-unstable, --installed-testing, --installed-masked` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --world-file, --world-set, --selected-file, --selected-set` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --restrict-fetch, --restrict-mirror` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --properties-live, --properties-interactive, --properties-virtual` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --open, --close, --and, --not` — rejected with `is not implemented yet` (Gentoo behavior unverified)
- `- --in-overlay, --only-in-overlay` — rejected with `is not implemented yet` (Gentoo behavior unverified)

## EXAMPLES

```
$ sestante eix -# -e bash
app-shells/bash
```

```
$ sestante eix -c -e bash
[?] app-shells/bash (5.3_p20-r1@18/10/2026 -> 5.3_p20): The standard GNU Bourne again shell
```

The compact line shows the installed version with its install date,
the marker (`[?]` here because the installed version differs from the
recommended one), and the description.

```
$ sestante eix -# -H -z tiswww.case.edu
app-shells/bash
sec-keys/openpgp-keys-chetramey
sys-libs/readline
```

The last example searches the homepage field for a substring.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-c`, `--compact` | supported | one line per package, as in Gentoo (unverified) |
| `-N`, `--normal` | supported | forces the normal form over `-c`, as in Gentoo (unverified) |
| `-l`, `--versionlines` | supported | one version per line, as in Gentoo (unverified) |
| `-I`, `--installed` | supported | only installed packages, as in Gentoo (unverified) |
| `-s`, `-S`, `-A`, `-C`, `-H`, `-L` | supported | field selection, as in Gentoo (unverified) |
| `-r`, `--regex-case`, `-e`, `-z`, `-b`, `--end` | supported | match flavors, as in Gentoo (unverified) |
| `--cache-file`, `--format` | supported | alternate database and custom format, as in Gentoo (unverified) |
| `-*`, `--pure-packages` | supported | omits the `Found N matches` line, as in Gentoo (unverified) |
| `-#`, `--only-names` | supported | bare `category/name` lines, as in Gentoo (unverified) |
| `-q`, `--quiet` | different | prints nothing at all, keeping only the exit status (Gentoo behavior unverified) |
| `-n`, `--nocolor` | supported | forces color off, as in Gentoo (unverified) |
| `-F`, `--force-color`, `--color` | supported | force color on/off/`auto`; `NO_COLOR` suppresses unless forced; last of `-F`/`-n` wins, `--color` overrides both, as in Gentoo (unverified) |
| a bad `--color` value | different | exits `2`; Gentoo accepts it and colors |
| `--nowarn` | different | accepted; currently has no visible effect |
| `-V`, `--version` | supported | prints the version, as in Gentoo (unverified) |
| every flag in NOT YET IMPLEMENTED | missing | rejected with `is not implemented yet` (Gentoo behavior unverified) |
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

sestante(1), eix-update(1), and the `eix` tool from Gentoo app-portage/eix.
