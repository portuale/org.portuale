# Local preview and deploy for portuale.org (a static site, no build step).
DEST ?= user@portuale.org:/var/www/portuale.org/
PORTUALE ?= ../portuale

.PHONY: serve index deploy deploy-dry
serve:
	python3 -m http.server 8000

# Regenerate the docs search index from the portuale repo's main branch.
index:
	tools/build-docs-index.py $(PORTUALE) main

deploy-dry:
	rsync -avzn --delete --exclude-from=rsync-exclude.txt ./ $(DEST)

deploy:
	rsync -avz --delete --exclude-from=rsync-exclude.txt ./ $(DEST)
