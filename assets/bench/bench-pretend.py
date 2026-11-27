#!/usr/bin/env python3
"""Time `emerge --pretend` runs of Portage and portuale on the same machine.

Every command is read-only (--pretend). Portage is the `emerge` found on PATH,
portuale is run as `<binary> emerge`. Each command gets one warm-up run (not
counted) and then RUNS timed runs; the table reports the median and the range.
The merge lists are parsed and compared, so a faster answer that is a
different answer shows up.

Usage:
    bench-pretend.py --portuale /path/to/target/release/portuale [--runs 3]
                     [--only NAME ...] [--out bench-pretend.json]

Standard library only. Run it on an installed Gentoo system.
"""
import argparse, json, os, platform, re, statistics, subprocess, sys, time

# name, arguments to emerge (always --pretend, never writes to the system)
CASES = [
    ("one package",              ["-pv", "app-arch/unzip"]),
    ("one package + deps",       ["-pv", "sys-apps/portage"]),
    ("tree view",                ["-pvt", "dev-qt/qtbase"]),
    ("update world",             ["-puD", "@world"]),
    ("update world, newuse",     ["-puD", "--newuse", "@world"]),
    ("update world, bdeps",      ["-puD", "--with-bdeps=y", "@world"]),
    ("update world, binhost",    ["-puD", "--getbinpkg", "@world"]),
    ("original workload",        ["-puD", "--getbinpkg", "net-libs/rest"]),
    ("rebuild @system",          ["-pe", "@system"]),
    ("depclean",                 ["-pc"]),
    ("unmerge one package",      ["-pC", "app-arch/unzip"]),
]

LINE = re.compile(r"^\[(?:ebuild|binary|nomerge|uninstall|blocks)[^\]]*\]\s+(\S+)")


def run(argv, timeout):
    env = dict(os.environ, NO_COLOR="1", TERM="dumb")
    t = time.perf_counter()
    try:
        p = subprocess.run(argv + ["--color", "n"], capture_output=True, text=True,
                           timeout=timeout, env=env)
        rc, out = p.returncode, p.stdout
    except subprocess.TimeoutExpired:
        rc, out = None, ""
    return time.perf_counter() - t, rc, out


def merge_list(out):
    return [re.sub(r"::.*", "", m.group(1))
            for m in map(LINE.match, out.splitlines()) if m]


def measure(argv, runs, timeout):
    run(argv, timeout)  # warm-up: fills the page cache
    times, rc, lst = [], None, None
    for _ in range(runs):
        dt, rc, out = run(argv, timeout)
        if rc is None:
            return None
        times.append(dt)
        lst = merge_list(out)
    return {"median": statistics.median(times), "min": min(times),
            "max": max(times), "rc": rc, "list": lst}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--portuale", required=True)
    ap.add_argument("--runs", type=int, default=3)
    ap.add_argument("--timeout", type=int, default=600)
    ap.add_argument("--only", nargs="*")
    ap.add_argument("--out", default="bench-pretend.json")
    a = ap.parse_args()

    def version(cmd):
        return subprocess.run(cmd, capture_output=True, text=True).stdout.strip()

    result = {
        "date": time.strftime("%Y-%m-%d"),
        "host": {"cpus": os.cpu_count(), "kernel": platform.release(),
                 "installed_packages": sum(len(os.listdir(f"/var/db/pkg/{c}"))
                                           for c in os.listdir("/var/db/pkg"))},
        "portage": version(["emerge", "--version"]),
        "portuale": "git " + version(["git", "-C", os.path.dirname(a.portuale),
                                      "rev-parse", "--short", "HEAD"]),
        "runs": a.runs, "cases": [],
    }
    for name, args in CASES:
        if a.only and name not in a.only:
            continue
        print(f"{name}: emerge {' '.join(args)}", file=sys.stderr, flush=True)
        pm = measure(["emerge"] + args, a.runs, a.timeout)
        pu = measure([a.portuale, "emerge"] + args, a.runs, a.timeout)
        row = {"name": name, "args": " ".join(args), "portage": pm, "portuale": pu}
        if pm and pu and pm["list"] and pu["list"]:
            row["same_set"] = sorted(pm["list"]) == sorted(pu["list"])
            row["same_order"] = pm["list"] == pu["list"]
        result["cases"].append(row)
    json.dump(result, open(a.out, "w"), indent=1)
    print(f"wrote {a.out}", file=sys.stderr)


if __name__ == "__main__":
    main()
