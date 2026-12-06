const fs = require('fs'), path = require('path');
const R = __dirname, OUT = path.resolve(process.argv[2] || path.join(R, '_site'));

const OBRIGATORIOS = ['index.html', 'sitemap.xml', 'robots.txt', 'css', 'js', 'data', 'artistas', 'ilhas', 'generos'];

const OPCIONAIS = ['artista.html', '404.html', 'favicon.svg', 'img', 'adicionar-artista', 'privacidade', 'aniversarios', 'google881f308692600ead.html'];

const INDEXNOW = '34ed40b0f4724123ad803ff56ada9143';

for (const f of OBRIGATORIOS) {
    if (!fs.existsSync(path.join(R, f))) {
        console.error('Falta ficheiro/pasta necessário: ' + f);
        process.exit(1);
    }
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

for (const f of [...OBRIGATORIOS, ...OPCIONAIS]) {
    if (fs.existsSync(path.join(R, f))) {
        fs.cpSync(path.join(R, f), path.join(OUT, f), {
            recursive: true,
            dereference: true
        });
    }
}

fs.writeFileSync(path.join(OUT, INDEXNOW + '.txt'), INDEXNOW);

console.log('OK: site público montado em ' + OUT);