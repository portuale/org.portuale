# portuale(1) — Portage rebuilt in Rust, one static binary

## NAME

`portuale` is a drop-in Rust reimplementation of Gentoo's Portage
package manager: the same behaviour, one static binary, checked
against the Python original by a shared black-box test suite.

## SYNOPSIS

```
portuale <applet> [args ...]   run an applet by name
<applet> [args ...]            run via an 'emerge' / 'ebuild' / 'mrg' symlink beside the binary
portuale --help                show this message
```

## DESCRIPTION

`portuale` is a multicall binary: it behaves as `emerge`, `ebuild`,
`mrg`, `vdb` or `portageq` depending on `argv[0]` (a symlink beside
it) or on an explicit first argument. `emerge` resolves dependencies
and builds, merges or unmerges packages; `ebuild` runs individual
build phases on one ebuild file; `mrg` is a relaxed re-take of the
emerge option surface driving the same code path; `vdb` converts or
verifies the installed-package database between backends; `portageq`
answers `has_version` / `best_version` queries.

Beside the multicall binary, portuale-agent(1) is a separate daemon
that runs package-manager jobs for a web interface.

`emerge --sync` is a permanent non-goal: it prints that functionality
has moved to `emaint sync` and exits `1`. Repository syncing is out
of scope for portuale.

Exit status is `0` on success and `1` on failure; see each applet page
for the exact codes.

## OPTIONS

- `--help` — show the applet list and exit

## NOT YET IMPLEMENTED

The multicall layer itself parks nothing; each applet page lists the
flags it still rejects.

## EXAMPLES

```
$ portuale emerge --pretend sys-apps/portage
[gentoo] Local copy of remote index is up-to-date and will be used.

These are the packages that would be merged, in order:

Calculating dependencies ... done!

[binary   Rg   ] sys-apps/portage-3.0.83-r1-5
```

```
$ portuale --help
portuale: a multicall binary -- runs as `emerge`, `ebuild`, `mrg`, `vdb`, or `portageq` depending on how it is invoked
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| multicall dispatch | different | Gentoo ships one binary per tool; portuale dispatches on the first argument or `argv[0]` |
| `emerge --sync` | missing | prints that functionality moved to `emaint sync`; exits `1` |

## COMMON OPTIONS

Shared options live on each applet, not on the multicall layer:
see emerge(1), ebuild(1), mrg(1), portuale-vdb(1) and
portuale-portageq(1).

## SEE ALSO

emerge(1), ebuild(1), mrg(1), portuale-vdb(1), portuale-portageq(1),
portuale-agent(1), and the `emerge` tool from Gentoo Portage.
