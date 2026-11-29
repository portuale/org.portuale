# Local preview and deploy for portuale.org (a static site, no build step).
DEST ?= user@portuale.org:/var/www/portuale.org/
PORTUALE ?= ../portuale

.PHONY: serve index bench diagrams man man-check deploy deploy-dry
serve:
	cd site && python3 -m http.server 8000

# Regenerate the docs search index from the portuale repo's main branch.
# man also rebuilds man.html + man-index.json (single call, no double traversal).
index: man
	tools/build-docs-index.py $(PORTUALE) main

# Copy the Archify diagrams from the portuale repo into the site.
diagrams:
	mkdir -p site/diagrams
	cp $(PORTUALE)/docs/archify/*.html site/diagrams/

# Re-render the benchmark table from assets/data/bench-pretend.json.
bench:
	tools/render-bench.py

# Build / check the sestante man pages (roff + HTML + index + sitemap).
man:
	tools/build-manpages.py build

man-check:
	tools/build-manpages.py check

deploy-dry:
	rsync -avzn --delete --exclude-from=rsync-exclude.txt site/ $(DEST)

deploy:
	rsync -avz --delete --exclude-from=rsync-exclude.txt site/ $(DEST)
