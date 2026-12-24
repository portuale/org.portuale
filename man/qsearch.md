# qsearch(1) — search package names and descriptions in the tree

## NAME

`sestante qsearch` searches package names and descriptions in the
repository tree.

## SYNOPSIS

```
usage: qsearch [-a] [-s] [-S] [-N] [-H] [-R] [-F FORMAT] [-v] [-q] <regex>  : search package names and descriptions in the tree
```

## DESCRIPTION

`qsearch` matches the regular expression (case-insensitively) against
the names of the newest ebuild of every repository package and prints
`category/name` plus the description. `-S` also matches the
description and homepage text, `-s` restricts to names, `-H` prints
homepages instead of descriptions, `-N` prints names only, and `-a`
matches every package without needing a pattern.

With `-R` the repository (`::gentoo`) is appended. Exit status is `0`
when a package matched and `1` when none did.

## OPTIONS

- `-a, --all` — match every package; no pattern is needed
- `-s, --search` — match package names (the default together with descriptions)
- `-S, --desc` — also match the description and homepage text
- `-N, --name-only` — print names only, without descriptions
- `-H, --homepage` — print homepages instead of descriptions
- `-R, --repo` — append the repository (`::gentoo`)
- `-F, --format FORMAT` — print each hit with `%{X}`/`<unset>` and `%[X]` placeholders instead of the default layout
- `-v, --verbose` — print full `category/package-version` names
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag from the usage line is supported.

## EXAMPLES

```
$ sestante qsearch -N '^bash$'
app-shells/bash
```

```
$ sestante qsearch -S 'bourne again shell'
app-shells/bash: The standard GNU Bourne again shell
```

```
$ sestante qsearch -R '^bash$'
app-shells/bash::gentoo: The standard GNU Bourne again shell
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-a`, `--all` | supported | every package matches, as in Gentoo (unverified) |
| `-s`, `-S` | supported | name and description matching, as in Gentoo (unverified) |
| `-N`, `--name-only` | supported | names without descriptions, as in Gentoo (unverified) |
| `-H`, `--homepage` | supported | homepages instead of descriptions, as in Gentoo (unverified) |
| `-R`, `--repo` | supported | appends `::repository`, as in Gentoo |
| `-F`, `--format` | supported | `%{X}`/`<unset>` and `%[X]` placeholders, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | full versions, as in Gentoo (unverified) |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qsearch (sestante) VERSION` |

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

sestante(1), qgrep(1), qkeyword(1), and the `qsearch` tool from Gentoo portage-utils.
