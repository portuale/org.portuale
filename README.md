# portuale.org

The static website for [portuale](https://github.com/vivo75/portuale). It is plain
HTML, CSS and (optionally) client-side JavaScript with no build step.
No server-side programs: the server only serves static files.

```
index.html          home: pitch, goals, status, quick start
compare.html        feature-by-feature comparison with Portage, parity diagram
architecture.html   "How it works": stack, emerge flow, ebuild phases, mrg diagrams
docs.html           pointers into the repository's docs/
404.html            not-found page (configure it as the server's error page)
robots.txt, sitemap.xml
assets/css/style.css
assets/img/logo.svg optimised copy of portuale/docs/images/logo.svg (scour)
assets/js/site.js   theme toggle, live GitHub info, comparison filters, docs search
assets/data/docs-index.json  docs headings for the search (generated, see below)
tools/              local helper scripts (not uploaded)
```

- Preview: `make serve`, then open http://localhost:8000 (links are root-relative,
  so opening the file directly with file:// will not load the CSS).
- Docs search index: `make index` rebuilds `assets/data/docs-index.json` from
  `../portuale` (branch `main`). Run it before deploying when the docs change.
- Deploy: `make deploy-dry`, then `make deploy DEST=user@host:/path/`. Anything
  listed in `rsync-exclude.txt` is not uploaded: `.git*`, the local `graft/` index
  and these tooling files.

The facts on `compare.html` come from `LLM/scope-backlog.md`,
`docs/performances-tuning.md` and `docs/charter.md` in the portuale repository.
The charter wins when a page and an older doc disagree. Update this site
whenever those files change.

JavaScript is progressive enhancement only: every page reads fine without it.
The live repo info uses the unauthenticated GitHub API (60 requests/hour per
visitor IP) and caches the result in localStorage for 30 minutes.
