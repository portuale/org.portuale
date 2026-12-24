# gemato(1) — verify, hash and write Manifest trees

## NAME

`gemato` verifies a full-tree Manifest, hashes files, checks
OpenPGP signatures, and creates and updates Manifest trees.
`gpg-wrap` runs a command with a
keyring that holds the given key.

## SYNOPSIS

```
usage: gemato <command> [options] [args]
commands: verify [-s] [-k] [-K KEYS] [-P] [-x] [--require-secure-hashes] [PATH...]
          hash -H HASHES [FILE...]
          openpgp-verify [--no-require-all-good] [-K KEYS] [FILE...]
          openpgp-verify-detached [--no-require-all-good] [-K KEYS] SIG DATA
create|update [-p PROFILE] [-H HASHES] [-j N] [-s [-k KEY]] [-S] [-c N] [-C FORMAT] [-f] [-t] [-i] [-x] [PATH...]
gpg-wrap [-K KEYS] [-R] [-W] [--keyserver S] [--proxy P] [--timeout N] -- COMMAND...
```

## DESCRIPTION

`gemato` works on Gentoo Manifest trees: `verify` checks every
file under each `PATH` (default `.`) against its Manifest,
`hash` prints a Manifest line per file, `openpgp-verify` checks
clear-signed files and detached signatures, and `create` writes
fresh Manifests while `update` refreshes them in place. A missing
top-level Manifest fails verification; tampered files are listed
with the expected and actual digests. A `TIMESTAMP` line must be
UTC `YYYY-MM-DDTHH:MM:SSZ` (anything else fails verification), and a
signed nested Manifest verifies like the top one.

The subcommands, each with its own flags and one example:

### verify

Checks the files under each `PATH` against the Manifests above
them. Without a `PATH` the current directory is checked.

- `-s` — fail when the top-level Manifest is not signed
- `-k` — keep going after a failure instead of stopping at the first one
- `-K, --keys KEYS` — verify signatures against the key file `KEYS`
- `-P` — skip the signature check
- `-x` — stay on one filesystem
- `-j` — accepted for compatibility; currently changes nothing
- `-q` — print nothing; the exit status alone tells whether everything verified
- `-R, -W` — with `-K`: do not refresh the imported keys (`-R`), or do not try WKD (`-W`)
- `- --require-secure-hashes` — fail when a Manifest uses a hash that is not secure
- `- --no-require-secure-hashes` — allow Manifests with hashes that are not secure
- `- --keyserver, --proxy, --timeout` — with `-K`: the keyserver, HTTP proxy and timeout used to refresh the keys
- `- --debug` — accepted for compatibility; currently changes nothing
- `-h, --help` — print the usage summary and exit

```
$ rm -rf /tmp/gmdemo && mkdir -p /tmp/gmdemo && echo "data one" > /tmp/gmdemo/a.txt && sestante gemato create -H SHA256 -q /tmp/gmdemo && sestante gemato verify /tmp/gmdemo
verified /tmp/gmdemo: 1 files checked
```

### hash

Prints one Manifest `DATA` line per file: the name, the size, and
every digest. `-` reads standard input and is shown as `STDIN`.

- `-H, -h, --hashes HASHES` — blank- or comma-separated hash names (default `BLAKE2B SHA512`)
- `-j` — accepted for compatibility; currently changes nothing
- `-q` — accepted for compatibility; currently changes nothing
- `- --debug` — accepted for compatibility; currently changes nothing
- `- --help` — print the usage summary and exit

```
$ echo hello > /tmp/sig-test.txt && sestante gemato hash -H SHA256 /tmp/sig-test.txt
DATA /tmp/sig-test.txt 6 SHA256 5891b5b522d5df086d0ff0b110fbd9d21bb4fc7163af34d08286a2e846f6be03
```

### openpgp-verify

Checks the clear signatures of the named files (or standard input
when none is given) with the system `gpg`.

- `-K KEYS` — verify against the key file `KEYS`
- `-q` — accepted for compatibility; currently changes nothing
- `-R, -W` — with `-K`: do not refresh the imported keys (`-R`), or do not try WKD (`-W`)
- `- --keyserver, --proxy, --timeout` — with `-K`: the keyserver, HTTP proxy and timeout used to refresh the keys
- `- --debug` — accepted for compatibility; currently changes nothing
- `- --help` — print the usage summary and exit

