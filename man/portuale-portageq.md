# portuale-portageq(1) — query the installed-package database

## NAME

`portuale portageq` answers `has_version` / `best_version` over the
installed-package database. Those are the only portageq commands.

## SYNOPSIS

```
usage: portuale portageq {has_version|best_version} <eroot> <atom>
```

## DESCRIPTION

`has_version` prints nothing and exits `0` when some installed
version satisfies the atom, `1` when none does. `best_version` prints
`category/package-version` for the best installed match (an empty
line when nothing matches) and exits `0`. An invalid atom exits `2`
for `has_version` and `1` for `best_version` (without Portage's
traceback); an ambiguous package name exits `1`.

A standalone `portageq` follows make.conf for the backend, as the
applets do; any `PORTUALE_VDB_BACKEND` exported by a parent `mrg`
wins without resolving the config (see portuale-vdb(1)).

Exit status is `0` when the answer is yes (or printed), `1` when no
installed version satisfies, `2` for usage and backend errors.

## OPTIONS

- `has_version` — print nothing; exit `0` iff some installed version satisfies the atom
- `best_version` — print the best installed match (empty line if none)
- `<eroot>` — the root whose installed packages are read
- `<atom>` — the atom to match (USE deps are not allowed in EAPI 1)

## NOT YET IMPLEMENTED

Every other portageq command is missing: only `has_version` and
`best_version` exist.

## EXAMPLES

```
$ portuale portageq best_version / sys-apps/portage
sys-apps/portage-3.0.83-r1
```

```
$ portuale portageq has_version / sys-apps/portage; echo "rc=$?"
rc=0
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `has_version`, `best_version` | supported | same answers and exit codes as Portage, minus the traceback (unverified) |
| invalid atom | different | `has_version` exits `2`, `best_version` `1`, without Portage's traceback |
| other portageq commands | missing | only these two exist |

## COMMON OPTIONS

`portageq` takes no shared multicall options beyond its own command
and arguments.

## SEE ALSO

portuale(1), mrg(1), portuale-vdb(1), and the `portageq` tool from
Gentoo Portage.
