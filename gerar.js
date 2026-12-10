/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */

// Uso: node gerar.js
const fs=require('fs'),path=require('path'),{idade,dataValida,selo}=require('./js/util.js');
const SEO=require('./seo.js');
const {SITE}=SEO,IN=process.argv[2]||'dados/artistas.json',OUT=process.argv[3]||'.';
const E=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const FORM_URL='https://script.google.com/macros/s/AKfycbyt2IBFLNEZrBtoheZvoeROJgDZm7HHe9VSOkEcSGe9AklxMNkL_7yLuPTnHiHNp0G3jw/exec';
const MES=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const PLAT={youtube:'YouTube',spotify:'Spotify',instagram:'Instagram',tiktok:'TikTok',applemusic:'Apple Music',soundcloud:'SoundCloud',facebook:'Facebook',bandcamp:'Bandcamp',website:'Website oficial',x:'X (Twitter)'};

const ICON={
youtube:'<rect x="2.5" y="6" width="19" height="12" rx="3.5" fill="currentColor"/><path d="M10 9.5v5l4.5-2.5z" fill="#fff"/>',
spotify:'<circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M6.5 9.5c3.5-1 7.5-.7 11 1M7 12.7c3-.8 6.2-.5 9 1M7.7 15.7c2.5-.6 5-.4 7.3.8" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
instagram:'<rect x="3" y="3" width="18" height="18" rx="5.5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/>',
tiktok:'<path d="M14 3v11.2a3.2 3.2 0 1 1-3.2-3.2M14 3c.4 2.6 2 4.2 5 4.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
applemusic:'<path d="M9 17.5V6.5l10-2v11" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="2.4" fill="currentColor"/><circle cx="17" cy="15.5" r="2.4" fill="currentColor"/>',
soundcloud:'<path d="M3 14v3M5.6 12v5M8.2 10v7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path d="M10.8 17V9.5a5 5 0 0 1 9.2 1.6 3 3 0 0 1-.6 5.9z" fill="currentColor"/>',
facebook:'<path d="M13.5 21v-8h2.7l.5-3.2h-3.2V7.9c0-.9.4-1.6 1.7-1.6h1.6V3.4a17 17 0 0 0-2.4-.2c-2.5 0-4.1 1.5-4.1 4.2v2.4H7.6V13h2.7v8z" fill="currentColor"/>',
bandcamp:'<path d="M3 17.5 9 6.5h12l-6 11z" fill="currentColor"/>',
website:'<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="12" rx="4" ry="9" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3 12h18" stroke="currentColor" stroke-width="1.8"/>',
x:'<path d="M4 4l16 16M20 4L4 20" stroke="currentColor" stroke-width="2"/>'
};

const ROOT=path.resolve(path.dirname(IN),'..');
const src=JSON.parse(fs.readFileSync(IN,'utf8'));
const areas=require('./dados/areas.json');
for(const a of src.artistas){a.areaPrincipal=a.areaPrincipal||'musica';if(!areas.some(x=>x.id===a.areaPrincipal))throw Error('Área inválida: '+a.id);}
const ids=new Set(),erros=[];

