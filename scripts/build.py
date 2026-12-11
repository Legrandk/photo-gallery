#!/usr/bin/env python3
"""Build a static, crawler-readable portfolio using only the standard library."""
import json
import shutil
from html import escape
from pathlib import Path
from urllib.parse import urlsplit
from xml.sax.saxutils import escape as xml_escape

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "_site"

def https_url(value):
    parsed = urlsplit(value)
    if parsed.scheme != "https" or not parsed.netloc:
        raise ValueError("Expected HTTPS URL: " + value)
    return value

def main():
    config = json.loads((ROOT / "seo.json").read_text(encoding="utf-8"))
    for key in ("title", "description", "author", "language", "canonical", "image",
                "image_alt", "portrait", "instagram", "contact_text"):
        if not isinstance(config.get(key), str) or not config[key].strip():
            raise ValueError("Missing or invalid SEO field: " + key)
    for key in ("canonical", "image", "portrait", "instagram"):
        https_url(config[key])
    canonical = config["canonical"]
    if not canonical.endswith("/") or urlsplit(canonical).path != "/" or urlsplit(canonical).query or urlsplit(canonical).fragment:
        raise ValueError("Canonical must be the HTTPS homepage URL ending in /")
    def esc(key):
        return escape(config[key], quote=True)
    def meta(name, value, prop=False):
        attribute = "property" if prop else "name"
        return '<meta ' + attribute + '="' + escape(name, quote=True) + '" content="' + escape(value, quote=True) + '">'
    head = [
        "<title>" + esc("title") + "</title>",
        meta("description", config["description"]),
        meta("author", config["author"]),
        meta("robots", "index, follow, max-image-preview:large"),
        '<link rel="canonical" href="' + esc("canonical") + '">',
        meta("og:type", "website", True),
        meta("og:site_name", config["author"], True),
        meta("og:title", config["title"], True),
        meta("og:description", config["description"], True),
        meta("og:url", canonical, True),
        meta("og:image", config["image"], True),
        meta("og:image:alt", config["image_alt"], True),
        meta("twitter:card", "summary_large_image"),
        meta("twitter:title", config["title"]),
        meta("twitter:description", config["description"]),
        meta("twitter:image", config["image"]),
        meta("twitter:image:alt", config["image_alt"]),
    ]
    structured = {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        "@id": canonical + "#profile",
        "url": canonical,
        "name": config["title"],
        "description": config["description"],
        "inLanguage": config["language"],
        "mainEntity": {
            "@type": "Person",
            "@id": canonical + "#photographer",
            "name": config["author"],
            "url": canonical,
            "image": config["portrait"],
            "jobTitle": "Photographer",
            "sameAs": [config["instagram"]],
            "description": config["description"],
        },
    }
    safe_json = json.dumps(structured, ensure_ascii=True).replace("<", "\\u003c")
    head.append('<script type="application/ld+json">' + safe_json + '</script>')
    html = (ROOT / "index.html.tpl").read_text(encoding="utf-8")
    for marker, value in {
        "<!-- SEO_HEAD -->": "\n  ".join(head),
        "__SEO_LANGUAGE__": esc("language"),
        "__SEO_CONTACT__": esc("contact_text"),
    }.items():
        if html.count(marker) != 1:
            raise ValueError("Expected exactly one template marker: " + marker)
        html = html.replace(marker, value)
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ROOT / "assets", OUT / "assets")
    for name in ("CNAME", ".nojekyll", "favicon.ico"):
        shutil.copy2(ROOT / name, OUT / name)
    (OUT / "index.html").write_text(html, encoding="utf-8")
    (OUT / "robots.txt").write_text("User-agent: *\nAllow: /\nSitemap: " + canonical + "sitemap.xml\n", encoding="utf-8")
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' + xml_escape(canonical) + '</loc></url></urlset>\n'
    (OUT / "sitemap.xml").write_text(sitemap, encoding="utf-8")
    print("Static site generated in", OUT)

if __name__ == "__main__":
    main()
