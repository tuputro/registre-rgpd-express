"""python3 tools/og.py : rend og.png (1200 x 630) avec la police, le classeur et la couverture du site"""
import pathlib, re, threading, functools, http.server
from playwright.sync_api import sync_playwright
racine = pathlib.Path(__file__).resolve().parent.parent
html = (racine / 'index.html').read_text(encoding='utf8')
dessin = re.search(r'data-scene[^>]*>(<svg[\s\S]*?</svg>)', html).group(1)
marque = re.search(r'<footer[\s\S]*?(<svg[\s\S]*?</svg>)', html).group(1)
titre = re.sub(r'<(?!br)[^>]+>', '', re.search(r'<h1[^>]*>([\s\S]*?)</h1>', html).group(1))
page = f'''<!doctype html><meta charset="utf-8"><link rel="stylesheet" href="assets/fonts/fonts.css"><link rel="stylesheet" href="kit/kit.css"><link rel="stylesheet" href="css/site.css">
<style>html,body{{margin:0;overflow:hidden}}.og{{position:relative;width:1200px;height:630px;overflow:hidden;background:var(--cobalt);color:#fff}}
.og .logo{{position:absolute;left:64px;top:52px;gap:18px;color:#fff;font-size:29px;line-height:1.02}}.og .logo .marque{{width:58px;height:58px}}
.og h1{{position:absolute;left:62px;top:186px;width:620px;font-size:56px;line-height:1.06}}.og p{{position:absolute;left:64px;top:412px;width:520px;margin:0;color:#e4ecff;font-size:29px;line-height:1.32}}
.og .sc{{position:absolute;right:-14px;top:-40px;width:600px}}.og .sc svg{{width:100%;overflow:visible}}.og .co{{position:absolute;left:654px;top:300px;width:210px;transform:rotate(-3.5deg);box-shadow:0 0 0 2px var(--nuit),12px 12px 0 rgb(10 25 87/.55)}}</style>
<div class="og"><span class="logo">{marque}<span>Registre RGPD<br>Express</span></span><h1>{titre}</h1><p>Registre, politique, mentions et procédures. Aperçu complet avant paiement.</p><div class="sc">{dessin}</div><img class="co" src="assets/pages/couverture.svg" alt=""></div>'''
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
    def do_GET(self):
        if self.path != '/og': return super().do_GET()
        b = page.encode(); self.send_response(200); self.send_header('content-type', 'text/html; charset=utf-8'); self.send_header('content-length', str(len(b))); self.end_headers(); self.wfile.write(b)
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(H, directory=str(racine))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(); t = b.new_page(viewport=dict(width=1200, height=630)); t.goto(f'http://127.0.0.1:{srv.server_port}/og'); t.evaluate('document.fonts.ready'); t.wait_for_timeout(300); t.screenshot(path=str(racine / 'og.png')); b.close()
print('og.png', (racine / 'og.png').stat().st_size // 1024, 'Ko')
