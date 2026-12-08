"""Builds index.html from the Tablet Sketch engine (copied from styles/ipad-sketch/demo/index.html, sections kept as-is)
plus this film's page.js (the page, its camera) and an English-only subtitle chip."""
import os, re
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '..', '..'))
src = open(os.path.join(LIB, 'styles/ipad-sketch/demo/index.html'), encoding='utf-8').read().split('\n')
find = lambda s: next(i for i, l in enumerate(src) if l.startswith(s))
a, b = find('// ---------- the page'), find('// ---------- camera')
c, d = find('// ---------- subtitles'), find('// ---------- composite')
page = open(os.path.join(HERE, 'page.js'), encoding='utf-8').read()
subs = r'''// ---------- subtitles: a paper chip (English, one line), wiped in like a colour block ----------
const SUB_RIGHT = { v03a: 1, v03b: 1 };
function drawSubs(t) {
  if (!VOC) return;
  const q = VOC.cues.find(c => t >= c.t0 && t < c.t1); if (!q) return;
  const fin = clamp((t - q.t0) / 0.2), fout = clamp((q.t1 - t) / 0.18);
  ctx.save();
  ctx.font = '44px CM'; const we = ctx.measureText(q.en).width;
  const w = we + 64, h = 78, x = SUB_RIGHT[q.id] ? W - 96 - w : 96, y = H - 60 - h;
  ctx.globalAlpha = fout;
  ctx.beginPath(); ctx.rect(x - 20, y - 20, (w + 40) * eo(fin), h + 40); ctx.clip();
  ctx.fillStyle = '#e4d6bd'; ctx.globalAlpha = fout * 0.75; ctx.beginPath(); ctx.roundRect(x + 9, y + 8, w, h, 10); ctx.fill();
  ctx.fillStyle = '#fbf7ee'; ctx.globalAlpha = fout * 0.95; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.globalAlpha = fout * clamp((t - q.t0 - 0.08) / 0.18); ctx.fillStyle = '#43362e'; ctx.font = '44px CM'; ctx.textBaseline = 'alphabetic'; ctx.fillText(q.en, x + 32, y + 53);
  ctx.restore();
}
'''
out = src[:a] + page.split('\n') + src[b:c] + subs.split('\n') + src[d:]
html = '\n'.join(out)
rep = [
    ('<title>From Cherry to Cup</title>', '<title>Apple Secrets</title>'),
    ("@font-face{font-family:ZH;src:url(fonts/LongCang-subset.ttf);font-display:block}\n", ''),
    ("@font-face{font-family:WK;src:url(fonts/LXGWWenKai-subset.ttf);font-display:block}\n", ''),
    ('// Tablet Sketch Explainer · demo film «From Cherry to Cup» (51 s), one timeline.', '// «Apple Secrets» (44 s), a Tablet Sketch Explainer film: one timeline. Engine adapted from the style\'s demo.'),
    ('const W = 1920, H = 1080, FPS = 24, FULL = 51;', 'const W = 1920, H = 1080, FPS = 24, FULL = 44;'),
    ("[['CB', 'Ag'], ['CM', 'Ag'], ['ZH', '一杯'], ['WK', '这是']]", "[['CB', 'Ag'], ['CM', 'Ag']]"),
    # the one-word 'cut' label echoes the narration and leaves frame on the camera turn: a label passed by
    ("out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3] }); });",
     "out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3], pass: e.T.s === 'cut' }); });"),
]
for o, n in rep:
    assert o in html, o
    html = html.replace(o, n)
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(html)
print('index.html', len(html))
