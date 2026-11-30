# equery(1) — gentoolkit's package query tool, installed-package modules only

## NAME

`equery` answers one package question per module: which package
owns a file, whether installed files are intact, what depends on a
package, and the rest. Tree-dependent options answer that they are
not implemented.

## SYNOPSIS

```
usage: equery [-q] [-N] [-C] [-V] <module> [options] <query>...
modules: belongs(b) check(k) depends(d) depgraph(g) files(f) has(a) hasuse(h) keywords(y) list(l) meta(m) size(s) uses(u) which(w)
```

## DESCRIPTION

`equery` runs the named module with the remaining arguments. The
modules read the installed-package database (VDB); `depgraph`,
`meta`, `uses`, `which` and the `list` tree flags also read the
repository tree. Global flags come before the module: `-q` prints
bare rows, `-N` keeps the headers when standard output is not a
terminal, `-C` is accepted for compatibility, and `-V` prints the
version. Exit status is `0` when something matched, `1` when
nothing did or a module failed, and `2` for a usage error.

The thirteen modules, each with its own flags and one example:

### belongs

Prints the installed package owning each named file. With `-f`
the queries are regular expressions searched in the file list;
`-e` stops at the first match; `-n` prints the package name
without the version.

- `-f, --full-regex` — the queries are regular expressions
- `-e, --early-out` — stop at the first match
- `-n, --name-only` — print the package name without the version
- `- --help` — print the usage lines and exit

```
$ sestante equery belongs -n /bin/bash
app-shells/bash
```

### check

Checks the files of installed packages against `CONTENTS` and
prints how many failed per package. `-o` prints only packages
with failures.

- `-f, --full-regex` — the queries are regular expressions
- `-o, --only-failures` — print only packages with failed files
- `-h, --help` — print the usage line and exit

```
$ sestante equery check app-shells/bash
app-shells/bash-5.3_p20-r1: failed(0)
```

### depends

Lists the installed packages directly (`-D` adds indirectly)
depending on a query. `--depth` limits the indirect levels;
`-F` prints each match with the given `$name`/`${name}` template
(`cp`, `category`, `name`, `version`, `revision`, `fullversion`,
`slot`, `repo`, `keywords`, `location`, `mask`).

- `-D, --indirect` — also list indirectly depending packages
- `- --depth=N` — only `N` indirect levels
- `-F, --format TEMPLATE` — print each match with the given template
- `-h, --help` — print the usage line and exit

```
$ sestante equery depends app-shells/bash
app-admin/perl-cleaner-2.31-r3
app-alternatives/sh-0
app-emulation/virt-what-1.25
app-text/xmlto-0.0.28-r11
```

Only the first matches are shown; the full list follows the
installed database on this host.

Only the first matches are shown; the full list follows the
installed database on this host.

### depgraph

Shows the dependency graph of a package from the repository
tree: every version with its direct dependencies, indented by
level. `--depth` walks deeper than the default one level; `-l`
prints the linear form.

- `-A, --no-atom` — hide the atom each row was resolved from
- `-M, --no-mask` — hide the mask column
- `-U, --no-useflags` — hide the USE flag column
- `-l, --linear` — print the linear form
- `- --depth=N` — walk `N` levels deep (default `1`)
- `-h, --help` — print the usage line and exit

```
$ sestante equery depgraph -l app-shells/bash

app-shells/bash-2.05b_p13:
 [  0]  app-shells/bash-2.05b_p13   
 [  1]  sys-libs/ncurses-6.5_p20251220   
 [  1]  virtual/libintl-0-r2   
 [  1]  sys-libs/readline-8.3_p6-r2   

app-shells/bash-3.0_p22:
```

Only the first block is shown; the full graph lists every
version in the tree with its dependencies.

### files

Lists the installed files of a package. `-m` adds the md5sum,
`-s` the timestamp, `-t` the entry type; `--tree` draws a tree;
`-f` keeps only the given comma-separated entry kinds (`dir obj
sym dev path conf cmd doc man info fifo`, except `conf`).

- `-m, --md5sum` — also print the md5sum of files
- `-s, --timestamp` — also print the modification time
- `-t, --type` — also print the entry type
- `- --tree` — draw the listing as a tree
- `-f, --filter RULES` — only these comma-separated entry kinds
- `-h, --help` — print the usage lines and exit

```
$ sestante equery files -f obj app-shells/bash
/bin/bash
/etc/bash/bash_logout
/etc/bash/bashrc
/etc/bash/bashrc.d/10-gentoo-color.bash
/etc/bash/bashrc.d/10-gentoo-title.bash
```

