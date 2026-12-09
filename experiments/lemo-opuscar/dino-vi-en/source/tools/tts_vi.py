"""Vietnamese narration with edge-tts (Microsoft neural voice vi-VN-HoaiMyNeural) through core/tts/tts_zh.py.
edge-tts trusts only certifi's CA list; behind a TLS-inspecting proxy (as in a Claude Code cloud session) the proxy's CA
bundle is added when it exists. Run from the library root: .venv/bin/python films/apple-vocab/tools/tts_vi.py
"""
import os, sys, runpy
import edge_tts.network as n
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
for ca in (os.environ.get('SSL_CERT_FILE'), '/root/.ccr/ca-bundle.crt'):
    if ca and os.path.exists(ca): n.SSL_CTX.load_verify_locations(ca)
sys.argv = ['tts_zh.py', os.path.join(HERE, 'voice/vi/lines.json'), os.path.join(HERE, 'voice/vi'), '--voice', 'vi-VN-HoaiMyNeural', '--rate=-8%']
runpy.run_path(os.path.join(os.environ.get('LIB', '.'), 'core/tts/tts_zh.py'), run_name='__main__')
