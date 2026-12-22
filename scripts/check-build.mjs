import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const base = process.env.PAGES_BASE || '/';
const html = readFileSync('dist/index.html', 'utf8');
assert.ok(html.split('</head>')[0].includes('<meta name="robots" content="noindex, nofollow">'), 'У запрошенні має бути тег robots із noindex, nofollow');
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
for (const asset of ['decor/ivory-wing.webp','decor/ivory-tip.webp','fonts/great-vibes.woff2','fonts/cormorant-garamond.woff2']) {
  assert.ok(links.has(base + asset), 'Відсутнє посилання — ' + asset);
}
for (const path of ['__review','materials','.env','.git','decor/wing.webp','decor/tip.webp']) {
  assert.ok(!existsSync(join('dist',path)), 'Зайві матеріали у збірці — ' + path);
}
console.log('Перевірено ресурси сайту — ' + links.size);

const target = Number(html.match(/data-countdown="(\d+)"/)?.[1]);
const dayEnd = Number(html.match(/data-day-end="(\d+)"/)?.[1]);
assert.equal(target, Date.parse(times[0]), 'Таймер має відлічувати до початку весілля');
assert.ok(dayEnd > target && dayEnd - target <= 25 * 3600000, 'Перевірте час закінчення дня весілля');

const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
for (const [, type, value] of html.matchAll(/\s(href|aria-labelledby|aria-describedby|for)="([^"]+)"/g)) {
  if (type === 'href' && !value.startsWith('#')) continue;
  for (const id of value.replace(/^#/, '').split(/\s+/)) {
    assert.ok(ids.has(id), 'Посилання на відсутній елемент — ' + id);
  }
}
for (const [, url] of html.matchAll(/property="og:(?:url|image)" content="([^"]+)"/g)) {
  assert.equal(new URL(url).protocol, 'https:', 'Для прев’ю потрібна абсолютна HTTPS-адреса');
}

const calendar = readFileSync('dist/wedding.ics', 'utf8').replaceAll('\r\n ', '');
const eventUtc = new Date(target).toISOString().replace(/[-:]/g, '').replace('.000Z', 'Z');
assert.ok(calendar.includes('DTSTART:' + eventUtc + '\r\n'), 'Дата в календарі має збігатися з таймером');
const preview = html.match(/property="og:image" content="([^"]+)"/)?.[1];
if (preview && process.env.PAGES_ORIGIN) {
  const root = new URL(base, process.env.PAGES_ORIGIN);
  if (preview.startsWith(root.href)) {
    assert.ok(existsSync(join('dist', preview.slice(root.href.length))), 'Зображення для месенджерів відсутнє у збірці');
  }
}

const saveLink = html.match(/<a\b[^>]*\bdata-google-calendar="([^"]+)"[^>]*>/);
assert.ok(saveLink, 'Відсутня кнопка додавання події');
assert.ok(saveLink[0].includes(`href="${base}wedding.ics"`) && !/\sdownload\b/.test(saveLink[0]),
  'iOS має отримувати пряме посилання на подію без примусового завантаження');
const endUtc = new Date(dayEnd).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
assert.ok(calendar.includes('DTEND:' + endUtc + '\r\n'), 'Весілля в календарі має завершуватись опівночі');
const google = new URL(saveLink[1].replaceAll('&amp;', '&'));
assert.equal(google.searchParams.get('dates'), eventUtc + '/' + endUtc);
