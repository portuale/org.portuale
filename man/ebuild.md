# ebuild(1) — run individual build phases on one ebuild file

## NAME

`ebuild` runs individual build phases (unpack, prepare, configure,
compile, test, install) and standalone actions on one ebuild file.

## SYNOPSIS

```
ebuild <ebuild file> <command> [command ...]
ebuild --help
```

## DESCRIPTION

`ebuild` takes an ebuild file and one or more commands. The actionmap
phase chain (unpack, prepare, configure, compile, test, install), the
standalone phases (pretend, setup and the rest), and merge / qmerge /
unmerge / package / config / info / prerm / postrm run for real under
the real shell (bash by default, brush with `--shell brush`). Any
other Portage command (clean, digest, manifest and the rest) is
recognized and accepted but not yet implemented: a no-op dry run.

Every other Portage ebuild option is recognized by name but not yet
implemented: using one reports which option it is, instead of a
generic error.

Exit status is `0` on success and `2` on a usage error.

## OPTIONS

- `--force` — regenerate digests (with the digest/manifest commands)
- `--color y|n` — enable or disable color output
- `--debug` — show debug output (as Portage: sets PORTAGE_DEBUG, so bin/ebuild.sh runs `set -x`)
- `--ignore-default-opts` — do not use the EBUILD_DEFAULT_OPTS environment variable
- `--skip-manifest` — skip all manifest checks
- `--shell bash|brush` — real shell backend for phase/hook execution (default: `bash`; portuale extension)
- `-h, --help` — show the help message and exit

## NOT YET IMPLEMENTED

`clean`, `digest`, `manifest` and the remaining Portage commands are
recognized and accepted, but a no-op dry run; every other Portage
`bin/ebuild` option is recognized by name and reported as not yet
implemented.

## EXAMPLES

```
$ portuale ebuild /var/db/repos/gentoo/app-shells/bash/bash-5.3_p20-r1.ebuild pretend
```

The `pretend` phase prints nothing and exits `0` on success.

```
$ portuale ebuild --help
ebuild: command-line interface to the Portuale package manager
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| phase chain, merge/unmerge/package | supported | run for real, as in Portage (unverified phase by phase) |
| `clean`, `digest`, `manifest` | missing | accepted no-op dry run; Gentoo runs them |
| other `bin/ebuild` options | different | recognized by name and reported, instead of a generic error |
| `--shell` | extra | no Gentoo equivalent: pick the phase-execution shell |
| `--skip-manifest` | supported | skips manifest checks, as in Portage (unverified) |

## COMMON OPTIONS

`ebuild` takes no shared multicall options beyond its own flags.

## SEE ALSO

portuale(1), emerge(1), ebuild(5), and the `ebuild` tool from Gentoo
Portage.
