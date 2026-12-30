/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
const fs = require('fs'), path = require('path');
const { createHash } = require('node:crypto');
const R = __dirname, OUT = path.resolve(process.argv[2] || path.join(R, '_site'));

const OBRIGATORIOS = ['index.html', 'sitemap.xml', 'robots.txt', 'css', 'js', 'data', 'artistas', 'personalidades', 'ilhas', 'generos'];

const OPCIONAIS = ['artista.html', '404.html', 'favicon.svg', 'img', 'adicionar-artista', 'reclamar-perfil', 'gestao', 'privacidade', 'aniversarios', 'areas', 'sobre', 'jogos', 'letras', 'submeter-uma-letra', 'candidatura-ao-diretorio', 'youtube-news', 'google881f308692600ead.html'];

const INDEXNOW = '34ed40b0f4724123ad803ff56ada9143';
const ADSENSE = '<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-6968472705062990" crossorigin="anonymous"></script>';
OBRIGATORIOS.push('ads.txt');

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
const assetVersions = new Map();
function finalizarHtml(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) finalizarHtml(file);
        else if (entry.name.endsWith('.html')) {
            let html = fs.readFileSync(file, 'utf8');
            if (/^google-site-verification:/i.test(html.trimStart())) continue;
            // Documentos com head implícito, incluindo as páginas de serviços encerrados.
            if (!/<\/head\s*>/i.test(html)) {
                html = html.replace(/^(\s*<!doctype html>\s*(?:<!--[\s\S]*?-->\s*)?(?:<html\b[^>]*>)?)((?:\s*<meta\b[^>]*>|\s*<title>[\s\S]*?<\/title>|\s*<style>[\s\S]*?<\/style>)*)/i, '$1<head>$2</head>');
            }
            if (!/<\/head\s*>/i.test(html)) throw new Error('Cabeçalho HTML em falta: ' + file);
            html = html.replace(/<script\b[^>]*\bsrc=["']https:\/\/pagead2\.googlesyndication\.com\/pagead\/js\/adsbygoogle\.js(?:\?[^"']*)?["'][^>]*>\s*<\/script>/gi, '');
            html = html.replace(/<\/head\s*>/i, ADSENSE + '</head>');
            if (!/<a\b[^>]*\bhref=["']\/privacidade\/["']/i.test(html)) {
                const link = '<p><a href="/privacidade/">Privacidade</a></p>';
                const closing = /<\/(?:body|html)>/i;
                html = closing.test(html) ? html.replace(closing, link + '$&') : html + link;
            }
            const clean = html.replace(/<link\b[^>]*\brel\s*=\s*["'](?:shortcut icon|icon|apple-touch-icon(?:-precomposed)?)["'][^>]*>/gi, '');
            const page = path.relative(OUT, file).split(path.sep).join('/');
            const uniqueMetadata = clean
                .replace(/(<!-- CS GAPPY \| https:\/\/csgappy\.github\.io\/ \| Identificação do projeto; direitos de terceiros preservados\. -->)(?:\s*\1)+/g, '$1')
                .replace(/(<meta name="author" content="CS GAPPY">)(?:\s*\1)+/g, '$1');
            const versioned = uniqueMetadata.replace(/(<script\b[^>]*\bsrc="|<link\b[^>]*rel="stylesheet"[^>]*\bhref=")([^"]+)(")/gi,
                (tag, start, href, end) => {
                    const origin = 'https://csgappy.github.io';
                    const url = new URL(href, origin + '/' + page);
                    if (url.origin !== origin || !/\.(?:css|js)$/.test(url.pathname)) return tag;
                    const asset = path.join(OUT, url.pathname);
                    if (!assetVersions.has(asset)) {
                        const hash = fs.existsSync(asset) && createHash('sha256').update(fs.readFileSync(asset)).digest('hex').slice(0, 12);
                        assetVersions.set(asset, hash);
                    }
                    const version = assetVersions.get(asset);
                    if (!version) return tag;
                    url.searchParams.set('v', version);
                    return start + href.split(/[?#]/)[0] + url.search + url.hash + end;
                });
            fs.writeFileSync(file, versioned.replace(/<\/head\s*>/i, '<link rel="icon" href="/img/marca/favicon.png" type="image/png"><link rel="apple-touch-icon" href="/img/marca/favicon.png"></head>'));
        }
    }
}
finalizarHtml(OUT);


console.log('OK: site público montado em ' + OUT);
