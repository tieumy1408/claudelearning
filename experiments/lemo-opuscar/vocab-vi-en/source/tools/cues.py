"""The film's one timeline: places every voice clip, maps the drawing times, schedules the vocabulary review.

- Main part: Vietnamese narration (voice/vi/nXX, edge-tts HoaiMy) with each English key word spoken right after it
  (voice/en/eXX, Kokoro af_heart). Clip start times are in MAIN below (film seconds).
- The page's drawing times were written for the 44 s English cut; TMAP maps those times (old) to this film (new),
  piecewise linear. page.js and mix.py read it from voice/cues.json.
- Review: each word gets a camera move, then English → Vietnamese → English again (a pause for the child to repeat).
Writes voice/cues.json (clips, cues, tmap, review) and subtitles_vi-en.srt.
"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voice')
dur = {**json.load(open(os.path.join(V, 'vi', 'dur.json'))), **json.load(open(os.path.join(V, 'en', 'dur.json')))}
text = {L['id']: L['text'] for d in ('vi', 'en') for L in json.load(open(os.path.join(V, d, 'lines.json')))}
VI = {'e02': 'quả táo', 'e03': 'chiếc lá', 'e04': 'màu xanh lá', 'e05': 'màu vàng', 'e06': 'màu đỏ', 'e07': 'ngôi sao',
      'e08': 'nước', 'e09': 'hạt', 'e10': 'cái cây'}
MAIN = {'e01': 0.8, 'n01': 3.2, 'n02': 5.85, 'e02': 7.9, 'n03': 8.9, 'e03': 12.0, 'n04': 13.1, 'e04': 15.95,
        'n05': 17.0, 'e05': 19.55, 'n06': 20.5, 'e06': 21.8, 'n07': 23.6, 'n08': 28.3, 'e07': 32.5,
        'n09': 34.2, 'e08': 38.2, 'n10': 40.3, 'e09': 41.85, 'n11': 43.0, 'e10': 46.2, 'e11': 48.6, 'n12': 50.6}
# old (44 s cut) → new; between anchors linear; past the last one, the same offset
TMAP = [(0, 0), (3.4, 4.6), (4.45, 5.6), (5.25, 6.2), (6.8, 7.8), (7.4, 9.6), (9.4, 11.9), (10.65, 14.4), (13.2, 16.8),
        (14.0, 18.6), (15.08, 20.3), (15.65, 21.45), (16.2, 22.35), (16.65, 22.9), (17.7, 23.9), (19.0, 24.4),
        (19.85, 25.4), (20.6, 26.15), (21.4, 26.95), (22.6, 28.1), (24.95, 31.0), (25.8, 32.2), (26.55, 33.0),
        (26.95, 33.5), (27.55, 34.1), (30.1, 36.3), (31.05, 37.25), (31.9, 38.1), (32.7, 39.2), (33.75, 40.2),
        (33.9, 40.4), (34.34, 41.4), (34.5, 42.6), (34.9, 43.0), (36.3, 44.5), (37.8, 46.0), (38.0, 47.0),
        (39.3, 48.3), (41.5, 50.45), (44.0, 52.0)]
clips = [{'id': k, 'file': ('vi/' if k[0] in 'nm' else 'en/') + k + '.wav', 't': t} for k, t in MAIN.items()]

# ---- review ----
t = 52.9
clips.append({'id': 'n13', 'file': 'vi/n13.wav', 't': t}); t += dur['n13'] + 0.5
review = []
for k in ['e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08', 'e09', 'e10']:
    m = 'm' + k[1:]
    cam = t; move = 0.45 if k in ('e05', 'e06') else 0.8          # the colours share one view: a small pan
    en = cam + move; vi = en + dur[k] + 0.35; en2 = vi + dur[m] + 0.45; end = en2 + dur[k] + 0.75
    clips += [{'id': k + 'r', 'file': 'en/' + k + '.wav', 't': en}, {'id': m, 'file': 'vi/' + m + '.wav', 't': vi},
              {'id': k + 'r2', 'file': 'en/' + k + '.wav', 't': en2}]
    review.append({'id': k, 'en': text[k].strip('.!'), 'vi': VI[k], 'cam': round(cam, 3), 'move': move, 'en_t': round(en, 3),
                   'vi_t': round(vi, 3), 'en2_t': round(en2, 3), 'end': round(end, 3)})
    t = end
clips.append({'id': 'n14', 'file': 'vi/n14.wav', 't': t + 0.3})
FULL = round(t + 0.3 + dur['n14'] + 3.2, 2)

# ---- subtitle cues: two rows. top = the line being spoken; word = the latest key word "Apple = quả táo",
#      held until the next key word (at most 7 s). The review has one big chip per word on the top row.
cues = []
for c in clips:
    k = c['id']
    if k.endswith('r2') or k.startswith('m'): continue
    if k.endswith('r'):
        r = next(x for x in review if x['id'] == k[:-1])
        cues.append({'id': k, 'row': 'top', 't0': r['en_t'] - 0.15, 't1': r['end'] - 0.2, 'en': f"{r['en']} = {r['vi']}", 'spoken': r['end'] - r['en_t'] - 0.75})
    elif k in VI:
        cues.append({'id': k, 'row': 'word', 't0': c['t'] - 0.1, 't1': c['t'] + 7, 'en': f"{text[k].strip('.!')} = {VI[k]}", 'spoken': dur[k]})
    else:
        cues.append({'id': k, 'row': 'top', 't0': c['t'] - 0.25, 't1': c['t'] + dur[k] + 0.7, 'en': text[k], 'spoken': dur[k]})
for row in ('top', 'word'):
    R = sorted([c for c in cues if c['row'] == row], key=lambda c: c['t0'])
    for a, b in zip(R, R[1:]):
        if a['t1'] > b['t0'] - 0.05: a['t1'] = b['t0'] - 0.05
for c in cues:                       # key words leave before the review begins
    if c['row'] == 'word': c['t1'] = min(c['t1'], 52.5)
cues.sort(key=lambda c: c['t0'])
bad = [c for c in cues if c['t1'] - c['t0'] < max(1.5, c['spoken'] + 0.6) - 1e-6]
for c in cues:
    print(f"{c['id']:6} {c['row']:4} {c['t0']:6.2f}-{c['t1']:6.2f}  {c['t1'] - c['t0']:.2f}s  {c['en']}")
if bad: print('TOO SHORT:', [c['id'] for c in bad])
json.dump({'full': FULL, 'clips': clips, 'cues': cues, 'tmap': TMAP, 'review': review, 'dur': dur},
          open(os.path.join(V, 'cues.json'), 'w'), ensure_ascii=False, indent=1)
fmt = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'subtitles_vi-en.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1):
        f.write(f"{n}\n{fmt(c['t0'])} --> {fmt(c['t1'])}\n{c['en']}\n\n")
print('cues', len(cues), 'clips', len(clips), 'full', FULL)
