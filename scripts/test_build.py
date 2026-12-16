import json
from html.parser import HTMLParser
from pathlib import Path
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[1]
out = root / "_site"
cfg = json.loads((root / "seo.json").read_text(encoding="utf-8"))
class Head(HTMLParser):
    def __init__(self):
        super().__init__()
        self.meta = {}
        self.canonical = None
        self.ld = ""
        self.in_ld = False
        self.title = ""
        self.in_title = False
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "meta":
            self.meta[a.get("name", a.get("property"))] = a.get("content")
        if tag == "link" and a.get("rel") == "canonical":
            self.canonical = a.get("href")
        if tag == "script" and a.get("type") == "application/ld+json":
            self.in_ld = True
        if tag == "title":
            self.in_title = True
    def handle_endtag(self, tag):
        if tag == "script":
            self.in_ld = False
        if tag == "title":
            self.in_title = False
    def handle_data(self, data):
        if self.in_ld:
            self.ld += data
        if self.in_title:
            self.title += data

html = (out / "index.html").read_text(encoding="utf-8")
head = Head()
head.feed(html)
assert head.title == cfg["title"]
assert head.meta["description"] == cfg["description"]
assert head.canonical == cfg["canonical"]
assert head.meta["og:image"] == cfg["image"]
assert head.meta["twitter:card"] == "summary_large_image"
assert json.loads(head.ld)["mainEntity"]["name"] == cfg["author"]
assert "PRIVACY POLICY</button>" in html
assert "SEO_HEAD" not in html and "__SEO_" not in html
assert ET.parse(out / "sitemap.xml").find(".//{http://www.sitemaps.org/schemas/sitemap/0.9}loc").text == cfg["canonical"]
assert "Sitemap: " + cfg["canonical"] + "sitemap.xml" in (out / "robots.txt").read_text()
assert (out / "CNAME").read_text().strip() == "alexanderhaundia.com"
js = (out / "assets/js/gallery.js").read_text()
assert 'url.searchParams.set("_c"' in js and 'cache: "no-store"' in js
assert "raw/upload/gallery.json" in js
assert not (out / "data/gallery.json").exists()
assert '<link rel="icon" href="/favicon.ico" type="image/x-icon">' in html
assert (out / "favicon.ico").read_bytes() == (root / "favicon.ico").read_bytes()
assert (out / "favicon.ico").read_bytes()[:6] == bytes([0, 0, 1, 0, 3, 0])
print("SEO and catalogue smoke checks passed")

# Portfolio precedes the biography, with a single primary page heading.
for document in (html, (root / "index.html").read_text(encoding="utf-8")):
    assert document.index('id="page-title"') < document.index('id="portfolio"') < document.index('id="about"') < document.index('id="contacts"')
    assert document.count("<h1 ") == 1
    assert 'aria-current="location" href="#portfolio"' in document
    assert 'id="about-title"' in document
print("Portfolio-first layout checks passed")
