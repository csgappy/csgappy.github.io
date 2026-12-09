/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */

const b = document.getElementById('partilhar');

if (b) b.onclick = async () => {
  try {
    if (navigator.share) {
      await navigator.share({
        title: document.title,
        url: location.href
      });
    } else {
      await navigator.clipboard.writeText(location.href);
      b.textContent = 'Ligação copiada';
    }
  } catch (e) {
    if (e.name !== 'AbortError')
      b.textContent = 'Copia o endereço do navegador';
  }
};

// Última publicação no YouTube
(async function () {
  const content = document.querySelector('#perfil .perfil-conteudo');

  if (!content || content.querySelector('.demo')) return;

  const match = location.pathname.match(
    /\/personalidades\/([a-z0-9-]+)\/(?:index\.html)?$/
  );

  if (!match) return;

  try {
    const response = await fetch('../../data/novidades.json');

    if (!response.ok) return;

    const feed = await response.json();

    if (!Array.isArray(feed)) return;

    const v = feed
      .filter(x =>
        x.artist === match[1] &&
        /^[\w-]{11}$/.test(x.video) &&
        Number.isFinite(Date.parse(x.published))
      )
      .sort((a, b) =>
        Date.parse(b.published) - Date.parse(a.published)
      )[0];

    if (!v) return;

    const section = document.createElement('div');
    section.className = 'perfil-video';
    section.style.cssText =
      'min-width:0;width:100%;margin-top:18px;order:7';

    const heading = document.createElement('h2');
    heading.textContent = 'Última publicação no YouTube';

    const card = document.createElement('article');
    card.className = 'novidade';

    const media = document.createElement('div');
    media.style.cssText =
      'position:relative;aspect-ratio:16/9;width:100%;background:#000;overflow:hidden';

    const play = document.createElement('button');
    play.type = 'button';
    play.style.cssText =
      'position:relative;display:block;width:100%;height:100%;padding:0;border:0;background:#000;cursor:pointer;color:white';

    play.setAttribute('aria-label', 'Reproduzir ' + v.title);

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
      const frame = document.createElement('iframe');

      frame.title = v.title;
      frame.src =
        'https://www.youtube-nocookie.com/embed/' +
        v.video +
        '?autoplay=1&playsinline=1';

      frame.style.cssText =
        'display:block;width:100%;height:100%;border:0;margin:0;border-radius:0';

      frame.allow =
        'autoplay; encrypted-media; picture-in-picture; fullscreen';

      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';

      media.replaceChildren(frame);
      frame.focus();
    });

    const title = document.createElement('h3');
    title.textContent = v.title;
    title.style.overflowWrap = 'anywhere';

    const date = document.createElement('p');
    date.className = 'meta';
    date.textContent =
      new Date(v.published).toLocaleDateString('pt-PT');

    const link = document.createElement('a');
    link.href = 'https://www.youtube.com/watch?v=' + v.video;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Ver no YouTube ↗';

    card.append(media, title, date, link);
    section.append(heading, card);

    const lateral = document.querySelector('#perfil .perfil-lateral');
    const mobile = window.matchMedia('(max-width: 760px)');
    function posicionar() {
      const target = mobile.matches ? content : (lateral || content);
      if (section.parentElement !== target) target.append(section);
    }
    posicionar();
    mobile.addEventListener('change', posicionar);

  } catch (e) {
    // O perfil permanece disponível se o feed falhar.
  }
})();
