# qdepends(1) — show dependencies of installed packages

## NAME

`sestante qdepends` shows the dependencies recorded for installed
packages, or, with `-Q`, the installed packages depending on a name.

## SYNOPSIS

```
usage: qdepends [-d] [-r] [-p] [-b] [-I] [-Q] [-F FORMAT] [-v] [-q] <pkgname>...  : show dependencies of installed packages
       qdepends -S <depstring>...  : print dependency strings as a tree
```

## DESCRIPTION

`qdepends` reads the dependency fields (`DEPEND`, `RDEPEND`, `PDEPEND`,
`BDEPEND`, `IDEPEND`) of each matching installed package from the
installed-package database (VDB) and prints them after the package
version. With no type flag every type is shown together; naming type
flags restricts the listing to those types. With `-Q` the direction is
reversed: each installed package whose dependencies mention one of the
arguments is printed with the matching atoms.

With `-S` no database is read: each argument is parsed as a dependency
string and pretty-printed as a tree instead.

Exit status is `0` when a package matched and `1` when none did.

## OPTIONS

- `-d, --depend` — show only `DEPEND`
- `-r, --rdepend` — show only `RDEPEND`
- `-p, --pdepend` — show only `PDEPEND`
- `-b, --bdepend` — show only `BDEPEND`
- `-I, --idepend` — show only `IDEPEND`
- `-Q, --query` — reverse query: show installed packages depending on the arguments
- `-i, --installed` — accepted; with only installed packages present it changes nothing
- `-S, --pretty` — print each dependency-string argument as a tree instead of reading the database
- `-F, --format FORMAT` — print the package label with `%{X}`/`<unset>` and `%[X]` placeholders instead of `category/package-version`
- `-v, --verbose` — print each dependency type as its own `TYPE="..."` block
- `-q, --quiet` — with `-Q`, print only the matching atoms; give twice to print only the package names
- `-R, --resolve` — resolve each dependency atom against the installed packages before printing
- `-C, --nocolor` — do not use color (output is never colored)
- `--color` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-t, --tree` — needs the repository tree and is not implemented yet
- `-U, --use` — needs the repository tree and is not implemented yet

## EXAMPLES

```
$ sestante qdepends app-alternatives/awk
app-alternatives/awk-4: !app-eselect/eselect-awk sys-apps/gawk
```

```
$ sestante qdepends -S 'ssl? ( dev-libs/openssl ) !static? ( sys-libs/zlib )'
DEPEND="
    ssl? (
        dev-libs/openssl
    )
    !static? (
        sys-libs/zlib
    )
"
```

```
$ sestante qdepends -Q -q app-alternatives/awk
app-portage/gentoolkit-0.8.2: app-alternatives/awk
dev-lang/python-3.14.10: app-alternatives/awk
dev-util/dejagnu-1.6.3: app-alternatives/awk
mail-client/s-nail-14.9.25: app-alternatives/awk
mail-client/thunderbird-159.0: app-alternatives/awk
media-video/ffmpeg-8.1.3: app-alternatives/awk
media-video/ffmpeg-compat-6.1.6: app-alternatives/awk
net-analyzer/rrdtool-1.11.0: app-alternatives/awk
sys-fs/zfs-2.4.4: app-alternatives/awk
x11-misc/xdg-utils-1.2.1-r11: app-alternatives/awk
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-d`, `-r`, `-p`, `-b`, `-I` | supported | per-type restriction, as in Gentoo (unverified) |
| `-Q`, `--query` | supported | reverse query, as in Gentoo (unverified) |
| `-i`, `--installed` | different | accepted; currently has no visible effect |
| `-S`, `--pretty` | supported | dependency strings printed as a tree, as in Gentoo (unverified) |
| `-F`, `--format` | supported | `%{X}`/`<unset>` and `%[X]` label placeholders, as in Gentoo (unverified) |
| `-v`, `--verbose` | supported | per-type `TYPE="..."` blocks, as in Gentoo (unverified) |
| `-q`, `--quiet` | supported | once for matching atoms only, twice for names only, as in Gentoo (unverified) |
| `-C`, `--nocolor`, `--color` | different | accepted; output is never colored |
| `-t`, `-U` | missing | rejected with `needs the repository tree and is not implemented yet` (Gentoo behavior unverified) |
| `-R`, `--resolve` | supported | atoms resolved against installed packages, display only, as in Gentoo (unverified) |
| `--root` | different | Gentoo takes `--root <arg>` on the applet; sestante reads the shared `--root=PATH` (or `$ROOT`) after the applet name |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |
| `-V`, `--version` | different | prints `qdepends (sestante) VERSION` |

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

sestante(1), qatom(1), qlist(1), and the `qdepends` tool from Gentoo portage-utils.
