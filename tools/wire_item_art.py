#!/usr/bin/env python3
"""Wire the item-art module into the page and the service worker.

Idempotent: safe to run on every asset build.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
MAIN_TAG = '<script type="module" src="src/main.js"></script>'
ART_TAG = '<script type="module" src="src/item-art.js"></script>'


def wire_index():
    path = ROOT / 'index.html'
    html = path.read_text(encoding='utf-8')
    if 'src/item-art.js' in html:
        return 'index.html already wired'
    if html.count(MAIN_TAG) != 1:
        raise SystemExit('index.html: could not find the main.js module tag')
    path.write_text(html.replace(MAIN_TAG, MAIN_TAG + '\n' + ART_TAG), encoding='utf-8')
    return 'index.html wired'


def wire_service_worker():
    path = ROOT / 'sw.js'
    src = path.read_text(encoding='utf-8')
    before = src
    src = src.replace("const CACHE = 'eclipse-v14';", "const CACHE = 'eclipse-v17';")
    if "'./src/item-art.js'" not in src:
        anchor = "'./src/hero-anim.js',"
        if src.count(anchor) != 1:
            raise SystemExit('sw.js: could not find the script list anchor')
        src = src.replace(anchor, anchor + "'./src/item-art.js',")
    if src != before:
        path.write_text(src, encoding='utf-8')
        return 'sw.js wired'
    return 'sw.js already wired'


if __name__ == '__main__':
    print(wire_index())
    print(wire_service_worker())
