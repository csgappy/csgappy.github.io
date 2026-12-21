/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
'use strict';
const fs = require('node:fs');
const {selo}=require('./js/util.js');
const path = require('node:path');
const {createHash}=require('node:crypto');
const SITE = 'https://csgappy.github.io';
const IMAGE = SITE + '/img/marca/partilha.jpg';
const ISLANDS = ['Santa Maria','São Miguel','Terceira','Graciosa','São Jorge','Pico','Faial','Flores','Corvo'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = data => '<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org',...data}).replace(/</g,'\\u003c') + '</script>';
const slug = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const profile = a => '/personalidades/' + a.id + '/';
const anchor = (url, name, cls='') => '<a' + (cls ? ' class="'+cls+'"' : '') + ' href="'+esc(url)+'">'+esc(name)+'</a>';

function meta({title, description, route, image=IMAGE, imageAlt='CS GAPPY — personalidades dos Açores', noindex=false, type='website'}) {
  const url = SITE + route;
  return [
    '<title>'+esc(title)+'</title>',
    '<meta name="description" content="'+esc(description)+'">',
    '<link rel="canonical" href="'+esc(url)+'">',
    ...(noindex ? ['<meta name="robots" content="noindex, follow">'] : []),
    ...Object.entries({type,title,description,url,image,'image:alt':imageAlt,locale:'pt_PT',site_name:'CS GAPPY'})
       .map(([k,v])=>'<meta property="og:'+k+'" content="'+esc(v)+'">'),
    ...Object.entries({card:'summary_large_image',title,description,image,'image:alt':imageAlt})
       .map(([k,v])=>'<meta name="twitter:'+k+'" content="'+esc(v)+'">')
  ].join('\n');
}

function catalog(artists, configuredGenres=[]) {
  const real=artists.filter(a=>!a.demo).sort((a,b)=>a.nome.localeCompare(b.nome,'pt-PT')||a.id.localeCompare(b.id));
  const islands = new Map(ISLANDS.map(label=>[slug(label),{label,route:'/ilhas/'+slug(label)+'/',artists:[]}]));
  const genres = new Map();
  for(const raw of configuredGenres) {
    const label=raw.trim();
    const key=label.normalize('NFC').toLocaleLowerCase('pt-PT');
    if(label&&!genres.has(key)) genres.set(key,{label,base:slug(label)||'genero',artists:[]});
  }
  for (const a of real) {
    islands.get(slug(a.ilha||''))?.artists.push(a);
    for(const label of new Set((a.generos||[]).map(g=>g.trim()).filter(Boolean))) {
      // Preserve distinct genres even when punctuation/accents make their readable slugs identical.
      const key=label.normalize('NFC').toLocaleLowerCase('pt-PT');
      if(!genres.has(key)) genres.set(key,{label,base:slug(label)||'genero',artists:[]});
      const entry=genres.get(key);
      if(!entry.artists.includes(a)) entry.artists.push(a);
    }
  }
  const ordered=[...genres].sort(([a],[b])=>a<b?-1:a>b?1:0);
  const counts=new Map();
  for(const [,g] of ordered) counts.set(g.base,(counts.get(g.base)||0)+1);
  for(const [key,g] of ordered) {
    const suffix=counts.get(g.base)>1?'--'+createHash('sha256').update(key).digest('hex').slice(0,12):'';
    g.route='/generos/'+g.base+suffix+'/';
  }
  const genreList=[...genres.values()].sort((a,b)=>a.label.localeCompare(b.label,'pt-PT'));
  function links(a) {
    if(a.demo)return '';
    const island=islands.get(slug(a.ilha||''));
    const destinations=[...(island?[island]:[]),...genreList.filter(g=>g.artists.includes(a))];
    return destinations.length?'<nav aria-label="Explorar o diretório"><h2>Explora também</h2><div class="links">'+destinations.map(g=>anchor(g.route,g.label,'btn s')).join('')+'</div></nav>':'';
  }
  return {real,islands:[...islands.values()],genres:genreList,links};
}

