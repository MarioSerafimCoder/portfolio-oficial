"""Audit the production site or the unserved Next.js static export."""
import argparse
import concurrent.futures
from datetime import datetime
import json
import re
import urllib.error
import urllib.request
import urllib.robotparser
import xml.etree.ElementTree as xml
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urldefrag, urljoin, urlsplit

ORIGIN = "https://marioserafim.com.br"
SITEMAP = "{http://www.sitemaps.org/schemas/sitemap/0.9}"
XHTML = "{http://www.w3.org/1999/xhtml}"
AUDITOR = "Portfolio-SEO-Audit/1.0 (+https://marioserafim.com.br/)"
INDEXNOW_KEY = "fc9e04675b4a07612ab36409809f14c0"
CRAWLERS = (
    "Googlebot/2.1 (+http://www.google.com/bot.html)",
    "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 "
    "(KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; "
    "+http://www.google.com/bot.html)",
    "Google-InspectionTool/1.0",
    "bingbot/2.0",
)


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


class Page(HTMLParser):
    def __init__(self, body):
        super().__init__()
        self.meta, self.links, self.anchors, self.schemas = {}, {}, set(), []
        self.lang, self.title, self.h1 = "", "", 0
        self.in_title = self.in_json = False
        self.feed(body)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "html":
            self.lang = attrs.get("lang")
        elif tag == "title":
            self.in_title = True
        elif tag == "h1":
            self.h1 += 1
        elif tag == "script" and attrs.get("type") == "application/ld+json":
            self.in_json = True
        elif tag == "meta":
            self.meta[attrs.get("name") or attrs.get("property")] = attrs.get("content", "")
        elif tag == "link" and attrs.get("href"):
            self.links.setdefault(attrs.get("rel"), []).append(attrs)
        elif tag == "a" and attrs.get("href"):
            self.anchors.add(attrs["href"])

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False
        if tag == "script":
            self.in_json = False

    def handle_data(self, data):
        if self.in_title:
            self.title += data
        if self.in_json:
            value = json.loads(data)
            self.schemas.extend(value if isinstance(value, list) else [value])


def is_article(path):
    return bool(re.fullmatch(r"/(?:en/)?blog/[a-z0-9]+(?:-[a-z0-9]+)*", path))


def submit_indexnow(snapshot, articles):
    previous = json.loads(snapshot.read_text(encoding="utf-8")) if snapshot.is_file() else {}
    changed = sorted(url for url in previous.keys() | articles.keys() if previous.get(url) != articles.get(url))
    if changed:
        request = urllib.request.Request("https://api.indexnow.org/indexnow", data=json.dumps({
            "host": urlsplit(ORIGIN).netloc,
            "key": INDEXNOW_KEY,
            "keyLocation": f"{ORIGIN}/{INDEXNOW_KEY}.txt",
            "urlList": changed,
        }).encode(), headers={"Content-Type": "application/json; charset=utf-8", "User-Agent": AUDITOR})
        with urllib.request.urlopen(request, timeout=25) as response:
            if response.code not in (200, 202):
                raise RuntimeError(f"Unexpected IndexNow HTTP {response.code}")
            print(f"IndexNow acknowledged {len(changed)} URLs (HTTP {response.code}).")
    snapshot.write_text(json.dumps(articles, indent=2) + "\n", encoding="utf-8")


