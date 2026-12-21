/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
// Uso: node testes.js  (sem dependências). Falha (código 1) se algo estiver errado.
const A=require('assert'),fs=require('fs'),os=require('os'),path=require('path'),cp=require('child_process'),U=require('./js/util.js');
const R=__dirname,rd=p=>fs.readFileSync(p,'utf8'),dados=JSON.parse(rd(R+'/dados/artistas.json'));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'csg-'));let n=0;
const t=(nome,f)=>{try{f();n++;console.log('✓',nome)}catch(e){console.error('✗',nome,'\n   ',e.message);process.exitCode=1}};
const gerar=(inp,out)=>cp.execFileSync('node',[R+'/gerar.js',inp,out],{stdio:'pipe'});
const D=(y,m,d)=>new Date(y,m-1,d);
t('idade considera dia e mês',()=>{A.strictEqual(U.idade('1996-08-08',D(2026,8,7)),29);A.strictEqual(U.idade('1996-08-08',D(2026,8,8)),30);A.strictEqual(U.idade('1996-02-29',D(2027,2,28)),30);A.strictEqual(U.idade('1990',D(2026,1,1)),null)});
t('datas impossíveis são rejeitadas',()=>{for(const s of['1996-15-40','1996-02-30','2023-02-29','2999-01-01','abc','1996-8-8'])A.ok(!U.dataValida(s),s);for(const s of['1996-02-29','1996-08-08','1996'])A.ok(U.dataValida(s),s)});
const L=[...Array(10)].map((_,i)=>({id:'a'+i,nome:'Ação '+i,ilha:i%2?'Pico':'Faial',generos:i<5?['Pop']:['Rock'],adicionado:'2026-01-0'+i}));
t('pesquisa, géneros, ilha e ordenação em conjunto',()=>{A.strictEqual(U.filtrar(L,{q:'acao 3'}).length,1);A.strictEqual(U.filtrar(L,{gen:'Pop',ilha:'Pico'}).length,2);A.strictEqual(U.ordenar(L,'recentes')[0].id,'a9');A.strictEqual(U.ordenar(L,'todos')[0].id,'a0');A.strictEqual(U.filtrar(U.ordenar(L,'recentes'),{gen:'Pop'}).map(x=>x.id).join(),'a4,a3,a2,a1,a0')});
t('aleatório: sem repetidos, muda, e botão não repete o último',()=>{A.strictEqual(new Set(U.baralhar(L).slice(0,5).map(x=>x.id)).size,5);let d=0;for(let k=0;k<20;k++)if(U.baralhar(L).map(x=>x.id).join()!==L.map(x=>x.id).join())d++;A.ok(d>15);for(let k=0;k<500;k++)A.notStrictEqual(U.outro(L,'a3').id,'a3');A.strictEqual(U.outro([L[0]],'a0').id,'a0')});
const out=path.join(tmp,'real');gerar(R+'/dados/artistas.json',out);
t('a página gerada do diretório mantém a grelha e os filtros',()=>{
  const html=rd(out+'/personalidades/index.html');
  const diretorio=html.match(/<section\b[^>]*id="diretorio"[^>]*>[\s\S]*?<\/section>/)?.[0];
  A.ok(diretorio,'A página deve ter uma secção própria de diretório');
  for(const id of ['lista','q','ilha','area','esp','gen','filtros-area','ordem','baralhar','cont','vazio']){
    A.ok(diretorio.includes(`id="${id}"`),id);
  }
  A.match(html,/<script src="\/js\/app\.js(?:\?[^"]*)?"><\/script>/);
});
const ids=dados.artistas.map(a=>a.id),reais=dados.artistas.filter(a=>!a.demo).map(a=>a.id),demos=dados.artistas.filter(a=>a.demo).map(a=>a.id);
t('ficheiros commitados batem certo com o gerador (nada desatualizado)',()=>{A.strictEqual(rd(out+'/data/artistas.json'),rd(R+'/data/artistas.json'));A.strictEqual(rd(out+'/sitemap.xml'),rd(R+'/sitemap.xml'));A.deepStrictEqual(fs.readdirSync(R+'/personalidades',{withFileTypes:true}).filter(x=>x.isDirectory()).map(x=>x.name).sort(),ids.slice().sort());for(const i of ids)A.strictEqual(rd(`${out}/personalidades/${i}/index.html`),rd(`${R}/personalidades/${i}/index.html`),i)});
t('data/artistas.json só tem ids que existem em dados/ e têm página',()=>{for(const a of JSON.parse(rd(R+'/data/artistas.json')).artistas){A.ok(ids.includes(a.id),a.id);A.ok(fs.existsSync(`${R}/personalidades/${a.id}/index.html`))}});
t('cartões e botão aleatório usam o id real (nunca a posição)',()=>{const s=rd(R+'/js/app.js');A.ok(s.includes('personalidades/${encodeURIComponent(a.id)}/'));A.ok(s.includes("'/personalidades/'+encodeURIComponent(a.id)"));A.ok(!/personalidades\/[^`']*\$\{i[^a-z]/.test(s))});
t('Artistas reais têm página própria e estão no sitemap',()=>{const sm=rd(R+'/sitemap.xml');for(const i of reais)A.ok(sm.includes('/personalidades/'+i+'/'),i);for(const d of demos)A.ok(!sm.includes('/personalidades/'+d+'/'),d);A.ok(rd(R+'/robots.txt').includes('Sitemap: https://csgappy.github.io/sitemap.xml'))});
t('SEO: título, descrição, canónico, OG, JSON-LD; demos com noindex, reais sem',()=>{for(const a of dados.artistas){const h=rd(`${R}/personalidades/${a.id}/index.html`);const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));const title=a.nome+(a.ilha?` — ${a.ilha}`:a.generos?.[0]?` — ${a.generos[0]}`:"")+" | CS GAPPY";A.strictEqual(/<title>(.*?)<\/title>/s.exec(h)?.[1],esc(title),`Título SEO: ${a.id}`);A.ok(/<meta name="description" content="[^"]+">/.test(h));A.ok(h.includes(`<link rel="canonical" href="https://csgappy.github.io/personalidades/${a.id}/">`));A.ok(h.includes('og:title')&&h.includes('og:url'));JSON.parse(/application\/ld\+json">(.*?)<\/script>/s.exec(h)[1]);A.strictEqual(h.includes('noindex'),!!a.demo,a.id)}});
t('candidaturas: endereço válido e alternativa quando indisponível',()=>{const h=rd(R+'/index.html'),c=rd(R+'/adicionar-artista/config.js'),f=rd(R+'/adicionar-artista/index.html');const valido=u=>{try{const p=new URL(u);return p.origin==='https://script.google.com'&&!p.username&&!p.password&&/^\/macros\/s\/[\w-]+\/exec$/.test(p.pathname)&&!p.search&&!p.hash}catch{return false}};const urlConfig=/^window\.CSG_FORM_URL\s*=\s*'([^']*)';\s*$/.exec(c);A.ok(urlConfig);A.ok(valido(urlConfig[1]));A.ok([...h.matchAll(/\bhref="([^"]+)"/g)].some(m=>valido(m[1])&&m[1]===urlConfig[1]));A.ok(f.includes('location.replace(a.href)'));A.ok(/^window\.CSG_FORM_URL\s*=\s*'(?:https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec)?';\s*$/.test(c));A.ok(!/<form[^>]*action=/.test(h));A.ok(f.includes('O formulário ainda não está disponível')&&f.includes('id="apply"')&&f.includes('hidden'));});
t('workflow: publica pelas ações oficiais, testes bloqueiam a publicação, sem ciclos',()=>{const w=rd(R+'/.github/workflows/gerar.yml');for(const a of['actions/checkout@','actions/setup-node@','actions/configure-pages@','actions/upload-pages-artifact@','actions/deploy-pages@'])A.ok(w.includes(a),a);A.ok(w.includes('workflow_dispatch')&&/pages: write/.test(w)&&/id-token: write/.test(w));A.ok(!/git (push|commit|add)|contents: write|continue-on-error/.test(w));const x=s=>w.indexOf(s);A.ok(x('node gerar.js')>0&&x('node gerar.js')<x('node testes.js')&&x('node testes.js')<x('node montar.js')&&x('node montar.js')<x('upload-pages-artifact'));A.ok(/needs: build/.test(w)&&w.includes('name: github-pages')&&x('upload-pages-artifact')<x('deploy-pages'));const p=/paths:\s*\[(.*)\]/.exec(w)[1];for(const k of['dados/','img/','css/','js/','gerar.js','seo.js','testes.js'])A.ok(p.includes(k),k);for(const k of['artistas/','personalidades/','sitemap'])A.ok(!p.includes(k),k)});
t('pasta pública: inclui o site completo e exclui dados internos, scripts e testes',()=>{const o=path.join(tmp,'site');cp.execFileSync('node',[R+'/montar.js',o],{stdio:'pipe'});const ex=p=>fs.existsSync(path.join(o,p));for(const p of['index.html','artista.html','favicon.svg','robots.txt','sitemap.xml','css/style.css','js/app.js','js/util.js','data/artistas.json','ilhas/index.html','generos/index.html','img/marca/partilha.jpg','google881f308692600ead.html','aniversarios/index.html','jogos/index.html','jogos/flappy-gappy/index.html','privacidade/index.html','adicionar-artista/config.js'])A.ok(ex(p),p);for(const i of ids)A.ok(ex(`personalidades/${i}/index.html`),i);for(const p of['dados','gerar.js','seo.js','testes.js','montar.js','.github','.git','node_modules'])A.ok(!ex(p),p);const publicPage=rd(o+'/personalidades/index.html');A.match(publicPage,/<script src="\/js\/app\.js\?v=[0-9a-f]{12}"/);A.match(publicPage,/<link rel="stylesheet" href="\/css\/style\.css\?v=[0-9a-f]{12}"/);A.ok(rd(o+'/submeter-uma-letra/index.html').includes('src="https://challenges.cloudflare.com/turnstile/v0/api.js"'));const todos=[];(function w(d){for(const f of fs.readdirSync(d,{withFileTypes:true}))f.isDirectory()?w(path.join(d,f.name)):todos.push(path.join(d,f.name))})(o);A.ok(!todos.some(f=>rd(f).includes('SEGREDO-INTERNO')||(f.endsWith('.json')&&rd(f).includes('"interno"'))))});
// fixture com todos os campos
const F=path.join(tmp,'f');fs.mkdirSync(F+'/dados',{recursive:true});fs.mkdirSync(F+'/img');fs.writeFileSync(F+'/img/x.jpg','');
const base={id:'completo',nome:'Teste <b>',nomeRegisto:'N R',nascimento:'1996-08-08',ilha:'Pico',generos:['Pop'],foto:'img/x.jpg',apresentacao:'Olá',biografia:'P1\n\nP2 <script>x</script>',interno:{origem:'SEGREDO-INTERNO'},links:{youtube:'https://youtube.com/@x',spotify:'https://open.spotify.com/artist/x',instagram:'https://instagram.com/x',tiktok:'https://tiktok.com/@x',applemusic:'https://music.apple.com/x',soundcloud:'https://soundcloud.com/x',facebook:'https://facebook.com/x',bandcamp:'https://x.bandcamp.com',website:'https://x.pt',}};
const fx=(a,id='f.json')=>{fs.writeFileSync(`${F}/dados/${id}`,JSON.stringify({generos:['Pop'],artistas:a}));return `${F}/dados/${id}`};
t('ficha: sem "Nome artístico" nem "Naturalidade"; sem elementos vazios',()=>{for(const i of ids){const h=rd(`${R}/personalidades/${i}/index.html`);A.ok(!/Nome artístico|Naturalidade/.test(h),i);A.ok(!/<dd>\s*<\/dd>|<dt>\s*<\/dt>|class="links">\s*<\/div>|<p class="lead2">\s*<\/p>/.test(h),i)}const o=path.join(tmp,'minimo');gerar(fx([{id:'minimo',nome:'Minimo'}]),o);const p=rd(o+'/personalidades/minimo/index.html');A.ok(!p.includes('Ficha do artista')&&!p.includes('Encontra o artista')&&p.includes('Biografia ainda não disponível'))});
t('perfil completo: rótulos, ícones, links, escape e privacidade',()=>{const o=path.join(tmp,'o1');gerar(fx([base]),o);const h=rd(o+'/personalidades/completo/index.html');A.ok(h.includes('Nome de registo')&&h.includes('8 de agosto de 1996')&&h.includes('Idade')&&h.includes('../../img/x.jpg'));A.strictEqual((h.match(/class="btn s plat"/g)||[]).length,9);A.strictEqual((h.match(/<svg viewBox/g)||[]).length,9);A.ok(!h.includes('<script>x')&&h.includes('&lt;script&gt;'));for(const f of['personalidades/completo/index.html','data/artistas.json','sitemap.xml'])A.ok(!rd(`${o}/${f}`).includes('SEGREDO'))});
t('só aparecem botões de links preenchidos',()=>{const o=path.join(tmp,'o2');gerar(fx([{...base,links:{youtube:'https://youtube.com/@x',spotify:''}}]),o);const h=rd(o+'/personalidades/completo/index.html');A.strictEqual((h.match(/class="btn s plat"/g)||[]).length,1);A.ok(!h.includes('Spotify'))});
t('só o ano de nascimento: sem idade exata',()=>{const o=path.join(tmp,'o3');gerar(fx([{...base,nascimento:'1990'}]),o);const h=rd(o+'/personalidades/completo/index.html');A.ok(h.includes('Ano de nascimento')&&!h.includes('Idade'))});
for(const [nome,a] of[['data impossível',{...base,nascimento:'1996-15-40'}],['link http',{...base,links:{youtube:'http://x'}}],['plataforma desconhecida',{...base,links:{desconhecida:'https://x'}}],['foto inexistente',{...base,foto:'img/nao.jpg'}],['id inválido',{...base,id:'A B'}]])t('gerador rejeita: '+nome,()=>{let f=false;try{gerar(fx([a]),path.join(tmp,'o9'))}catch(e){f=true}A.ok(f)});
t('remover um artista apaga a sua pasta',()=>{const o=path.join(tmp,'o4');gerar(fx([base,{id:'outro',nome:'Outro'}]),o);A.ok(fs.existsSync(o+'/personalidades/completo'));gerar(fx([{id:'outro',nome:'Outro'}]),o);A.ok(!fs.existsSync(o+'/personalidades/completo'))});
t('44 géneros e classificação coerente',()=>{A.strictEqual(dados.generos.length,44);A.strictEqual(new Set(dados.generos).size,44);for(const a of dados.artistas)for(const g of a.generos||[])A.ok(dados.generos.includes(g),g)});
t('grupo com membros, formação, X e ligações adicionais',()=>{const o=path.join(tmp,'grupo');gerar(fx([{id:'grupo',nome:'Grupo',tipo:'Banda/Grupo',anoFormacao:'2020',membros:[{nome:'Membro',funcao:'Guitarra'}],links:{x:'https://x.com/grupo'},outrasLigacoes:['https://example.org']}]),o);const h=rd(o+'/personalidades/grupo/index.html');for(const v of ['Ano de forma\u00e7\u00e3o','2020','Membros','Guitarra','X (Twitter)','Outras ligações'])A.ok(h.includes(v),v)});
t('SEO: catálogo com nove ilhas, ligações HTML, sitemap e metadados consistentes',()=>{
  const SEO=require('./seo');
  const c=SEO.catalog(dados.artistas,dados.generos);
  A.strictEqual(c.islands.length,9);
  A.strictEqual(c.genres.length,44);
  // O catálogo cresce: validar a ocupação de cada género a partir dos dados reais.
  const normalizarGenero=g=>g.trim().normalize('NFC').toLocaleLowerCase('pt-PT');
  for(const g of c.genres){
    const esperados=dados.artistas.filter(a=>!a.demo&&(a.generos||[]).some(v=>normalizarGenero(v)===normalizarGenero(g.label))).map(a=>a.id).sort();
    A.deepStrictEqual(g.artists.map(a=>a.id).sort(),esperados,g.label);
  }
  const routes=['/youtube-news/','/youtube-news/videos/','/youtube-news/shorts/','/','/personalidades/','/areas/','/sobre/','/letras/',...require('./letras-build')(R,dados.artistas,()=>{},SEO.SITE,s=>s,path.join(tmp,'rotas')).urls.slice(1).map(u=>new URL(u).pathname),'/jogos/','/jogos/flappy-gappy/','/jogos/gappy-maps/','/jogos/gappy-flags/','/jogos/gappy-penalty/','/jogos/gappy-reaction-test/','/aniversarios/','/privacidade/','/adicionar-artista/','/ilhas/','/generos/',
    ...c.islands.map(g=>g.route),...c.genres.map(g=>g.route),...dados.artistas.map(a=>'/personalidades/'+a.id+'/')];
  const sm=rd(R+'/sitemap.xml');
  const locs=[...sm.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
  A.strictEqual(locs.length,new Set(locs).size);
  for(const u of locs)A.ok(routes.includes(new URL(u).pathname),u);
  const local=(u,base)=>{let p=new URL(u,base);if(p.origin!==SEO.SITE)return;
    const target=R+decodeURIComponent(p.pathname)+(p.pathname.endsWith('/')?'index.html':'');
    A.ok(fs.existsSync(target),p.pathname);
  };
  for(const route of routes){
    const file=route+'index.html',h=rd(R+file),url=SEO.SITE+route;
    for(const pattern of [/<title>/g,/<meta name="description"/g,/<link rel="canonical"/g])
      A.strictEqual([...h.matchAll(pattern)].length,1,route);
    A.ok(h.includes('href="'+(route==='/youtube-news/videos/'?SEO.SITE+'/youtube-news/':url)+'"')&&h.includes('og:image')&&h.includes('twitter:card'),route);
    A.strictEqual(locs.includes(url),route!=='/youtube-news/videos/'&&!h.includes('content="noindex, follow"'),route);
    const ld=JSON.parse(/application\/ld\+json">(.*?)<\/script>/s.exec(h)[1]);
    A.strictEqual(ld['@context'],'https://schema.org');
    A.ok(!/birthDate|email|SEGREDO-INTERNO/.test(JSON.stringify(ld)),route);
    for(const m of h.matchAll(/<(?:a|link|img|script)\b[^>]*?\b(?:href|src)="([^"]+)"/g))local(m[1],url);
    for(const m of h.matchAll(/property="og:image" content="([^"]+)"/g))local(m[1],url);
    if(route.startsWith('/ilhas/')||route.startsWith('/generos/'))A.strictEqual(h,rd(out+file),route);
  }
  const home=rd(R+'/index.html');
  for(const i of reais)A.ok(home.includes('href="/personalidades/'+i+'/"'),i);
  for(const i of demos)A.ok(!home.includes('href="/personalidades/'+i+'/"'),i);
  for(const g of [...c.islands,...c.genres])for(const a of g.artists){
    A.ok(rd(R+g.route+'index.html').includes('href="/personalidades/'+a.id+'/"'),g.route);
    A.ok(rd(R+'/personalidades/'+a.id+'/index.html').includes('href="'+g.route+'"'),a.id);
  }
});
t('SEO: novos géneros, acentos e colisões, banda, demonstrações e remoção',()=>{
  const o=path.join(tmp,'seo');
  const input=[{id:'novo',nome:'Novo',tipo:'Banda',ilha:'Corvo',generos:['Pós Rock','Pos-Rock']},
    {id:'demo',nome:'Demo',demo:true,ilha:'Pico',generos:['Inexistente']}];
  gerar(fx(input),o);
  const SEO=require('./seo'), c=SEO.catalog(input);
  A.strictEqual(c.genres.length,2);
  A.notStrictEqual(c.genres[0].route,c.genres[1].route);
  A.ok(rd(o+'/personalidades/novo/index.html').includes('"@type":"MusicGroup"'));
  A.ok(rd(o+'/personalidades/demo/index.html').includes('noindex, follow'));
  A.ok(!rd(o+'/sitemap.xml').includes('/ilhas/pico/'));
  A.ok(!fs.existsSync(o+'/generos/inexistente/index.html'));
  A.ok(rd(o+'/generos/pop/index.html').includes('noindex, follow'));
  A.ok(!rd(o+'/sitemap.xml').includes('/generos/pop/'));
  const current=rd(o+'/sitemap.xml');
  A.ok(current.includes('/ilhas/corvo/'));
  for(const g of c.genres)A.ok(current.includes(g.route));
  gerar(fx([]),o);
  for(const g of c.genres)A.ok(!fs.existsSync(o+g.route+'index.html'));
  A.ok(rd(o+'/ilhas/corvo/index.html').includes('noindex, follow'));
});

t('Selos profissionais sem reclamações',()=>{
 const o=path.join(tmp,'areas-publicas');
 gerar(fx([{...base,verificado:true},{id:'outro',nome:'Outro',ilha:'Pico',generos:['Pop']}]),o);
 for(const id of ['completo','outro']){const h=rd(o+'/personalidades/'+id+'/index.html'); A.ok(h.includes('area-badge')); A.ok(!h.includes('Reclamar este perfil')&&!h.includes('Perfil reclamado pelo titular'));}
 A.ok(rd(o+'/ilhas/pico/index.html').includes('area-badge'));
 A.ok(rd(o+'/generos/pop/index.html').includes('area-badge'));
 A.ok(rd(o+'/index.html').includes('area-badge'));
 A.ok(!rd(R+'/index.html').includes('pagina=gestao'));
});
t('personalidades: redirecionamentos antigos, fichas dinâmicas e datas históricas',()=>{
 const o=path.join(tmp,'biografia');gerar(fx([{id:'historico',nome:'Exemplo histórico',tipo:'Artista a solo',areaPrincipal:'desporto',areasSecundarias:['literatura'],camposArea:{Modalidade:'Futebol',Posição:'Avançado'},camposSecundarios:{literatura:{Obras:'Livro de exemplo'}},nascimento:'1890-01-01',falecimento:'1970-01-01',situacao:'Falecido',anoFormacao:'1910',anoFim:'1930',percurso:'1910–1930 — Clube fictício',nomesAlternativos:'Outro nome'}]),o);
 const h=rd(o+'/personalidades/historico/index.html');for(const v of ['Individual','Futebol','Avançado','Livro de exemplo','Idade ao falecer','80 anos','Em memória','Clube fictício'])A.ok(h.includes(v),v);A.ok(!h.includes('data-nasc='));A.ok(rd(o+'/artistas/historico/index.html').includes('0; url=/personalidades/historico/'));A.ok(!rd(o+'/sitemap.xml').includes('/artistas/historico/'));A.ok(!JSON.parse(rd(o+'/data/artistas.json')).artistas[0].aniversario);
});
console.log(`\n${n} testes passaram`+(process.exitCode?' (HÁ FALHAS)':''));
