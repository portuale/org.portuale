# freeze(1) — pin installed packages

## NAME

`sestante freeze` records the installed packages, versions and USE flags of
one Gentoo system as `/etc/portage` files for another system.

## SYNOPSIS

```
usage: freeze --output DIR [--with-bdeps] <@set|atom>...
```

## DESCRIPTION

**Not released yet.** `freeze` is implemented and tested, but it is not in
the public repository or in any release. A build made from the public
repository does not have it.

The intended use: a build container compiles the packages and publishes
binary packages, and a second system installs those binaries. The container
is updated less often than the second system syncs its repositories. With the
files in place, a sync does not move the frozen packages to versions or flags
for which there is no binary, so they are not rebuilt from source.

The named packages are frozen together with their installed runtime
dependencies (`RDEPEND`, `PDEPEND`, `IDEPEND`). An atom that is not installed
is reported on standard error and skipped.

`freeze` reads the installed-package database and writes only below
`--output`. Exit status is `0` when the files were written, `1` when nothing
named is installed, and `2` on a usage, set, database or write error.

### Output files

`DIR` is laid out like `/etc/portage` and holds one file, `zz-freeze`, in each
of four directories. Every file is rewritten on each run. The files are sorted
and carry no date, so `diff` between two runs shows only real changes.

- `package.use/zz-freeze` — one `=cat/pkg-ver -* flag...` line per installed version that has `IUSE`, listing the `IUSE` flags that are on, `USE_EXPAND` flags included
- `package.mask/zz-freeze` — one `cat/pkg` line per package name
- `package.unmask/zz-freeze` — one `=cat/pkg-ver` line per installed version
- `package.accept_keywords/zz-freeze` — one `=cat/pkg-ver **` line per installed version without the stable keyword of `ARCH`

Masking the whole name and unmasking the installed versions works for packages
installed in several slots, and also keeps out slots that are not installed
yet. When a name is frozen, all its installed versions are unmasked and frozen.

### Installing on the consumer

Copy the four files into the same directories below `/etc/portage`:

```
for d in package.use package.mask package.unmask package.accept_keywords; do
    mkdir -p /etc/portage/$d
    cp /var/tmp/freeze/$d/zz-freeze /etc/portage/$d/
done
```

If `/etc/portage/package.mask` (or one of the others) is a plain file, move it
into a directory of the same name first:

```
mv /etc/portage/package.mask /etc/portage/package.mask.old
mkdir /etc/portage/package.mask
mv /etc/portage/package.mask.old /etc/portage/package.mask/00-local
```

To update: rebuild in the container, run `freeze` again, copy the files again.

### Limits

Only versions and USE flags are pinned. `CHOST`, `CFLAGS` and the profile of
the consumer must stay compatible with those of the container.

A package that is not frozen and needs a newer version of a frozen one stops
the merge with a conflict. Update the container, or remove that name from the
`package.mask`, `package.unmask` and `package.use` files.

`package.unmask` also lifts masks added later by the repository for the frozen
version, for example a security mask. Watch GLSAs separately.

`emerge --pretend` on the consumer marks frozen packages with `#`: masked,
then unmasked.

## OPTIONS

- `--output DIR` — where to write; required
- `--with-bdeps` — also follow `DEPEND` and `BDEPEND`
- `-V, --version` — print the version and exit
- `-h, --help` — print the usage line and exit
- `@set` — a set to freeze, for example `@system`, `@world` or a custom set
- `atom` — a package to freeze, for example `dev-lang/rust`; sets and atoms can be mixed

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

Run it in the build container:

```
$ sestante freeze --output /var/tmp/freeze @system
freeze: 540 packages written to /var/tmp/freeze
```

```
$ sestante freeze --output /var/tmp/freeze nosuchpkg-xyz; echo "exit=$?"
freeze: nosuchpkg-xyz is not installed
exit=1
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| the whole applet | different | specific to sestante; it has no Gentoo original |

## COMMON OPTIONS

Every `sestante` applet accepts the same shared options, given after the
applet name: `sestante <applet> [shared] [applet args]`. `freeze` uses
`--root=PATH` (or `$ROOT`) and `--vdb` as the other applets do.

## SEE ALSO

sestante(1), portage(5)