function categoryLinks(groups){
  return [true,false].map(active=>{
    const current=groups.filter(g=>Boolean(g.artists.length)===active);
    if(!current.length)return '';
    return '<p class="eyebrow">'+(active?'Com perfis publicados':'Ainda sem perfis')+'</p><div class="chips">'+
      current.map(g=>anchor(g.route,g.label,'chip')).join('')+'</div>';
  }).join('<br>');
}
function artistCards(artists){
  return '<div class="grid">'+artists.map((a,i)=>{
    const image=a.foto?'<img src="'+esc(new URL(a.foto,SITE+'/').href.replace(SITE+'/','/'))+'" alt="Foto de '+esc(a.nome)+'" loading="lazy">':'<b>'+esc([...a.nome][0])+'</b>';
    return '<a class="card" style="--h:'+(190+i*37)+'" href="'+profile(a)+'"><div class="ph"><span class="num">'+String(i+1).padStart(2,'0')+'</span>'+
      (a.ilha?'<span class="isl">'+esc(a.ilha)+'</span>':'')+image+'</div><div class="info"><h3>'+esc(a.nome)+selo(a)+'</h3>'+
      '<span class="tag">'+esc(require('./dados/areas.json').find(x=>x.id===(a.areaPrincipal||'musica'))?.nome||'Música')+'</span>'+'<span class="go" aria-hidden="true">→</span></div></a>';
  }).join('')+'</div>';
}
const homeTemplate=()=>fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
function sharedMarkup(tag){
  const html=homeTemplate();
  const start=html.indexOf('<'+tag+'>'),end=html.indexOf('</'+tag+'>',start);
  if(start<0||end<0)throw Error('Falta '+tag+' na página inicial');
  return html.slice(start,end+tag.length+3).replace(/(href|src)="(?![a-z][a-z0-9+.-]*:|\/)([^"]+)"/gi,'$1="/$2"');
}

