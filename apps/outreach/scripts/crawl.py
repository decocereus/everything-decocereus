"""Run on Astra with python3 scripts/crawl.py. Static HTML, scoped to owned public paths."""
import concurrent.futures
import datetime
import json
import re
import subprocess
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urljoin, urlsplit
from urllib.robotparser import RobotFileParser

SITES = {
    'bloodcode.dev': 'Blood Code',
    't3extensions.com': 'T3 Extensions',
    'agents.decocereus.com': 'Agents',
    'www.decocereus.com': 'Portfolio',
    'xtract.decocereus.com': 'Xtract',
    'design.decocereus.com': 'Design',
    'rushline.amartya-faceless.workers.dev': 'Rushline',
}
HERE = Path(__file__).resolve().parent


def fetch(url):
    # Never follow redirects to other origins or request arbitrary form/action URLs.
    data = subprocess.run(['curl', '-sS', '--max-time', '12', '--max-filesize', '4000000',
                           '-A', 'DecocereusSEO/1.0', '-w', '\n%{http_code}', url],
                          capture_output=True, check=True).stdout
    body, code = data.rsplit(b'\n', 1)
    return int(code), body.decode(errors='replace')


class Page(HTMLParser):
    def __init__(self, url):
        super().__init__()
        self.url = url
        self.title = self.description = self.canonical = ''
        self.ignore = self.in_title = self.noindex = False
        self.links = {}
        self.area = 'body'
        self.anchor = None

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag in ('script', 'style', 'svg'):
            self.ignore = True
        if tag == 'title' and not self.ignore:
            self.in_title = True
        if tag in ('header','footer','nav','main'):
            self.area = tag
        if tag == 'meta':
            name, value = attrs.get('name'), attrs.get('content') or ''
            if name == 'description':
                self.description = value
            if name == 'robots':
                self.noindex = 'noindex' in value.lower()
        if tag == 'link' and attrs.get('rel') == 'canonical':
            self.canonical = urljoin(self.url, attrs.get('href') or '')
        if tag == 'a' and attrs.get('href'):
            target = urlsplit(urljoin(self.url, attrs['href']))
            if target.scheme == 'https' and target.netloc == urlsplit(self.url).netloc:
                self.anchor = target.path or '/'
                area = 'directory' if 'tile' in (attrs.get('class') or '').split() else self.area
                self.links[self.anchor] = [area, attrs.get('aria-label') or '']

    def handle_data(self, text):
        if self.ignore:
            return
        if self.in_title:
            self.title += text
        if self.anchor:
            self.links[self.anchor][1] += text

    def handle_endtag(self, tag):
        if tag in ('script','style','svg'):
            self.ignore = False
        if tag == 'title':
            self.in_title = False
        if tag == 'a':
            self.anchor = None
        if tag == self.area:
            self.area = 'body'


# Candidate groups require shared intent before ranking by semantic similarity.
TOPICS = {
    "Keyboard navigation": ["vim-mode","vi3code"],
    "Reading long replies": ["focus","sorted-reply","pinned-messages"],
    "Managing projects": ["sidebar-profiles","project-shortcuts","t3-ui","g3code"],
    "Monitoring agents": ["dot-moon","agent-map","project-shortcuts","g3code"],
    "Installing frontends": ["docs","cli","updates","registries","compare"],
    "Frontend setup options": ["compare","blood-code"],
    "Publishing frontends": ["submit","publishing","schemas","registries"],
}


def tier(host, path):
    if path == '/privacy':
        return 0
    if host == 't3extensions.com':
        if path in ('/', '/submit'):
            return 1
        if path.startswith('/docs/'):
            return 3
        return 2
    return 1 if path == '/' else 2


def crawl(host):
    base = 'https://' + host
    robot = RobotFileParser()
    status, body = fetch(base + '/robots.txt')
    robot.parse(body.splitlines() if status == 200 else [])
    mapped = set()
    pending = set(robot.site_maps() or [base + '/sitemap.xml'])
    seen = set()
    while pending and len(seen) < 12:
        url = pending.pop()
        if url in seen or not url.startswith(base + '/') or not robot.can_fetch('*', url):
            continue
        seen.add(url)
        status, xml = fetch(url)
        if status != 200:
            continue
        root = ET.fromstring(xml)
        for loc in root.findall('.//{*}loc'):
            target = loc.text or ''
            if target.startswith(base + '/'):
                if root.tag.endswith('sitemapindex'):
                    pending.add(target)
                else:
                    mapped.add(urlsplit(target).path or '/')
            elif target == base:
                mapped.add('/')
    paths = mapped | {'/'}
    pages = {}
    while paths and len(pages) < 150:
        path = min(paths)
        paths.remove(path)
        if path in pages or not re.fullmatch(r'/[a-zA-Z0-9_./~-]*',path):
            continue
        if host == 'agents.decocereus.com' and path != '/':
            continue
        if not robot.can_fetch('*',base + path) or re.search(r'\.[a-z0-9]+$',path):
            continue
        code, html = fetch(base + path)
        page = Page(base + path)
        if code == 200 and '<html' in html.lower():
            page.feed(html)
        links = {k:[area,' '.join(label.split())[:90]] for k,(area,label) in page.links.items()
                 if k != path and not k.startswith(('/api/','/_'))}
        topics = [k for k, slugs in TOPICS.items() if path.split('/')[-1] in slugs] if host == 't3extensions.com' else []
        pages[path] = dict(topics=topics, path=path, title=page.title.strip(), code=code, mapped=path in mapped,
                           canonical=page.canonical, description=page.description[:240],
                           tier=0 if page.noindex or code != 200 or not page.title else tier(host,path),
                           noindex=page.noindex, links=links)
        if host in ('t3extensions.com','bloodcode.dev'):
            paths.update(k for k in links if k not in pages)
    rows = list(pages.values())
    docs = [(p['description'] or p['title']).strip() for p in rows]
    scores = json.loads(subprocess.check_output(['swift', str(HERE/'embed.swift')],
                                                input=json.dumps(docs).encode()))
    for page, values in zip(rows,scores):
        page['similarity'] = {p['path']:score for p,score in zip(rows,values)
                              if p['tier'] and p != page}
        page['links'] = {k:v for k,v in page['links'].items() if k in pages}
    return dict(host=host, name=SITES[host], pages=rows, sitemapSize=len(mapped))


if __name__ == '__main__':
    with concurrent.futures.ThreadPoolExecutor(3) as pool:
        sites = list(pool.map(crawl, SITES))
    report = dict(at=datetime.datetime.now(datetime.timezone.utc).isoformat(),sites=sites)
    (HERE.parent/'src/app/seo/audit.json').write_text(json.dumps(report,indent=2)+'\n')
