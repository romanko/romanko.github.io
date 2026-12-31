"""Export the localized link previews using the same artwork as the home page."""
from pathlib import Path
from playwright.sync_api import sync_playwright
from html import escape
root=Path(__file__).resolve().parents[1]
out=root/'images/share'
out.mkdir(exist_ok=True)
with sync_playwright() as w:
 b=w.chromium.launch(channel='chrome')
 p=b.new_page(viewport={'width':1200,'height':630})
 for lang in ['uk','en','ru']:
  p.goto((root/lang/'index.html').as_uri())
  author,team,tagline=[escape(p.locator(s).inner_text()) for s in ('header span','.identity h2','.identity p')]
  p.set_content(f'''<!doctype html><html lang="{lang}"><meta charset="utf-8"><base href="{root.as_uri()}/">
  <style>*{{box-sizing:border-box}}body{{margin:0;background:#01050a;color:#e1e7ed;font-family:system-ui;overflow:hidden}}
  body:before{{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#010409e6,#030810ab 38%,#0001 72%),url(images/millennium/sky-wide.webp) center 14%/cover;opacity:.88}}
  .map{{position:absolute;width:575px;right:40px;top:10px}}
  main{{position:absolute;left:74px;top:62px;width:524px}}
  header{{display:flex;align-items:center;gap:15px;font-size:26px;font-weight:550}}header img{{width:66px}}
  h1{{margin:46px 0 0 -8px;font-size:175px;letter-spacing:-.075em;line-height:1;font-weight:790;color:#b6b9bf}}
  h2{{font-size:44px;letter-spacing:-.04em;margin:12px 0;line-height:1.18}}
  p{{font-size:28px;line-height:1.32;text-wrap:balance;color:#c0c7d1;margin:24px 0;width:475px}}
  footer{{position:absolute;bottom:21px;left:74px;right:60px;display:flex;align-items:center;justify-content:space-between;color:#adb7c3;font-size:14px}}b{{font-size:20px;color:#9cd9ff}}</style>
  <img class="map" src="emblems/01-interactive.svg"><main><header><img src="emblems/03-orbits.svg">{author}</header>
  <h1>TEIS</h1><h2>{team}</h2><p>{tagline}</p></main>
  <footer><b>romanko.github.io</b>Milky Way adapted from NASA/JPL-Caltech/ESO/R. Hurt · CC BY 4.0　 /　 Millennium Simulation · Springel et al. (2005)</footer>''')
  p.evaluate("Promise.all([...document.images].map(i=>i.decode()))")
  p.screenshot(path=str(out/f'teis-{lang}.jpg'),quality=94)
