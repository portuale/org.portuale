# qatom(1) — split atom strings

## NAME

`sestante qatom` splits package atoms into their parts: category, name,
version, revision, slot, prefix and suffix. It reads no database.

## SYNOPSIS

```
usage: qatom [-F FORMAT] [-c|-s|-p|-l] [-q] [-v] [-C] <atom>...  : split atoms into their parts, compare or look up atoms
```

## DESCRIPTION

`qatom` parses each argument as a Gentoo package atom and prints its
parts. With no format flags it prints the default field list; `-p`
prints the canonical atom instead, and `-F` selects which parts to
print with `%{X}` and `%[X]` placeholders (`%{X}` prints the part or
`<unset>`, `%[X]` prints the part or nothing).

Every atom is checked in turn: a bad atom is reported and sets the exit
status to `2`, but the remaining atoms are still processed.

## OPTIONS

- `-F, --format FORMAT` — print each atom with `%{X}` (`<unset>` when empty) and `%[X]` (empty when unset) placeholders; known fields include `%{CATEGORY}`, `%{PN}`, `%{PV}`, `%[PR]`, `%[SLOT]`, `%[pfx]`, `%[sfx]` and `%{REPO}`/`%[REPO]`
- `-p, --print` — print the canonical atom instead of its parts
- `-c` — compare each atom pair, printing `!!!`, `!=`, `==`, `>` or `<`
- `-s` — compare each atom pair as typed (no operand swap)
- `-l` — look each atom up in the repository tree and print the matching ebuilds
- `-q, --quiet` — accepted for compatibility; currently changes nothing
- `-v, --verbose` — accepted for compatibility; currently changes nothing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante qatom '>=app-shells/bash-5.0:0'
app-shells bash 5.0  0 >= 
```

```
$ sestante qatom -p '=sys-apps/portage-3.0.66.1'
=sys-apps/portage-3.0.66.1
```

```
$ sestante qatom -F '%{CATEGORY}/%{PN}-%{PV}%[PR] slot %[SLOT] repo %[REPO]' 'app-shells/bash-5.3_p20-r1:0/0::gentoo'
app-shells/bash-5.3_p20r1 slot 0 repo gentoo
```

```
$ sestante qatom 'not an atom!!!'
qatom: invalid atom "not an atom!!!"
```

The last example exits with status `2`.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-F`, `--format` | supported | `%{X}`/`<unset>` and `%[X]` placeholders, as in Gentoo (unverified) |
| `-p`, `--print` | supported | canonical atom, as in Gentoo |
| `-q`, `--quiet` | different | accepted; currently has no visible effect |
| `-v`, `--verbose` | different | accepted; currently has no visible effect (Gentoo elaborates the parts, unverified) |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-c`, `-s`, `-l` | supported | pair comparison and tree lookup, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qatom (sestante) VERSION` |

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

sestante(1), qdepends(1), and the `qatom` tool from Gentoo portage-utils.
