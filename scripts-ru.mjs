// После сборки: dist/ru/index.html — русская версия со своей обложкой ссылки
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
const src = readFileSync('dist/index.html', 'utf8');
const h = src
  .replace('<html lang="tg">', '<html lang="ru">')
  .replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<base href="../">')
  .replace(/<title>[^<]*<\/title>/, '<title>Свадьба · Мехрубон и Дилноза · 19.12.2026</title>')
  .replace(/<meta name="description" content="[^"]*"/, '<meta name="description" content="Семьи Алиакбаровых и Хикматовых приглашают на свадьбу Мехрубона и Дилнозы. 19 декабря 2026, 18:00, ресторан «Кристалл», Душанбе.">'.slice(0, -1))
  .replace(/<meta property="og:locale" content="[^"]*"/, '<meta property="og:locale" content="ru_RU"')
  .replace(/<meta property="og:title" content="[^"]*"/, '<meta property="og:title" content="Свадьба · Мехрубон и Дилноза"')
  .replace(/<meta property="og:description" content="[^"]*"/, '<meta property="og:description" content="19 декабря 2026 · 18:00 · ресторан «Кристалл», Душанбе. Приглашаем Вас на свадьбу."')
  .replace(/(<meta property="og:url" content="[^"]*)"/, '$1ru/"')
  .replace(/og\.jpg"/g, 'og-ru.jpg"')
  .replace(/<meta property="og:image:alt" content="[^"]*"/, '<meta property="og:image:alt" content="Свадьба — Мехрубон и Дилноза, 19 декабря 2026, ресторан «Кристалл»"')
  .replace('<script>', "<script>window.__LANG='ru';");
mkdirSync('dist/ru', { recursive: true });
writeFileSync('dist/ru/index.html', h);
console.log('dist/ru/index.html ok');
