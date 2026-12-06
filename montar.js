// Uso: node montar.js [pasta]   (por omissão: _site)
// Copia para a pasta só o que deve ficar público. Não publica dados/ (notas internas), scripts nem testes.
const fs=require('fs'),path=require('path');
const R=__dirname,OUT=path.resolve(process.argv[2]||path.join(R,'_site'));
const OBRIGATORIOS=['index.html','sitemap.xml','robots.txt','css','js','data','artistas'];
const OPCIONAIS=['artista.html','404.html','favicon.svg','img','adicionar-artista','privacidade','aniversarios'];
for(const f of OBRIGATORIOS)if(!fs.existsSync(path.join(R,f))){console.error('Falta ficheiro/pasta necessário: '+f+' (corre primeiro: node gerar.js)');process.exit(1)}
fs.rmSync(OUT,{recursive:true,force:true});fs.mkdirSync(OUT,{recursive:true});
for(const f of [...OBRIGATORIOS,...OPCIONAIS])if(fs.existsSync(path.join(R,f)))fs.cpSync(path.join(R,f),path.join(OUT,f),{recursive:true,dereference:true});
console.log('OK: site público montado em '+OUT);
