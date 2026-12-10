/* CS GAPPY | https://csgappy.github.io/ | Navegação pública centralizada. */
const fs=require('fs'),path=require('path');
module.exports=function integrarNavegacao(out){
 const home=fs.readFileSync(path.join(out,'index.html'),'utf8');
 const absolute=s=>s.replace(/\b(href|src)="(?!https?:|\/|mailto:)([^" ]+)"/g,(_,k,v)=>`${k}="/${v}"`);
 // CS GAPPY: corrigir apenas hiperligações públicas, nunca endpoints de envio.
 const candidaturas=s=>s.replace(/(<a\b[^>]*?\bhref\s*=\s*)(["'])(?:https:\/\/script\.google\.com\/macros\/s\/AKfycbyt2IBFLNEZrBtoheZvoeROJgDZm7HHe9VSOkEcSGe9AklxMNkL_7yLuPTnHiHNp0G3jw\/exec|(?:\.\.\/)*\/?adicionar-artista\/)(\2)/gi,(_,prefix,q)=>prefix+q+'/candidatura-ao-diretorio/'+q);
 const header=candidaturas(absolute(home.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)[0])).replace(/href="\/adicionar-artista\/"/g,'href="/candidatura-ao-diretorio/"').replace('<header>','<header class="site-header">').replace(/<li>\s*<a[^>]*href="\/areas\/"[^>]*>Áreas<\/a>\s*<\/li>/g,'').replace(/(<li>\s*<a[^>]*>Candidatura ao diretório<\/a>\s*<\/li>)/,'$1<li><a href="/submeter-uma-letra/">Submeter uma letra</a></li>');
 const footer=candidaturas(absolute(home.match(/<footer\b[^>]*>[\s\S]*?<\/footer>/i)[0])).replace('<footer>','<footer class="site-footer">');
 // CS GAPPY — cursor crítico inline em todos os documentos HTML.
 const cursor=fs.readFileSync(path.join(out,'css','cursor.css'),'utf8');
 let count=0;
 function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){walk(f);continue;}if(!e.name.endsWith('.html'))continue;
 const rel=path.relative(out,f).split(path.sep).join('/');
 if(rel.startsWith('artistas/')||rel.startsWith('gestao/')||rel.startsWith('reclamar-perfil/')||rel==='artista.html'||rel.endsWith('revisao.html'))continue;
 let h=fs.readFileSync(f,'utf8');if(!/<header\b/i.test(h)||!/<main\b/i.test(h)||!/<\/head>/i.test(h))continue;
 const active=rel.startsWith('youtube-news/')?'/youtube-news/':rel.startsWith('jogos/')?'/jogos/':rel.startsWith('letras/')?'/letras/':rel.startsWith('aniversarios/')?'/aniversarios/':rel.startsWith('personalidades/')||rel.startsWith('ilhas/')||rel.startsWith('generos/')?'/personalidades/':rel.startsWith('areas/')?'/areas/':rel.startsWith('sobre/')?'/sobre/':rel==='index.html'?'/':null;
 const nav=active?header.replace(`href="${active}"`,`href="${active}" aria-current="${rel==='index.html'?'location':'page'}"`):header;
 const old=h.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)[0];
 const full=old.match(/<button\b[^>]*data-fullscreen[^>]*>[\s\S]*?<\/button>/i);
 h=h.replace(old,()=>nav);if(full&&!rel.startsWith('letras/'))h=h.replace(/<main\b[^>]*>/i,m=>m+'<div class="site-full-tools">'+full[0]+'</div>');
 if(/<footer\b/i.test(h))h=h.replace(/<footer\b[^>]*>[\s\S]*?<\/footer>/i,()=>footer);else h=h.replace(/<\/main>/i,'</main>'+footer);
 if(rel.startsWith('letras/'))h=h.replace(/<button\b[^>]*data-fullscreen[^>]*>[\s\S]*?<\/button>/gi,'');

 h=h.replace(/<\/head>/i,'<link rel="stylesheet" href="/css/navegacao.css?v=cursor-4"><script defer src="/js/navegacao.js?v=cursor-4"></script></head>');
 h=h.replace(/href="(?:\.\.\/)*\/?adicionar-artista\/"/g,'href="/candidatura-ao-diretorio/"');h=h.replace(/href="(?:\.\.\/|\.\/|\/)*css\/style\.css(?:\?[^"]*)?"/g,'href="/css/style.css?v=fundo-26"');fs.writeFileSync(f,candidaturas(h));count++;
 }}walk(out);
 const legacy=path.join(out,'adicionar-artista','index.html');
 if(fs.existsSync(legacy))fs.writeFileSync(legacy,'<!doctype html><!-- CS GAPPY --><html lang="pt-PT"><head><meta charset="utf-8"><meta name="robots" content="noindex, follow"><meta http-equiv="refresh" content="0;url=/candidatura-ao-diretorio/"><title>Candidatura | CS GAPPY</title></head><body><a href="/candidatura-ao-diretorio/">Candidatura ao diretório</a></body></html>');
 // CS GAPPY — aplicar também a páginas sem navegação comum e futuros jogos.
 function cursorGlobal(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,e.name);if(e.isDirectory()){cursorGlobal(f);continue;}if(!e.name.endsWith('.html'))continue;let h=fs.readFileSync(f,'utf8');if(!/<head\b[^>]*>/i.test(h))continue;h=h.replace(/<style\b[^>]*id=["']csg-cursor-css["'][^>]*>[\s\S]*?<\/style>/gi,'');h=h.replace(/<head\b[^>]*>/i,m=>m+'<style id="csg-cursor-css">'+cursor+'</style>');fs.writeFileSync(f,h);}}cursorGlobal(out);
 return count;
};
