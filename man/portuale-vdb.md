# portuale-vdb(1) — convert or verify the installed-package database

## NAME

`portuale vdb` copies the installed-package database (VDB) between
backends, or compares two backends. Counters are preserved, never
renumbered.

## SYNOPSIS

```
portuale vdb convert --from KIND:PATH --to KIND:PATH [--force]
portuale vdb verify [--against] KIND:PATH KIND:PATH
portuale vdb status KIND:PATH
portuale vdb sweep (--remove CAT/PF)... KIND:PATH
portuale vdb sweep --all KIND:PATH
portuale vdb rebuild-index KIND:PATH
portuale vdb import-stores files:ROOT KIND:PATH
portuale vdb mount [--foreground] [--allow-other] [--rw [--root ROOT]] KIND:PATH MOUNTPOINT
portuale vdb --help
```

`KIND:PATH` is `files:ROOT` (the historic tree), `sqlite:FILE` (one
SQLite file, created by convert when missing) or `redb:FILE` (one
redb file, created by convert when missing).

## DESCRIPTION

`convert` copies one backend to another; the destination must hold no
entries unless `--force` makes it an exact copy. Entries left
mid-merge (`-MERGING-`) are not copied; they are listed. `verify`
compares live entries (files, bytes, modes, mtimes, directory mode
and mtime, metadata-stamp state), world, world_sets, preserved libs,
config memory and the counter; differences are listed, at most 100
lines. `status` prints the backend, path, entry count, generation,
counter, the import mark and the mid-merge entries: exit `0` when
none are pending, `1` when some are.

`sweep` deletes pending entries (never installed ones) in one
transaction: `--remove CAT/PF` takes one pending entry (repeatable),
`--all` takes every pending entry. A key that is not pending refuses
the whole sweep and nothing is deleted. `import-stores` copies the
world, world_sets, preserved-libs, config-memory and counter files
of `files:ROOT` into a sqlite or redb database in one transaction.
`rebuild-index` recomputes the index a sqlite or redb database
derives from the stored entry files (files backends have no index:
exit `2`).

`mount` serves the database at `MOUNTPOINT` as the historic tree
through FUSE: `--foreground` stays attached, `--allow-other` lets
other users read the mount, `--rw` (sqlite and redb only) lets real
Portage merge through the mount. Unmount with
`fusermount3 -u MOUNTPOINT`.

redb allows one writer process at a time: a write on a file held open
by another process fails with the Busy message (exit `2`) instead of
waiting. Readers share the file with each other, but also need it to
be free of a read-write holder.

Exit status is `0` on success and `2` for usage errors.

## OPTIONS

- `--from KIND:PATH` — the convert source (read only)
- `--to KIND:PATH` — the convert destination; must hold no entries unless `--force`
- `--force` — make the destination an exact copy: replace same-name entries and delete the ones the source lacks
- `--against` — accepted for compatibility; `verify` takes two backends regardless
- `--remove CAT/PF` — a pending entry to delete (repeatable)
- `--all` — every pending entry
- `--foreground, -f` — stay in the foreground; SIGINT/SIGTERM unmount and exit
- `--allow-other` — let other users read the mount
- `--rw` — read-write mount (sqlite and redb only)
- `--root ROOT` — with `--rw`: the ROOT whose stores real emerge writes (default `/`)
- `-h, --help` — show the help message and exit (`portuale vdb --help`)

## NOT YET IMPLEMENTED

None: every subcommand the applet accepts is implemented.

## EXAMPLES

```
$ portuale vdb status files:/
backend:    files
path:       /
installed:  2173
generation: 15403354700670859246
counter:    23912
pending:    none
```

```
$ portuale vdb verify files:/ files:/
equal: 2173 entries compared
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `convert`, `verify`, `status`, `sweep` | extra | no Gentoo equivalent: backend management for the sqlite/redb formats |
| `import-stores`, `rebuild-index`, `mount` | extra | no Gentoo equivalent: store import, index repair, FUSE view |
| `files:` layout | supported | the historic `ROOT/var/db/pkg` tree, as in Portage |
| `-h`, `--help` | supported | prints the usage lines |

## COMMON OPTIONS

`vdb` takes no shared multicall options beyond its own flags; the
`KIND:PATH` argument selects the backend explicitly on every run.

## SEE ALSO

portuale(1), mrg(1), portage(5), and the `vdb` concept from Gentoo
Portage.