Only the first entries are shown; the full listing holds every
installed file of the package.

### has

Lists installed packages whose environment variable `ENV_VAR`
has the word: with no word, every package where the variable is
set. `--package` restricts the search to one atom; `-F` prints
each match with the given `$name`/`${name}` template.

- `- --package ATOM` — only consider packages matching `ATOM`
- `-F, --format TEMPLATE` — print each match with the given template
- `-h, --help` — print the usage line and exit

```
$ sestante equery has --package 'app-shells/bash' USE readline
app-shells/bash-5.3_p20-r1
```

### hasuse

Lists installed packages that have the named USE flags. `-F`
prints each match with the given `$name`/`${name}` template.

- `-F, --format TEMPLATE` — print each match with the given template
- `-h, --help` — print the usage line and exit

```
$ sestante equery hasuse -F '$cpv' readline
app-crypt/gnupg-2.5.24-r2
app-shells/bash-5.3_p20-r1
app-text/hunspell-1.7.2-r1
```

Only the first matches are shown; the full list follows the
installed database on this host.

### keywords

Shows the keyword table of every version of a package: the same
table as eshowkw(1), with the same flags.

- `-a, --arch ARCH[,ARCH...]` — only these architectures (comma separated)
- `-P, --prefix` — also show the `*-prefixed` architectures
- `-O, --overlays` — keep the repository column even when every row shares it
- `-S, --ignore-slot` — judge redundancy over all slots together
- `-C, --color` — accepted for compatibility; output is never colored
- `-h, --help` — print the usage lines and exit

```
$ sestante equery keywords -a amd64 app-shells/bash
Keywords for app-shells/bash:
                          |   |   u       |  
                          | a |   n       |  
                          | m | e u s     | r
                          | d | a s l     | e
                          | 6 | p e o     | p
```

Only the header rows are shown; the full table lists every
version of bash.

### list

Lists installed packages matching the query. `-d` keeps only
packages with several versions installed; `-f` treats the query
as a regular expression; `-e` matches the whole package name;
`-F` prints each match with the given `$name`/`${name}`
template. `-p` and `-o` list the tree instead (with `-I` skipping
installed packages, `-m` adding mask reasons); `-i` keeps the
installed packages in the list.

- `-d, --duplicates` — only packages installed in several versions
- `-f, --full-regex` — the query is a regular expression
- `-F, --format TEMPLATE` — print each match with the given template
- `-e, --exact-name` — match the whole package name exactly
- `-i, --include-installed, --installed, --all` — accepted; the list covers installed packages
- `-m, --mask-reason` — with the tree flags, also show why versions are masked
- `-I, --exclude-installed` — with the tree flags, skip installed packages
- `-o, --overlay-tree` — list the overlay tree instead of installed packages
- `-p, --portage-tree` — list the repository tree instead of installed packages
- `-h, --help` — print the usage line and exit

```
$ sestante equery list -F '$cpv' 'app-shells/*'
app-shells/bash-5.3_p20-r1
app-shells/push-3.4
app-shells/pwsh-bin-7.6.5
app-shells/quoter-4.2
```

Only the first matches are shown; the full list follows the
installed database on this host.

### meta

Shows what the tree knows about a package (maintainers, upstream
rows, homepage, keywords, license, USE flags, raw `metadata.xml`),
like epkginfo(1): with no display flag the full report is
printed, each flag narrows it to one part, and `-r` lists the
keyword table newest-first. `--json` is refused by this module.

- `-d, --description` — only the short description
- `-k, --keywords` — only the per-version keyword rows
- `-l, --license` — only the license
- `-m, --maintainer` — only the maintainer addresses
- `-H` — accepted for compatibility; currently changes nothing
- `-r, --reverse` — list the keyword table newest-first
- `-u, --useflags` — only the local USE flags with their descriptions
- `-U, --upstream` — only the upstream rows
- `-x, --xml` — only the raw `metadata.xml`
- `-h, --help` — print the usage line and exit

```
$ sestante equery meta -d app-shells/bash
The standard GNU Bourne again shell
```

### size

Prints the file count and total bytes of the installed files of
each matching package, with the inaccessible count. `-b`
prints only the byte count; `-f` treats the query as a regular
expression.

- `-b, --bytes` — print the byte count instead of the human-readable size (in the headed form; piped rows always show bytes)
- `-f, --full-regex` — the query is a regular expression
- `-h, --help` — print the usage line and exit

```
$ sestante equery size app-shells/bash
app-shells/bash-5.3_p20-r1: total(53), inaccessible(0), size(4731596)
```