function render(c, write, out) {
  const urls=[];
  for(const [kind,categories] of [['ilhas',c.islands],['generos',c.genres]]) {
    const island=kind==='ilhas', label=island?'Ilhas':'Géneros';
    const hub='/'+kind+'/';
    const heading=island?'Personalidades por ilha':'Artistas por género';
    const populated=categories.some(g=>g.artists.length>0);
    const homeDesc=island?'Explora os perfis de personalidades das nove ilhas dos Açores no CS GAPPY.':'Descobre os artistas dos Açores pelos géneros musicais presentes no CS GAPPY.';
    page(hub,heading,homeDesc,populated,categories.map(g=>({name:g.label,url:g.route})),
      categories.length?categoryLinks(categories):'<p>Ainda não existem géneros com perfis publicados.</p>');
    for(const {route,label,artists} of categories) {
      const title=island?'Personalidades dos Açores: '+label:'Artistas dos Açores: '+label;
      const desc=island?'Descobre as personalidades da ilha '+label+' no diretório de personalidades dos Açores CS GAPPY.':'Descobre os perfis de artistas dos Açores com o género '+label+' no CS GAPPY.';
      page(route,title,desc,artists.length>0,artists.map(a=>({name:a.nome,url:profile(a)})),
        artists.length?artistCards(artists):'<p class="empty">Ainda não existem perfis publicados para esta '+(island?'ilha':'categoria')+'.</p><div class="links">'+anchor(hub,'Ver '+(island?'todas as ilhas':'todos os géneros'),'btn s')+'</div>',{label,hub});
    }
    // Only retire marked pages from this generator, inside these two dedicated trees.
    const dir=path.join(out,kind);
    for(const entry of fs.readdirSync(dir,{withFileTypes:true}).filter(e=>e.isDirectory())) {
      const route=hub+entry.name+'/';
      const target=path.join(dir,entry.name,'index.html');
      if(!categories.some(g=>g.route===route)&&fs.existsSync(target)&&
         fs.readFileSync(target,'utf8').includes('<!-- CS GAPPY: página de catálogo gerada -->')) {
        fs.unlinkSync(target);
        if(!fs.readdirSync(path.dirname(target)).length) fs.rmdirSync(path.dirname(target));
      }
    }

    function page(route,h1,desc,index,items,html,back) {
      if(index)urls.push(SITE+route);
      const crumbs=[{name:'Início',url:'/'},...(back?[{name:label,url:hub}]:[]),{name:back?.label||label,url:route}];
      const schema={'@graph':[
        {'@type':'CollectionPage','@id':SITE+route,name:h1,url:SITE+route,description:desc,inLanguage:'pt-PT',
         ...(items.length?{mainEntity:{'@type':'ItemList',itemListElement:items.map((item,i)=>({'@type':'ListItem',position:i+1,name:item.name,url:SITE+item.url}))}}:{})},
        {'@type':'BreadcrumbList',itemListElement:crumbs.map((g,i)=>({'@type':'ListItem',position:i+1,name:g.name,item:SITE+g.url}))}
      ]};
      const nav=crumbs.slice(0,-1).map(g=>anchor(g.url,g.name,'chip')).join('');
      const heading=back?back.label:h1;
      const eyebrow=back?(island?'Personalidades por ilha':'Género musical'):'Diretório';
      const other=island?anchor('/generos/','Explorar por género','chip'):anchor('/ilhas/','Explorar por ilha','chip');
      write(route.slice(1)+'index.html','<!doctype html>\n<!-- CS GAPPY: página de catálogo gerada -->\n<html lang="pt-PT"><head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'+
        meta({title:h1+' | CS GAPPY',description:desc,route,noindex:!index})+'\n'+json(schema)+
        '\n<meta name="theme-color" content="#071B3B"><link rel="stylesheet" href="/css/style.css?v=catalogo"><link rel="icon" href="/img/marca/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/img/marca/favicon.png"></head><body>'+
        '<a class="skip" href="#main">Saltar para o conteúdo</a>'+sharedMarkup('header')+
        '<main id="main"><section class="dir"><div class="wrap"><p class="eyebrow">'+eyebrow+'</p><h1 class="catalog-heading">'+esc(heading)+'</h1><p class="sub">'+esc(desc)+'</p>'+
        '<nav class="chips" aria-label="Explorar o diretório">'+nav+(!back?other:'')+'</nav><br>'+html+'</div></section></main>'+
        sharedMarkup('footer')+'<script>document.querySelector(".burger").onclick=function(){const open=document.querySelector("#menu").classList.toggle("open");this.setAttribute("aria-expanded",open)}</script></body></html>\n');
    }
  }
  return urls;
}

function home(template,c) {
  const body='<div class="links">'+anchor('/ilhas/','Personalidades por ilha','btn s')+anchor('/generos/','Artistas por género','btn s')+'</div>'+
    (c.real.length?'<details><summary>Lista de perfis</summary><div class="chips">'+c.real.map(a=>'<a class="chip" href="'+esc(profile(a))+'">'+esc(a.nome)+selo(a)+'</a>').join('')+'</div></details>':'');
  const start='<!-- SEO-DIRETORIO:inicio -->',end='<!-- SEO-DIRETORIO:fim -->';
  const i=template.indexOf(start),j=template.indexOf(end);
  if(i<0||j<i)throw new Error('Marcadores de ligações HTML ausentes no index.html');
  return template.slice(0,i+start.length)+'\n'+body+'\n'+template.slice(j);
}

