"""Builds site/assets/dial.svg: the large Weatherglass dial with the two hands
split into their own groups (#set-hand, #needle), drawn pointing straight up
(math angle 90) so the page can rotate them about the hub at (54,54).
Usage (from the repo root): python3 site/tools/dial.py
"""
import os, sys
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(here, '../../docs/branding/tools'))
import icons
from vd import Icon, svg_group

icons.NEEDLE = 90
icons.SET = 90
bg = icons.bg_black()
fg = icons.weatherglass(words=True)
items = fg.items
# tail of weatherglass(words=True): set hand (2), needle (5), hub (2), dome (2)
face, set_hand, needle, top = items[:-11], items[-11:-9], items[-9:-4], items[-4:]

def part(its):
    ic = Icon(); ic.items = its; return ic

defs = body = ''
for prefix, ic, gid in [('a', bg, None), ('b', part(face), None), ('c', part(set_hand), 'set-hand'),
                        ('d', part(needle), 'needle'), ('e', part(top), None)]:
    d, b = svg_group(ic, prefix + '_'); defs += d
    body += f'<g id="{gid}" class="hand">{b}</g>' if gid else b
out = os.path.join(here, '../assets/dial.svg')
open(out, 'w').write(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="18 18 72 72" role="img" '
    'aria-labelledby="dial-title">\n<title id="dial-title">Weatherglass dial</title>\n'
    f'<defs><clipPath id="mask"><circle cx="54" cy="54" r="36"/></clipPath>{defs}</defs>\n'
    f'<g clip-path="url(#mask)">{body}</g>\n</svg>\n')
print('wrote', os.path.normpath(out), os.path.getsize(out), 'bytes')
