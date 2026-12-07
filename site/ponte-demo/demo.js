/* ponte demo: a static imitation of the ponte web UI. All data below is invented
 * and nothing is ever executed. Pages: Scopri, Installati, Aggiornamenti, Coda. */
(function () {
  "use strict";

  /* ---------- invented data ---------- */

  const PKGS = [
    { cp: "app-shells/bash", desc: "The standard GNU Bourne again shell", avail: ["5.2_p37"], inst: "5.2_p37", world: false, slot: "0", repo: "gentoo", date: "2026-11-02" },
    { cp: "app-editors/vim", desc: "Vim, an improved vi-style text editor", avail: ["9.1.1100", "9.1.1250"], inst: "9.1.1100", world: true, slot: "0", repo: "gentoo", date: "2026-10-18", upd: true },
    { cp: "app-arch/xz-utils", desc: "Utilities for managing LZMA compressed files", avail: ["5.8.1-r1", "5.8.2"], inst: "5.8.1-r1", world: false, slot: "0", repo: "gentoo", date: "2026-09-30", upd: true },
    { cp: "app-arch/unzip", desc: "Unzipper for pkzip-compressed files", avail: ["6.0_p29-r1"], inst: "6.0_p29-r1", world: true, slot: "0", repo: "gentoo", date: "2026-08-12" },
    { cp: "sys-fs/fuse", desc: "An interface for filesystems implemented in userspace", avail: ["3.17.2", "3.17.4"], inst: "3.17.2", world: true, slot: "3", repo: "gentoo", date: "2026-10-05", upd: true },
    { cp: "sys-apps/portage", desc: "The package management and distribution system for Gentoo", avail: ["3.0.68", "3.0.70"], inst: "3.0.68", world: false, slot: "0", repo: "gentoo", date: "2026-11-20", upd: true },
    { cp: "sys-devel/gcc", desc: "The GNU Compiler Collection", avail: ["14.3.1_p20251003", "15.2.1_p20251122"], inst: "14.3.1_p20251003", world: false, slot: "14", repo: "gentoo", date: "2026-10-22" },
    { cp: "dev-lang/rust-bin", desc: "Systems programming language from Mozilla (binary)", avail: ["1.91.1", "1.92.0"], inst: "1.91.1", world: true, slot: "stable", repo: "gentoo", date: "2026-11-27", upd: true },
    { cp: "dev-vcs/git", desc: "GIT - the stupid content tracker", avail: ["2.52.0"], inst: "2.52.0", world: true, slot: "0", repo: "gentoo", date: "2026-11-25" },
    { cp: "net-misc/openssh", desc: "Port of OpenBSD's free SSH release", avail: ["10.2_p1-r1"], inst: "10.2_p1-r1", world: true, slot: "0", repo: "gentoo", date: "2026-10-09" },
    { cp: "net-misc/curl", desc: "A Client that groks URLs", avail: ["8.17.0"], inst: "8.17.0", world: false, slot: "0", repo: "gentoo", date: "2026-11-11" },
    { cp: "sys-libs/musl", desc: "Lightweight, fast and simple C library focused on correctness", avail: ["1.2.5_p20251003"], inst: null, world: false, slot: "0", repo: "gentoo", date: "" },
    { cp: "www-servers/nginx", desc: "Robust, small and high performance http and reverse proxy server", avail: ["1.28.0-r2", "1.29.3"], inst: null, world: false, slot: "mainline", repo: "gentoo", date: "" },
    { cp: "app-misc/tmux", desc: "Terminal multiplexer", avail: ["3.5a-r1"], inst: null, world: false, slot: "0", repo: "gentoo", date: "" },
    { cp: "sys-process/htop", desc: "Interactive process viewer", avail: ["3.4.1"], inst: null, world: false, slot: "0", repo: "gentoo", date: "" },
    { cp: "dev-libs/openssl", desc: "Full-strength general purpose cryptography library", avail: ["3.5.4"], inst: "3.5.4", world: false, slot: "0/3", repo: "gentoo", date: "2026-11-14" },
  ];

  const PLAN_BASE = [
    { code: "U", cp: "sys-apps/portage", from: "3.0.68", to: "3.0.70", why: "world" },
    { code: "U", cp: "app-editors/vim", from: "9.1.1100", to: "9.1.1250", use: ["+python"], why: "world" },
    { code: "U", cp: "app-arch/xz-utils", from: "5.8.1-r1", to: "5.8.2", why: "dipendenza di sys-apps/portage" },
    { code: "U", cp: "sys-fs/fuse:3", from: "3.17.2", to: "3.17.4", why: "world" },
    { code: "U", cp: "dev-lang/rust-bin", from: "1.91.1", to: "1.92.0", why: "world" },
  ];
  const PLAN_DEEP = [
    { code: "U", cp: "dev-libs/openssl", from: "3.5.4", to: "3.5.5", why: "dipendenza di net-misc/curl (--deep)" },
    { code: "NS", cp: "sys-devel/gcc:15", from: "", to: "15.2.1_p20251122", why: "nuovo slot (--deep)" },
  ];
  const PLAN_NEWUSE = [
    { code: "R", cp: "net-misc/curl", from: "8.17.0", to: "8.17.0", use: ["+http2", "-gnutls"], why: "USE cambiate (--newuse)" },
  ];

  const NAV = [
    ["discover", "Scopri", '<circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path>'],
    ["installed", "Installati", '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"></path><path d="M4 7.5l8 4.5 8-4.5M12 12v9"></path>'],
    ["updates", "Aggiornamenti", '<path d="M20 12a8 8 0 1 1-2.3-5.7"></path><path d="M20 4v5h-5"></path>'],
    ["queue", "Coda", '<path d="M4 6h16M4 12h16M4 18h10"></path>'],
    ["config", "Configurazione", '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"></path>'],
    ["tools", "Strumenti", '<path d="M14.5 6.5a4 4 0 0 0 5 5L13 18l-3 3-4-4 3-3 6.5-6.5z"></path>'],
    ["logs", "Log", '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path d="M14 3v5h5"></path>'],
    ["shell", "Terminale", '<rect x="3" y="4" width="18" height="16" rx="2"></rect><path d="M7 9l3 3-3 3M12 15h5"></path>'],
  ];
  const LIVE = new Set(["discover", "installed", "updates", "queue"]);

  /* ---------- tiny DOM helper ---------- */

  function h(tag, attrs, ...kids) {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (k === "html") n.innerHTML = v; // static markup only, never user input
      else n.setAttribute(k, v === true ? "" : v);
    }
    for (const c of kids.flat()) if (c != null && c !== false) n.append(c);
    return n;
  }
  const $ = (id) => document.getElementById(id);
  const mono = (t, c) => h("span", { class: "mono " + (c || "") }, t);

  /* ---------- state ---------- */

  const state = {
    q: "", installedOnly: false, selected: null,
    opts: { deep: false, newuse: false, with_bdeps: false, usepkg: false, keep_going: false, extra: "" },
    excluded: new Set(),
    checked: new Set(),
    jobs: [], seq: 0, current: null, depcleanShown: false,
  };

  function toast(msg) {
    const t = h("div", { class: "toast", role: "status" }, msg);
    document.body.append(t);
    setTimeout(() => t.remove(), 2600);
  }

  /* ---------- jobs (simulated) ---------- */

  function logFor(kind, argv) {
    const target = argv[argv.length - 1];
    if (kind === "remove") {
      return [
        ">>> Unmerging " + target + "...", ">>> Preserving shared libraries still in use", ">>> Regenerating /etc/ld.so.cache...",
        " * Unmerge complete", ">>> Done.",
      ];
    }
    if (kind === "sync") {
      return ["Syncing repository 'gentoo' ...", "receiving objects: 100% (4216/4216)", "Resolving deltas: 100% (2930/2930)", "=== Sync completed for gentoo", "Updating eix cache ...", "Done."];
    }
    const pkgs = kind === "update" ? PLAN_BASE.filter((p) => !state.excluded.has(p.cp.split(":")[0])) : [{ cp: target, to: "" }];
    const lines = [">>> Resolving dependencies...", ">>> " + pkgs.length + " package(s) to merge", ""];
    pkgs.forEach((p, i) => {
      const name = p.to ? p.cp + "-" + p.to : p.cp;
      lines.push(">>> Emerging (" + (i + 1) + " of " + pkgs.length + ") " + name + "::gentoo");
      lines.push(" * Fetching distfiles...  [ ok ]", " * Checking Manifest digests  [ ok ]", ">>> Unpacking source...", ">>> Compiling source in /var/tmp/portage/" + name + "/work ...",
        " * ./configure --prefix=/usr --build=x86_64-pc-linux-musl", "make -j8", ">>> Source compiled.", ">>> Install " + name + " into image", ">>> Merging " + name + " to /",
        ">>> Safely unmerging already-installed instance...", ">>> " + name + " merged.", "");
    });
    lines.push(">>> Auto-cleaning packages...", " * Messages for package " + (pkgs[0] ? pkgs[0].cp : target) + ":", " *   (demo: nothing was really installed)", ">>> Done.");
    return lines;
  }

  function enqueue(kind, argv) {
    const job = { id: ++state.seq, kind, argv, status: "queued", lines: [], script: logFor(kind, argv), pos: 0, created: new Date() };
    state.jobs.push(job);
    state.current = state.current || job.id;
    pump();
    toast("Job " + shortId(job) + " in coda");
    renderDock();
    if (route() === "queue") render();
    return job;
  }

  const shortId = (j) => "01J" + String(j.id).padStart(4, "0");
  const argvText = (j) => j.argv.join(" ");
  let timer = null;

  function runningJob() { return state.jobs.find((j) => j.status === "running"); }

  function pump() {
    if (runningJob()) return;
    const next = state.jobs.find((j) => j.status === "queued");
    if (!next) return;
    next.status = "running";
    timer = setInterval(() => tick(next), 350);
  }

  function tick(job) {
    if (job.status !== "running") { clearInterval(timer); pump(); return; }
    if (job.pos < job.script.length) job.lines.push(job.script[job.pos++]);
    if (job.pos >= job.script.length) {
      job.status = "done";
      clearInterval(timer);
      applyEffects(job);
      setTimeout(pump, 200);
    }
    renderDock();
    if (route() === "queue") renderQueueLive();
    else if (route() === "installed") render();
  }

  function applyEffects(job) {
    const cp = job.argv[job.argv.length - 1];
    const p = PKGS.find((x) => x.cp === cp);
    if (job.kind === "install" && p) { p.inst = p.avail[p.avail.length - 1]; p.upd = false; p.date = "2026-12-07"; }
    if (job.kind === "remove" && p) { p.inst = null; p.world = false; p.upd = false; }
    if (job.kind === "update") {
      PKGS.forEach((x) => { if (x.upd && !state.excluded.has(x.cp)) { x.inst = x.avail[x.avail.length - 1]; x.upd = false; x.date = "2026-12-07"; } });
    }
  }

  function cancel(job) {
    if (job.status === "running") { job.status = "cancelled"; clearInterval(timer); setTimeout(pump, 100); }
    else if (job.status === "queued") job.status = "cancelled";
    else return;
    renderDock();
    render();
  }

  /* ---------- shell: nav + dock ---------- */

  function route() { return (location.hash.replace(/^#\/?/, "") || "discover").split("/")[0]; }

  function renderNav() {
    const nav = $("nav");
    nav.replaceChildren(
      h("a", { class: "brand", href: "#/discover" },
        h("span", { html: '<svg width="30" height="29" viewBox="0 0 120 118" aria-hidden="true"><path fill="#F2F8FD" fill-rule="evenodd" d="M10 98L10 62Q60 26 110 62L110 98L94 98A34.64 34.64 0 0 0 26 98Z"></path><path fill="none" stroke="#7CC3F0" stroke-width="3.5" stroke-linecap="round" d="M14 106q7-4 14 0t14 0t14 0t14 0t14 0t14 0t14 0M22 113q7-4 14 0t14 0t14 0t14 0t14 0t14 0"></path></svg>' }),
        h("span", { class: "brand-text" }, h("span", { class: "brand-name" }, "ponte"), h("span", { class: "brand-host" }, "demo.portuale.org"))),
      ...NAV.map(([id, label, icon]) => {
        const on = route() === id;
        const live = LIVE.has(id);
        const a = h("a", { class: "nav" + (on ? " active on" : "") + (live ? "" : " off"), href: live ? "#/" + id : "#/" + route(), title: live ? false : "non disponibile nella demo" },
          h("span", { html: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icon + "</svg>" }), label);
        if (id === "queue") {
          const n = state.jobs.filter((j) => j.status === "queued" || j.status === "running").length;
          if (n) a.append(h("span", { class: "cnt" }, String(n)));
        }
        if (!live) a.addEventListener("click", (e) => { e.preventDefault(); toast("«" + label + "» non è inclusa nella demo"); });
        return a;
      }),
      h("div", { class: "sidebar-status" },
        h("div", { class: "status-line" }, h("span", { class: "dot", "aria-hidden": "true" }), h("span", {}, "demo · dati finti")),
        h("div", { class: "sidebar-status-live" }, h("span", {}, "eix: 2026-12-07 06:12"), h("span", {}, "ultimo sync: 2026-12-07"))));
  }

  function renderDock() {
    const dock = $("queue-dock");
    const run = runningJob();
    const queued = state.jobs.filter((j) => j.status === "queued").length;
    if (!run && !queued) { dock.replaceChildren(h("span", { class: "muted" }, "Nessuna operazione in coda")); return; }
    const pct = run ? Math.round((run.pos / run.script.length) * 100) : 0;
    dock.replaceChildren(
      run && h("div", { class: "dock-job" }, h("span", { class: "dock-argv" }, argvText(run))),
      run && h("div", { class: "dock-progress" }, h("div", { class: "bar", role: "progressbar", "aria-valuenow": pct }, h("div", { style: "width:" + pct + "%" }))),
      queued ? h("span", { class: "dock-queued" }, queued + " in coda") : null,
      h("a", { class: "dock-open", href: "#/queue" }, "Apri coda"));
  }

  /* ---------- pages ---------- */

  function page(title, sub, extra) {
    return h("header", { class: "page-head" + (extra ? " head-row" : "") }, h("div", {}, h("h1", {}, title), h("p", {}, sub)), extra);
  }

  function badge(p) {
    if (!p.inst) return null;
    return p.upd ? h("span", { class: "badge b-upd", title: "Disponibile " + p.avail[p.avail.length - 1] }, "Aggiornabile") : h("span", { class: "badge b-ok" }, "Installato");
  }

  function discover() {
    const q = state.q.trim().toLowerCase();
    const rows = PKGS.filter((p) => (!q || p.cp.includes(q) || p.desc.toLowerCase().includes(q)) && (!state.installedOnly || p.inst));
    const tbody = h("tbody", {});
    if (!rows.length) tbody.append(h("tr", {}, h("td", { colspan: 4 }, "Nessun risultato.")));
    else rows.forEach((p) => tbody.append(h("tr", { class: "sel-row", onclick: () => { state.selected = p.cp; render(true); } },
      h("td", {}, h("a", { class: "rowlink", href: "#/discover" }, p.cp), h("div", { class: "muted small" }, p.desc)),
      h("td", { class: "mono small" }, p.avail.join(", ")), h("td", { class: "mono small" }, p.inst || ""), h("td", {}, badge(p)))));
    const input = h("input", { id: "q", type: "search", value: state.q, placeholder: "nome, categoria/nome o descrizione", autocomplete: "off" });
    input.addEventListener("input", () => { state.q = input.value; renderResults(); });
    const chk = h("input", { type: "checkbox" });
    chk.checked = state.installedOnly;
    chk.addEventListener("change", () => { state.installedOnly = chk.checked; renderResults(); });
    const wrap = h("div", {},
      page("Scopri", "Ricerca sull'indice eix", h("button", { class: "btn", type: "button", disabled: true, title: "richiede portuale-agent" }, "Aggiorna indice (eix-update) · richiede portuale-agent")),
      h("form", { class: "searchbar", onsubmit: (e) => e.preventDefault() }, h("label", { for: "q", class: "sr-only" }, "Cerca pacchetti"), input,
        h("label", { class: "inline" }, chk, " solo installati"), h("button", { type: "submit" }, "Cerca")),
      h("div", { class: "split" },
        h("section", { class: "card flush", "aria-label": "Risultati" }, h("table", { class: "pkg flat" },
          h("thead", {}, h("tr", {}, ["Pacchetto", "Disponibile", "Installato", "Stato"].map((t) => h("th", {}, t)))), tbody)),
        h("aside", { id: "detail", "aria-label": "Pacchetto selezionato" }, detail())));
    return wrap;
  }

  function renderResults() {
    // Re-render the page but keep the search field focused.
    const pos = $("q") ? $("q").selectionStart : null;
    render(true);
    const q = $("q");
    if (q) { q.focus(); if (pos != null) q.setSelectionRange(pos, pos); }
  }

  function detail() {
    const p = PKGS.find((x) => x.cp === state.selected);
    if (!p) return h("p", { class: "muted" }, "Seleziona un pacchetto per vedere dettagli e anteprima.");
    const best = p.avail[p.avail.length - 1];
    const label = p.upd ? "Aggiorna" : p.inst ? "Reinstalla" : "Installa";
    return h("div", { class: "detail" },
      h("h2", {}, p.cp), h("p", {}, p.desc),
      h("dl", { class: "facts" },
        h("div", {}, h("dt", {}, "Installato"), h("dd", { class: "mono" }, p.inst || "—", " ", p.upd ? h("span", { class: "badge b-upd" }, "Aggiornabile") : null)),
        h("div", {}, h("dt", {}, "Migliore disponibile"), h("dd", { class: "mono" }, best)),
        h("div", {}, h("dt", {}, "Nel world"), h("dd", {}, p.world ? "sì" : "no"))),
      h("p", { class: "muted small" }, "Versioni: " + p.avail.join(", ")),
      h("div", { class: "cmdbox" }, h("span", { class: "muted small" }, "Anteprima (emerge --pretend, senza root)"),
        h("pre", { class: "mono cmd" }, "[ebuild  " + (p.inst ? "U" : "N") + "     ] " + p.cp + "-" + best + "::gentoo" + (p.inst ? " [" + p.inst + "]" : "") + " USE=\"…\"\n\nTotal: 1 package, Size of downloads: 1,482 KiB")),
      h("div", { class: "actions" },
        h("button", { class: "btn primary", type: "button", onclick: () => enqueue("install", ["portuale", "emerge", "--oneshot", p.cp]) }, label),
        h("button", { class: "btn danger", type: "button", disabled: !p.inst, onclick: () => enqueue("remove", ["portuale", "emerge", "--unmerge", p.cp]) }, "Rimuovi")));
  }

  function installed() {
    const inst = PKGS.filter((p) => p.inst);
    const all = h("input", { type: "checkbox", "aria-label": "Seleziona o deseleziona tutti" });
    all.checked = inst.length > 0 && state.checked.size === inst.length;
    all.indeterminate = state.checked.size > 0 && state.checked.size < inst.length;
    all.addEventListener("change", () => { state.checked = all.checked ? new Set(inst.map((p) => p.cp)) : new Set(); render(true); });
    const rows = inst.map((p) => {
      const c = h("input", { type: "checkbox", "aria-label": "Seleziona " + p.cp });
      c.checked = state.checked.has(p.cp);
      c.addEventListener("change", () => { c.checked ? state.checked.add(p.cp) : state.checked.delete(p.cp); render(true); });
      return h("tr", {}, h("td", {}, c), h("td", {}, h("a", { class: "rowlink", href: "#/installed" }, p.cp)), h("td", { class: "mono small" }, p.inst),
        h("td", { class: "mono small" }, p.slot), h("td", { class: "small" }, p.repo), h("td", { class: "small" }, p.date || "—"),
        h("td", {}, p.world ? h("span", { class: "badge w" }, "world") : h("span", { class: "badge d" }, "dipendenza")),
        h("td", {}, h("button", { class: "btn danger", type: "button", onclick: () => enqueue("remove", ["portuale", "emerge", "--unmerge", p.cp]) }, "Rimuovi")));
    });
    const n = state.checked.size;
    const bar = h("div", { class: "selbar", role: "region", "aria-label": "Azioni sui selezionati", hidden: n === 0 },
      h("span", { class: "selcount", "aria-live": "polite" }, n + " selezionati"),
      h("button", { class: "btn", type: "button", onclick: () => { state.checked.forEach((cp) => enqueue("install", ["portuale", "emerge", "--oneshot", cp])); state.checked.clear(); render(true); } }, "Ricompila"),
      h("button", { class: "btn danger", type: "button", onclick: () => { state.checked.forEach((cp) => enqueue("remove", ["portuale", "emerge", "--unmerge", cp])); state.checked.clear(); render(true); } }, "Rimuovi"),
      h("button", { class: "linkbtn", type: "button", onclick: () => { state.checked.clear(); render(true); } }, "Deseleziona"));
    const out = h("div", { id: "depclean-out", "aria-live": "polite" });
    if (state.depcleanShown) out.append(h("div", { class: "cmdbox" }, h("pre", { class: "mono cmd" },
      "Calculating dependencies... done!\n>>> These are the packages that would be unmerged:\n\n dev-libs/libbsd\n    selected: 0.12.2\n   protected: none\n     omitted: none\n\nAll selected packages: dev-libs/libbsd-0.12.2\nPackages installed: " + inst.length + "\nPackages in world: " + inst.filter((p) => p.world).length + "\nPackages in system: 0\nRequired packages: " + (inst.length - 1) + "\nSelected packages: 1\nTo remove: 1"),
      h("div", { class: "actions" }, h("button", { class: "btn danger", type: "button", onclick: () => enqueue("remove", ["portuale", "emerge", "--depclean"]) }, "Esegui depclean"))));
    return h("div", {},
      page("Installati", "Dal database dei pacchetti installati · si aggiorna dopo ogni operazione"), bar,
      h("section", { class: "card", "aria-label": "Depclean" }, h("h2", {}, "Depclean"),
        h("p", { class: "muted small" }, "Mostra cosa ", mono("emerge --depclean --pretend"), " toglierebbe; solo dopo l'anteprima compare il pulsante che lo esegue davvero."),
        h("button", { class: "btn", type: "button", onclick: () => { state.depcleanShown = true; render(true); } }, "Anteprima depclean"), out),
      h("section", { class: "card flush", "aria-label": "Pacchetti installati" }, h("table", { class: "pkg flat" },
        h("thead", {}, h("tr", {}, h("th", { class: "chk" }, all), ["Pacchetto", "Versione", "Slot", "Repo", "Installato", "Motivo", ""].map((t) => h("th", {}, t)))),
        h("tbody", {}, rows))));
  }

  function planRows() {
    let rows = PLAN_BASE.slice();
    if (state.opts.deep) rows = rows.concat(PLAN_DEEP);
    if (state.opts.newuse) rows = rows.concat(PLAN_NEWUSE);
    return rows.filter((r) => !state.excluded.has(r.cp.split(":")[0]) && !state.excluded.has(r.cp));
  }

  function updates() {
    const rows = planRows();
    const count = (c) => rows.filter((r) => r.code === c).length;
    const toggles = [["deep", "--deep"], ["newuse", "--newuse"], ["with_bdeps", "--with-bdeps"], ["usepkg", "usa pacchetti binari"], ["keep_going", "--keep-going"]].map(([k, label]) => {
      const c = h("input", { type: "checkbox" });
      c.checked = state.opts[k];
      c.addEventListener("change", () => { state.opts[k] = c.checked; render(true); });
      return h("label", { class: "ops-tog" }, c, " " + label);
    });
    const extra = h("input", { id: "extra", class: "mono", value: state.opts.extra, placeholder: "es. --exclude dev-lang/rust --jobs 4", autocomplete: "off", spellcheck: "false" });
    extra.addEventListener("change", () => { state.opts.extra = extra.value; });
    const cmd = "portuale emerge --pretend --update" + (state.opts.deep ? " --deep" : "") + (state.opts.newuse ? " --newuse" : "") + " @world";
    const excl = [...state.excluded];
    return h("div", {},
      h("header", { class: "page-head ops-head" }, h("div", {}, h("h1", {}, "Aggiornamenti"),
        h("p", {}, "Piano di ", h("code", { class: "mono" }, cmd), " · «Escludi» toglie un pacchetto dal piano e lo ricalcola")),
        h("div", { class: "ops-actions" },
          h("button", { class: "btn", type: "button", onclick: () => enqueue("sync", ["portuale", "emerge", "--sync"]) }, "Sincronizza repository"),
          h("button", { class: "btn primary", type: "button", disabled: !rows.length, onclick: () => enqueue("update", ["portuale", "emerge", "--update", "@world"]) }, "Aggiorna tutto"))),
      h("div", { role: "status", class: "ops-banner" }, h("strong", {}, "2 news non lette"), h("span", {}, "Leggile prima di aggiornare: possono richiedere passi manuali."), h("a", { href: "#/updates", onclick: (e) => { e.preventDefault(); toast("Le news non sono incluse nella demo"); } }, "Leggi le news")),
      h("form", { class: "ops-opts", onsubmit: (e) => e.preventDefault() }, h("fieldset", {}, h("legend", {}, "Opzioni"), toggles,
        h("div", { class: "ops-extra" }, h("label", { for: "extra" }, "Argomenti extra"), extra))),
      excl.length ? h("div", { class: "ops-excluded", role: "status" }, h("strong", {}, "Il piano esclude " + excl.length + " " + (excl.length === 1 ? "pacchetto" : "pacchetti")), " (", h("code", { class: "mono" }, "--exclude"), "): ",
        excl.map((a) => h("span", {}, mono(a), " ", h("button", { class: "btn", type: "button", onclick: () => { state.excluded.delete(a); render(true); } }, "Riammetti"), " "))) : null,
      h("div", { class: "ops-tiles", "aria-label": "Riepilogo del piano" },
        [[count("U"), "aggiornamenti"], [count("N"), "nuovi pacchetti"], [count("NS"), "nuovo slot"], [count("R"), "ricompilazioni (USE cambiate)"], [state.opts.usepkg ? rows.length : 0, "da binario"]]
          .map(([n, l]) => h("div", { class: "ops-tile" }, h("b", {}, String(n)), h("span", {}, l)))),
      h("section", { class: "ops-plan", "aria-label": "Piano di aggiornamento" }, rows.length
        ? h("table", { class: "pkg ops-tbl" }, h("thead", {}, h("tr", {}, ["#", "Tipo", "Pacchetto", "Da", "A", "USE", "Perché", ""].map((t) => h("th", {}, t)))),
          h("tbody", {}, rows.map((r, i) => h("tr", {}, h("td", { class: "muted" }, String(i + 1)), h("td", {}, h("span", { class: "ops-o ops-o-" + r.code }, r.code)),
            h("td", {}, h("a", { class: "ops-pkg", href: "#/updates" }, r.cp)), h("td", { class: "mono muted" }, r.from), h("td", { class: "mono" }, r.to),
            h("td", { class: "mono" }, (r.use || []).map((u) => h("span", { class: u[0] === "-" ? "ops-usedel" : "ops-useadd" }, u + " "))),
            h("td", { class: "ops-why" }, r.why),
            h("td", {}, h("button", { class: "btn", type: "button", onclick: () => { state.excluded.add(r.cp.split(":")[0]); render(true); } }, "Escludi"))))))
        : h("p", { class: "ops-empty" }, "Sistema aggiornato: nessun merge da fare.")),
      h("p", { class: "muted ops-legend" }, "Legenda: U aggiornamento · N nuovo · NS nuovo slot · R ricompilazione · D downgrade."));
  }

  const STATUS = { queued: ["ops-st-q", "in coda"], running: ["ops-st-run", "in esecuzione"], done: ["ops-st-ok", "completato"], cancelled: ["ops-st-warn", "annullato"] };

  function jobList() {
    const groups = [["In esecuzione", (j) => j.status === "running"], ["In coda", (j) => j.status === "queued"], ["Storico", (j) => j.status === "done" || j.status === "cancelled"]];
    return h("div", { id: "queue-list" }, groups.map(([title, f]) => {
      const js = state.jobs.filter(f).reverse();
      return h("div", { class: "ops-group" }, h("h2", {}, title), js.length ? js.map((j) =>
        h("a", { class: "ops-job" + (state.current === j.id ? " on" : ""), href: "#/queue", onclick: (e) => { e.preventDefault(); state.current = j.id; render(true); } },
          h("span", { class: "ops-job-label mono" }, argvText(j)),
          h("span", { class: "ops-job-meta" }, h("span", { class: "ops-st " + STATUS[j.status][0] }, STATUS[j.status][1]), h("span", { class: "muted" }, shortId(j))))) : h("p", { class: "muted" }, "—"));
    }));
  }

  function jobDetail() {
    const j = state.jobs.find((x) => x.id === state.current);
    if (!j) return h("p", { class: "muted" }, "Nessun job selezionato. Le operazioni avviate dalle altre pagine compaiono qui.");
    const active = j.status === "running" || j.status === "queued";
    const pct = Math.round((j.pos / j.script.length) * 100);
    return h("div", { id: "job", class: "ops-queue-main" },
      h("header", { class: "ops-jobhead card", id: "job-head" },
        h("div", { class: "ops-jobhead-top" },
          h("div", { class: "ops-jobhead-title" }, h("span", { class: "mono ops-jobcmd" }, argvText(j)),
            h("span", { class: "muted" }, "job " + shortId(j) + " · " + j.kind + " · creato " + j.created.toLocaleTimeString("it-IT") + " · ", h("span", { class: "ops-st " + STATUS[j.status][0] }, STATUS[j.status][1]))),
          h("div", { class: "ops-actions" }, active ? h("button", { class: "btn danger", type: "button", onclick: () => cancel(j) }, "Annulla") : null,
            !active ? h("button", { class: "btn", type: "button", onclick: () => enqueue(j.kind, j.argv) }, "Ripeti") : null,
            h("button", { class: "btn", type: "button", disabled: true, title: "richiede portuale-agent" }, "Apri come terminale"))),
        j.status === "running" ? h("div", { class: "ops-progress" }, h("div", { class: "bar", role: "progressbar", "aria-valuenow": pct }, h("div", { style: "width:" + pct + "%" })), h("span", { class: "muted" }, "Avanzamento per pacchetto e fasi: richiede portuale-agent.")) : null,
        j.status === "queued" ? h("p", { class: "muted", role: "status" }, "In attesa: parte quando il job precedente termina (un job alla volta).") : null,
        j.status === "done" ? h("div", { role: "status", class: "ops-note ops-note-ok" }, h("strong", {}, "Completato"), h("span", {}, "exit 0")) : null,
        j.status === "cancelled" ? h("div", { role: "status", class: "ops-note" }, h("strong", {}, "Annullato")) : null),
      h("div", { role: "tablist", class: "ops-tabs" }, h("button", { class: "ops-tab on", role: "tab", type: "button", "aria-selected": "true" }, "Log"),
        h("button", { class: "ops-tab", role: "tab", type: "button", disabled: true }, "Pacchetti ", h("span", { class: "tg tg-soon" }, "richiede portuale-agent"))),
      h("ponte-log", { id: "joblog", "aria-label": "Output del job" }, j.lines.map((l) => h("div", { class: "ln" }, l))));
  }

  function queue() {
    return h("div", { class: "ops-queue" }, h("aside", { "aria-label": "Job", class: "ops-queue-side" }, h("h1", {}, "Coda"), jobList()),
      h("section", { "aria-label": "Dettaglio job", class: "ops-queue-main" }, jobDetail()));
  }

  // Cheap in-place refresh of the log while a job streams, so scroll and focus survive.
  function renderQueueLive() {
    const j = state.jobs.find((x) => x.id === state.current);
    const log = $("joblog");
    if (!j || !log) { render(true); return; }
    const stick = log.scrollTop + log.clientHeight >= log.scrollHeight - 8;
    while (log.childNodes.length < j.lines.length) log.append(h("div", { class: "ln" }, j.lines[log.childNodes.length]));
    if (stick) log.scrollTop = log.scrollHeight;
    const list = $("queue-list"); if (list) list.replaceWith(jobList());
    const head = $("job-head"); if (head) head.replaceWith(jobDetail().firstChild);
    renderNav();
  }

  /* ---------- router ---------- */

  const PAGES = { discover, installed, updates, queue };

  function render() {
    const r = PAGES[route()] ? route() : "discover";
    $("content").replaceChildren(PAGES[r]());
    renderNav();
    renderDock();
    document.title = "ponte — demo · " + (NAV.find((n) => n[0] === r) || [0, r])[1];
  }

  window.addEventListener("hashchange", () => render());
  render();
})();
