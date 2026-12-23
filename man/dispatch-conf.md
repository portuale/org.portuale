# dispatch-conf(1) — handle configuration file updates one by one

## NAME

`sestante dispatch-conf` shows each pending configuration update as a
diff and lets you pick what happens to it.

## SYNOPSIS

```
usage: dispatch-conf [--list] [--auto] [--protect-mask=DIR] [-h|--help] [--version] [config dirs]
```

## DESCRIPTION

`dispatch-conf` scans the configuration directories (or the given
ones) for pending updates. `--list` only lists them. `--auto` handles
them without asking. On a terminal, each update is shown as a diff
and you choose: `u` uses the shown file (the current one is archived),
`z` deletes the update, `s` (or `n`) skips it, `m` merges the current
and new files and asks again, `t` toggles the view between the new
and the merged file, `l` shows the new file against the merged one
once, `e` edits the shown file (`$EDITOR`, `nano` when unset) and
asks again, `q` quits leaving the rest pending, `h` shows the help.
An update identical to the target is applied without asking.
Without a terminal nothing is written: `--auto` or a terminal is
needed. `--answers` is a test hook standing in for the terminal.

`--auto` applies, per target and oldest first: an update identical to
the target is removed; an update differing only by CVS keywords is
applied when `replace-cvs` is `yes` (the default); an update differing
only by white space or comments is applied when `auto-merge` is `yes`
(the default, also spelled `replace-wscomments`); an update for a
masked target or for a target equal to its archived copy is applied
when `replace-unmodified` is `yes`; an update identical to the
archived `.dist` copy is dropped when `ignore-previously-merged` is
`yes`. A target listed in `frozen-files` has its updates deleted
automatically and is reported at the end. Anything else stays pending.
Before a replacement the current file is copied to
`<archive-dir>/<path>` and the applied update to
`<archive-dir>/<path>.dist` (the last version that came with the
package, even when a merged file was installed). Applied diffs are
appended to `log-file` when set.

`use-rcs=yes` exits 2: RCS archives are not supported, the archive is
always plain files. Configuration lives in `etc/dispatch-conf.conf`
below the root: `archive-dir` (default `etc/config-archive`),
`replace-cvs` (default `yes`), `replace-wscomments`/`auto-merge`
(default `yes`), `replace-unmodified` (default `no`),
`ignore-previously-merged` (default `no`), `log-file` (unset by
default), `frozen-files` (space-separated, unset by default), `merge`
(default `sdiff --suppress-common-lines --output='%s' '%s' '%s'` with
output, old and new file). `diff`, `pager` and `less-opts` are accepted
and ignored: the diff shown is internal. Replaced files and their
`.dist` copies are kept under the archive directory.

Pending updates below a linked directory are found too, as long as
the link does not leave the root.

Exit status is `0` when updates were listed or handled, `1` when there
is nothing to do, and `2` for a usage or I/O error.

## OPTIONS

- `--list` — list the pending updates without handling them (cannot be combined with `--auto`)
- `--auto` — handle the updates without asking (cannot be combined with `--list`)
- `--protect-mask=DIR` — skip updates under `DIR` (repeatable)
- `--answers TEXT` — test hook: answers the prompts from `TEXT` instead of the terminal
- `--version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `use-rcs=yes` — refused with exit 2: the archive is always plain
  files; RCS needs external `rcs`/`ci`/`co` binaries

## EXAMPLES

```
$ sestante dispatch-conf --list
```

No updates are pending on this host: the command prints nothing and
exits `0`.

```
$ sestante dispatch-conf --version
```

Prints the applet version (`dispatch-conf (sestante) ...`) and exits.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `--list`, `--auto` | supported | list or handle without asking, as in Gentoo (unverified) |
| `--protect-mask` | supported | skipped directories, as in Gentoo (unverified) |
| interactive `u`/`z`/`s`/`q`/`n`/`h` | supported | same answers as Gentoo (unverified) |
| interactive `m`/`t`/`l` | supported | merge via the `merge` template, toggle and look at the merged file, as in Gentoo (unverified) |
| interactive `e` | supported | edits via `$EDITOR`, as in Gentoo (unverified) |
| `dispatch-conf.conf` keys | supported | `archive-dir`, `replace-cvs`, `replace-wscomments`/`auto-merge`, `replace-unmodified`, `ignore-previously-merged`, `log-file`, `frozen-files`, `merge`; `diff`/`pager`/`less-opts` accepted and ignored |
| `use-rcs=yes` | refused | exits 2; the archive is always plain files |
| `log-file` | differs | appended forever and created mode 0600; Gentoo truncates it per session (keeping `.old`) with mode 0600 |
| archive rotation | differs | only the latest copy is kept; Gentoo keeps `.1`…`.9` and a `.dist.new` step |
| `--answers` | extra | test hook with no Gentoo equivalent |
| `--version` | supported | prints the version, as in Gentoo (unverified) |
| `-h`, `--help` | supported | prints the usage line and exit |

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

sestante(1), etc-update(1), and the `dispatch-conf` tool from Gentoo Portage.
