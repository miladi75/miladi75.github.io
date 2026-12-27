# miladi75.github.io

My portfolio. Plain HTML, CSS and JavaScript: there is nothing to build or install.

| Path | What it is |
| --- | --- |
| `index.html` | All the text and links |
| `styles.css` | Colours, type and layout |
| `figures.js` | The two live figures: the valid/ready handshake and the steered beam |
| `letters.js` | The Psst letters that watch the pointer |
| `images/`, `fonts/` | Pictures, and fonts with their licences |

## See it on your computer

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Then open <http://127.0.0.1:8000>.

The page also works with JavaScript turned off: each figure then shows a still picture.

## Publish a change

```sh
git add -A && git commit -m "Update site" && git push
```

GitHub Pages updates by itself within a few minutes.
