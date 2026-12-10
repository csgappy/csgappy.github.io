# CS GAPPY | https://csgappy.github.io/ | Créditos de terceiros preservados.
"""Otimiza apenas a pasta pública; mantém originais e URLs de partilha."""
import io, json, re, sys, hashlib
from pathlib import Path
from PIL import Image, ImageOps

root = Path(sys.argv[1]).resolve()
assert (root / 'data/artistas.json').is_file(), 'Pasta pública inválida'
folder = root / 'img/artistas'
output = root / 'img/otimizadas'
output.mkdir(exist_ok=True)
manifest = {}
for p in sorted(folder.rglob('*')):
    if p.suffix.lower() not in ('.jpg', '.jpeg', '.png', '.webp') or not p.is_file():
        continue
    with Image.open(p) as original:
        if getattr(original, 'is_animated', False):
            continue
        im = ImageOps.exif_transpose(original)
        im = im.convert('RGBA' if 'A' in im.getbands() or 'transparency' in im.info else 'RGB')
        icc = original.info.get('icc_profile')
        key = p.relative_to(root).as_posix()
        digest = hashlib.sha256(p.read_bytes()).hexdigest()[:16]
        variants = {}
        for size in (160, 320, 480, 800, 1200):
            thumb = im.copy()
            thumb.thumbnail((size, size), Image.Resampling.LANCZOS)
            if max(thumb.size) < size and size != 160:
                continue
            buf = io.BytesIO()
            opts = dict(quality=95, method=6, exact=True)
            if icc: opts['icc_profile'] = icc
            thumb.save(buf, 'WEBP', **opts)
            if len(buf.getvalue()) >= p.stat().st_size:
                continue
            name = f'{digest}-{size}.webp'
            (output / name).write_bytes(buf.getvalue())
            with Image.open(output / name) as check:
                check.load()
                assert check.size == thumb.size
            variants[str(size)] = {'url':'/img/otimizadas/'+name,'width':thumb.width,'height':thumb.height,'bytes':len(buf.getvalue())}
        if variants:
            # A fonte original permanece disponível para ecrãs densos e imagens
            # cuja conversão de alta resolução não compensa.
            if im.width > max(v['width'] for v in variants.values()):
                variants['original'] = {'url':'/'+key,'width':im.width,'height':im.height,'bytes':p.stat().st_size}
            manifest[key] = variants

def attrs(variants, target, sizes):
    ordered = sorted(variants.values(), key=lambda v:v['width'])
    best = next((v for v in ordered if max(v['width'],v['height']) >= target), ordered[-1])
    srcset = ', '.join(f"{v['url']} {v['width']}w" for v in ordered)
    return best['url'], srcset, sizes

# HTML estático: só elementos img de fotografias locais, não metadados SEO.
for p in root.rglob('*.html'):
    rel = p.relative_to(root).as_posix()
    if rel.startswith(('jogos/', 'gestao/')): continue
    def replace(m):
        tag = m.group(0)
        match = re.search(r'\bsrc="((?:\.\./|/)*img/artistas/[^"?#]+)"', tag)
        if not match or 'srcset=' in tag: return tag
        key = re.sub(r'^(?:\.\./|/)+', '', match.group(1))
        if key not in manifest: return tag
        profile = rel.startswith('personalidades/') and rel.count('/') == 2
        small = rel.startswith('letras/')
        target = 160 if small else 800 if profile else 480
        sizes = '48px' if small else '(max-width: 760px) 95vw, 380px' if profile else '(max-width: 700px) 48vw, 300px'
        url, srcset, sizes = attrs(manifest[key], target, sizes)
        return tag[:match.start(1)] + url + tag[match.end(1):-1] + f' srcset="{srcset}" sizes="{sizes}" decoding="async">'
    old = p.read_text(encoding='utf-8')
    new = re.sub(r'<img\b[^>]*>', replace, old, flags=re.I)
    if new != old: p.write_text(new, encoding='utf-8')

p = root / 'data/artistas.json'
data = json.loads(p.read_text(encoding='utf-8'))
for a in data['artistas']:
    v = manifest.get((a.get('foto') or '').lstrip('/'))
    if v:
        a['fotoVariantes'] = list(v.values())
p.write_text(json.dumps(data, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')
print(f'CS GAPPY: {len(manifest)} fotografias otimizadas, {sum(sum(k != "original" for k in v) for v in manifest.values())} variantes.')
