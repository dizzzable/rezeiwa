import fs from 'node:fs';
import assert from 'node:assert/strict';
import { preview } from 'vite';

// Проверка двуязычности собранного сайта: заголовки и текст должны
// отличаться для /docs/... и /en/docs/..., а не дублировать друг друга.
const cases = [
  ['docs/modules/how-to/neix-connect/index.html', 'en/docs/modules/how-to/neix-connect/index.html', 'Какая у вас сборка', 'Identify your installation', 'Продолжить подключение', 'Resume setup'],
  ['docs/modules/how-to/extensions/index.html', 'en/docs/modules/how-to/extensions/index.html', 'Как выбрать формат', 'Choose the package format', 'Изолированные плагины', 'Sandboxed plugins'],
  ['docs/getting-started/updating/index.html', 'en/docs/getting-started/updating/index.html', 'NEIX и официальный каталог', 'NEIX and the official catalog', '20261226050000_extension_source_envelope', '20261226050000_extension_source_envelope'],
  ['docs/getting-started/installation/index.html', 'en/docs/getting-started/installation/index.html', 'Установка', 'Installation', 'Где установить панель и кабинет?', 'Where will the panel and cabinet run?'],
  ['docs/panel/payments/index.html', 'en/docs/panel/payments/index.html', 'Платежи и шлюзы', 'Payments and gateways', 'Telegram Stars', 'Telegram Stars'],
  ['docs/bot/bot-map/index.html', 'en/docs/bot/bot-map/index.html', 'Карта бота', 'Bot map', 'Четыре типа узлов', 'Node kinds'],
  ['docs/getting-started/proxies/index.html', 'en/docs/getting-started/proxies/index.html', 'Домены и обратный прокси', 'Domains and reverse proxies', 'Рекомендуем', 'Recommended'],
  ['docs/index.html', 'en/docs/index.html', 'Введение', 'Introduction', 'Из чего состоит продукт', 'What it consists of'],
];

let failed = 0;
for (const [ruPath, enPath, ruTitle, enTitle, ruText, enText] of cases) {
  const ru = fs.readFileSync(`build/client/${ruPath}`, 'utf8');
  const en = fs.readFileSync(`build/client/${enPath}`, 'utf8');

  const ruTitleOk = ru.includes(ruTitle);
  const enTitleOk = en.includes(enTitle);
  const ruTextOk = ru.includes(ruText);
  const enTextOk = en.includes(enText);
  // Английская страница не должна содержать русский заголовок этой же страницы.
  const enNotRu = !en.includes(ruTitle);

  const ok = ruTitleOk && enTitleOk && ruTextOk && enTextOk && enNotRu;
  if (!ok) failed++;
  console.log(
    `${ok ? 'OK  ' : 'FAIL'} ${ruPath}\n` +
    `       ru title=${ruTitleOk} ru text=${ruTextOk} | en title=${enTitleOk} en text=${enTextOk} en-no-ru=${enNotRu}`,
  );
}

