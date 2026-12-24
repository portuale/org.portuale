# portuale.org

The static website for [portuale](https://github.com/portuale/portuale). It is plain
HTML, CSS and (optionally) client-side JavaScript with no build step.
No server-side programs: the server only serves static files.

```
site/index.html          home: pitch, goals, status, quick start
site/compare.html        feature-by-feature comparison with Portage, parity diagram
site/benchmarks.html     emerge --pretend timings, Portage vs portuale (generated table)
site/architecture.html   "How it works": stack, emerge flow, ebuild phases, mrg diagrams
site/docs.html           pointers into the repository's docs/
site/404.html            not-found page (configure it as the server's error page)
robots.txt, sitemap.xml
site/assets/css/style.css
site/assets/img/logo.svg optimised copy of portuale/docs/images/logo.svg (scour)
site/assets/js/site.js   theme toggle, live GitHub info, comparison filters, docs search
site/assets/data/docs-index.json  docs headings for the search (generated, see below)
site/assets/bench/       bench-pretend.py: the repeatable benchmark (downloadable from the site)
tools/              local helper scripts (not uploaded)
```

- Preview: `make serve`, then open http://localhost:8000 (links are root-relative,
  so opening the file directly with file:// will not load the CSS).
- Docs search index: `make index` rebuilds `site/assets/data/docs-index.json` from
  `../portuale` (branch `main`). Run it before deploying when the docs change.
- Diagrams: `make diagrams` copies `../portuale/docs/archify/*.html` into `site/diagrams/` (standalone Archify pages, linked from `docs.html`).
- Benchmarks: run `site/assets/bench/bench-pretend.py --portuale <binary> --out assets/data/bench-pretend.json`
  on a Gentoo host, then `make bench` to rebuild the table in `site/benchmarks.html`.
- Deploy: GitHub Pages. Every push to `main` runs `.github/workflows/static.yml`,
  which publishes the `site/` directory only; the workflow can also be started by
  hand from the Actions tab. Nothing outside `site/` is uploaded.

The facts on `compare.html` come from `LLM/scope-backlog.md`,
`docs/performances-tuning.md` and `docs/charter.md` in the portuale repository.
The charter wins when a page and an older doc disagree. Update this site
whenever those files change.

JavaScript is progressive enhancement only: every page reads fine without it.
The live repo info uses the unauthenticated GitHub API (60 requests/hour per
visitor IP) and caches the result in localStorage for 30 minutes.

