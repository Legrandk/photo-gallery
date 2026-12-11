# Alexander Haundia — Photography

Static photography portfolio. Cloudinary hosts the photographs and live catalogue; GitHub holds code and SEO configuration.

## Local preview

Run `bash preview.command` (Python 3 required). It generates `_site`, validates the output, and serves it at http://localhost:8000. Restart after changing source files or SEO. No external Python dependencies.

## Update collections without a commit

Use `data/gallery.json.tpl` as a starting point for a local `data/gallery.json`. Upload the edited JSON to Cloudinary as a public raw asset with public ID `gallery.json`, overwriting the existing asset and invalidating CDN cache. Keep the unversioned delivery URL `https://res.cloudinary.com/ax3bapvh/raw/upload/gallery.json`. The browser adds a new random `_c` query parameter per page load and uses fetch cache mode no-store. This bypasses browser cache, but does not guarantee Cloudinary CDN invalidation. Verify the public endpoint and CORS after upload. If the catalogue cannot be loaded, the page displays the existing error state rather than silently using stale data.

Each album has an id, label, optional cover matching a photo src, and description. Photographs reference the album id. Keep photo URLs HTTPS. Cover selection does not change sequence order.

## SEO and deployment

Edit `seo.json` for the English title, description, canonical URL, social preview image, author, Instagram and visible contact text. `scripts/build.py` combines it with `index.html.tpl` to generate static HTML, JSON-LD, robots.txt and sitemap.xml in `_site`. `scripts/test_build.py` checks the result. Gallery content remains dynamic and is not guaranteed to be indexed without JavaScript.

GitHub Actions builds on pull requests targeting main and pushes to main; only main deploys. Before merging, set Settings > Pages > Build and deployment > Source to GitHub Actions and verify the existing custom domain and HTTPS remain configured. The generated artifact retains CNAME and .nojekyll. No production settings are changed by the feature branch.

Contact uses Web3Forms and hCaptcha; verify delivery on the deployed site. The form access key is a public identifier.

## Transitional branch publishing

The checked-in root index.html, robots.txt and sitemap.xml are generated snapshots for compatibility with the previous branch-based Pages deployment. The Actions build uses index.html.tpl and seo.json as its sources of truth and publishes only _site. Remove the transitional snapshots once Actions deployment is verified. Do not edit the snapshots as SEO configuration.