// A 200 response can still be the home page, which fails hydration on an article URL.
const server = await preview({ configFile: 'vite.preview.ts', preview: { host: '127.0.0.1', port: 0, open: false } });
try {
  const { port } = server.httpServer.address();
  const root = 'build/client';
  const pages = fs.globSync('**/index.html', { cwd: root });
  // Each overview section needs a walkthrough in the directory and the static build.
  const directories = ['', '/en'].map(prefix => {
    const path = `${prefix}/docs/modules`;
    const html = fs.readFileSync(`${root}${path}/index.html`, 'utf8');
    const localized = prefix ? '.en' : '';
    const content = 'content/docs/modules';
    const groups = JSON.parse(fs.readFileSync(`${content}/meta${localized}.json`, 'utf8')).pages;
    const targets = [];
    const illustrations = new Map();
    for (const group of groups.filter(g => g !== 'index' && g !== 'how-to')) {
      const overview = fs.readFileSync(`${content}/${group}${localized}.mdx`, 'utf8');
      const article = fs.readFileSync(`${root}${path}/${group}/index.html`, 'utf8');
      const entries = overview.split(/^## /m).slice(1);
      assert.ok(entries.length, `Empty group: ${group}`);
      for (const section of entries) {
        const slug = section.match(/\]\(\/docs\/modules\/how-to\/([\w-]+)\)/)?.[1];
        assert.ok(slug, `No guide for ${section.split('\n')[0]}`);
        const url = `${path}/how-to/${slug}`;
        assert.ok(article.includes(`href="${url}"`), `Missing overview link: ${url}`);
        const guide = fs.readFileSync(`${content}/how-to/${slug}${localized}.mdx`, 'utf8');
        assert.ok(guide.split(/\r?\n/).includes(`moduleGroup: ${group}`), `Wrong group for ${url}`);
        const images = [...guide.matchAll(/!\[[^\]]+\]\((\/[^)]+)\)/g)];
        assert.ok(images.length && guide.includes('3. ') && guide.includes('<Callout'), `Incomplete guide: ${url}`);
        for (const [, src] of images) {
          assert.ok(src.includes(prefix ? '/en-' : '/ru-') && fs.existsSync(root + src), `Invalid image ${src}`);
        }
        const rendered = fs.readFileSync(`${root}${url}/index.html`, 'utf8');
        const shots = [...rendered.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/g)];
        assert.equal(shots.length, images.length, `Missing rendered illustration: ${url}`);
        assert.equal(guide.split(prefix ? '*Demo · ' : '*Демопример · ').length - 1, images.length, `Missing example caption: ${url}`);
        for (const [, src] of shots) {
          assert.ok(src.startsWith('data:image/') || fs.existsSync(root + src), `Broken image ${src} on ${url}`);
          assert.ok(!illustrations.has(src), `Screenshot reused by ${illustrations.get(src)} and ${url}`);
          illustrations.set(src, url);
        }
        targets.push(slug);
      }
    }
    const finder = html.split('class="module-finder not-prose"')[1]?.split('</section></div>')[0] ?? '';
    const entries = [...finder.matchAll(/href="(?:\/en)?\/docs\/modules\/how-to\/([\w-]+)"/g)].map(m => m[1]);
    assert.equal(new Set(targets).size, targets.length, `Duplicate walkthroughs: ${path}`);
    assert.deepEqual(entries.sort(), targets.sort(), `Directory coverage: ${path}`);
    console.log(`${prefix || '/ru'}: ${illustrations.size} иллюстраций с подписями.`);
    return targets;
  });
  assert.deepEqual(directories[0], directories[1], 'Module counts differ between languages');
  console.log(`Модули: ${directories[0].length} прямых ссылок на каждом языке.`);
  for (const file of pages) {
    const path = `/${file.replaceAll('\\', '/').slice(0, -'index.html'.length)}`;
    const expected = fs.readFileSync(`${root}/${file}`, 'utf8');
    const english = path.startsWith('/en/');
    const sibling = english ? path.slice(3) : `/en${path}`;
    assert.ok(fs.existsSync(`${root}${sibling}index.html`), `No translation for ${path}`);
    for (const [, href] of expected.matchAll(/<a\b[^>]*\bhref="(\/(?:en\/)?docs(?:\/[^"?#]*)?)"/g)) {
      const target = href.replace(/\/$/, '');
      assert.equal(target.startsWith('/en/'), english, `${path} links to the wrong language: ${href}`);
      assert.ok(fs.existsSync(`${root}${target}/index.html`), `${path} links to missing ${href}`);
      assert.ok(fs.existsSync(`${root}${target}.data`), `Missing navigation data for ${target}`);
    }
    for (const url of new Set([path, path.replace(/\/$/, '') || '/'])) {
      const response = await fetch(`http://127.0.0.1:${port}${url}`, { headers: { Accept: 'text/html' } });
      assert.equal(response.status, 200, url);
      assert.ok((await response.text()) === expected, `Wrong HTML at ${url}`);
    }
  }
  console.log(`${pages.length} страниц: проверены пары переводов и внутренние ссылки.`);
} finally {
  await server.close();
}
console.log(failed === 0 ? '\nПроверки языков и прямых ссылок прошли.' : `\nПровалов: ${failed}`);
process.exitCode = failed === 0 ? 0 : 1;
