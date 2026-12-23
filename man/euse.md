# euse(1) — describe USE flags and show where they are set

## NAME

`euse` describes USE flags, lists the installed packages using them,
shows the active ones, or edits the `USE` settings in `make.conf`
and `package.use`.

## SYNOPSIS

```
usage: euse [-g|-l] -i|-I|-a [flag...]  : describe USE flags (-i), with the installed packages that use them (-I), or show the active ones (-a)
       euse -E|-D|-R|-P [-p package] [--pretend] flag...  : enable, disable or prune flags in make.conf, or for one package in package.use
```

## DESCRIPTION

`euse` reads the global and local USE flag descriptions from the
repository and the active settings from the root. Exactly one mode
is required: `-i` describes each named flag, `-I` adds the installed
packages whose recorded `IUSE` has the flag, and `-a` prints the
active setting of each named flag. `-g` and `-l` restrict the
descriptions to global or local ones; by default both are shown.

The editing forms change `USE` settings: `-E` adds flags, `-D`
records `-flag`, `-R`/`-P` drop both signs, globally in `make.conf`
(a file or a `make.conf/` directory, the last file holding `USE` or
a new `make.conf/euse` entry) or, with `-p PKG`, in `package.use`
(a file or a `package.use/` directory). Writes are atomic (temporary
file plus rename) below `--root`, symlinks escaping the root are
refused, nothing prompts, and `--pretend` prints the plan without
writing. Exit status is `0` when
something was shown or written, `1` when nothing matched, and `2` for a usage
error or an unreadable database.

## OPTIONS

- `-i, --info` — describe each named flag (global and local descriptions)
- `-I, --info-installed` — describe each named flag and list the installed packages using it
- `-a, --active` — show the active setting of each named flag
- `-g, --global` — only global flag descriptions
- `-l, --local` — only local flag descriptions
- `-v` — accepted for compatibility; currently changes nothing
- `-E, --enable FLAG...` — add each flag to `USE` (globally, or for `-p PKG` in `package.use`)
- `-D, --disable FLAG...` — record `-flag` in `USE` (globally, or for `-p PKG`)
- `-R, --remove FLAG...` — drop both signs of each flag from `USE` (globally, or for `-p PKG`)
- `-P, --prune FLAG...` — same as `-R`
- `-p, --package PKG` — edit `package.use` for `PKG` instead of the global `USE`
- `--pretend` — print the planned edits without writing anything
- `-h, --help` — print the usage line and exit
- `-V, --version` — print the version and exit

- `--` — every later word is a flag; a `-flag` word there turns the flag off (`euse -E -p cat/pkg -- -nls ssl`)

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

```
$ sestante euse -i readline
global use flags (searching: readline)
************************************************************
[+  D   ] readline - Enable support for libreadline, a GNU line-editing library that almost everyone wants

local use flags (searching: readline)
************************************************************
[+  D   ] readline
    dev-libs/libpcre: Add support for command line editing to pcretest,
```

```
$ sestante euse -I readline
global use flags (searching: readline)
************************************************************
[+  D   ] readline - Enable support for libreadline, a GNU line-editing library that almost everyone wants

Installed packages matching this USE flag: 
app-crypt/gnupg-2.5.24-r2
```

Only the first matching installed package is shown; the full list
follows the installed database on this host.

```
$ sestante euse -a readline
readline            [+  D   ]
```

```
$ sestante euse -E acl --pretend
would write /etc/portage/make.conf: USE="acl"
```

The last example exits with status `0` and writes nothing.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-i`, `--info` | supported | flag descriptions, as in Gentoo (unverified) |
| `-I`, `--info-installed` | supported | descriptions plus installed users, as in Gentoo (unverified) |
| `-a`, `--active` | supported | active settings, as in Gentoo (unverified) |
| `-g`, `--global`, `-l`, `--local` | supported | restrict to global or local descriptions, as in Gentoo (unverified) |
| `-v` | different | accepted; currently has no visible effect |
| `-E`, `-D`, `-R`, `-P`, `-p`, `--pretend` | supported | edits `USE` in `make.conf`/`package.use` (file or directory shape), atomic below `--root`; `--pretend` is a dry run |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | supported | prints the version, as in Gentoo (unverified) |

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

sestante(1), quse(1), and the `euse` tool from Gentoo app-portage/euse.
