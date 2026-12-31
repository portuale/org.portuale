# overlay-prune(1) — remove overtaken overlay packages

## NAME

`sestante overlay-prune` lists the packages of an overlay that the main
repository has caught up with, and deletes them when asked.

## SYNOPSIS

```
usage: overlay-prune [options] <repository>  : remove what the primary repository has overtaken
```

## DESCRIPTION

**Not in a tagged release yet.** `overlay-prune` is on the `main` branch of
the public repository. Build portuale from `main` to get it.

An overlay often starts as a copy of a few ebuilds from the main repository,
revbumped to get ahead of it. Later the main repository catches up and the
copies are only noise. Without `--delete` or `--ask`, `overlay-prune` only
lists them.

Only packages that both repositories have are listed. Exit status is `0` when
the list was made (and applied), and `2` on a usage, repository, read or
delete error.

### When a package is removed

The package is the unit: it goes as a whole, or stays with all its versions.
It goes when every ebuild of it has a replacement in the primary repository. A
replacement has the same or a higher version, revision included, is keyworded
at least as well on every architecture the overlay ebuild has, is not live, and
is not masked in the primary's `profiles/package.mask`.

### When a package is kept

A package stays when its directory has a `.keep` file.

It also stays when one of its ebuilds is live, has no keyword, or has no
current `metadata/md5-cache` entry. Refresh the overlay's cache first, for
example with `egencache --repo my-overlay --update`.

It stays when an overlay ebuild that is staying needs a version of it that the
primary does not have.

It stays when git shows changed, untracked or ignored files in it, or cannot
answer. `--no-git` skips this last check.

### Reading the list

Each line starts with `remove` or `keep`. A `remove` line shows which version
replaces which, and a `keep` line gives the reason.

`(differs)` marks a same-version ebuild whose text is not the primary's: it may
hold local changes. Add `.keep` to keep it. `[...]` notes that a version is
installed from the overlay, or that a setting names the package.

### What is deleted

The package directory, its `metadata/md5-cache` entries and a category left
empty. Eclasses are never touched, and nothing is committed.

## OPTIONS

- `--against REPO` — the primary repository; default: the main one
- `--by-slot` — compare versions within the same slot only
- `--delete` — delete the packages listed as `remove`
- `--ask` — list, then ask before deleting
- `--no-git` — delete even where git cannot bring the files back
- `-V, --version` — print the version and exit
- `-h, --help` — print the help and exit
- `repository` — the secondary repository, by `repos.conf` name or path

## NOT YET IMPLEMENTED

None: every flag the applet accepts is handled.

## EXAMPLES

List only. Here `app-misc/bar` has the same version in both repositories with
different text, and `dev-libs/baz` is newer in the overlay:

```
$ sestante overlay-prune my-overlay
remove app-misc/bar: 2.0 <= 2.0 (differs)
remove app-misc/foo: 1.2-r1 <= 1.3
keep dev-libs/baz: nothing in gentoo replaces 3.1
```

List and delete:

```
$ sestante overlay-prune my-overlay --delete
remove app-misc/bar: 2.0 <= 2.0 (differs)
remove app-misc/foo: 1.2-r1 <= 1.3
keep dev-libs/baz: nothing in gentoo replaces 3.1
overlay-prune: 2 packages removed
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| the whole applet | different | specific to sestante; it has no Gentoo original |

## COMMON OPTIONS

Every `sestante` applet accepts the same shared options, given after the
applet name: `sestante <applet> [shared] [applet args]`. `overlay-prune` uses
`--root=PATH` (or `$ROOT`) and `--vdb` as the other applets do.

## SEE ALSO

sestante(1), portage(5)
