# Alexander Haundia — Photography

A minimal, responsive photography portfolio built with plain HTML, CSS and JavaScript.

## Project structure

- `index.html` — gallery page and lightbox markup
- `assets/css/style.css` — responsive editorial styling
- `assets/js/gallery.js` — collection selection, sequential gallery and lightbox behavior
- `data/gallery.json` — album and photograph catalogue
- `assets/images/` — add your optimized photographs here

## Add photographs

1. Copy optimized image files into `assets/images/`.
2. Add an entry to `photographs` in `data/gallery.json`, for example:

```json
{
  "src": "assets/images/my-photo.webp",
  "alt": "A short description of the photograph",
  "title": "My photograph",
  "location": "Basque Country",
  "album": "urban"
}
```

Available collection IDs: `urban` and `nebraska`.

The gallery displays a single photograph at a time, retaining its natural aspect ratio. Left/right controls beside the photograph and arrow keys (when the viewer has focus) navigate the selected collection. The sequence stops at either end; selecting a collection starts at its first photograph. Use descriptive filenames and WebP where practical.

## Run locally

Open the folder in VS Code and use a local static server (for example, the Live Server extension). The gallery loads its catalogue from `data/gallery.json`, so opening `index.html` directly as a file may prevent the catalogue from loading.

## Deploy

The GitHub Actions workflow in `.github/workflows/pages.yml` deploys the site when changes are pushed to `main`.

In GitHub, open **Settings → Pages** and set **Build and deployment → Source** to **GitHub Actions**. The first deployment starts after that setting is saved and a workflow run completes.

Deployment check: workflow runs on pushes to `main`.

## Development preview

The 20 example catalogue entries use external Picsum image URLs, not original works or generated local files. Replace these with local images before publishing. The contact form uses Web3Forms via browser-side POST with hCaptcha and a honeypot. The access key is a public form identifier, not a private API secret. Before testing or publishing, enable hCaptcha as the mandatory CAPTCHA provider in the Web3Forms dashboard; otherwise direct API requests may bypass the browser check. Verify delivery and rejection of requests without valid CAPTCHA. Review the privacy notice and applicable data protection requirements before launch. Instagram is linked directly.
