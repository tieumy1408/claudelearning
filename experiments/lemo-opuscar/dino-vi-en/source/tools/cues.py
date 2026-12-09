"""The film's one timeline: places every voice clip, maps the drawing times, schedules the vocabulary review.

- Main part: Vietnamese narration (voice/vi/nXX, edge-tts HoaiMy) with each English key word spoken right after it
  (voice/en/eXX, Kokoro af_heart). Clip start times are in MAIN below (film seconds).
- TMAP is the identity here (the page was drawn for this timeline); kept so page.js and mix.py match apple-vocab's,
  piecewise linear. page.js and mix.py read it from voice/cues.json.
- Review: each word gets a camera move, then English → Vietnamese → English again (a pause for the child to repeat).
Writes voice/cues.json (clips, cues, tmap, review) and subtitles_vi-en.srt.
"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voice')
dur = {**json.load(open(os.path.join(V, 'vi', 'dur.json'))), **json.load(open(os.path.join(V, 'en', 'dur.json')))}
text = {L['id']: L['text'] for d in ('vi', 'en') for L in json.load(open(os.path.join(V, d, 'lines.json')))}
VI = {'e02': 'quả trứng', 'e03': 'khủng long', 'e04': 'cái cổ', 'e05': 'cái đuôi', 'e06': 'núi lửa', 'e07': 'dấu chân',
      'e08': 'khúc xương'}
MAIN = {'e01': 0.8, 'n01': 3.35, 'n02': 7.0, 'e02': 9.4, 'n03': 10.6, 'n04': 14.2, 'e03': 16.6, 'n05': 18.2, 'e04': 22.1,
        'n06': 23.4, 'e05': 26.6, 'n07': 28.2, 'e06': 30.5, 'n08': 32.2, 'e07': 36.1, 'n09': 37.6, 'e08': 41.3,
        'n10': 42.5, 'e09': 44.55}
TMAP = [(0, 0), (1, 1)]          # the page's times are this film's times
REV0 = 47.4                      # the review begins
clips = [{'id': k, 'file': ('vi/' if k[0] in 'nm' else 'en/') + k + '.wav', 't': t} for k, t in MAIN.items()]

# ---- review ----
t = REV0
clips.append({'id': 'n11', 'file': 'vi/n11.wav', 't': t}); t += dur['n11'] + 0.5
review = []
for k in ['e02', 'e03', 'e04', 'e05', 'e06', 'e07', 'e08']:
    m = 'm' + k[1:]
    cam = t; move = 0.8          # the colours share one view: a small pan
    en = cam + move; vi = en + dur[k] + 0.35; en2 = vi + dur[m] + 0.45; end = en2 + dur[k] + 0.75
    clips += [{'id': k + 'r', 'file': 'en/' + k + '.wav', 't': en}, {'id': m, 'file': 'vi/' + m + '.wav', 't': vi},
              {'id': k + 'r2', 'file': 'en/' + k + '.wav', 't': en2}]
    review.append({'id': k, 'en': text[k].strip('.!'), 'vi': VI[k], 'cam': round(cam, 3), 'move': move, 'en_t': round(en, 3),
                   'vi_t': round(vi, 3), 'en2_t': round(en2, 3), 'end': round(end, 3)})
    t = end
clips.append({'id': 'n12', 'file': 'vi/n12.wav', 't': t + 0.3})
FULL = round(t + 0.3 + dur['n12'] + 3.2, 2)

# ---- subtitle cues: two rows. top = the line being spoken; word = the latest key word "Egg = quả trứng",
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
    if c['row'] == 'word': c['t1'] = min(c['t1'], REV0 - 0.4)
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
