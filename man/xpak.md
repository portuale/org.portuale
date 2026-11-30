# xpak(5) — binary package payload format

## NAME

`xpak` appends a key-value segment index to a tarball; `gpkg` is
the newer detached-metadata format. Portuale reads and writes both.

## SYNOPSIS

```
package-1.0.tbz2      tarball with an appended xpak segment
package-1.0.gpkg.tar  gpkg binary package (metadata + payload + signature)
```

An xpak file is a compressed tarball followed by `XPAKPACK`,
`XPAKSTOP` and an index of `NAME = value` segments (`BUILD_TIME`,
`CONTENTS`, `USE`, `CATEGORY` and the rest). A gpkg keeps the same
metadata as separate files with a detached signature (`.sig`) instead
of an appended segment.

## DESCRIPTION

Binary packages carry prebuilt files plus the metadata the merge
needs: the file list with digests, the USE flags, the category and
the build time. `emerge --buildpkg` and `quickpkg`-style flows write
them; `--usepkg` / `--getbinpkg` install from them. `qxpak -l` lists
the segments, `qxpak -x` splits a tbz2 back into tarball and xpak,
`qpkg` manages the package directory (see qxpak(1), qpkg(1)).

## EXAMPLES

```
$ sestante qpkg -l -P /var/cache/binpkgs
app-text/libspectre-0.2.12
dev-lang/python-exec-2.4.10
dev-lang/python-exec-conf-2.4.6
dev-libs/libcdio-paranoia-2.0.2
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| xpak layout | supported | same appended-segment format, read and written (unverified byte by byte) |
| gpkg layout | supported | detached metadata plus signature, as in Portage (unverified byte by byte) |

## SEE ALSO

qxpak(1), qpkg(1), portage(5).
