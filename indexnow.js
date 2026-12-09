/* CS GAPPY | https://csgappy.github.io/ | Identificação do projeto; direitos de terceiros preservados. */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const SITE = 'https://csgappy.github.io';
const KEY = '34ed40b0f4724123ad803ff56ada9143';
const ROOT = path.resolve('_site');
const STATE = '.indexnow-state/urls.json';
const MANIFEST = 'indexnow-manifest.json';

function manifest() {
    const xml = fs.readFileSync(
        path.join(ROOT, 'sitemap.xml'), 'utf8'
    );

    const result = {};

    for (const match of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
        const url = new URL(match[1].trim());

        if (url.origin !== SITE) continue;

        const relative = url.pathname.replace(/^\/+/, '');
        const file = path.join(
            ROOT,
            relative.endsWith('/') || !relative
                ? relative + 'index.html'
                : relative
        );

        const content = fs.readFileSync(file);

        result[url.href] = crypto
            .createHash('sha256')
            .update(content)
            .digest('hex');
    }

    fs.writeFileSync(MANIFEST, JSON.stringify(result, null, 2));
}

async function notify() {
    const current = JSON.parse(
        fs.readFileSync(MANIFEST, 'utf8')
    );

    const previous = fs.existsSync(STATE)
        ? JSON.parse(fs.readFileSync(STATE, 'utf8'))
        : {};

    const urls = [...new Set([
        ...Object.keys(current),
        ...Object.keys(previous)
    ])].filter(url => current[url] !== previous[url]);

    if (!urls.length) {
        console.log('IndexNow: nenhuma alteração.');
        return;
    }

    for (let i = 0; i < urls.length; i += 10000) {
        const response = await fetch(
            'https://api.indexnow.org/indexnow',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json; charset=utf-8'
                },
                body: JSON.stringify({
                    host: 'csgappy.github.io',
                    key: KEY,
                    keyLocation: SITE + '/' + KEY + '.txt',
                    urlList: urls.slice(i, i + 10000)
                }),
                signal: AbortSignal.timeout(30000)
            }
        );

        if (![200, 202].includes(response.status)) {
            throw new Error(
                'IndexNow: HTTP ' + response.status
            );
        }
    }

    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    fs.writeFileSync(STATE, JSON.stringify(current, null, 2));

    console.log('IndexNow: ' + urls.length + ' URLs notificadas.');
}

if (process.argv[2] === 'manifest') {
    manifest();
} else {
    notify().catch(error => {
        console.error(error);
        process.exitCode = 1;
    });
}