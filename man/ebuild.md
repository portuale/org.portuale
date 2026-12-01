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

`ebuild` takes an ebuild file and one or more commands. The whole
command line is checked before anything runs: an unknown option,
a missing argument, an unknown command or a refused command
refuses the whole list, and `config` cannot be combined with
other commands. The actionmap phase chain (unpack, prepare,
configure, compile, test, install), the standalone phases
(pretend, setup and the rest), merge / qmerge / unmerge /
package, `clean`, `help`, `nofetch`, standalone `instprep`,
`fetch` and `fetchall` run for real under the real shell (bash
by default, brush with `--shell brush`). `fetchall` also fetches
the files of USE-conditional `SRC_URI`.

`digest` and `manifest` (with `--force`) are recognized but not
done yet: they report that instead of running. `rpm`, `depend`,
`cleanrm` and `--version` are refused by name with a message
that says what to use instead (`package` for a binary package,
`emerge --regen` for the metadata, `clean` for the scratch
directory).

Every other Portage ebuild option is recognized by name but not yet
implemented: using one reports which option it is, instead of a
generic error. `--skip-manifest` has no meaning with
`digest`/`manifest` (use `--force` to replace entries); with
`fetch`, `fetchall` and the fetching phases it skips the
distfile digest verification.

Exit status is `0` on success and `2` on a usage error.

## OPTIONS

- `--force` — replace existing Manifest entries (with the digest/manifest commands, which are not done yet)
- `--color y|n` — enable or disable color output
- `--debug` — show debug output (as Portage: sets PORTAGE_DEBUG, so bin/ebuild.sh runs `set -x`)
- `--ignore-default-opts` — do not use the EBUILD_DEFAULT_OPTS environment variable
- `--skip-manifest` — do not verify distfile digests (fetch, fetchall and the phases that fetch; refused with digest/manifest)
- `--shell bash|brush` — real shell backend for phase/hook execution (default: `bash`; portuale extension)
- `-h, --help` — show the help message and exit

## NOT YET IMPLEMENTED

`digest` and `manifest` (with `--force`) are recognized and
reported as not done yet. `rpm`, `depend`, `cleanrm` and
`--version` are refused by name. Every other Portage
`bin/ebuild` option is recognized by name and reported as not yet
implemented.

## EXAMPLES

```
$ portuale ebuild /var/db/repos/gentoo/app-shells/bash/bash-5.3_p20-r1.ebuild pretend
```

The `pretend` phase prints nothing and exits `0` on success.

```
$ portuale ebuild /var/db/repos/gentoo/app-shells/bash/bash-5.3_p20-r1.ebuild fetch
```

`fetch` downloads the distfiles and exits `0` on success.

```
$ portuale ebuild --help
ebuild: command-line interface to the Portuale package manager
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| phase chain, merge/unmerge/package | supported | run for real, as in Portage (unverified phase by phase) |
| `clean`, `help`, `nofetch`, `instprep`, `fetch`, `fetchall` | supported | run for real, as in Portage (unverified) |
| `digest`, `manifest`, `--force` | missing | recognized and reported as not done yet; Gentoo runs them |
| `rpm`, `depend`, `cleanrm`, `--version` | different | refused by name with what to use instead |
| other `bin/ebuild` options | different | recognized by name and reported, instead of a generic error |
| `--shell` | extra | no Gentoo equivalent: pick the phase-execution shell |
| `--skip-manifest` | supported | skips distfile verification, as in Portage (unverified); refused with digest/manifest |

## COMMON OPTIONS

`ebuild` takes no shared multicall options beyond its own flags.

## SEE ALSO

portuale(1), emerge(1), ebuild(5), and the `ebuild` tool from Gentoo
Portage.
