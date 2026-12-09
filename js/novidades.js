/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */

Promise.all([
  fetch('data/novidades.json').then(r => r.json()),
  fetch('data/artistas.json').then(r => r.json())
]).then(([feed, cat]) => {
  const artists = new Map(
    cat.artistas.filter(a => !a.demo).map(a => [a.id, a])
  );

  const root = document.getElementById('novidades-lista');
  let active = null;

  for (const v of feed) {
    const a = artists.get(v.artist);

    if (!a || !/^[\w-]{11}$/.test(v.video)) continue;

    const c = document.createElement('article');
    c.className = 'novidade';

    const media = document.createElement('div');
    media.style.cssText =
      'position:relative;aspect-ratio:16/9;width:100%;background:#000';

    const play = document.createElement('button');
    play.type = 'button';
    play.style.cssText =
      'position:relative;display:block;width:100%;height:100%;padding:0;border:0;background:#000;cursor:pointer;color:white';

    play.setAttribute('aria-label', 'Reproduzir ' + v.title + ' no site');

    const img = document.createElement('img');
    img.src = 'https://i.ytimg.com/vi/' + v.video + '/hqdefault.jpg';
    img.alt = '';
    img.loading = 'lazy';
    img.style.cssText =
      'display:block;width:100%;height:100%;object-fit:cover';

    const icon = document.createElement('span');
    icon.textContent = '▶';
    icon.setAttribute('aria-hidden', 'true');
    icon.style.cssText =
      'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);background:#d90000;color:white;border-radius:12px;padding:12px 22px;font-size:24px;line-height:1';

    play.append(img, icon);
    media.append(play);

    play.addEventListener('click', () => {
      if (active) {
        active.media.replaceChildren(active.play);
      }

      const frame = document.createElement('iframe');
      frame.title = v.title;
      frame.src =
        'https://www.youtube-nocookie.com/embed/' +
        v.video +
        '?autoplay=1&playsinline=1';

      frame.style.cssText =
        'display:block;width:100%;height:100%;border:0';

      frame.allow =
        'autoplay; encrypted-media; picture-in-picture; fullscreen';

      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';

      media.replaceChildren(frame);
      active = { media, play };
      frame.focus();
    });

    const h = document.createElement('h3');
    h.textContent = v.title;

    const p = document.createElement('p');
    p.textContent = new Date(v.published).toLocaleDateString('pt-PT');

    const profile = document.createElement('a');
    profile.href = 'personalidades/' + encodeURIComponent(a.id) + '/';
    profile.textContent = a.nome;
    profile.insertAdjacentHTML('beforeend', CSG.selo(a));
    profile.append(' · Conhecer artista →');

    const link = document.createElement('a');
    link.href = 'https://www.youtube.com/watch?v=' + v.video;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Ver no YouTube ↗';

    c.append(media, h, p, profile, link);
    root.append(c);
  }

  document.getElementById('novidades').hidden = !root.children.length;

}).catch(() => {});
