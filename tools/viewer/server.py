#!/usr/bin/env python3
"""Live public preview server for a delivered verse-card video.

Serves a single whitelisted video plus its poster / QA sheet / caption / credits with HTTP
Range support (so the browser player can seek). Binds 0.0.0.0 for the Arena live preview and
sets no host/origin restrictions and no X-Frame-Options, so it embeds in the preview iframe.
Nothing is uploaded anywhere; this only exposes the local deliverable for human review.
"""
import html
import json
import os
import re
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SLUG = os.environ.get('VIEWER_SLUG', '013_al-baqarah_2-255_ali-jaber')
VIDEO = ROOT / 'outputs' / f'quran-{SLUG}_en_1080x1920_v1.mp4'
META = ROOT / 'metadata' / SLUG
PORT = int(os.environ.get('VIEWER_PORT', '8000'))

FILES = {
    '/video.mp4': (VIDEO, 'video/mp4'),
    '/poster.png': (META / 'poster_v1.png', 'image/png'),
    '/qa.png': (META / 'qa_v1.png', 'image/png'),
    '/caption.txt': (META / 'caption_v1.txt', 'text/plain; charset=utf-8'),
    '/credits.txt': (META / 'credits_v1.txt', 'text/plain; charset=utf-8'),
}


def page() -> bytes:
    post = json.loads((META / 'post_v1.json').read_text())
    caption = html.escape((META / 'caption_v1.txt').read_text())
    credits = html.escape((META / 'credits_v1.txt').read_text())
    qa = json.loads((META / 'qa_v1.json').read_text())
    a = qa['audio']
    title = html.escape(post['title'])
    dur = post['duration_s']
    return f"""<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<style>
 :root{{--bg:#0a0e1a;--panel:#10162c;--ivory:#f3ead8;--gold:#e8c877;--dim:#9aa7cf;--brass:#c9a24a}}
 *{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--ivory);
   font-family:Georgia,'Times New Roman',serif;line-height:1.5}}
 .wrap{{max-width:1060px;margin:0 auto;padding:28px 20px 60px}}
 header{{display:flex;justify-content:space-between;align-items:baseline;gap:16px;flex-wrap:wrap;
   border-bottom:1px solid #2a3352;padding-bottom:14px;margin-bottom:22px}}
 h1{{font-size:26px;margin:0;font-weight:600}} .sub{{color:var(--dim);letter-spacing:3px;font-size:13px}}
 .grid{{display:grid;grid-template-columns:minmax(300px,430px) 1fr;gap:26px}}
 @media(max-width:820px){{.grid{{grid-template-columns:1fr}}}}
 video{{width:100%;border-radius:14px;background:#000;box-shadow:0 24px 60px #000a;display:block}}
 .panel{{background:var(--panel);border:1px solid #232c4d;border-radius:14px;padding:18px 20px;margin-bottom:18px}}
 .panel h2{{margin:0 0 10px;font-size:15px;letter-spacing:3px;color:var(--gold);font-weight:600}}
 pre{{white-space:pre-wrap;font-family:inherit;font-size:15px;margin:0;color:var(--ivory)}}
 .stats{{display:flex;flex-wrap:wrap;gap:10px}}
 .stat{{background:#0a0e1a;border:1px solid #232c4d;border-radius:10px;padding:8px 12px;font-size:13px;color:var(--dim)}}
 .stat b{{color:var(--ivory);display:block;font-size:15px}}
 a{{color:var(--gold)}} .note{{color:var(--dim);font-size:13px;margin-top:14px}}
 img.qa{{width:100%;border-radius:12px;border:1px solid #232c4d}}
</style></head><body><div class="wrap">
<header><div><div class="sub">QUR’AN / 002 &nbsp;·&nbsp; SLOT 013 &nbsp;·&nbsp; REVIEW</div>
<h1>{title}</h1></div><div class="sub">{dur}s · 1080×1920 · 30fps</div></header>
<div class="grid">
 <div><video controls playsinline preload="metadata" poster="/poster.png" src="/video.mp4"></video>
   <div class="note">Tap play. The player supports seeking. This is a local review preview —
   nothing has been posted to any platform.</div></div>
 <div>
  <div class="panel"><h2>MASTER</h2><div class="stats">
    <div class="stat"><b>{a['lufs']} LUFS</b>integrated</div>
    <div class="stat"><b>{a['peak_dbtp']} dBTP</b>true peak</div>
    <div class="stat"><b>{a['lra']} LU</b>LRA</div>
    <div class="stat"><b>{qa['canonical_beats']}</b>waqf beats</div>
    <div class="stat"><b>{qa['min_caption_side_clearance_px']}px</b>side clearance</div>
    <div class="stat"><b>AAC copy</b>bit-exact master</div>
  </div></div>
  <div class="panel"><h2>CAPTION</h2><pre>{caption}</pre></div>
  <div class="panel"><h2>CREDITS</h2><pre>{credits}</pre></div>
  <div class="panel"><h2>REVIEW SHEET</h2><img class="qa" src="/qa.png" alt="QA contact sheet"></div>
 </div>
</div></div></body></html>""".encode('utf-8')


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, body, ctype, extra=None):
        self.send_response(code)
        self.send_header('Content-Type', ctype)
        self.send_header('Content-Length', str(len(body)))
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Cache-Control', 'no-store')
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        if self.command != 'HEAD':
            self.wfile.write(body)

    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        path = self.path.split('?')[0]
        if path in ('/', '/index.html'):
            self._send(200, page(), 'text/html; charset=utf-8')
            return
        if path not in FILES:
            self._send(404, b'not found', 'text/plain')
            return
        fp, ctype = FILES[path]
        if not fp.exists():
            self._send(404, b'missing', 'text/plain')
            return
        size = fp.stat().st_size
        rng = self.headers.get('Range')
        if rng:
            m = re.match(r'bytes=(\d*)-(\d*)', rng)
            start = int(m.group(1)) if m and m.group(1) else 0
            end = int(m.group(2)) if m and m.group(2) else size - 1
            end = min(end, size - 1)
            if start > end:
                self._send(416, b'', ctype, {'Content-Range': f'bytes */{size}'})
                return
            with fp.open('rb') as f:
                f.seek(start)
                data = f.read(end - start + 1)
            self.send_response(206)
            self.send_header('Content-Type', ctype)
            self.send_header('Content-Length', str(len(data)))
            self.send_header('Content-Range', f'bytes {start}-{end}/{size}')
            self.send_header('Accept-Ranges', 'bytes')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            if self.command != 'HEAD':
                self.wfile.write(data)
            return
        with fp.open('rb') as f:
            data = f.read()
        self._send(200, data, ctype, {'Accept-Ranges': 'bytes'})

    def log_message(self, *a):
        pass


if __name__ == '__main__':
    print(f'Serving {VIDEO.name} on 0.0.0.0:{PORT}', flush=True)
    ThreadingHTTPServer(('0.0.0.0', PORT), Handler).serve_forever()
