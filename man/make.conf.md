# make.conf(5) — portage configuration file

## NAME

`make.conf` sets the build and merge configuration: toolchain
flags, USE flags, mirrors, features and the portuale database
selection.

## SYNOPSIS

```
/etc/portage/make.conf
```

Shell-like `VAR="value"` assignments, sourced in order with the
profile `make.defaults`. Later assignments win unless the variable
is documented as incremental (`USE`, `FEATURES` and friends add to
the profile value).

## DESCRIPTION

`make.conf` holds the variables every other page refers to. The ones
portuale reads include the toolchain (`CFLAGS`, `CXXFLAGS`,
`LDFLAGS`, `CHOST`, `MAKEOPTS`), the package configuration (`USE`,
`ACCEPT_KEYWORDS`, `ACCEPT_LICENSE`, `FEATURES`, `EMERGE_DEFAULT_OPTS`,
`EBUILD_DEFAULT_OPTS`), the mirrors (`GENTOO_MIRRORS`,
`PORTAGE_BINHOST`, `PORTAGE_RSYNC_EXTRA_OPTS`) and the database
selection (`PORTUALE_VDB_BACKEND`, `PORTUALE_VDB_PATH`): see mrg(1)
for the full selection order. Per-package refinements live in
`package.use`, `package.mask`, `package.unmask`, `package.accept_keywords`
and `package.license` under `/etc/portage/`; the whole `USE_ORDER`
chain applies.

The build log and elog directory is `PORTUALE_LOGDIR`, else
`PORTAGE_LOGDIR` (or the old `PORT_LOGDIR`), else
`<ROOT>/var/log/portuale`; the environment wins over `make.conf`, and
an empty value switches build logs off.

Some `FEATURES` values change what portuale does around a build:
`cgroup` runs each package in its own cgroup and reports the resources it
used, `observability` publishes the state of the running jobs,
`fail-clean` removes the build directory of a failed build,
`buildpkg-proactive` rebuilds an installed package that has no usable
binary package, and `digest` refreshes the Manifest before it is checked.

## EXAMPLES

```
# /etc/portage/make.conf
CFLAGS="-O2 -pipe"
CXXFLAGS="${CFLAGS}"
MAKEOPTS="-j16"
USE="X elogind -gnome -kde -systemd"
ACCEPT_LICENSE="*"
PORTUALE_VDB_BACKEND="sqlite"
PORTUALE_VDB_PATH="/var/lib/portage/vdb.sqlite"
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| toolchain and USE variables | supported | same meaning as in Portage (unverified variable by variable) |
| `package.*` files, `USE_ORDER` | supported | the whole chain applies, as in Portage |
| `PORTUALE_VDB_BACKEND`, `PORTUALE_VDB_PATH` | extra | no Gentoo equivalent: select the installed-package database |
| `EMERGE_DEFAULT_OPTS` | different | honoured unless `--ignore-default-opts` (as in Portage); the writeActions it could trigger (`--autounmask-write`) stay refused |

## SEE ALSO

emerge(1), mrg(1), portage(5), and the `make.conf` file from Gentoo
Portage.