```
$ echo hello > /tmp/sig-test.txt && sestante gemato openpgp-verify /tmp/sig-test.txt
/tmp/sig-test.txt: no signature found: gpg: no valid OpenPGP data found.; gpg: the signature could not be verified.; Please remember that the signature file (.sig or .asc); should be the first file given on the command line.
```

The example exits with status `1`: the file carries no signature,
so there is nothing to verify.

### openpgp-verify-detached

Checks the detached signature `SIG` against the data file `DATA`
with the system `gpg`.

- `-K KEYS` — verify against the key file `KEYS`
- `-q` — accepted for compatibility; currently changes nothing
- `-R, -W` — with `-K`: do not refresh the imported keys (`-R`), or do not try WKD (`-W`)
- `- --keyserver, --proxy, --timeout` — with `-K`: the keyserver, HTTP proxy and timeout used to refresh the keys
- `- --debug` — accepted for compatibility; currently changes nothing
- `- --help` — print the usage summary and exit

```
$ sestante gemato openpgp-verify-detached /tmp/sig-test.txt
gemato: openpgp-verify-detached needs SIG and DATA
```

The example exits with status `2`: the subcommand needs exactly
the two paths `SIG DATA`.

### create

Writes fresh Manifests under each `PATH` (default `.`),
hashing every file. Either `-p` or `-H` is required; without one
the command fails. A signed top-level Manifest needs `-s` (and
optionally `-k`); without signing the Manifest is written
unsigned.

- `-p PROFILE` — Manifest profile: `default`, `ebuild` or `old-ebuild`
- `-H HASHES` — blank- or comma-separated hash names, for example `-H SHA256`
- `-s` — sign the top-level Manifest with the system `gpg`
- `-k KEY` — the key to sign with (only with `-s`)
- `-S` — accepted on its own; rejected together with `-s`
- `-c N` — compress files of `N` bytes or more
- `-C FORMAT` — compression format, `gz` only
- `-f` — rewrite the Manifests even when nothing changed
- `-t` — write `TIMESTAMP` entries into the top-level Manifest
- `-x` — stay on one filesystem
- `-j` — accepted for compatibility; currently changes nothing
- `-q` — print nothing on success
- `-K, --keys KEYS` — sign and verify with the keys in `KEYS`
- `-R, -W` — with `-K`: do not refresh the keys, or do not try WKD
- `- --require-secure-hashes` — fail when asked to write with a hash that is not secure
- `- --no-require-secure-hashes` — allow writing with hashes that are not secure
- `- --keyserver, --proxy, --timeout` — with `-K`: the keyserver, HTTP proxy and timeout used to refresh the keys
- `- --debug` — accepted for compatibility; currently changes nothing
- `-h, --help` — print the usage summary and exit

```
$ rm -rf /tmp/gmdemo && mkdir -p /tmp/gmdemo && echo "data one" > /tmp/gmdemo/a.txt && sestante gemato create -H SHA256 /tmp/gmdemo
/tmp/gmdemo: 1 Manifests written, 0 unchanged, 1 files hashed, 0 reused
```

### update

Refreshes the Manifests under each `PATH` (default `.`) in place:
only changed files are rehashed. Refuses a `PATH` below the
top-level Manifest (run at the top instead), and refuses to write
a signed Manifest unsigned (use `-s` to sign it). `-i` needs a
`TIMESTAMP` in the top-level Manifest and is an `update` option
only.

- `-p PROFILE` — Manifest profile: `default`, `ebuild` or `old-ebuild`
- `-H HASHES` — blank- or comma-separated hash names, for example `-H SHA256`
- `-s` — sign the top-level Manifest with the system `gpg`
- `-k KEY` — the key to sign with (only with `-s`)
- `-S` — accepted on its own; rejected together with `-s`
- `-c N` — compress files of `N` bytes or more
- `-C FORMAT` — compression format, `gz` only
- `-f` — rewrite the Manifests even when nothing changed
- `-t` — write `TIMESTAMP` entries into the top-level Manifest
- `-i` — incremental update using the top-level `TIMESTAMP` (`update` only)
- `-x` — stay on one filesystem
- `-j` — accepted for compatibility; currently changes nothing
- `-q` — print nothing on success
- `-K, --keys KEYS` — sign and verify with the keys in `KEYS`
- `-R, -W` — with `-K`: do not refresh the keys, or do not try WKD
- `- --require-secure-hashes` — fail when asked to write with a hash that is not secure
- `- --no-require-secure-hashes` — allow writing with hashes that are not secure
- `- --keyserver, --proxy, --timeout` — with `-K`: the keyserver, HTTP proxy and timeout used to refresh the keys
- `- --debug` — accepted for compatibility; currently changes nothing
- `-h, --help` — print the usage summary and exit

