# crossdev(1) — plan a cross toolchain, without building it

## NAME

`sestante crossdev` plans a cross-compilation toolchain for a target
tuple. Building the toolchain is not done: crossdev here only plans,
and only `--init-overlay` writes anything.

## SYNOPSIS

```
usage: crossdev -t TUPLE [-S] [-v] [-P OPTS] [-s0..-s4] [--init-target] [--show-target-cfg] [--ex-gcc] [--ex-gdb] [--binutils V] [--gcc V] [--libc V] [--kernel V] [--gdb V] [-O DIR] [--init-overlay]
```

## DESCRIPTION

`crossdev` resolves the target tuple (Linux and bare-metal ELF/EABI
targets only) and prints the toolchain plan: the stages `-s0` to
`-s4`, the component versions, and what each stage builds. `-t` is
required. `--show-target-cfg` prints the target configuration as
`key=value` lines. `--init-overlay` links the overlay into the tree,
refusing to touch anything that is already a conflicting file, link
or directory.

Exit status is `0` when the plan printed (or the overlay linked) and
`2` for usage errors and refused actions.

## OPTIONS

- `-t, --target TUPLE` — the target tuple (required)
- `-S, --stable` — prefer stable versions
- `-v, --verbose` — verbose output
- `-P, --portage OPTS` — pass `OPTS` to the package manager calls the plan describes
- `-C, --clean` — clean handling
- `-s, --stage0 .. --stage4` — plan up to (and including) that stage
- `--init-target` — initialize the target
- `--show-target-cfg` — print the target configuration as `key=value` lines
- `--ex-gcc` — exclude gcc handling
- `--ex-gdb` — exclude gdb handling
- `--binutils V`, `--gcc V`, `--libc V`, `--kernel V`, `--gdb V` — pin one component version
- `-O, --ov-output, --ov_output DIR` — overlay output directory
- `--init-overlay` — link the overlay into the tree (the only writing action)
- `--execute` — accepted for compatibility; the plan is printed, nothing is executed
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None parked: building is refused by design (crossdev here only plans),
not queued.

## EXAMPLES

```
$ sestante crossdev -t aarch64-unknown-linux-gnu -s1 --show-target-cfg
CTARGET=aarch64-unknown-linux-gnu
CATEGORY=cross-aarch64-unknown-linux-gnu
CPU=aarch64
ARCH=arm64
```

```
$ sestante crossdev --help
usage: crossdev -t TUPLE [-S] [-v] [-P OPTS] [-s0..-s4] [--init-target] [--show-target-cfg] [--ex-gcc] [--ex-gdb] [--binutils V] [--gcc V] [--libc V] [--kernel V] [--gdb V] [-O DIR] [--init-overlay]
```

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| `-t`, stages, `--show-target-cfg` | supported | planning and target config (unverified against Gentoo spellings) |
| build actions | missing | refused: Gentoo's `crossdev` builds the toolchain; sestante only plans |
| `--init-overlay` | different | links the overlay, refusing conflicts; Gentoo behavior unverified |
| `-h`, `--help` | supported | prints the usage line, as in Gentoo |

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

sestante(1) and the `crossdev` tool from Gentoo.
