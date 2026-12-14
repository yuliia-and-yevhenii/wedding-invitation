import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.PAGES_BASE || '/';
const html = readFileSync('dist/index.html', 'utf8');
const times = [...html.matchAll(/<time datetime="([^"]+T[^"]+)"/g)].map(match => match[1]);
assert.ok(times.length >= 3 && times.every(time => time === times[0]), 'Час на листівці, в календарі й таймері має збігатися');
assert.ok(html.includes('href="#open-letter"') && html.includes('id="open-letter"'), 'Перевірте посилання на листівку');
if (process.env.RSVP_PREVIEW === 'true') {
  assert.ok(!html.includes('data-endpoint='), 'У режимі перегляду анкета не має надсилати дані');
}
const links = new Set();
for (const [,url] of html.matchAll(/(?:src|href)="(\/[^"]+)"/g)) links.add(url);
for (const [,set] of html.matchAll(/srcset="([^"]+)"/g)) {
  for (const item of set.split(',')) links.add(item.trim().split(/\s/)[0]);
}
const styles = readdirSync('dist/_astro').filter(file => file.endsWith('.css'))
  .map(file => readFileSync(join('dist/_astro', file), 'utf8')).join('\n');
for (const [,url] of (styles + html).matchAll(/url\(["']?(\/[^"')\s]+)/g)) links.add(url);
for (const asset of links) {
  assert.ok(asset.startsWith(base), 'Хибний шлях для GitHub Pages — ' + asset);
  assert.ok(existsSync(join('dist', asset.slice(base.length))), 'Відсутній файл — ' + asset);
}
for (const asset of ['decor/wing.webp','decor/tip.webp','fonts/great-vibes.woff2','fonts/cormorant-garamond.woff2']) {
  assert.ok(links.has(base + asset), 'Відсутнє посилання — ' + asset);
}
for (const path of ['__review','materials','.env','.git']) {
  assert.ok(!existsSync(join('dist',path)), 'Зайві матеріали у збірці — ' + path);
}
console.log('Перевірено ресурси сайту — ' + links.size);
