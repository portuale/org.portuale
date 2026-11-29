/* portuale.org — progressive enhancements. Every page works without this file;
 * each feature below activates only if its markup is present on the page. */
(function () {
  "use strict";

  const REPO = "portuale/portuale";

  // localStorage can be missing or throw (private mode, blocked storage).
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
  };

  function el(tag, attrs, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) node.setAttribute(k, v);
    for (const c of children) node.append(c);
    return node;
  }

  /* ---------- theme toggle: auto → light → dark → auto ---------- */

  const THEME_KEY = "portuale-theme";
  const ICONS = {
    auto: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg>',
    light: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
    dark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>',
  };
  const NEXT = { auto: "light", light: "dark", dark: "auto" };

  function applyTheme(mode) {
    const root = document.documentElement;
    if (mode === "auto") { delete root.dataset.theme; store.del(THEME_KEY); }
    else { root.dataset.theme = mode; store.set(THEME_KEY, mode); }
  }

  function initTheme() {
    const btn = document.querySelector("[data-theme-toggle]");
    if (!btn) return;
    const render = (mode) => {
      btn.innerHTML = ICONS[mode];
      const label = `Theme: ${mode}. Switch to ${NEXT[mode]}.`;
      btn.setAttribute("aria-label", label);
      btn.title = label;
    };
    let mode = store.get(THEME_KEY) || "auto";
    render(mode);
    btn.hidden = false;
    btn.addEventListener("click", () => {
      mode = NEXT[mode];
      applyTheme(mode);
      render(mode);
    });
  }

  /* ---------- live repository info (GitHub API, cached 30 min) ---------- */

  const LIVE_KEY = "portuale-repo-live";
  const LIVE_TTL = 30 * 60 * 1000; // unauthenticated API: 60 requests/hour per IP

  async function fetchRepoLive() {
    try {
      const cached = JSON.parse(store.get(LIVE_KEY) || "null");
      if (cached && Date.now() - cached.at < LIVE_TTL) return cached.data;
    } catch (e) { /* stale or corrupt cache: refetch */ }

    const api = (p) => fetch(`https://api.github.com/repos/${REPO}${p}`, {
      headers: { Accept: "application/vnd.github+json" },
    }).then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); });

    const [repo, commits] = await Promise.all([api(""), api("/commits?per_page=1")]);
    const c = commits[0];
    const data = {
      stars: repo.stargazers_count,
      forks: repo.forks_count,
      issues: repo.open_issues_count,
      sha: c.sha.slice(0, 7),
      url: c.html_url,
      message: c.commit.message.split("\n")[0],
      date: c.commit.committer.date,
    };
    store.set(LIVE_KEY, JSON.stringify({ at: Date.now(), data }));
    return data;
  }

  function timeAgo(iso) {
    const secs = (new Date(iso).getTime() - Date.now()) / 1000;
    const units = [["year", 31536000], ["month", 2592000], ["week", 604800],
                   ["day", 86400], ["hour", 3600], ["minute", 60]];
    const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
    for (const [unit, s] of units) {
      if (Math.abs(secs) >= s) return rtf.format(Math.round(secs / s), unit);
    }
    return "just now";
  }

  async function initRepoLive() {
    const box = document.querySelector("[data-repo-live]");
    if (!box) return;
    let d;
    try { d = await fetchRepoLive(); } catch (e) { return; } // stay hidden on failure
    const repoUrl = `https://github.com/${REPO}`;
    const msg = d.message.length > 72 ? d.message.slice(0, 71) + "…" : d.message;
    box.replaceChildren(
      el("span", {}, "Latest commit ",
        el("a", { href: d.url }, el("code", {}, d.sha)), " ",
        el("span", { class: "commit-msg" }, msg), " · ",
        el("time", { datetime: d.date, title: new Date(d.date).toLocaleString() }, timeAgo(d.date))),
    );
    // Counts are only worth showing once there is something to count.
    if (d.stars > 0) box.append(el("span", {}, el("a", { href: `${repoUrl}/stargazers` }, `★ ${d.stars} ${d.stars === 1 ? "star" : "stars"}`)));
    if (d.forks > 0) box.append(el("span", {}, el("a", { href: `${repoUrl}/forks` }, `${d.forks} ${d.forks === 1 ? "fork" : "forks"}`)));
    box.hidden = false;
  }

  /* ---------- comparison page: status filter + text search ---------- */

  function initCompareFilters() {
    const bar = document.querySelector("[data-filters]");
    if (!bar) return;
    const chips = [...bar.querySelectorAll("[data-filter]")];
    const input = bar.querySelector("input[type=search]");
    const count = bar.querySelector("[data-filter-count]");
    const empty = document.querySelector("[data-filter-empty]");

    // Every feature row is one whose status cell carries a badge.
    const rows = [...document.querySelectorAll("tr")].filter((tr) => tr.querySelector("td.st .badge"));
    const status = new Map(rows.map((tr) => {
      const b = tr.querySelector("td.st .badge");
      return [tr, ["ok", "partial", "no", "na"].find((c) => b.classList.contains(c))];
    }));
    // A feature table plus the heading right before it, hidden when it has no matches.
    const groups = [...new Set(rows.map((tr) => tr.closest(".table-wrap")))].map((wrap) => ({
      wrap, heading: wrap.previousElementSibling?.matches("h2") ? wrap.previousElementSibling : null,
      rows: rows.filter((tr) => wrap.contains(tr)),
    }));

    const params = new URLSearchParams(location.search);
    let active = chips.some((c) => c.dataset.filter === params.get("status")) ? params.get("status") : "all";
    input.value = params.get("q") || "";

    function apply() {
      const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      let shown = 0;
      for (const tr of rows) {
        const text = tr.textContent.toLowerCase();
        const ok = (active === "all" || status.get(tr) === active) && terms.every((t) => text.includes(t));
        tr.hidden = !ok;
        if (ok) shown++;
      }
      for (const g of groups) {
        const any = g.rows.some((tr) => !tr.hidden);
        g.wrap.hidden = !any;
        if (g.heading) g.heading.hidden = !any;
      }
      chips.forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.filter === active)));
      count.textContent = `${shown} of ${rows.length} features`;
      empty.hidden = shown > 0;

      const p = new URLSearchParams();
      if (active !== "all") p.set("status", active);
      if (input.value.trim()) p.set("q", input.value.trim());
      const qs = p.toString();
      history.replaceState(null, "", qs ? `?${qs}${location.hash}` : location.pathname + location.hash);
    }

    chips.forEach((c) => c.addEventListener("click", () => { active = c.dataset.filter; apply(); }));
    input.addEventListener("input", apply);
    bar.hidden = false;
    apply();
  }

  /* ---------- docs page: search every heading of every doc ---------- */

  function highlight(text, terms) {
    const frag = document.createDocumentFragment();
    if (!terms.length) { frag.append(text); return frag; }
    const re = new RegExp(`(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
    text.split(re).forEach((part, i) => frag.append(i % 2 ? el("mark", {}, part) : part));
    return frag;
  }

  function initDocsSearch() {
    const box = document.querySelector("[data-docs-search]");
    if (!box) return;
    const input = box.querySelector("input[type=search]");
    const list = box.querySelector("[data-results]");
    const status = box.querySelector("[data-results-status]");
    let entries = null;
    let loading = null;

    function load() {
      const get = (p, required) => fetch(p)
        .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
        .catch((e) => { if (required) throw e; return null; });
      loading ||= Promise.all([get("/assets/data/docs-index.json", true), get("/assets/data/man-index.json", false)])
        .then(([docsIdx, manIdx]) => {
          entries = [];
          let docs = 0;
          let commit = "";
          for (const idx of [docsIdx, manIdx]) {
            if (!idx) continue;
            docs += idx.docs.length;
            commit = commit || idx.commit;
            for (const d of idx.docs) {
              entries.push({ text: d.title, doc: d, url: d.url, level: 0 });
              for (const [level, text, anchor] of d.h) {
                if (level === 1 && text === d.title) continue;
                entries.push({ text, doc: d, url: `${d.url}#${anchor}`, level });
              }
            }
          }
          for (const e of entries) e.hay = `${e.text} ${e.doc.title} ${e.doc.path}`.toLowerCase();
          status.textContent = `Searching ${entries.length} sections of ${docs} documents (as of ${commit}).`;
        })
        .catch(() => { status.textContent = "The search index could not be loaded."; });
      return loading;
    }

    function run() {
      const terms = input.value.toLowerCase().split(/\s+/).filter(Boolean);
      list.replaceChildren();
      if (!terms.length || !entries) return;
      const hits = entries
        .filter((e) => terms.every((t) => e.hay.includes(t)))
        .map((e) => {
          const t = e.text.toLowerCase();
          // Matches in the heading itself beat matches only in the doc title/path.
          const score = terms.filter((w) => t.includes(w)).length * 10 - e.level;
          return { e, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 40);
      status.textContent = hits.length
        ? `${hits.length === 40 ? "First 40" : hits.length} matches.`
        : "No matches.";
      for (const { e } of hits) {
        list.append(el("li", {},
          el("a", { href: e.url }, highlight(e.text, terms)),
          el("span", { class: "where" }, e.level ? `${e.doc.title} — ${e.doc.path}` : e.doc.path)));
      }
    }

    input.addEventListener("focus", load, { once: true });
    input.addEventListener("input", () => load().then(run));
    box.hidden = false;
    const q = new URLSearchParams(location.search).get("q");
    if (q) { input.value = q; load().then(run); }
  }

  initTheme();
  initRepoLive();
  initCompareFilters();
  initDocsSearch();
})();