### uses

Shows the USE flags of a package: the final setting and the
installed setting. With no flag only the best visible version is
shown; `-a` shows every version; `-f` also shows forced and
masked flags; `-i` hides the `l10n_*` flags.

- `-a, --all` — show the flags of every version, not just the best visible one
- `-f, --forced-masked` — also show forced and masked flags
- `-i, --ignore-l10n` — hide the `l10n_*` flags
- `-h, --help` — print the usage line and exit

```
$ sestante equery uses -f app-shells/bash
-afs
-bashlogger
-examples
-mem-scramble
+net
+nls
+pgo
-plugins
(+readline)
-verify-sig
```

### which

Prints the path of the best visible ebuild of each query:
the masked ones too with `-m`. With `-e` and text output the
path is printed bare.

- `-m, --include-masked` — also consider masked versions
- `-e, --ebuild` — print the path bare
- `-h, --help` — print the usage line and exit

```
$ sestante equery which -e app-shells/bash
/.gentoo/repos/gentoo/app-shells/bash/bash-5.3_p20-r1.ebuild
```

## OPTIONS

- `-q, --quiet` — print bare rows without the `Searching for` headers (automatic when standard output is not a terminal)
- `-N, --no-pipe` — keep the headers when standard output is not a terminal
- `-C, --no-color, --nocolor, --debug` — accepted for compatibility; output is never colored
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

- `-a, --all-packages` — with `depends`: needs the repository tree and is not implemented yet
- `-b, --binpkgs-missing` — with `list`: needs the repository tree and is not implemented yet
- `-I, --exclude-installed` — with `has` and `hasuse`: needs the repository tree and is not implemented yet
- `-o, --overlay-tree` — with `has` and `hasuse`: needs the repository tree and is not implemented yet
- `-p, --portage-tree` — with `has` and `hasuse`: needs the repository tree and is not implemented yet
- `-S, --stablereq` — with `meta`: needs bug data and is not implemented yet
- `- --json` — refused by the `depgraph` and `meta` modules

Queries starting with `@` are rejected (`sets are not implemented
yet`), and the `conf` filter rule of `files -f` answers `not
implemented yet`.

## EXAMPLES

```
$ sestante equery list app-shells/bash
app-shells/bash-5.3_p20-r1
```

```
$ sestante equery size -b app-shells/bash
app-shells/bash-5.3_p20-r1: total(53), inaccessible(0), size(4731596)
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| global `-q`, `-N`, `-C` | supported | bare rows, headers, no color, as in Gentoo (unverified) |
| `belongs`, `-f`, `-e`, `-n` | supported | owner lookup and its flags, as in Gentoo (unverified) |
| `check`, `-f`, `-o` | supported | integrity check and its flags, as in Gentoo (unverified) |
| `depends`, `-D`, `--depth`, `-F` | supported | dependents and its flags, as in Gentoo (unverified) |
| `depgraph`, `-A`, `-M`, `-U`, `-l`, `--depth` | supported | graph walk and its flags, as in Gentoo (unverified) |
| `files`, `-m`, `-s`, `-t`, `--tree`, `-f` | supported | file listing and its flags, as in Gentoo (unverified) |
| `has`, `--package`, `-F` | supported | environment search and its flags, as in Gentoo (unverified) |
| `hasuse`, `-F` | supported | flag search and its flags, as in Gentoo (unverified) |
| `keywords` | supported | the same table as eshowkw(1), as in Gentoo (unverified) |
| `list` and its flags | supported | installed and tree listings, as in Gentoo (unverified) |
| `meta` and its flags | supported | tree metadata like epkginfo(1), as in Gentoo (unverified) |
| `size`, `-b`, `-f` | supported | file sizes and its flags, as in Gentoo (unverified) |
| `uses`, `-a`, `-f`, `-i` | supported | flag report and its flags, as in Gentoo (unverified) |
| `which`, `-m`, `-e` | supported | best ebuild path and its flags, as in Gentoo (unverified) |
| tree-only options and `sets` | missing | rejected with `needs the repository tree and is not implemented yet` (Gentoo behavior unverified) |
| `files -f conf`, `meta -S`, `--json` in two modules | missing | rejected with `not implemented yet` (Gentoo behavior unverified) |
| `-C`, `--no-color`, `--nocolor`, `--debug`, `meta -H`, `list -i` | different | accepted; currently have no visible effect |
| `-V`, `--version` | supported | prints the version, as in Gentoo (unverified) |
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

sestante(1), eshowkw(1), epkginfo(1), and the `equery` tool from Gentoo app-portage/gentoolkit.
