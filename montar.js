/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
const fs = require('fs'), path = require('path');
const R = __dirname, OUT = path.resolve(process.argv[2] || path.join(R, '_site'));

const OBRIGATORIOS = ['index.html', 'sitemap.xml', 'robots.txt', 'css', 'js', 'data', 'artistas', 'personalidades', 'ilhas', 'generos'];

const OPCIONAIS = ['artista.html', '404.html', 'favicon.svg', 'img', 'adicionar-artista', 'reclamar-perfil', 'gestao', 'privacidade', 'aniversarios', 'areas', 'sobre', 'jogos', 'letras', 'submeter-uma-letra', 'candidatura-ao-diretorio', 'youtube-news', 'google881f308692600ead.html'];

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

// Integrar apenas na versão pública, sem alterar os ficheiros gerados.
function integrarAnalytics(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) integrarAnalytics(file);
        else if (entry.name.endsWith('.html')) {
            const rel = path.relative(OUT, file).split(path.sep).join('/');
            // Excluir redirecionamentos, validações e perfis não indexáveis.
            if (rel.startsWith('artistas/') || rel === 'artista.html' || rel === 'adicionar-artista/index.html' || rel === '404.html') continue;
            const html = fs.readFileSync(file, 'utf8');
            if (!/<\/head>/i.test(html) || /<meta[^>]+name="robots"[^>]+content="[^" ]*noindex/i.test(html)) continue;
            fs.writeFileSync(file, html.replace(/<\/head>/i, '<link rel="stylesheet" href="/css/analytics.css"><script defer src="/js/analytics.js"></script></head>'));
        }
    }
}
console.log("Navegação uniforme: " + require("./navegacao")(OUT) + " páginas");
integrarAnalytics(OUT);
// CS GAPPY — favicon oficial em todas as páginas, incluindo as geradas futuramente.
function integrarFavicon(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) integrarFavicon(file);
        else if (entry.name.endsWith('.html')) {
            const html = fs.readFileSync(file, 'utf8');
            if (!/<\/head\s*>/i.test(html)) continue; // preservar ficheiros de validação Google
            const clean = html.replace(/<link\b[^>]*\brel\s*=\s*["'](?:shortcut icon|icon|apple-touch-icon(?:-precomposed)?)["'][^>]*>/gi, '');
            fs.writeFileSync(file, clean.replace(/<\/head\s*>/i, '<link rel="icon" href="/img/marca/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/img/marca/favicon.png"></head>'));
        }
    }
}
integrarFavicon(OUT);


console.log('OK: site público montado em ' + OUT);