'use strict';
const fs = require('node:fs');
const path = require('node:path');
const {createHash}=require('node:crypto');
const SITE = 'https://csgappy.github.io';
const IMAGE = SITE + '/img/marca/partilha.jpg';
const ISLANDS = ['Santa Maria','São Miguel','Terceira','Graciosa','São Jorge','Pico','Faial','Flores','Corvo'];
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const json = data => '<script type="application/ld+json">' + JSON.stringify({'@context':'https://schema.org',...data}).replace(/</g,'\\u003c') + '</script>';
const slug = s => s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const profile = a => '/artistas/' + a.id + '/';
const anchor = (url, name, cls='') => '<a' + (cls ? ' class="'+cls+'"' : '') + ' href="'+esc(url)+'">'+esc(name)+'</a>';

function meta({title, description, route, image=IMAGE, imageAlt='CS GAPPY — música dos Açores', noindex=false, type='website'}) {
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

const list = (items)=>'<ul>'+items.map(x=>'<li>'+x+'</li>').join('')+'</ul>';
const artistList = artists=>list(artists.map(a=>anchor(profile(a),a.nome)));
const categoryLinks = groups=>list(groups.map(g=>anchor(g.route,g.label)));

function render(c, write, out) {
  const urls=[];
  for(const [kind,categories] of [['ilhas',c.islands],['generos',c.genres]]) {
    const island=kind==='ilhas', label=island?'Ilhas':'Géneros';
    const hub='/'+kind+'/';
    const heading=island?'Artistas por ilha':'Artistas por género';
    const populated=categories.some(g=>g.artists.length>0);
    const homeDesc=island?'Explora os perfis de artistas das nove ilhas dos Açores no CS GAPPY.':'Descobre os artistas dos Açores pelos géneros musicais presentes no CS GAPPY.';
    page(hub,heading,homeDesc,populated,categories.map(g=>({name:g.label,url:g.route})),
      categories.length?categoryLinks(categories):'<p>Ainda não existem géneros com perfis publicados.</p>');
    for(const {route,label,artists} of categories) {
      const title=island?'Música dos Açores: '+label:'Artistas dos Açores: '+label;
      const desc=island?'Descobre os artistas da ilha '+label+' no diretório de música dos Açores CS GAPPY.':'Descobre os perfis de artistas dos Açores com o género '+label+' no CS GAPPY.';
      page(route,title,desc,artists.length>0,artists.map(a=>({name:a.nome,url:profile(a)})),
        artists.length?artistList(artists):'<p>Ainda não existem perfis publicados para esta '+(island?'ilha':'categoria')+'.</p>',{label,hub});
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
      const nav=crumbs.slice(0,-1).map(g=>anchor(g.url,g.name)).join(' / ');
      write(route.slice(1)+'index.html','<!doctype html>\n<!-- CS GAPPY: página de catálogo gerada -->\n<html lang="pt-PT"><head>\n<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">\n'+
        meta({title:h1+' | CS GAPPY',description:desc,route,noindex:!index})+'\n'+json(schema)+
        '\n<link rel="icon" href="/img/marca/favicon.png"><link rel="stylesheet" href="/css/style.css"></head><body>'+
        '<header><div class="wrap nav"><a class="logo" href="/"><img src="/img/marca/logo-menu.webp" alt="CS GAPPY" width="190" height="42"></a><a class="btn s" href="/#diretorio">Diretório</a></div></header>'+
        '<main><section><div class="wrap"><nav aria-label="Localização">'+nav+'</nav><h1>'+esc(h1)+'</h1><p class="sub">'+esc(desc)+'</p><div class="bio">'+html+'</div></div></section></main>'+
        '<footer><div class="wrap"><a href="/ilhas/">Ilhas</a><a href="/generos/">Géneros</a><a href="/aniversarios/">Aniversários</a><a href="/privacidade/">Privacidade</a></div></footer></body></html>\n');
    }
  }
  return urls;
}

function home(template,c) {
  const body='<div class="links">'+anchor('/ilhas/','Artistas por ilha','btn s')+anchor('/generos/','Artistas por género','btn s')+'</div>'+
    (c.real.length?'<details><summary>Lista de perfis</summary>'+artistList(c.real)+'</details>':'');
  const start='<!-- SEO-DIRETORIO:inicio -->',end='<!-- SEO-DIRETORIO:fim -->';
  const i=template.indexOf(start),j=template.indexOf(end);
  if(i<0||j<i)throw new Error('Marcadores de ligações HTML ausentes no index.html');
  return template.slice(0,i+start.length)+'\n'+body+'\n'+template.slice(j);
}

module.exports={SITE,IMAGE,meta,json,catalog,render,home};
