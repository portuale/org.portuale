# Local preview and deploy for portuale.org (a static site, no build step).
DEST ?= user@portuale.org:/var/www/portuale.org/
PORTUALE ?= ../portuale

.PHONY: serve index bench deploy deploy-dry
serve:
	cd site && python3 -m http.server 8000

# Regenerate the docs search index from the portuale repo's main branch.
index:
	tools/build-docs-index.py $(PORTUALE) main

# Re-render the benchmark table from assets/data/bench-pretend.json.
bench:
	tools/render-bench.py

deploy-dry:
	rsync -avzn --delete --exclude-from=rsync-exclude.txt site/ $(DEST)

deploy:
	rsync -avz --delete --exclude-from=rsync-exclude.txt site/ $(DEST)
