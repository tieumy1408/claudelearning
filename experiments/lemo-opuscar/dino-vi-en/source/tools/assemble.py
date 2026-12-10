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
subs = r'''// ---------- subtitles: paper chips, wiped in like a colour block ----------
// top row: the line being spoken (Vietnamese, or the English question / title);
// word row (above it): the latest key word, "Egg = quả trứng", English in Caveat, Vietnamese in coral Patrick Hand;
// review: one big flash-card chip per word, bottom right.
function richW(parts) { let w = 0; for (const p of parts) { ctx.font = p.f; w += ctx.measureText(p.s).width; } return w; }
function chip(parts, x, y, h, t0, t1, t, block) {
  const fin = clamp((t - t0) / 0.2), fout = clamp((t1 - t) / 0.18), w = richW(parts) + 64;
  if (x < 0) x = W + x - w;
  ctx.save(); ctx.globalAlpha = fout;
  ctx.beginPath(); ctx.rect(x - 20, y - 20, (w + 40) * eo(fin), h + 40); ctx.clip();
  ctx.fillStyle = block; ctx.globalAlpha = fout * 0.75; ctx.beginPath(); ctx.roundRect(x + 9, y + 8, w, h, 10); ctx.fill();
  ctx.fillStyle = '#fbf7ee'; ctx.globalAlpha = fout * 0.95; ctx.beginPath(); ctx.roundRect(x, y, w, h, 10); ctx.fill();
  ctx.globalAlpha = fout * clamp((t - t0 - 0.08) / 0.18); ctx.textBaseline = 'alphabetic';
  let cx = x + 32; for (const p of parts) { ctx.font = p.f; ctx.fillStyle = p.c; ctx.fillText(p.s, cx, y + h * 0.68); cx += ctx.measureText(p.s).width; }
  ctx.restore();
}
function wordParts(s, en, vi) { const [a, b] = s.split(' = '); return [{ s: a, f: en, c: '#43362e' }, { s: '  =  ', f: vi, c: '#a8998a' }, { s: b, f: vi, c: '#dc6a4c' }]; }
function drawSubs(t) {
  if (!VOC) return;
  for (const q of VOC.cues) {
    if (t < q.t0 || t >= q.t1) continue;
    if (q.row === 'word') chip(wordParts(q.en, '48px CB', '42px PH'), 96, H - 60 - 78 - 22 - 80, 80, q.t0, q.t1, t, '#f1c04f');
    else if (q.id.endsWith('r')) chip(wordParts(q.en, '68px CB', '58px PH'), -96, H - 60 - 104, 104, q.t0, q.t1, t, '#f1c04f');
    else chip([{ s: q.en, f: '42px PH', c: '#43362e' }], 96, H - 60 - 78, 78, q.t0, q.t1, t, '#e4d6bd');
  }
}
'''
out = src[:a] + page.split('\n') + src[b:c] + subs.split('\n') + src[d:]
html = '\n'.join(out)
rep = [
    ('if (fa) { const al = fa * (0.86 + 0.14 * (1 - g * 0.8)); r *= 1 - al + al * fd[j] / 255; gg *= 1 - al + al * fd[j + 1] / 255; bb *= 1 - al + al * fd[j + 2] / 255; }', 'if (fa) { const al = fa * (0.86 + 0.14 * (1 - g * 0.8)); r *= 1 - al + al * fd[j] / 255; gg *= 1 - al + al * fd[j + 1] / 255; bb *= 1 - al + al * fd[j + 2] / 255;\n        const lm = 0.3 * r + 0.55 * gg + 0.15 * bb, sb = 1 + 0.38 * al, lf = 1 + 0.06 * al; r = clamp((lm + (r - lm) * sb) * lf); gg = clamp((lm + (gg - lm) * sb) * lf); bb = clamp((lm + (bb - lm) * sb) * lf); }'),
    ('  buildPage();\n  NIBS', '  buildPage(); EL.sort((a, b) => a.t0 - b.t0);   // the page is written out of order (the sky last); draw in time order\n  NIBS'),
    ('<title>From Cherry to Cup</title>', '<title>Dinosaur Days</title>'),
    ("@font-face{font-family:ZH;src:url(fonts/LongCang-subset.ttf);font-display:block}\n", ''),
    ("@font-face{font-family:WK;src:url(fonts/LXGWWenKai-subset.ttf);font-display:block}\n", ''),
    ('// Tablet Sketch Explainer · demo film «From Cherry to Cup» (51 s), one timeline.', '// «Dinosaur Days», Vietnamese / English vocabulary cut: a Tablet Sketch Explainer film, one timeline (voice/cues.json). Engine adapted from the style\'s demo.'),
    ('const W = 1920, H = 1080, FPS = 24, FULL = 51;', 'const W = 1920, H = 1080, FPS = 24; let FULL = 99;   // set from voice/cues.json'),
    ("const FROM = +(QS.get('from') ?? 0), TO = +(QS.get('to') ?? FULL), CLEAN", "let FROM = +(QS.get('from') ?? 0), TO = +(QS.get('to') ?? FULL), CLEAN"),
    ("  VOC = await (await fetch('voice/cues.json')).json();", "  VOC = await (await fetch('voice/cues.json')).json();\n  FULL = VOC.full; TO = +(QS.get('to') ?? FULL); window.DUR = TO - FROM;"),
    ("function addEl(e) { e.d = Math.max(e.d, 1 / FPS); if (e.ghost) { e.kind = 'none'; delete e.nib; } EL.push(e); return e.t0 + e.d; }",
     "function addEl(e) {   // times are mapped onto this film's timeline (TM in page.js); chained calls keep counting in the old times\n  const o0 = e.t0, o1 = e.t0 + Math.max(e.d, 1 / FPS); e.t0 = TM(o0); e.d = Math.max(TM(o1) - e.t0, 1 / FPS);\n  if (e.ghost) { e.kind = 'none'; delete e.nib; } EL.push(e); return o1; }"),
    ("@font-face{font-family:CM;src:url(fonts/Caveat-Medium.ttf);font-display:block}", "@font-face{font-family:CM;src:url(fonts/Caveat-Medium.ttf);font-display:block}\n@font-face{font-family:PH;src:url(fonts/PatrickHand-Regular.ttf);font-display:block}"),
    ("[['CB', 'Ag'], ['CM', 'Ag'], ['ZH', '一杯'], ['WK', '这是']]", "[['CB', 'Ag'], ['CM', 'Ag'], ['PH', 'Ag khúc xương']]"),
    # one cached ImageData at a time: the demo kept one per frame size, and a long film with many zooms ran out of memory
    ("const img = IMGS[key] || (IMGS[key] = new ImageData(w, h)), o = img.data;",
     "if (!IMGS[key]) { for (const k in IMGS) delete IMGS[k]; IMGS[key] = new ImageData(w, h); }\n  const img = IMGS[key], o = img.data;"),
    # the one-word 'cut' label echoes the narration and leaves frame on the camera turn: a label passed by
    ("out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3] }); });",
     "out.push({ id: 'txt' + i, text: e.T.s, x0: bb[0], y0: bb[1], x1: bb[2], y1: bb[3], pass: e.T.s === 'cut' }); });"),
]
for o, n in rep:
    assert o in html, o
    html = html.replace(o, n)
open(os.path.join(HERE, 'index.html'), 'w', encoding='utf-8').write(html)
print('index.html', len(html))
