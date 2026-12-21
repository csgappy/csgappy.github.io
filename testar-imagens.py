# CS GAPPY | https://csgappy.github.io/ | Validação de imagens públicas.
import json, re, sys
from pathlib import Path
from PIL import Image, ImageOps
root = Path(sys.argv[1])
count = 0
for a in json.loads((root/'data/artistas.json').read_text(encoding='utf-8'))['artistas']:
    widths = []
    for v in a.get('fotoVariantes', []):
        p = root / v['url'].lstrip('/')
        with Image.open(p) as im:
            im.load()
            assert ImageOps.exif_transpose(im).size == (v['width'],v['height']), p
        assert p.stat().st_size == v['bytes']
        widths.append(v['width']); count += 1
    assert widths == sorted(set(widths)), a['id']
for p in root.rglob('*.html'):
    for srcset in re.findall(r'srcset="([^"]*img/otimizadas/[^"]*)"',p.read_text(encoding='utf-8')):
        for item in srcset.split(', '):
            url, width = item.rsplit(' ',1)
            with Image.open(root/url.lstrip('/')) as im:
                assert ImageOps.exif_transpose(im).width == int(width[:-1]), (p,url)
print(f'CS GAPPY: {count} referências de catálogo e srcset HTML validadas.')
