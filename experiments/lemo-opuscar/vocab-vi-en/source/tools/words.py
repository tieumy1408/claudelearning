"""English vocabulary clips without Kokoro's leading 'uh'.

Kokoro opens every utterance with a short schwa, so a lone word ("Seed.") is heard as "a seed". Each word is spoken after
a carrier ("Okay. Seed."), and the clip is cut at the pause between the two sentences. Writes voice/en/<id>.wav and
updates voice/en/dur.json. Run from the library root: .venv/bin/python films/apple-vocab/tools/words.py
"""
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '..', '..'))
EN = os.path.join(HERE, 'voice', 'en')
WORDS = {'e02': 'Apple', 'e03': 'Leaf', 'e04': 'Green', 'e05': 'Yellow', 'e06': 'Red', 'e07': 'Star', 'e08': 'Water', 'e09': 'Seed', 'e10': 'Tree'}
tmp = tempfile.mkdtemp()
json.dump([{'id': k, 'text': f'Okay. {w}.', 'voice': 'af_heart', 'speed': 0.75} for k, w in WORDS.items()], open(os.path.join(tmp, 'w.json'), 'w'))
subprocess.run([sys.executable, os.path.join(LIB, 'core/tts/tts.py'), os.path.join(tmp, 'w.json'), tmp], check=True, stdout=subprocess.DEVNULL)
dur = json.load(open(os.path.join(EN, 'dur.json')))
for k in WORDS:
    x, sr = sf.read(os.path.join(tmp, k + '.wav')); h = int(0.01 * sr)
    e = np.array([np.sqrt((x[i:i + h] ** 2).mean()) for i in range(0, len(x) - h, h)])
    q = e < 0.004; best = (0, 0); i = 0
    while i < len(q):                       # the longest quiet run, away from both ends = the pause after "Okay."
        if q[i]:
            j = i
            while j < len(q) and q[j]: j += 1
            if j - i > best[1] - best[0] and i > 5 and j < len(q) - 5: best = (i, j)
            i = j
        else: i += 1
    assert best[1] - best[0] >= 12, f'{k}: no pause found after the carrier'
    y = x[(best[1] - 2) * h:].copy(); f = int(0.005 * sr); y[:f] *= np.linspace(0, 1, f)
    sf.write(os.path.join(EN, k + '.wav'), y, sr); dur[k] = round(len(y) / sr, 3)
json.dump(dur, open(os.path.join(EN, 'dur.json'), 'w'), indent=1)
print('words', {k: dur[k] for k in WORDS})
