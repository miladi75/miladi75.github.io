# Rising Edge

My blog, at <https://miladi75.github.io>. GitHub Pages builds it with Jekyll, so there is nothing to install.

## Write a new post

Add a file to `_posts/` named `YYYY-MM-DD-some-title.md`:

```yaml
---
title: The title
description: One or two sentences. Shown on the front page and under the title.
topic: FPGA design
icon: cpu            # a file in _includes/icons
tone: amber          # amber, mint, sky, lilac or coral
cover: code          # a file in _includes/covers
date: 2026-12-28 10:00:00 +0100
---
The text, in Markdown.
```

Then publish it:

```sh
git add -A && git commit -m "New post" && git push
```

The newest post is shown large at the top of the front page. Posts dated in the future stay hidden.
More icons: <https://phosphoricons.com> (use the duotone style).

## Where things are

| Path | What it is |
| --- | --- |
| `_posts/` | The posts |
| `_data/projects.yml` | The list on the Projects page |
| `apps.html`, `about.html`, `index.html` | The other pages |
| `_layouts/`, `_includes/` | Page frame, icons, cover art and live figures |
| `assets/` | Styles and scripts |

## See it on your computer

This uses the same build as GitHub Pages:

```sh
mkdir -p /tmp/site
docker run --rm --user $(id -u):$(id -g) -v "$PWD":/src:ro -v /tmp/site:/out -w /usr/local/bundle \
  -e HOME=/tmp -e PAGES_REPO_NWO=miladi75/miladi75.github.io --entrypoint github-pages \
  ghcr.io/actions/jekyll-build-pages:v1.0.13 build --source /src --destination /out
python3 -m http.server 8000 --bind 127.0.0.1 -d /tmp/site
```

Then open <http://127.0.0.1:8000>.
