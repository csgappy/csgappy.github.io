# CS GAPPY | https://csgappy.github.io/ | Créditos de terceiros preservados.
"""Otimiza apenas a pasta pública; mantém originais e URLs de partilha."""
import io, json, re, sys, hashlib
from pathlib import Path
from PIL import Image, ImageChops, ImageOps, ImageStat

root = Path(sys.argv[1]).resolve()
assert (root / 'data/artistas.json').is_file(), 'Pasta pública inválida'
folder = root / 'img/artistas'
output = root / 'img/otimizadas'
output.mkdir(exist_ok=True)
generated_assets = {}

def responsive_asset(key, widths, quality=93):
    source = root / key
    with Image.open(source) as image:
        if getattr(image, 'is_animated', False):
            return []
        image = image.convert('RGBA' if 'A' in image.getbands() else 'RGB')
        full_width, full_height = image.size
        records = []
        params = dict(quality=quality, method=6, exact=True)
        for width in sorted({min(x, full_width) for x in widths}):
            size = (width, round(full_height * width / full_width))
            resized = image.resize(size, Image.Resampling.LANCZOS)
            with io.BytesIO() as buf:
                resized.save(buf, 'WEBP', **params)
                data = buf.getvalue()
            if len(data) >= source.stat().st_size:
                continue
            with Image.open(io.BytesIO(data)) as decoded:
                # Guardar apenas variantes com distorção média baixa, incluindo transparência.
                error = ImageStat.Stat(ImageChops.difference(resized, decoded.convert(resized.mode))).rms
                if max(error) > 5:
                    continue
            digest = hashlib.sha256(data).hexdigest()[:16]
            name = f'{source.stem}-{width}-{digest}.webp'
            (output / name).write_bytes(data)
            records.append((f'/img/otimizadas/{name}', width))
        if not records:
            return []
        if records[-1][1] != full_width:
            records.append(('/' + key, full_width))
        return records

asset_sizes = {
    'img/marca/logo-principal.webp': ('(max-width: 432px) calc(100vw - 32px), (max-width: 900px) 400px, 550px', (384, 512, 640, 800, 1077)),
    'img/marca/personagem.webp': ('(max-width: 576px) calc(100vw - 32px), (max-width: 900px) 540px, (max-width: 1320px) 55vw, 726px', (384, 512, 640, 768, 831)),
}
for source in (root / 'jogos').glob('*/capa.webp'):
    asset_sizes[source.relative_to(root).as_posix()] = (
        'auto, (max-width: 600px) calc(100vw - 50px), (max-width: 1050px) 46vw, 360px',
        (320, 480, 640, 800, 960, 1280),
    )
for source in (root / 'jogos/gappy-reaction-test').glob('gappy-*.webp'):
    asset_sizes[source.relative_to(root).as_posix()] = (
        '(max-width: 520px) 36vw, (max-width: 760px) 23vw, 290px',
        (192, 256, 320, 384, 520),
    )
for key, (sizes, widths) in asset_sizes.items():
    if (root / key).is_file():
        generated_assets[key] = (sizes, responsive_asset(key, widths))

# Manter o ícone original para ecrãs de início e partilha.
favicon = root / 'img/marca/favicon.png'
if favicon.is_file():
    with Image.open(favicon) as icon:
        icon.resize((48, 48), Image.Resampling.LANCZOS).save(
            favicon.with_name('favicon-48.png'), optimize=True,
        )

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
    if rel.startswith('gestao/'): continue
    def replace(m):
        tag = m.group(0)
        src = re.search(r'\bsrc="([^"]+)"', tag)
        if src and 'srcset=' not in tag:
            asset_path = src[1].split('?', 1)[0]
            key = asset_path.lstrip('/') if asset_path.startswith('/') else (
                p.parent.relative_to(root) / asset_path
            ).as_posix()
            sizes, variants = generated_assets.get(key, ('', []))
            if variants:
                fallback = next((url for url, width in variants if width >= 480), variants[-1][0])
                srcset = ', '.join(f'{url} {width}w' for url, width in variants)
                tag = tag[:src.start(1)] + fallback + tag[src.end(1):]
                if key == 'jogos/flappy-gappy/capa.webp':
                    tag = tag[:-1] + ' fetchpriority="high">'
                    sizes = sizes.removeprefix('auto, ')
                elif key.startswith('jogos/') and key.endswith('/capa.webp'):
                    tag = tag[:-1] + ' loading="lazy" decoding="async">'
                return tag[:-1] + f' srcset="{srcset}" sizes="{sizes}">'
        match = re.search(r'\bsrc="((?:\.\./|/)*img/artistas/[^"?#]+)"', tag)
        if not match or 'srcset=' in tag: return tag
        key = re.sub(r'^(?:\.\./|/)+', '', match.group(1))
        if key not in manifest: return tag
        profile = rel.startswith('personalidades/') and rel.count('/') == 2
        small = rel.startswith('letras/')
        target = 160 if small else 800 if profile else 480
        sizes = '48px' if small else '(max-width: 700px) min(48vw, 190px), (max-width: 760px) 95vw, 380px' if profile else '(max-width: 700px) 48vw, 300px'
        url, srcset, sizes = attrs(manifest[key], target, sizes)
        return tag[:match.start(1)] + url + tag[match.end(1):-1] + f' srcset="{srcset}" sizes="{sizes}" decoding="async">'
    old = p.read_text(encoding='utf-8')
    new = re.sub(r'<img\b[^>]*>', replace, old, flags=re.I)
    if favicon.is_file():
        new = new.replace('<link rel="icon" href="/img/marca/favicon.png" type="image/png">',
                          '<link rel="icon" href="/img/marca/favicon-48.png" type="image/png" sizes="48x48">')
    if new != old: p.write_text(new, encoding='utf-8')

p = root / 'data/artistas.json'
data = json.loads(p.read_text(encoding='utf-8'))
for a in data['artistas']:
    v = manifest.get((a.get('foto') or '').lstrip('/'))
    if v:
        a['fotoVariantes'] = list(v.values())
p.write_text(json.dumps(data, ensure_ascii=False, indent=1)+'\n', encoding='utf-8')
print(f'CS GAPPY: {len(manifest)} fotografias otimizadas, {sum(sum(k != "original" for k in v) for v in manifest.values())} variantes.')