def audit(export, check_agents, snapshot):
    failures = []
    opener = urllib.request.build_opener(NoRedirect)

    def check(condition, message):
        if not condition:
            failures.append(message)

    def get(url, agent=AUDITOR):
        path = urlsplit(url).path or "/"
        if export:
            target = export / path.lstrip("/")
            if not target.suffix:
                target = export / "index.html" if path == "/" else target.with_suffix(".html")
            if not target.is_file():
                return 404, {}, ""
            return 200, {}, target.read_text(encoding="utf-8", errors="replace")
        request = urllib.request.Request(url, headers={"User-Agent": agent})
        try:
            response = opener.open(request, timeout=25)
        except urllib.error.HTTPError as error:
            response = error
        with response:
            return response.code, response.headers, response.read().decode("utf-8", errors="replace")

    def resource(path, content_type):
        code, headers, body = get(ORIGIN + path)
        check(code == 200, f"{path}: HTTP {code}")
        if not export:
            check(headers.get("Content-Type", "").startswith(content_type), f"{path}: wrong Content-Type")
            check(not headers.get("cf-mitigated"), f"{path}: Cloudflare challenge")
        return body

    robot_body = resource("/robots.txt", "text/plain")
    robots = urllib.robotparser.RobotFileParser()
    robots.parse(robot_body.splitlines())
    check(ORIGIN + "/sitemap.xml" in (robots.site_maps() or []), "robots.txt: missing sitemap")
    sitemap = xml.fromstring(resource("/sitemap.xml", "application/xml"))
    entries = sitemap.findall(SITEMAP + "url")
    urls = [entry.findtext(SITEMAP + "loc") for entry in entries]
    if not all(isinstance(url, str) and url.startswith(ORIGIN + "/") for url in urls):
        raise ValueError("Sitemap contains a missing or noncanonical location")
    check(sitemap.tag == SITEMAP + "urlset" and bool(urls), "Empty or invalid sitemap")
    check(len(urls) == len(set(urls)), "Duplicate sitemap URLs")
    url_set = set(urls)
    paths = [urlsplit(url).path for url in urls]
    article_dates = {}
    for url, path, entry in zip(urls, paths, entries):
        check(not (urlsplit(url).query or urlsplit(url).fragment), f"{url}: query or fragment in sitemap")
        for agent in (*CRAWLERS, "*"):
            check(robots.can_fetch(agent, url), f"{url}: robots.txt blocks {agent}")
        if is_article(path):
            date = entry.findtext(SITEMAP + "lastmod") or ""
            try:
                datetime.fromisoformat(date)
            except ValueError:
                failures.append(f"{url}: missing or invalid lastmod")
            article_dates[url] = date
        for link in entry.findall(XHTML + "link"):
            check(link.get("href") in url_set, f"{url}: sitemap hreflang points outside sitemap")

    pages, titles = {}, set()
    links = set()
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
        for url, (code, headers, html) in zip(urls, pool.map(get, urls)):
            check(code == 200, f"{url}: HTTP {code}")
            check("noindex" not in headers.get("X-Robots-Tag", "").lower(), f"{url}: X-Robots-Tag noindex")
            check(not headers.get("cf-mitigated"), f"{url}: Cloudflare challenge")
            if code != 200:
                continue
            page = pages[url] = Page(html)
            canonicals = [tag["href"] for tag in page.links.get("canonical", [])]
            check(canonicals == [url] or (url == ORIGIN + "/" and canonicals == [ORIGIN]),
                  f"{url}: invalid canonical {canonicals}")
            check(page.lang == ("en" if urlsplit(url).path.startswith(("/en/", "/en")) else "pt-BR"),
                  f"{url}: wrong language")
            check(bool(page.title) and page.title not in titles, f"{url}: title missing or duplicate")
            titles.add(page.title)
            check(bool(page.meta.get("description")), f"{url}: no description")
            for tag in ("og:title", "og:description", "og:image", "twitter:card", "twitter:image"):
                check(bool(page.meta.get(tag)), f"{url}: no {tag}")
            check("noindex" not in page.meta.get("robots", "").lower(), f"{url}: noindex")
            check(page.h1 == 1 and bool(page.anchors), f"{url}: missing links or invalid H1 count")
            if is_article(urlsplit(url).path):
                posting = next((item for item in page.schemas if item.get("@type") == "BlogPosting"), {})
                check(all(posting.get(key) for key in ("headline", "datePublished", "author", "url", "mainEntityOfPage")),
                      f"{url}: missing article structured data")
                check("journal-article-content" in html and "<p>" in html, f"{url}: no article body")
            for href in page.anchors:
                target, fragment = urldefrag(urljoin(url, href))
                if target == ORIGIN + "/cdn-cgi/l/email-protection" and re.fullmatch(r"[0-9a-f]+", fragment):
                    # Cloudflare decodes this token into a mailto link in the browser.
                    check("/cdn-cgi/scripts/" in html and "email-decode.min.js" in html,
                          f"{url}: Cloudflare email decoder is missing")
                    continue
                if urlsplit(target).netloc == urlsplit(ORIGIN).netloc and target not in url_set:
                    links.add(target)
        for url, (code, headers, html) in zip(sorted(links), pool.map(get, sorted(links))):
            # A tracked internal link may legitimately use a permanent redirect.
            if code in (301, 308):
                location = urljoin(url, headers.get("Location", ""))
                code = 200 if location in url_set else code
            check(code == 200, f"Broken internal link: {url} (HTTP {code})")
            if re.fullmatch(r"/(?:en/blog/category|blog/categoria)/[a-z-]+", urlsplit(url).path) and code == 200:
                # Thin category archives remain usable, but cannot silently become
                # indexable while their canonical URLs are omitted from the sitemap.
                category = Page(html)
                check("noindex" in category.meta.get("robots", "").lower(), f"{url}: omitted category lacks noindex")
                check("nofollow" not in category.meta.get("robots", "").lower(), f"{url}: category blocks article discovery")

    for lang, feed, blog in (("pt", "/feed.xml", "/blog"), ("pt", "/blog/feed.xml", "/blog"),
                             ("en", "/en/feed.xml", "/en/blog")):
        rss = xml.fromstring(resource(feed, "application/rss+xml"))
        items = [item.findtext("link") for item in rss.findall("./channel/item")]
        articles = {url for url in urls if is_article(urlsplit(url).path) and url.startswith(ORIGIN + blog + "/")}
        check(len(items) == len(articles) and set(items) == articles, f"{feed}: sitemap and RSS disagree")
        page = pages.get(ORIGIN + blog)
        if articles:
            check(page and all(urlsplit(url).path in page.anchors for url in articles),
                  f"{blog}: articles missing from blog HTML")
            advertised = "/en/feed.xml" if lang == "en" else "/feed.xml"
            check(page and any(link.get("type") == "application/rss+xml"
                               and urljoin(ORIGIN, link["href"]) == ORIGIN + advertised
                               for link in page.links.get("alternate", [])), f"{blog}: RSS discovery link missing")

    generated = Path("src/content/journal-generated.json")
    if generated.exists():
        expected = {f"/blog/{post['slug']}" for post in json.loads(generated.read_text(encoding="utf-8"))
                    if post["status"] == "published" and not post.get("demo")}
        check(expected == {path for path in paths if path.startswith("/blog/") and is_article(path)},
              "Published Markdown and Portuguese sitemap articles disagree")

    if not export:
        for host in ("http://marioserafim.com.br", "https://www.marioserafim.com.br"):
            code, headers, _ = get(host + "/blog?check=seo")
            check(code in (301, 308) and headers.get("Location") == ORIGIN + "/blog?check=seo",
                  f"{host}: canonical redirect failed")
        code, _, _ = get(ORIGIN + "/blog/__seo_missing__")
        check(code == 404, f"Missing article: got HTTP {code} instead of 404")
    if check_agents and not export:
        probes = [(url, agent) for agent in CRAWLERS for url in (*urls, ORIGIN + "/robots.txt", ORIGIN + "/sitemap.xml")]
        with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:
            for (url, agent), (code, headers, _) in zip(probes, pool.map(lambda probe: get(*probe), probes)):
                check(code == 200 and not headers.get("cf-mitigated"), f"{url}: HTTP {code} for {agent}")

    print(json.dumps({"sitemap_urls": len(urls), "public_articles_pt": sum(
        is_article(path) and path.startswith("/blog/") for path in paths),
        "internal_links_checked": len(url_set | links), "failures": failures}, ensure_ascii=False, indent=2))
    if not failures and snapshot and not export:
        submit_indexnow(snapshot, article_dates)
    return bool(failures)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--export", type=Path)
    parser.add_argument("--agents", action="store_true")
    parser.add_argument("--indexnow-snapshot", type=Path)
    args = parser.parse_args()
    raise SystemExit(audit(args.export, args.agents, args.indexnow_snapshot))
