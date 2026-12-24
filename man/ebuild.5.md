# ebuild(5) — ebuild file format and package atoms

## NAME

`ebuild` files describe how to fetch, build and install one package
version; atoms address packages in dependencies and on command
lines. Portuale runs the ebuild phases and resolves the full atom
grammar; only EAPI 5 and later are supported.

## SYNOPSIS

```
>=category/package-1.2.3:SLOT::repo[useflag]
```

An atom names bounds on a package: an optional operator (`>`, `>=`,
`=`, `<=`, `<`, `~`), the `category/package`, an optional `-version`
with an optional revision (`-r1`), an optional `:SLOT` (with
sub-slot and slot operators), an optional `::repo`, and an optional
`[USE]` dependency with `!`, `?`, `=` and `*` modifiers, `||` groups
and every `*DEPEND` key.

## DESCRIPTION

The atom grammar covers specificity ranking, slot and sub-slot
dependencies, USE dependencies, blockers (`!` and `!!`), `||`
(`any-of`) groups, `REQUIRED_USE`, `USE_EXPAND` flags and keyword,
license, properties and restrict masking. Ebuild metadata (EAPI,
`DESCRIPTION`, `HOMEPAGE`, `SRC_URI`, `LICENSE`, `SLOT`, `KEYWORDS`,
`IUSE`, `DEPEND`/`RDEPEND`/`BDEPEND`/`PDEPEND`/`IDEPEND`) drives
resolution; the phase functions (`pkg_setup`, `src_unpack`,
`src_prepare`, `src_configure`, `src_compile`, `src_test`,
`src_install`, `pkg_preinst`, `pkg_postinst` and the rest) run under
the real shell.

The experimental `EAPI 10-pre` adds `MASKED_USE`: `USE` flags inside
conditional groups, such as `!perforce? ( python_single_target_python3_13 )`,
that are masked when the condition holds. A masked flag is disabled
whatever the user configured, the flags must be listed in `IUSE`, and
`REQUIRED_USE` is checked after the masking.

## EXAMPLES

```
>=dev-lang/python-2.2.1-r2
<dev-lang/python-2.0
x11-libs/qt:3
=sys-apps/portage-3.0.83-r1
```

```
$ portuale portageq best_version / '>=sys-apps/portage-3.0'
sys-apps/portage-3.0.83-r1
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| atom grammar | supported | full grammar, same matching as Portage (packages/atoms covered by the shared test suite) |
| EAPI 0–4 and 6 | missing | no longer used in the Gentoo tree; EAPI 5 and later run, plus the experimental `10-pre` |
| ebuild phases | supported | the full phase chain over unmodified `bin/*.sh` scripts |

## SEE ALSO

ebuild(1), emerge(1), portuale-portageq(1), and the `ebuild` file
format from Gentoo.
