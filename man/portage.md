# portage(5) — the portage filesystem layout

## NAME

`portage` describes where the configuration, the repositories, the
build area and the installed-package database live.

## SYNOPSIS

```
/etc/portage/          configuration (make.conf, package.*, sets, color.map)
/var/db/repos/        ebuild repositories (the tree)
/var/cache/distfiles/ downloaded source tarballs
/var/cache/binpkgs/   binary packages
/var/db/pkg/          installed-package database (files backend)
/var/lib/portage/     sqlite/redb databases, world files
```

## DESCRIPTION

`/etc/portage/` holds `make.conf` (see make.conf(5)), the
`package.*` refinements, `sets/`, `color.map` (see color.map(5)) and
`binrepos.conf`. `/var/db/repos/` holds the ebuild repositories, one
directory per repo with `metadata/layout.conf`, profiles and the
`category/package/` ebuild tree. `/var/db/pkg/` is the files-backend
VDB: one `category/package-version/` directory per installed package
with `CONTENTS`, the ebuild environment and metadata fields.
`/var/lib/portage/` holds the `world` and `world_sets` files and, for
the database backends, `vdb.sqlite` or `vdb.redb` (see
portuale-vdb(1)).

## EXAMPLES

```
$ ls /var/db/pkg/app-shells/ | head -3
bash-5.3_p20-r1
push-3.4
pwsh-bin-7.6.5
```

```
$ ls /var/db/pkg/app-shells/bash-5.3_p20-r1 | head -8
BDEPEND
BINPKGMD5
BUILD_ID
BUILD_TIME
CATEGORY
CBUILD
CFLAGS
CHOST
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| tree and config layout | supported | same paths, honoured the same way (unverified path by path) |
| VDB files layout | supported | same `CONTENTS`-based entries portuale merges against |
| sqlite/redb databases | extra | no Gentoo equivalent: single-file backends under `/var/lib/portage/` |

## SEE ALSO

portuale-vdb(1), make.conf(5), color.map(5), and the `portage`
filesystem from Gentoo.
