# profile(1) — show, list and set the active profile

## NAME

`sestante profile` reads and changes the `make.profile` symlink, after
the `profile` module of eselect.

## SYNOPSIS

```
usage: profile show [--brief]
       profile list [--brief]
       profile set [--force] <number|[repo:]name>
```

## DESCRIPTION

`show` prints the profile the `make.profile` symlink points to. `list`
prints the profiles of the current architecture from the
`profiles.desc` of every configured repository, `gentoo` first. `set`
points the symlink at another one, named by its number in `list` or by
`[repo:]name`. Only `set` writes, and it writes only that link.

Exit status is `0` when done and `2` on any error.

## OPTIONS

- `show` — print the active profile
- `list` — list the available profiles with their number and status
- `set TARGET` — make `TARGET` the active profile
- `--brief` — shorter output for `show` and `list`
- `--force` — with `set`: accept a named profile that `profiles.desc` does not list for this architecture
- `-h, --help` — print the usage lines and exit

## NOT YET IMPLEMENTED

None: every action of the usage lines is handled.

## EXAMPLES

```
$ sestante profile list
Available profile symlink targets:
  [1]   default/linux/amd64/23.0 (stable)
  [2]   default/linux/amd64/23.0/systemd (stable)
  [3]   default/linux/amd64/23.0/desktop (stable)
```

Only the first rows are shown.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `show`, `list`, `set` | supported | after eselect's `profile` module (unverified) |
| other eselect modules | missing | only `profile` is provided |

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

sestante(1), make.conf(5), and the `eselect` tool from Gentoo.
