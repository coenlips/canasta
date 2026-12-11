#!/usr/bin/env python3
"""Zet een Content-Security-Policy in index.html (wordt gedraaid bij het publiceren).

De browser voert dan alleen scripts uit die van de eigen site komen of precies het inline script van de app zijn
(herkend aan de sha256-vingerafdruk). De app praat met geen enkele andere site.

Gebruik: python3 tools/csp.py _site/index.html
"""
import base64, hashlib, pathlib, re, sys

for name in sys.argv[1:]:
    p = pathlib.Path(name)
    html = p.read_text(encoding='utf-8')
    if 'Content-Security-Policy' in html:
        sys.exit(f'{p}: heeft al een CSP')
    hashes = ["'sha256-" + base64.b64encode(hashlib.sha256(b.encode('utf-8')).digest()).decode() + "'"
              for b in re.findall(r'<script>(.*?)</script>', html, flags=re.S)]
    csp = '; '.join([
        "default-src 'self'",
        "script-src 'self' " + ' '.join(hashes),
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data:",
        "connect-src 'self'",
        "worker-src 'self'",
        "manifest-src 'self'",
        "object-src 'none'",
        "base-uri 'self'",
        "form-action 'self'",
    ])
    new = html.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n  <meta http-equiv="Content-Security-Policy" content="' + csp + '">', 1)
    if new == html:
        sys.exit(f'{p}: <meta charset="utf-8"> niet gevonden')
    p.write_text(new, encoding='utf-8')
    print(f'{p}: CSP met {len(hashes)} inline script(s)')
