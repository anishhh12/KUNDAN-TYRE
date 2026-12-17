#!/usr/bin/env python3
"""Lists every picture in images/gallery/ into images/gallery/gallery.json so the Gallery page shows all of them.
Run it after adding photos:   python3 make-gallery.py
On Cloudflare Pages set the build command to:   python3 make-gallery.py   (then it runs by itself on every deploy)."""
import json, os, re
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'images', 'gallery')
os.makedirs(d, exist_ok=True)
ok = re.compile(r'^[\w .()\-]+\.(jpe?g|png|webp|avif|gif)$', re.I)
nat = lambda s: [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', s)]
files = sorted((f for f in os.listdir(d) if ok.match(f)), key=nat)
skipped = [f for f in os.listdir(d) if f not in files and f not in ('gallery.json', '.gitkeep')]
json.dump(files, open(os.path.join(d, 'gallery.json'), 'w'), indent=0)
print(f'{len(files)} photos listed in images/gallery/gallery.json')
if skipped: print('Skipped (unsupported name or type; use letters, digits, spaces, . _ - only):', ', '.join(skipped))
