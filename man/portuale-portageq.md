# portuale-portageq(1) — answer Portage's portageq queries

## NAME

`portuale portageq` answers every command of Portage's
`bin/portageq`: installed-package queries, best-visible tree
queries, repository and configuration paths, `envvar`, and
`jobs`. Matching reuses the resolver's own installed-package
matcher; there is no second matcher here.

## SYNOPSIS

```
usage: portuale portageq <command> [<eroot>] [<argument>...]

commands: has_version best_version mass_best_version jobs metadata contents owners is_protected filter_protected best_visible mass_best_visible all_best_visible match expand_virtual vdb_path gentoo_mirrors repositories_configuration repos_config portdir config_protect config_protect_mask portdir_overlay pkgdir distdir colormap envvar get_repos master_repositories master_repos get_repo_path available_eclasses eclass_path license_path list_preserved_libs
```

Commands marked with `<eroot>` below take the root as their
first argument, which must name a directory; the rest take no
root. An invalid atom exits `2` for `has_version` and `1` for
`best_version` (without Portage's traceback); an ambiguous
package name exits `1`.

## DESCRIPTION

`has_version` prints nothing and exits `0` when some installed
version satisfies the atom, `1` when none does. `best_version`
prints `category/package-version` for the best installed match
(an empty line when nothing matches). `mass_best_version`
prints one `atom:best` line per atom.

### installed packages

`match <eroot> <atom>` lists the installed CPVs matching the
atom, one per line. `expand_virtual <eroot> <atom>` prints the
installed packages a virtual expands to. `metadata <eroot>
<pkgtype> <spec> <key>...` prints one metadata value per key;
`<pkgtype>` is `installed`, `ebuild` or `binary`. `contents
<eroot> <cat/pf>` lists the installed files with the eroot
prefix. `owners <eroot> <path>...` prints the installed
packages owning each path. `list_preserved_libs <eroot>` lists
the preserved libraries.

### visible tree

`best_visible <eroot> <atom>` prints the best visible
candidate for the atom. `mass_best_visible <eroot> <atom>...`
prints one `atom:best` line per atom from the tree.
`all_best_visible <eroot> <atom>...` prints every best visible
candidate per atom.

### repositories

`repositories_configuration <eroot>` (alias `repos_config`)
prints the repository configuration. `get_repos <eroot>`
lists the repository names. `master_repositories <eroot>`
(alias `master_repos`) lists the masters. `get_repo_path
<eroot> <name>` prints the path of one repository.
`available_eclasses <eroot>` lists the eclasses;
`eclass_path <eroot> <name>` and `license_path <eroot>
<name>` print the path of one eclass or license.
`portdir` prints the main tree path and `portdir_overlay`
prints the overlays, from the resolved configuration.

### configuration and paths

`vdb_path` prints the installed-package database path.
`gentoo_mirrors` prints the mirrors. `config_protect` and
`config_protect_mask` print the protected paths and masks.
`pkgdir`, `distdir` and `colormap` print the binary-package
directory, the distfiles directory and the color map.
`is_protected <eroot> <path>` exits `0` iff the path is
config-protected. `filter_protected <eroot> <path>...`
prints the paths that are not protected. `envvar <name>`
prints the value of a configuration variable from the
resolved `make.conf` stack, with the environment winning.

### jobs

`jobs` reads the observability snapshots and reports the
running and recent package-manager jobs.

A standalone `portageq` follows make.conf for the backend, as the
applets do; any `PORTUALE_VDB_BACKEND` exported by a parent `mrg`
wins without resolving the config (see portuale-vdb(1)). Over
redb held read-write by a running `mrg`, lookups go to the
parent over the socket in `PORTUALE_VDB_IPC`.

Exit status is `0` when the answer is yes (or printed), `1` when no
installed version satisfies, `2` for usage errors, and `4` when
the helper itself failed (the database cannot be opened).

## OPTIONS

- `pquery` — with `[options] <atom>...`: print the visible versions that match, oldest first; `--repo NAME`, `-n` / `--no-version`, `--maintainer-email LIST`, `--orphaned`, `--no-regex` and `--no-filters` narrow or change the list
- `has_version` — with `<eroot> <atom>`: print nothing; exit `0` iff some installed version satisfies the atom
- `best_version` — with `<eroot> <atom>`: print the best installed match (empty line if none)
- `mass_best_version` — with `<eroot> <atom>...`: print one `atom:best` line per atom
- `match` — with `<eroot> <atom>`: list the installed CPVs matching the atom
- `expand_virtual` — with `<eroot> <atom>`: print the installed packages a virtual expands to
- `metadata` — with `<eroot> <pkgtype> <spec> <key>...`: print one metadata value per key
- `contents` — with `<eroot> <cat/pf>`: list the installed files
- `owners` — with `<eroot> <path>...`: print the installed packages owning each path
- `list_preserved_libs` — with `<eroot>`: list the preserved libraries
- `best_visible` — with `<eroot> <atom>`: print the best visible candidate
- `mass_best_visible` — with `<eroot> <atom>...`: print one `atom:best` line per atom from the tree
- `all_best_visible` — with `<eroot> <atom>...`: print every best visible candidate per atom
- `repositories_configuration` — with `<eroot>`: print the repository configuration (alias `repos_config`)
- `repos_config` — alias of `repositories_configuration`
- `get_repos` — with `<eroot>`: list the repository names
- `master_repositories` — with `<eroot>`: list the master repositories (alias `master_repos`)
- `master_repos` — alias of `master_repositories`
- `get_repo_path` — with `<eroot> <name>`: print the path of one repository
- `available_eclasses` — with `<eroot>`: list the available eclasses
- `eclass_path` — with `<eroot> <name>`: print the path of one eclass
- `license_path` — with `<eroot> <name>`: print the path of one license
- `portdir` — print the main tree path
- `portdir_overlay` — print the overlay paths
- `vdb_path` — print the installed-package database path
- `gentoo_mirrors` — print the mirrors
- `config_protect` — print the protected paths
- `config_protect_mask` — print the protected-path masks
- `is_protected` — with `<eroot> <path>`: exit `0` iff the path is config-protected
- `filter_protected` — with `<eroot> <path>...`: print the paths that are not protected
- `pkgdir` — print the binary-package directory
- `distdir` — print the distfiles directory
- `colormap` — print the color map
- `envvar` — with `<name>`: print the value of a configuration variable
- `jobs` — report the running and recent package-manager jobs
- `<eroot>` — the root whose database or configuration is read (first argument of the commands marked above)
- `<argument>` — the atom, path, key or name the command reads
- `-h, --help` — print the usage message and exit
- `--version` — print the version and exit

## NOT YET IMPLEMENTED

None: every command `bin/portageq` knows is answered by a
reader portuale already has.

## EXAMPLES

```
$ portuale portageq best_version / sys-apps/portage
sys-apps/portage-3.0.83-r1
```

```
$ portuale portageq has_version / sys-apps/portage; echo "rc=$?"
rc=0
```

```
$ portuale portageq envvar PORTDIR
/var/db/repos/gentoo
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `has_version`, `best_version` | supported | same answers and exit codes as Portage, minus the traceback (unverified) |
| installed queries | supported | `mass_best_version`, `match`, `expand_virtual`, `metadata`, `contents`, `owners`, `list_preserved_libs`, as in Portage (unverified) |
| visible queries | supported | `best_visible`, `mass_best_visible`, `all_best_visible`, as in Portage (unverified) |
| repository queries | supported | `repositories_configuration`, `get_repos`, `master_repositories`, `get_repo_path`, `available_eclasses`, `eclass_path`, `license_path`, `portdir`, `portdir_overlay`, as in Portage (unverified) |
| configuration queries | supported | `vdb_path`, `gentoo_mirrors`, `config_protect`, `config_protect_mask`, `pkgdir`, `distdir`, `colormap`, `envvar`, `is_protected`, `filter_protected`, as in Portage (unverified) |
| `jobs` | supported | reads the observability snapshots, as in Portage (unverified) |
| invalid atom | different | `has_version` exits `2`, `best_version` `1`, without Portage's traceback |
| `-h`, `--help` | supported | prints the usage message, as in Portage |

## COMMON OPTIONS

`portageq` takes no shared multicall options beyond its own command
and arguments.

## SEE ALSO

portuale(1), mrg(1), portuale-vdb(1), and the `portageq` tool from
Gentoo Portage.
