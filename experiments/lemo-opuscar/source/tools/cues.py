"""Narration timing -> subtitle cues (voice/cues.json, read by the page and mix.py) and subtitles_en.srt.

Each line starts at START[id] (film seconds, placed on the picture's beats). Long lines are split into two cues at a
word (word timestamps from asr_check's words.json). Every cue: one English line, held at least 1.8 s and at least its
spoken part + 0.6 s.
"""
import json, os
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
V = os.path.join(HERE, 'voice')
START = {'v01': 1.20, 'v02': 4.40, 'v03': 11.00, 'v04': 18.20, 'v05': 22.90, 'v06': 27.60, 'v07': 33.40, 'v08': 39.80}
EN = {'v02': ["Let's draw one and find out.", 'A round shape, a little stem, and a leaf.'],
      'v03': ['Apples start out green.', 'In the sun, they turn yellow, then red.'],
      'v06': ['An apple is about ¼ air.', "That's why it floats!"]}
SPLIT = {'v02': 'a', 'v03': 'in', 'v06': "that's"}
lines = json.load(open(os.path.join(V, 'lines.json')))
dur = json.load(open(os.path.join(V, 'dur.json')))
words = json.load(open(os.path.join(V, 'words.json')))
cues = []
for L in lines:
    i, t, d = L['id'], START[L['id']], dur[L['id']]
    if i in SPLIT:
        w = next(x for x in words[i] if x[0].strip('.,!').lower() == SPLIT[i] and x[1] > 0.8)
        s = w[1]
        b = t + s + 0.2
        cues.append({'id': i + 'a', 't0': t - 0.45, 't1': b, 'en': EN[i][0], 'spoken': s})
        cues.append({'id': i + 'b', 't0': b, 't1': t + d + 0.85, 'en': EN[i][1], 'spoken': d - s})
    else:
        cues.append({'id': i, 't0': t - 0.3, 't1': t + d + 0.7, 'en': L['text'], 'spoken': d})
cues.sort(key=lambda c: c['t0'])
for a, b in zip(cues, cues[1:]):
    if a['t1'] > b['t0'] - 0.05: a['t1'] = b['t0'] - 0.05
bad = [c for c in cues if c['t1'] - c['t0'] < max(1.8, c['spoken'] + 0.6) - 1e-6]
for c in cues:
    print(f"{c['id']:5} {c['t0']:6.2f}-{c['t1']:6.2f}  {c['t1'] - c['t0']:.2f}s (spoken {c['spoken']:.2f})  {c['en']}")
if bad: print('TOO SHORT:', [c['id'] for c in bad])
json.dump({'start': START, 'dur': dur, 'cues': cues}, open(os.path.join(V, 'cues.json'), 'w'), ensure_ascii=False, indent=1)
fmt = lambda s: f"{int(s // 3600):02d}:{int(s % 3600 // 60):02d}:{int(s % 60):02d},{int(round(s % 1 * 1000)) % 1000:03d}"
with open(os.path.join(HERE, 'subtitles_en.srt'), 'w', encoding='utf-8') as f:
    for n, c in enumerate(cues, 1):
        f.write(f"{n}\n{fmt(c['t0'])} --> {fmt(c['t1'])}\n{c['en']}\n\n")
print('cues', len(cues))
