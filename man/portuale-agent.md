# portuale-agent(1) — run package-manager jobs for a remote interface

## NAME

`portuale-agent` is a root job runner. A client such as the ponte web
interface asks it to run `emerge` and a few other commands, watches their
output and answers their prompts.

## SYNOPSIS

```
portuale-agent [--jobs-dir PATH] [--job-scope none|systemd]
portuale-agent [--jobs-dir PATH] [--job-scope none|systemd] run [--rows N] [--cols N] -- <command> [args...]
```

## DESCRIPTION

With no subcommand the agent serves a Unix socket, normally the one systemd
passes to it (`/run/portuale/agent.sock`). Jobs run one at a time, oldest
first, each in a terminal of its own; a job survives a restart of the agent.

What a client may run is a closed list: a set of commands, and for each a
set of options. Anything else is refused. An allowlist file can only remove
from it. A Unix client must be root or have the `ponte` group.

A second, optional listener accepts TCP connections over TLS 1.3 and requires
a client certificate signed by the configured CA. A client that passes this
check can install and remove packages as root, and through the remote `mrg`
jobs it can also run commands over ssh with the agent's keys: give
certificates only to hosts you trust that far.

## OPTIONS

- `--jobs-dir PATH` — one directory per job (default `/var/lib/portuale-agent/jobs`)
- `--job-scope none|systemd` — run jobs under the agent or in a transient systemd scope
- `--keep-jobs N` — keep at least the newest `N` finished jobs (default `200`)
- `--keep-days D` — remove older finished jobs after `D` days (default `30`)
- `--socket PATH` — bind this path instead of using socket activation
- `--peer-group NAME` — the group a non-root Unix client must have (default `ponte`)
- `--tls-cert PATH, --tls-key PATH, --client-ca PATH` — certificate, key and client CA of the TCP listener
- `--allowlist PATH` — narrow the built-in list (default `/etc/portuale-agent/allowlist` when it exists)
- `--allow-root-shell` — also admit a root shell job, `dispatch-conf`, `etc-update` and `profile set`; off by default
- `--rows N, --cols N` — with `run`: size of the job terminal (default `48` by `160`)
- `-h, --help` — print the usage and exit

## NOT YET IMPLEMENTED

None parked. Certificates are not checked against a revocation list, and the
agent has no per-client ownership of jobs: every client sees and controls
every job.

## EXAMPLES

```
# systemctl enable --now portuale-agent.socket
```

The systemd units are in `packaging/systemd/` in the portuale repository; the
`ponte` group must exist before the socket is started.

## DIFFERENCES FROM GENTOO

| Option | Status | Notes |
| --- | --- | --- |
| job agent | extra | no Gentoo equivalent |

## COMMON OPTIONS

The `sestante` shared options do not apply.

## SEE ALSO

portuale(1), emerge(1), mrg(1).
