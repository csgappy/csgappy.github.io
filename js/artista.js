/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>/^https:\/\//.test(u)?u:'';
const id=new URLSearchParams(location.search).get('id');
const nomes={spotify:'Spotify',youtube:'YouTube',instagram:'Instagram',tiktok:'TikTok',soundcloud:'SoundCloud'};
fetch('data/artistas.json').then(r=>r.json()).then(d=>{
  const a=d.artistas.find(x=>x.id===id),m=document.getElementById('perfil');
  if(!a){m.innerHTML='<p class="empty">Artista não encontrado. <a href="index.html#diretorio">Voltar ao diretório</a></p>';return}
  document.title=a.nome+' | CS GAPPY';
  const links=Object.entries(a.links||{}).filter(([k,v])=>safe(v)).map(([k,v])=>`<a class="btn s" href="${esc(safe(v))}" target="_blank" rel="noopener">${nomes[k]||esc(k)}</a>`).join('');
  const vids=(a.destaques||[]).filter(v=>/^https:\/\/(www\.youtube\.com\/embed\/|open\.spotify\.com\/embed\/)/.test(v)).map(v=>`<iframe src="${esc(v)}" loading="lazy" allowfullscreen title="Destaque de ${esc(a.nome)}"></iframe>`).join('');
  const variantes=a.fotoVariantes||[];
  const responsive=variantes.length?` srcset="${esc(variantes.map(v=>v.url+' '+v.width+'w').join(', '))}" sizes="(max-width: 760px) 95vw, 380px"`:'';
  m.innerHTML=`<div class="ph">${a.foto?`<img src="${esc(variantes.find(v=>Math.max(v.width,v.height)>=800)?.url||variantes.at(-1)?.url||a.foto)}" alt="Foto de ${esc(a.nome)}" decoding="async"${responsive}>`:`<b>${esc(a.nome[0])}</b>`}</div><div><p class="kicker">${esc(a.ilha||'Açores')}</p><h1>${esc(a.nome)}${CSG.selo(a)}</h1>${a.generos.map(g=>`<span class="tag">${esc(g)}</span>`).join('')}${a.demo?'<span class="tag demo">PERFIL DE DEMONSTRAÇÃO</span>':''}<p style="margin-top:16px">${esc(a.bio)}</p><div class="links">${links||'<span class="meta">Links em breve.</span>'}</div>${vids}</div>`;
});
