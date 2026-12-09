"""Run against a production-mode local build; never sends a booking or analytics hit."""
import json
import re
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


opener = urllib.request.build_opener(NoRedirect)


def get(path, host="goldcoast-accom.com.au"):
    request = urllib.request.Request(
        "http://127.0.0.1:3011" + path, headers={"Host": host}
    )
    try:
        response = opener.open(request, timeout=15)
    except urllib.error.HTTPError as error:
        response = error
    return response.status, {k.lower(): v for k, v in response.headers.items()}, response.read().decode()


status, _, xml = get("/sitemap.xml")
assert status == 200
urls = [node.text for node in ET.fromstring(xml).iter("{http://www.sitemaps.org/schemas/sitemap/0.9}loc")]
rows = []
for url in urls:
    path = url.removeprefix("https://goldcoast-accom.com.au")
    status, headers, html = get(path)
    canonical = re.findall('<link rel="canonical" href="([^"]+)"', html)
    assert status == 200, (path, status)
    assert not headers.get("x-robots-tag"), path
    assert len(re.findall(r"<h1[ >]", html)) == 1, path
    assert len(canonical) == 1 and canonical[0].rstrip("/") == url.rstrip("/"), (path, canonical)
    assert "google-site-verification" in html
    for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>', html):
        json.loads(block)
    rows.append({"path": path, "status": status, "canonical": canonical[0]})

for source, destination in [
    ("/sitemap_index.xml", "/sitemap.xml"),
    ("/sitemap.rss", "/sitemap.xml"),
    ("/luxury-accommodation-gold-coast-2", "/luxury-accommodation-gold-coast"),
    ("/affliate-program", "/partner-program"),
    ("/about-us", "/about"),
    ("/accomodation-old", "/properties"),
    ("/concierge/housekeeping", "/house-keeping"),
    ("/hostaway-booking-page", "/properties"),
    ("/featureslistings/beachfront-luxury", "https://book.psdirectbooking.com/sites/gold-coast-accommodations/properties/beachfront-luxury"),
    ("/featureslistings/elite-penthouse-escape", "https://book.psdirectbooking.com/sites/gold-coast-accommodations/properties/elite-penthouse-escape"),
]:
    status, headers, _ = get(source)
    assert status == 308 and headers.get("location") == destination, (source, status, headers)

for source, destination in [("/services", "/"), ("/services/", "/"), ("/about/", "/about")]:
    status, headers, _ = get(source)
    assert status == 308 and headers.get("location") == destination, (source, status, headers)

for path in ["/nonexistent-page", "/properties/fake-property"]:
    assert get(path)[0] == 404, path
for path in ["/", "/blog", "/sitemap.xml"]:
    assert get(path, "example-preview.vercel.app")[1].get("x-robots-tag") == "noindex, nofollow", path
assert get("/privacy")[1].get("x-robots-tag") == "noindex, nofollow"
robots = get("/robots.txt")[2]
assert "Disallow: /" not in robots
assert "Sitemap: https://goldcoast-accom.com.au/sitemap.xml" in robots
home = get("/")[2]
assert all(value in home for value in ["G-871KB4KJ7W", "GTM-T3B35NHW", "/assets/gca-hero.mp4"])
print(json.dumps({"result": "PASS", "sitemap_pages": len(urls), "pages": rows}, indent=2))
