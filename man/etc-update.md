# etc-update(1) — handle configuration file updates

## NAME

`sestante etc-update` scans the configuration files for pending
updates and, with `--automode` or `--preen`, handles them without
asking.

## SYNOPSIS

```
usage: etc-update [-p|--preen] [-q|--quiet] [-v|--verbose] [--automode -3|-5|-7] [--protect-mask=DIR] [-h|--help] [-V|--version] [paths to scan]
```

## DESCRIPTION

`etc-update` compares each configuration file with its pending
updates. With no mode it lists what needs attention and changes
nothing. `--preen` merges the updates that differ only in comments
and white space. `--automode -3` and `-5` replace every target with
its newest update, `--automode -7` removes every update. `--preen`
and `--automode` cannot be combined, and `-9` is refused (it asks for
confirmation in the original and sestante never prompts: use `-7`).

Pending updates below a linked directory are found too, as long as
the link does not leave the root.

Exit status is `0` when updates were listed or handled and `1` when
there is nothing to do.

## OPTIONS

- `-p, --preen` — merge updates that differ only in comments and white space
- `-q, --quiet` — print less
- `--automode -3|-5|-7` — `-3`/`-5`: replace every target with its newest update; `-7`: remove every update
- `--protect-mask=DIR` — skip updates under `DIR`
- `-v, --verbose` — verbose output
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `--automode -9` — refused: asks for confirmation in the original and sestante never prompts; use `-7`

## EXAMPLES

```
$ sestante etc-update
```

No updates are pending on this host: the command prints nothing and
exits `1`.

```
$ sestante etc-update -V
```

Prints the applet version (`etc-update (sestante) ...`) and exits.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-p`, `--preen` | supported | comment/whitespace merge, as in Gentoo (unverified) |
| `--automode -3`, `-5`, `-7` | supported | replace or remove updates, as in Gentoo (unverified) |
| `--automode -9` | different | refused: asks for confirmation in Gentoo; sestante never prompts |
| `--protect-mask` | supported | skipped directories, as in Gentoo (unverified) |
| `-V`, `--version` | supported | prints the version, as in Gentoo (unverified) |
| `-q`, `--quiet` | supported | quieter output, as in Gentoo (unverified) |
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

sestante(1), dispatch-conf(1), and the `etc-update` tool from Gentoo Portage.
