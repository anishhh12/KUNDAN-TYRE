#!/usr/bin/env python3
"""Lists the pictures in images/gallery/tyre/ and images/gallery/car/ into images/gallery/gallery.json.
The Gallery page reads that file, mixes the two folders in a balanced random order and reshuffles on every page load.
Also lists images/home/ into images/home/home.json: those (first 4, in name order) are the permanent home page pictures.
Run it after adding photos:   python3 make-gallery.py
On Cloudflare Pages set the build command to:   python3 make-gallery.py   (then it runs by itself on every deploy)."""
import json, os, re
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'images', 'gallery')
ok = re.compile(r'^[\w .()\-]+\.(jpe?g|png|webp|avif|gif)$', re.I)
nat = lambda s: [int(t) if t.isdigit() else t.lower() for t in re.split(r'(\d+)', s)]
out, skipped = {}, []
for kind in ('tyre', 'car'):
    d = os.path.join(root, kind)
    os.makedirs(d, exist_ok=True)
    names = os.listdir(d)
    out[kind] = sorted((f for f in names if ok.match(f)), key=nat)
    skipped += [kind + '/' + f for f in names if f not in out[kind] and f != '.gitkeep']
# pictures dropped loose in images/gallery/ are not shown: they belong in tyre/ or car/
loose = [f for f in os.listdir(root) if os.path.isfile(os.path.join(root, f)) and f not in ('gallery.json', '.gitkeep')]
json.dump(out, open(os.path.join(root, 'gallery.json'), 'w'), indent=0)
home_dir = os.path.join(os.path.dirname(root), 'home')
os.makedirs(home_dir, exist_ok=True)
home = sorted((f for f in os.listdir(home_dir) if ok.match(f)), key=nat)
json.dump({'files': home}, open(os.path.join(home_dir, 'home.json'), 'w'), indent=0)
print(f"{len(home)} home page photos listed in images/home/home.json" + (" (only the first 4 are shown)" if len(home) > 4 else ""))
print(f"{len(out['tyre'])} tyre photos and {len(out['car'])} car photos listed in images/gallery/gallery.json")
if out['tyre'] and out['car'] and len(out['tyre']) != len(out['car']):
    print(f"Note: the folders are not the same size. The home page always shows 2 tyre + 2 car; the Gallery page shows every photo with the larger folder spread evenly.")
if loose: print('Not shown (move them into images/gallery/tyre/ or images/gallery/car/):', ', '.join(loose))
if skipped: print('Skipped (unsupported name or type; use letters, digits, spaces, . _ - only):', ', '.join(skipped))