for(const a of src.artistas){
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(a.id||''))
    erros.push('id inválido: '+a.id);

  if(ids.has(a.id))
    erros.push('id repetido: '+a.id);

  ids.add(a.id);

  if(a.verificado!==undefined&&typeof a.verificado!=='boolean') erros.push('verificado inválido: '+a.id);
  if(!a.nome)
    erros.push('falta o nome: '+a.id);

  for(const[k,v]of Object.entries(a.links||{}))
    if(v&&(!PLAT[k]||!/^https:\/\//.test(v)))
      erros.push('link inválido em '+a.id+': '+k);

  if(a.falecimento&&(!dataValida(a.falecimento)||(a.nascimento&&a.falecimento.slice(0,4)<a.nascimento.slice(0,4))||(a.nascimento?.length===10&&a.falecimento.length===10&&a.falecimento<a.nascimento)))erros.push('Falecimento inválido: '+a.id);
  if(a.anoFim&&(!/^\d{4}$/.test(String(a.anoFim))||!dataValida(String(a.anoFim))||(a.anoFormacao&&+a.anoFim<+a.anoFormacao)))erros.push('Ano de fim inválido: '+a.id);
  if(a.nascimento&&!a.falecimento&&/^\d{4}-/.test(a.nascimento)&&idade(a.nascimento)<18)
    erros.push('Data de nascimento de menor: '+a.id);

  if(a.anoFormacao&&(!/^\d{4}$/.test(String(a.anoFormacao))||!dataValida(String(a.anoFormacao))))
    erros.push('Ano de formação inválido: '+a.id);

  if(a.outrasLigacoes&&(!Array.isArray(a.outrasLigacoes)||a.outrasLigacoes.some(v=>typeof v!=='string'||!/^https:\/\//.test(v))))
    erros.push('Outras ligações inválidas: '+a.id);

  if(a.membros&&(!Array.isArray(a.membros)||a.membros.some(m=>!m||typeof m.nome!=='string'||!m.nome.trim())))
    erros.push('Membros inválidos: '+a.id);

  if(a.nascimento&&!dataValida(a.nascimento))
    erros.push('nascimento inválido em '+a.id);

  if(a.foto&&!/^https?:/.test(a.foto)&&!fs.existsSync(path.join(ROOT,a.foto)))
    erros.push('foto não encontrada em '+a.id+': '+a.foto);
}

if(erros.length){
  console.error('ERROS:\n'+erros.join('\n'));
  process.exit(1);
}

const w=(p,c)=>{
  p=path.join(OUT,p);
  fs.mkdirSync(path.dirname(p),{recursive:true});
  if (p.endsWith(".html")) c=SEO.refresh(c,'/'+path.relative(OUT,p).split(path.sep).join('/').replace(/index\.html$/,''));
  if (p.endsWith(".html")) c = c.replace(/<!doctype[^>]*>/i, m => m + "\n<!-- CS GAPPY | https://csgappy.github.io/ | Identifica\u00e7\u00e3o do projeto; direitos de terceiros preservados. -->").replace(/<head\b[^>]*>/i, m => m + "<meta name=\"author\" content=\"CS GAPPY\">");
  if (p.endsWith(".xml")) c = c.replace(/<\?xml[^?]*\?>/, m => m + "\n<!-- CS GAPPY | https://csgappy.github.io/ | Identifica\u00e7\u00e3o do projeto; direitos de terceiros preservados. -->");
  fs.writeFileSync(p,c);
};

const foto=f=>/^https?:/.test(f)?f:'../../'+f;
const fotoAbs=f=>/^https?:/.test(f)?f:SITE+'/'+f;

function rotulo(v){
  try{
    const h=new URL(v).hostname.replace(/^www\./,'');
    return ({
      'genius.com':'Genius',
      'imdb.com':'IMDb',
      'musicbrainz.org':'MusicBrainz'
    })[h]||h;
  }catch{
    return 'Ligação externa';
  }
}

const letras=require("./letras-build.js")(ROOT,src.artistas,w,SITE,E,OUT,ICON);
const catalogo=SEO.catalog(src.artistas,src.generos);

function pagina(a){

  const url=`${SITE}/personalidades/${a.id}/`;
  const gen=a.generos||[];
  const L=Object.entries(a.links||{}).filter(([k,v])=>v&&PLAT[k]);

  const grupo=/duo|banda|grupo/i.test(a.tipo||'');
  const title=a.nome+(a.ilha?' — '+a.ilha:(gen[0]?' — '+gen[0]:''))+' | CS GAPPY';
  const base=(a.apresentacao||'').trim().replace(/\s+/g,' ');
  const fallback=a.nome+' — '+[...(a.especialidades||[]),areas.find(x=>x.id===a.areaPrincipal)?.nome,a.ilha&&a.ilha+' (Açores)'].filter(Boolean).join(' · ')+'. Consulta o perfil no CS GAPPY.';
  const summary=base || fallback;
  const d=summary.length>160 ? summary.slice(0,157).replace(/\s+\S*$/,'')+'…' : summary;
  const ld={
    '@type':grupo?(a.areaPrincipal==='musica'?'MusicGroup':'Organization'):'Person',
    '@id':url+'#artista',
    name:a.nome,
    url,
    description:d
  };
  if(!grupo&&a.especialidades?.length)ld.jobTitle=a.especialidades.join(', ');
  if(a.foto)ld.image=fotoAbs(a.foto);
  if(gen.length&&grupo)ld.genre=gen;
  if(L.length)ld.sameAs=L.map(([k,v])=>v);
  const schema={'@graph':[
    {'@type':'ProfilePage','@id':url,url,name:title,description:d,inLanguage:'pt-PT',mainEntity:{'@id':ld['@id']}},
    ld
  ]};

  const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(a.nascimento||'');
  const ida=idade(a.nascimento);
  const rows=[['Área principal',E(areas.find(x=>x.id===a.areaPrincipal).nome)]];
  if(a.especialidades?.length)rows.push(['Especialidades',a.especialidades.map(E).join(', ')]);
  if(a.areasSecundarias?.length)rows.push(['Áreas secundárias',a.areasSecundarias.map(id=>E(areas.find(x=>x.id===id)?.nome||id)).join(', ')]);
  for(const k of areas.find(x=>x.id===a.areaPrincipal).campos)if(a.camposArea?.[k])rows.push([E(k),E(a.camposArea[k])]);

  if(a.tipo)
    rows.push(['Tipo de perfil',E(({ 'Artista a solo':'Individual','Banda/Grupo':'Grupo / Coletivo','DJ':'Individual','Produtor':'Individual','Outro projeto artístico':'Outro' })[a.tipo]||a.tipo)]);

  if(a.anoFormacao)
    rows.push([
      a.anoFim
        ?'Período de atividade'
        :grupo
          ?'Ano de formação'
          :(a.situacao&&a.situacao!=='Em atividade'||a.falecimento?'Ano de início de atividade':'Em atividade desde'),
      E(a.anoFormacao)+(a.anoFim?'–'+E(a.anoFim):'')
    ]);

  if(!grupo&&a.nomeRegisto)
    rows.push(['Nome de registo',E(a.nomeRegisto)]);

  const fmt=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');return m?`${+m[3]} de ${MES[+m[2]-1]} de ${m[1]}`:E(s||'');};
  if(!grupo&&a.nascimento)rows.push([m?'Nascimento':'Ano de nascimento',fmt(a.nascimento)]);
  if(!grupo&&a.falecimento){rows.push(['Falecimento',fmt(a.falecimento)]);if(m&&/^\d{4}-\d{2}-\d{2}$/.test(a.falecimento)){const d=new Date(a.falecimento+'T12:00:00');const age=idade(a.nascimento,d);if(age!==null)rows.push(['Idade ao falecer',age+' anos']);}}
  else if(!grupo&&m&&a.situacao!=='Falecido')rows.push(['Idade',`<span data-nasc="${a.nascimento}">${ida} anos</span>`]);
  for(const id of a.areasSecundarias||[]){const def=areas.find(x=>x.id===id);if(def)for(const k of def.campos)if(a.camposSecundarios?.[id]?.[k])rows.push([E(def.nome+' · '+k),E(a.camposSecundarios[id][k])]);}
  if(a.nomesAlternativos)rows.push(['Outros nomes públicos',E(a.nomesAlternativos)]);

  if(a.ilha)
    rows.push(['Ilha',E(a.ilha)]);

  if(gen.length)
    rows.push(['Géneros',gen.map(E).join(', ')]);

  if(a.falecimento||a.situacao)
    rows.push(['Estado de atividade',E(a.falecimento?'Falecido':a.situacao)]);

  const bio=(a.biografia||'')
    .split(/\n\s*\n/)
    .map(s=>s.trim())
    .filter(Boolean)
    .map(s=>`<p>${E(s).replace(/\n/g,'<br>')}</p>`)
    .join('');

  return `<!doctype html>
<html lang="pt-PT">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
${SEO.meta({title,description:d,route:`/personalidades/${a.id}/`,image:a.foto?fotoAbs(a.foto):SEO.IMAGE,imageAlt:a.foto?`Fotografia de ${a.nome}`:undefined,noindex:a.demo,type:grupo?"website":"profile"})}
<meta name="theme-color" content="#071B3B">
<link rel="icon" href="../../img/marca/favicon.png" type="image/png"><link rel="apple-touch-icon" href="../../img/marca/favicon.png">
<link rel="stylesheet" href="../../css/style.css">
${SEO.json(schema)}
</head>
<body>

<header>
<div class="wrap nav">
<a class="logo" href="../../" aria-label="CS GAPPY, início"><img src="../../img/marca/logo-menu.webp" alt="CS GAPPY" width="190" height="42"></a>
<a class="btn s" href="../../#diretorio" style="padding:8px 18px">← Diretório</a>
</div>
</header>

<main id="perfil" class="wrap">

<div class="perfil-lateral">

<div class="ph">
${a.foto?`<img src="${E(foto(a.foto))}" alt="Fotografia de ${E(a.nome)}">`:`<b>${E([...a.nome][0])}</b>`}
</div>

${rows.length?`
<aside class="ficha">
<h2>Ficha da personalidade</h2>
<dl>
${rows.map(([k,v])=>`<dt>${k}</dt><dd>${v}</dd>`).join('')}
</dl>
</aside>
`:''}

</div>

<div class="perfil-conteudo">

<p class="kicker">${E(a.ilha||'Açores')}</p>

<h1>${E(a.nome)}${selo(a)}</h1>

${(a.situacao==='Falecido'||a.falecimento)?'<span class="tag">Em memória</span>':''}

${a.demo?'<span class="tag demo">PERFIL DE DEMONSTRAÇÃO</span>':''}

${a.apresentacao?`<p class="lead2">${E(a.apresentacao)}</p>`:''}

${L.length?`
<h2>Ligações oficiais</h2>
<div class="links">
${L.map(([k,v])=>`
<a class="btn s plat" href="${E(v)}" target="_blank" rel="noopener">
<span class="ic" aria-hidden="true">
<svg viewBox="0 0 24 24" focusable="false">${ICON[k]}</svg>
</span>
${PLAT[k]}
</a>
`).join('')}
</div>
`:''}

${a.outrasLigacoes?.length?`
<h2>Outras ligações</h2>
<div class="links">
${a.outrasLigacoes.map(v=>`
<a class="btn s" href="${E(v)}" target="_blank" rel="noopener">${E(rotulo(v))}</a>
`).join('')}
</div>
`:''}

${grupo&&a.membros?.length?`
<h2>Membros</h2>
<div class="bio">
<ul>
${a.membros.map(m=>`
<li><strong>${E(m.nome)}</strong>${m.funcao?' — '+E(m.funcao):''}</li>
`).join('')}
</ul>
</div>
`:''}

${a.destaques?.length?`
<h2>Músicas em destaque</h2>
<div class="links">
${a.destaques.slice(0,4)
.filter(v=>typeof v==='string'&&/^https:\/\/(?:www\.youtube\.com\/watch\?|youtu\.be\/|open\.spotify\.com\/track\/)/.test(v))
.map((v,i)=>`
<a class="btn s" href="${E(v)}" target="_blank" rel="noopener">Ouvir música ${i+1}</a>
`).join('')}
</div>
`:''}

<h2>Biografia</h2>

<div class="bio">
${bio||'<p class="meta">Biografia ainda não disponível.</p>'}
</div>

${[['Percurso profissional','percurso'],['Obras e projetos','obras'],['Prémios e distinções','distincoes'],['Referências','referencias']].map(([label,key])=>{const lines=String(a[key]||'').split(/\n/).map(x=>x.trim()).filter(Boolean);if(!lines.length)return '';return `<h2>${label}</h2><div class="bio"><ul>${lines.map(x=>`<li>${key==='referencias'&&/^https:\/\//.test(x)?`<a href="${E(x)}" target="_blank" rel="noopener noreferrer">${E(rotulo(x))}</a>`:E(x)}</li>`).join('')}</ul></div>`;}).join('')}
${catalogo.links(a)}


<div class="perfil-acoes">
<button class="btn s" id="partilhar">Partilhar perfil</button>
<a class="btn s" href="../../#diretorio">Descobrir outras personalidades</a>
</div>

</div>

</main>

<footer>
<div class="wrap">
<span>© CS GAPPY. Todos os direitos reservados.</span>
<a href="../../adicionar-artista/">Candidatura ao diretório</a>
<a href="../../#diretorio">Voltar ao diretório</a>
</div>
</footer>

<script src="../../js/util.js"></script>
<script src="../../js/perfil-extra.js"></script>

<script>
document.querySelectorAll('[data-nasc]').forEach(function(e){
  var i=CSG.idade(e.dataset.nasc);
  if(i!==null)e.textContent=i+' anos';
});
</script>

</body>
</html>`;
}

for(const dir of ['artistas','personalidades']){
const ad=path.join(OUT,dir);

if(fs.existsSync(ad)){
  for(const d of fs.readdirSync(ad)){
    if(!ids.has(d)){
      fs.rmSync(path.join(ad,d),{
        recursive:true,
        force:true
      });
    }
  }
}

}
src.artistas.forEach(a=>{
  w(`personalidades/${a.id}/index.html`,pagina(a));
  const target=`/personalidades/${a.id}/`;
  w(`artistas/${a.id}/index.html`,`<!doctype html><html lang="pt-PT"><head><meta charset="utf-8"><title>${E(a.nome)} | CS GAPPY</title><link rel="canonical" href="${SITE+target}"><meta http-equiv="refresh" content="0; url=${target}"></head><body><a href="${target}">Abrir perfil de ${E(a.nome)}</a></body></html>`);
});

w('data/artistas.json',JSON.stringify({

  areas,
  generos:[
    "Afrobeat / Afrobeats",
    "Alternativo",
    "Blues",
    "Bossa Nova",
    "Clássica",
    "Country",
    "Dance",
    "Dancehall",
    "Disco",
    "Drill",
    "Drum and Bass",
    "Dubstep",
    "Eletrónica",
    "Experimental",
    "Fado",
    "Folk",
    "Funk",
    "Funk Brasileiro",
    "Gospel",
    "House",
    "Indie",
    "Instrumental",
    "Jazz",
    "Kizomba",
    "Lo-fi",
    "Metal",
    "Música Ambiente",
    "Música Popular Portuguesa",
    "Música Regional Açoriana",
    "Música Tradicional",
    "Pop",
    "Punk",
    "R&B",
    "Rap / Hip-Hop",
    "Reggae",
    "Reggaeton",
    "Rock",
    "Soul",
    "Techno",
    "Trance",
    "Trap",
    "World Music",
    "Zouk",
    "Outros"
  ],

  artistas:src.artistas.map(a=>({
    id:a.id,
    areaPrincipal:a.areaPrincipal,
    areasSecundarias:a.areasSecundarias||[],
    especialidades:a.especialidades||[],
    camposArea:Object.fromEntries(areas.find(x=>x.id===a.areaPrincipal).campos.filter(k=>typeof a.camposArea?.[k]==='string').map(k=>[k,a.camposArea[k]])),
    nome:a.nome,
    nomesAlternativos:a.nomesAlternativos||'',
    camposSecundarios:a.camposSecundarios||{},
    situacao:a.situacao||'',
    tipo:a.tipo||'',
    ilha:a.ilha||'',
    generos:a.generos||[],
    foto:a.foto||'',
    demo:!!a.demo,
    adicionado:a.adicionado||'',
    ...(!a.demo && !/duo|banda|grupo/i.test(a.tipo||'') && !a.falecimento && a.situacao!=='Falecido' && a.aniversarioPublico!==false && /^\d{4}-\d{2}-\d{2}$/.test(a.nascimento||'') ? {aniversario:a.nascimento.slice(5)} : {})
  }))

},null,1));

w('index.html', SEO.home(fs.readFileSync(path.join(__dirname,'index.html'),'utf8'),catalogo));
const home=fs.readFileSync(path.join(OUT,'index.html'),'utf8');
 // Criar páginas independentes a partir das secções existentes, mantendo o HTML SEO.
 const sections={personalidades:['diretorio'],areas:['areas'],sobre:['sobre','contacto']};
 for(const [route,ids] of Object.entries(sections)){
  const h=home.replace(/<main\b[^>]*>[\s\S]*?<\/main>/i,m=>{const keep=ids.map(id=>m.match(new RegExp('<section\\b[^>]*id="'+id+'"[^>]*>[\\s\\S]*?<\\/section>','i'))?.[0]||'').join('');return '<main>'+keep+'<div hidden aria-hidden="true">'+m.replace(/^<main[^>]*>|<\/main>$/gi,'').replace(new RegExp('<section\\b[^>]*id="(?:'+ids.join('|')+')"[^>]*>[\\s\\S]*?<\\/section>','gi'),'')+'</div></main>'});
  // Os elementos auxiliares do app ficam ocultos; as secções visíveis são únicas.
  let fixed=h.replace(/<title>[^<]*<\/title>/,`<title>${route==='sobre'?'Sobre':route==='areas'?'Áreas':'Personalidades'} | CS GAPPY</title>`).replace(/(<link[^>]*rel="canonical"[^>]*href=")[^"]+/,`$1https://csgappy.github.io/${route}/`).replace(/(<meta property="og:url" content=")[^"]+/,`$1https://csgappy.github.io/${route}/`).replace(/\b(href|src)="(?!https?:|\/|mailto:|#)([^" ]+)"/g,'$1="/$2"');
  // CS GAPPY — layout exclusivo do diretório, preservado em cada geração.
  if(route==='personalidades'){
    fixed=fixed.replace(/<p class="eyebrow">Diretório<\/p><h2>Todas as personalidades<\/h2><p class="sub">Pesquisa por nome, ilha, área ou especialidade\.<\/p>/,'<h1 class="directory-sr-only">Todas as personalidades</h1>');
    fixed=fixed.replace('</head>',`<style>/* CS GAPPY — layout do diretório */
#diretorio.dir{padding:28px 0 48px}
#diretorio>.wrap{max-width:1600px}
#diretorio .directory-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;border:0}
#diretorio #lista.grid{grid-template-columns:repeat(5,minmax(0,1fr))}
@media(max-width:1199px){#diretorio #lista.grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
@media(max-width:950px){#diretorio #lista.grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:700px){#diretorio #lista.grid{grid-template-columns:repeat(2,minmax(0,1fr))}#diretorio.dir{padding-top:20px}}
</style></head>`);
  }
  // CS GAPPY — página institucional independente, sem alterar a página inicial.
  if(route==='sobre'){
    const features=[
      ['Personalidades','Perfis, biografias, especialidades e ligações oficiais de personalidades açorianas.','/personalidades/'],
      ['Aniversários','Consulta datas de aniversário e descobre quem celebra o seu dia.','/aniversarios/'],
      ['Letras','Explora letras de músicas açorianas e contribui para a sua divulgação e preservação.','/letras/'],
      ['YouTube News','Acompanha os vídeos e Shorts recentes dos canais incluídos na plataforma.','/youtube-news/'],
      ['Jogos','Experimenta jogos gratuitos e desafios de geografia, bandeiras e futebol.','/jogos/']
    ];
    fixed=fixed.replace(/<main>[\s\S]*?<\/main>/i,`<main id="main" class="about-page"><div class="wrap about-wrap">
      <section class="about-intro"><h1>Sobre o CS GAPPY</h1><p>O CS GAPPY é uma plataforma digital independente e gratuita dedicada à divulgação de personalidades, música e cultura dos Açores.</p><p>O objetivo é reunir informação dispersa, facilitar a descoberta de talentos das nove ilhas e dar visibilidade a diferentes percursos, independentemente da sua notoriedade ou dimensão.</p></section>
      <section aria-labelledby="about-explore"><h2 id="about-explore">Explora a plataforma</h2><div class="about-features">${features.map(([name,desc,url])=>`<a class="about-feature" href="${url}"><h3>${name}</h3><p>${desc}</p><span aria-hidden="true">Explorar →</span></a>`).join('')}</div></section>
      <section aria-labelledby="about-join"><h2 id="about-join">Participa no projeto</h2><div class="about-features about-participation"><article class="about-feature"><h3>Candidatura ao diretório</h3><p>Tens ligação aos Açores e desenvolves atividade numa das áreas do diretório? Envia a tua candidatura. As submissões são avaliadas antes da publicação.</p><a class="btn p" href="/candidatura-ao-diretorio/">Enviar candidatura</a></article><article class="about-feature"><h3>Submeter uma letra</h3><p>Contribui com letras de músicas açorianas para avaliação e eventual publicação na plataforma.</p><a class="btn p" href="/submeter-uma-letra/">Enviar letra</a></article></div></section>
      <section class="about-note"><h2>Informação e privacidade</h2><p>A inclusão no diretório é gratuita. Para informações sobre candidaturas, correção ou remoção de dados, consulta as <a href="/adicionar-artista/">informações sobre candidaturas</a> e a <a href="/privacidade/">política de privacidade</a>.</p></section>
    </div></main>`);
    fixed=fixed.replace(/<script\b[^>]*src="\/js\/(?:app|aniversarios|util)\.js[^" ]*"[^>]*><\/script>/g,'');
    fixed=fixed.replace('</head>',`<style>/* CS GAPPY — Sobre, layout responsivo */
.about-page .about-wrap{max-width:1600px;padding:32px 24px 48px}
.about-page section{padding:0;margin:0 0 32px}
.about-page h1{font-size:clamp(1.8rem,3vw,2.7rem);margin-bottom:16px}
.about-page h2{font-size:clamp(1.3rem,2vw,1.65rem);margin-bottom:16px}
.about-page p{color:#d4e3f7;line-height:1.65;overflow-wrap:anywhere}
.about-intro p{max-width:90ch;margin:0 0 10px}
.about-features{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.about-feature{display:flex;flex-direction:column;align-items:flex-start;gap:12px;min-width:0;padding:22px;border:1px solid var(--line);border-radius:16px;background:rgba(15,28,47,.65);text-decoration:none;color:inherit}
.about-feature h3{font-size:1.12rem;color:var(--sky)}
.about-feature span{margin-top:auto;color:var(--sky)}
a.about-feature:hover,a.about-feature:focus-visible{border-color:var(--sky)}
.about-participation{grid-template-columns:repeat(2,minmax(0,1fr))}
.about-feature .btn{margin-top:auto;white-space:normal;text-align:center}
.about-page .about-note{margin-bottom:0}
@media(max-width:1000px){.about-features{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:620px){.about-page .about-wrap{padding:24px 16px 32px}.about-features{grid-template-columns:1fr}.about-feature{padding:18px}.about-page section{margin-bottom:24px}}
</style></head>`);
  }
  fs.mkdirSync(path.join(OUT,route),{recursive:true});w(route+'/index.html',fixed);
 }

const categorias=SEO.render(catalogo,w,OUT);

const urls=[
  SITE+'/',
  SITE+'/youtube-news/', SITE+'/youtube-news/shorts/', SITE+'/aniversarios/', SITE+'/personalidades/', SITE+'/areas/', SITE+'/sobre/',
  SITE+'/jogos/',
  SITE+'/jogos/gappy-reaction-test/', SITE+'/jogos/flappy-gappy/', SITE+'/jogos/gappy-maps/', SITE+'/jogos/gappy-flags/', SITE+'/jogos/gappy-penalty/',
  SITE+'/privacidade/',
  ...categorias,
  ...letras.urls,
  ...src.artistas
    .filter(a=>!a.demo)
    .map(a=>`${SITE}/personalidades/${a.id}/`)
];

w('sitemap.xml',
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u=>`<url><loc>${u}</loc></url>`).join('\n')}\n</urlset>\n`
);

console.log(`OK: ${src.artistas.length} perfis, ${urls.length} URLs no sitemap.`);