// CS GAPPY — metadados únicos para páginas institucionais e coleções.
const pages={
 '/':['CS GAPPY — Personalidades dos Açores','Descobre personalidades açorianas, perfis, biografias, música, vídeos e projetos das nove ilhas dos Açores.','WebSite'],
 '/personalidades/':['Personalidades dos Açores | CS GAPPY','Explora perfis de músicos, desportistas, humoristas, criadores digitais e outras personalidades açorianas. Pesquisa por nome, ilha ou área.','CollectionPage'],
 '/areas/':['Áreas de atividade dos Açores | CS GAPPY','Descobre personalidades açorianas por área de atividade e especialidade no diretório CS GAPPY.','CollectionPage'],
 '/sobre/':['Sobre o CS GAPPY | Plataforma dos Açores','Conhece o CS GAPPY, plataforma gratuita de divulgação de personalidades, música, letras, vídeos e cultura dos Açores.','AboutPage'],
 '/aniversarios/':['Aniversários das personalidades dos Açores | CS GAPPY','Consulta os aniversários das personalidades açorianas por dia, mês, ilha e área de atividade.','CollectionPage'],
 '/youtube-news/':['YouTube News — Vídeos dos Açores | CS GAPPY','Descobre as últimas publicações em vídeo dos canais açorianos acompanhados pelo CS GAPPY.','CollectionPage'],
 '/youtube-news/videos/':['YouTube News — Vídeos dos Açores | CS GAPPY','Descobre as últimas publicações em vídeo dos canais açorianos acompanhados pelo CS GAPPY.','CollectionPage'],
 '/youtube-news/shorts/':['YouTube Shorts dos Açores | CS GAPPY','Descobre os Shorts mais recentes dos canais açorianos acompanhados pelo CS GAPPY.','CollectionPage'],
 '/jogos/':['Jogos gratuitos online | CS GAPPY','Explora os jogos gratuitos do CS GAPPY, incluindo desafios de geografia, bandeiras e futebol.','CollectionPage'],
 '/jogos/flappy-gappy/':['Flappy Gappy — Jogo online | CS GAPPY','Joga Flappy Gappy gratuitamente no navegador e tenta superar a tua pontuação.','WebPage'],
 '/jogos/gappy-maps/':['Gappy Maps — Jogo de geografia | CS GAPPY','Explora mapas e testa os teus conhecimentos de geografia no Gappy Maps.','WebPage'],
 '/jogos/gappy-flags/':['Gappy Flags — Jogo de bandeiras | CS GAPPY','Testa os teus conhecimentos de bandeiras no jogo Gappy Flags.','WebPage'],
 '/jogos/gappy-penalty/':['Gappy Penalty — Jogo de futebol | CS GAPPY','Joga Gappy Penalty, o desafio de grandes penalidades do CS GAPPY.','WebPage'],
 '/privacidade/':['Privacidade e proteção de dados | CS GAPPY','Consulta como o CS GAPPY trata os dados das candidaturas e como pedir a correção ou remoção de um perfil.','WebPage'],
 '/candidatura-ao-diretorio/':['Candidatura ao diretório | CS GAPPY','Submete uma candidatura para avaliação e eventual inclusão no diretório de personalidades dos Açores.','WebPage'],
 '/submeter-uma-letra/':['Submeter uma letra | CS GAPPY','Envia uma letra de música para avaliação pelo CS GAPPY.','WebPage']
};
function refresh(html,route){
 const p=pages[route];if(!p)return html;
 const [title,description,kind]=p;
 const canonical=route==='/youtube-news/videos/'?'/youtube-news/':route;
 const noindex=/name="robots"[^>]*content="[^"]*noindex/i.test(html);
 const block=meta({title,description,route:canonical,noindex});
 const schema=json({'@type':kind,'@id':SITE+canonical,name:title,description,url:SITE+canonical,inLanguage:'pt-PT',...(kind==='WebSite'?{alternateName:'CS GAPPY — Diretório de personalidades dos Açores'}:{isPartOf:{'@id':SITE+'/'}})});
 return html.replace(/<head\b[^>]*>[\s\S]*?<\/head>/i,h=>h.replace(/<title>[\s\S]*?<\/title>|<meta\b[^>]*(?:name="(?:description|robots|twitter:[^"]+)"|property="og:[^"]+")[^>]*>|<link\b[^>]*rel="canonical"[^>]*>|<script\b[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi,'').replace('</head>',block+'\n'+schema+'\n</head>'));
}
module.exports={SITE,IMAGE,meta,json,catalog,render,home,refresh};
