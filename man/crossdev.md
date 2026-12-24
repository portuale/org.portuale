# crossdev(1) — plan, build and remove a cross toolchain


## NAME

`sestante crossdev` plans a cross-compilation toolchain for a target
tuple, builds it with `--execute`, checks it with `--check` and removes it
with `--clean`.

## SYNOPSIS

```
usage: crossdev -t TUPLE [-S] [-v] [-P OPTS] [-s0..-s4] [--init-target] [--show-target-cfg] [--ex-gcc] [--ex-gdb] [--binutils V] [--gcc V] [--libc V] [--kernel V] [--gdb V] [-O DIR] [--init-overlay] [--execute] [--check] [--spec PATH] [--with-headers] [--i-know-this-writes-the-live-system]
crossdev -C TUPLE [--yes] [-O DIR] [--i-know-this-writes-the-live-system]
```

## DESCRIPTION

`crossdev` resolves the target tuple (Linux and bare-metal ELF/EABI
targets only) and prints the toolchain plan: the stages `-s0` to `-s4`,
the component versions, and what each stage builds. `--show-target-cfg`
prints the target configuration as `key=value` lines.

With `--execute` the plan runs: the configuration is written under the
root, then one `portuale emerge` per step, each verified before the next
starts. A failed step can be fixed and `--execute` run again, which
resumes. `--clean TUPLE` unmerges what `--execute` built and removes the
files it wrote. Writing to the live system is refused unless
`--i-know-this-writes-the-live-system` is given; otherwise pass `--root`.
`portuale` must be in `PATH` or named by `$PORTUALE`.

Exit status is `0` on success, `1` when a step or the check fails and `2`
for usage errors and refused actions.

## OPTIONS

- `-t, --target TUPLE` — the target tuple (or `TARGET` in the spec file)
- `-S, --stable` — prefer stable versions
- `-v, --verbose` — verbose output
- `-P, --portage OPTS` — pass `OPTS` to the package manager calls the plan describes
- `-C, --clean TUPLE` — remove the toolchain `--execute` built for `TUPLE`
- `--yes` — with `--clean`: confirm the removal
- `-s, --stage0 .. --stage4` — plan up to (and including) that stage
- `--init-target` — initialize the target
- `--show-target-cfg` — print the target configuration as `key=value` lines
- `--ex-gcc` — exclude gcc handling
- `--ex-gdb` — exclude gdb handling
- `--binutils V`, `--gcc V`, `--libc V`, `--kernel V`, `--gdb V` — pin one component version
- `-O, --ov-output, --ov_output DIR` — overlay output directory
- `--init-overlay` — write the overlay skeleton under the root
- `--execute` — build the planned stages
- `--check` — report, read-only, whether the toolchain is installed and usable
- `--spec PATH` — read target, versions and stage from a `KEY=VALUE` file
- `--with-headers` — build the headers in stage 1 (implied when executing in a disposable root)
- `--i-know-this-writes-the-live-system` — allow `--execute` and `--clean` on the live root
- `-h, --help` — print the usage line and exit

## NOT YET IMPLEMENTED

None: every option of the usage lines is handled.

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
| `--execute`, `--clean`, `--check` | different | builds through `portuale`, only in another root unless told otherwise |
| `--init-overlay` | different | writes the overlay skeleton under the root; Gentoo behavior unverified |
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