```
$ rm -rf /tmp/gmdemo && mkdir -p /tmp/gmdemo && echo "data one" > /tmp/gmdemo/a.txt && sestante gemato create -H SHA256 -q /tmp/gmdemo && echo "data two" > /tmp/gmdemo/b.txt && sestante gemato update -H SHA256 /tmp/gmdemo
/tmp/gmdemo: 1 Manifests written, 0 unchanged, 2 files hashed, 0 reused
```

### gpg-wrap

Runs `COMMAND` with `GNUPGHOME` pointing at a temporary keyring that
holds the `-K` keys, refreshed first. The exit status is the command's,
or `127` when it cannot be started.

- `-K, --keys KEYS` — the key file to import (required)
- `-R, -W` — do not refresh the keys, or do not try WKD
- `- --keyserver, --proxy, --timeout` — how the keys are refreshed

## OPTIONS

- `-h, --help` — print the usage summary and exit

Every other flag belongs to one subcommand; see the subsections
above. `gemato` takes no global flags besides `-h` (and `help`).

## NOT YET IMPLEMENTED

None: every command of the usage summary runs.

## EXAMPLES

```
$ echo hello > /tmp/sig-test.txt && sestante gemato hash /tmp/sig-test.txt
DATA /tmp/sig-test.txt 6 BLAKE2B f60ce482e5cc1229f39d71313171a8d9f4ca3a87d066bf4b205effb528192a75f14f3271e2c1a90e1de53f275b4d4793eef2f5e31ea90d2ce29d2e481c36435f SHA512 e7c22b994c59d9cf2b48e549b1e24666636045930d3da7c1acb299d1c3b7f931f94aae41edda2c2b207a36e10f8bcb8d45223e54878f5b316e7ce3b6bc019629
```

```
$ rm -rf /tmp/gmdemo && mkdir -p /tmp/gmdemo && echo "data one" > /tmp/gmdemo/a.txt && sestante gemato create -H SHA256 -q /tmp/gmdemo && sestante gemato verify -q /tmp/gmdemo
```

The second example prints nothing and exits with status `0` when
every file verified.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `verify` | supported | checks files against Manifests, as in Gentoo (unverified) |
| `hash` | supported | prints Manifest `DATA` lines, as in Gentoo (unverified) |
| `openpgp-verify`, `openpgp-verify-detached` | supported | checks signatures with the system `gpg`, as in Gentoo (unverified) |
| `create`, `update` | supported | writes and refreshes Manifests, as in Gentoo (unverified) |
| `-s`, `-k KEY` | supported | signs the Manifest, as in Gentoo (unverified) |
| `-P`, `-x`, `-q`, `-K KEYS` | supported | skip signatures, one filesystem, quiet, key file, as in Gentoo (unverified) |
| `-p PROFILE`, `-H HASHES`, `-c N`, `-C FORMAT`, `-f`, `-t`, `-i` | supported | profile, hashes, compression, force, timestamp, incremental, as in Gentoo (unverified) |
| `-R`, `-W`, `--keyserver`, `--proxy`, `--timeout` | supported | control the key refresh done with `-K`, as in Gentoo (unverified) |
| `-j` | different | accepted; currently changes nothing |
| `--require-secure-hashes`, `--no-require-secure-hashes` | supported | controls insecure hashes, as in Gentoo (unverified) |
| `gpg-wrap` | supported | runs a command under the `-K` keyring, as in Gentoo (unverified) |
| `-h`, `--help` | supported | prints the usage summary, as in Gentoo |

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

sestante(1), qmanifest(1), and the `gemato` tool from Gentoo app-portage/gemato.
