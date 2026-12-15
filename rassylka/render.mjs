// Рендерит обложки ссылки (og.jpg — тадж., og-ru.jpg — рус.) и баннер для рассылки 1080×1920.
// Запуск: node rassylka/render.mjs
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { jasmine } from '../src/jasmine.js';
import { star8Path } from '../src/ornaments.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const F = `${root}/node_modules/@fontsource`;
const ff = (fam, file, style, weight) => ['cyrillic-ext', 'cyrillic', 'latin']
  .map((sub) => `@font-face{font-family:${fam};font-style:${style};font-weight:${weight};src:url(file://${F}/${file.replace('SUB', sub)})}`).join('\n');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const rings = `<svg viewBox="0 0 200 120" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff1c8"/><stop offset=".35" stop-color="#d9ad62"/><stop offset=".65" stop-color="#8f6a32"/><stop offset="1" stop-color="#f3d593"/></linearGradient>
<linearGradient id="b" x1="1" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9d2"/><stop offset=".4" stop-color="#e0b089"/><stop offset=".7" stop-color="#9a6c4c"/><stop offset="1" stop-color="#f6d2b0"/></linearGradient></defs>
<ellipse cx="78" cy="64" rx="42" ry="40" fill="none" stroke="url(#a)" stroke-width="8"/>
<ellipse cx="122" cy="64" rx="42" ry="40" fill="none" stroke="url(#b)" stroke-width="8"/>
<path d="M100 31a42 40 0 0 1 0 66" fill="none" stroke="url(#a)" stroke-width="8"/>
<path d="${star8Path(5, 100, 14)}" fill="#f3d593"/></svg>`;
const rule = `<svg viewBox="0 0 320 24"><path d="M8 12H130M190 12H312" stroke="#d2ae6d" stroke-width=".9"/><path d="M130 12c10-9 20-9 30 0-10 9-20 9-30 0zM160 12c10-9 20-9 30 0-10 9-20 9-30 0z" fill="none" stroke="#d2ae6d" stroke-width=".9"/><path d="${star8Path(5, 160, 12)}" fill="#d2ae6d"/></svg>`;
const pattern = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cg fill='none' stroke='%23d2ae6d' stroke-width='.8'%3E%3Cpath d='M40 8l9 23 23 9-23 9-9 23-9-23-23-9 23-9z'/%3E%3Cpath d='M17 17h46v46H17z' transform='rotate(45 40 40)'/%3E%3Ccircle cx='40' cy='40' r='6'/%3E%3C/g%3E%3C/svg%3E")`;

const base = (w, h) => `<meta charset="utf-8"><style>
${ff('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-600-normal.woff2', 'normal', 600)}
${ff('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-500-italic.woff2', 'italic', 500)}
${ff('Man', 'manrope/files/manrope-SUB-600-normal.woff2', 'normal', 600)}
${ff('Man', 'manrope/files/manrope-SUB-400-normal.woff2', 'normal', 400)}
*{box-sizing:border-box}
html,body{margin:0;width:${w}px;height:${h}px;overflow:hidden;color:#f4ead9;
 background:radial-gradient(90% 70% at 50% 18%,#33253a 0%,#1c1620 50%,#120f14 100%)}
.pat{position:absolute;inset:0;opacity:.07;background-image:${pattern};background-size:96px}
.glow{position:absolute;left:50%;top:0;width:${w}px;height:${h * 0.6}px;transform:translateX(-50%);background:radial-gradient(closest-side,rgba(240,200,130,.18),transparent 70%)}
.jas{position:absolute;pointer-events:none}.jas svg{width:100%;height:auto;display:block}
.jas .fl{fill:#f7f0e4;stroke:#e7d8bd;stroke-width:.5}.jas .fc{fill:#e8c36e}.jas .lf{fill:#2f4a35;opacity:.85}.jas .br{fill:none;stroke:#4a3a2a;stroke-width:2}
.tl{left:-12px;top:-12px}.br2{right:-12px;bottom:-12px;transform:rotate(180deg)}
.names{font:italic 500 1px/0.98 Cor;background:linear-gradient(180deg,#fbe7b8 10%,#d9b06a 55%,#a87f42 95%);-webkit-background-clip:text;color:transparent;white-space:nowrap}
.amp{color:#d2ae6d;-webkit-text-fill-color:#d2ae6d}
.k{font:600 1px Man;text-transform:uppercase;color:#f0d59c}
</style>`;

const T = {
  tj: { g: 'Меҳрубон', k: 'Тӯйи арӯсӣ', and: 'ва', inv: 'Оилаҳои Алиакбаровҳо ва Ҳикматовҳо<br>Шуморо ба тӯйи арӯсӣ даъват менамоянд', date: '19 декабри 2026', dow: 'рӯзи шанбе', time: '18:00', tl: 'оғози тӯй', place: '«Кристалл»', pl: 'тарабхона, ш. Душанбе' },
  ru: { g: 'Мехрубон', k: 'Свадебное приглашение', and: 'и', inv: 'Семьи Алиакбаровых и Хикматовых<br>приглашают Вас на свадьбу', date: '19 декабря 2026', dow: 'суббота', time: '18:00', tl: 'начало', place: '«Кристалл»', pl: 'ресторан, г. Душанбе' },
};

const og = (L) => `<!doctype html><html><head>${base(1200, 630)}<style>
.photo{position:absolute;left:110px;top:44px;width:400px;height:542px;padding:7px;border-radius:50% 50% 16px 16px/36% 36% 16px 16px;background:linear-gradient(160deg,#f6dea8,#a9844a 40%,#e9c785 70%,#8f6a32);box-shadow:0 24px 60px rgba(0,0,0,.55)}
.photo div{width:100%;height:100%;border-radius:inherit;background:url(file://${root}/public/img/hero-1100.webp) 50% 30%/cover}
.c{position:absolute;left:540px;right:30px;top:0;bottom:0;text-align:center}
.rings{width:170px;margin:70px auto 0;filter:drop-shadow(0 8px 18px rgba(240,200,130,.3))}
.k{font-size:20px;letter-spacing:.4em;margin-top:8px;padding-left:.4em}
.names{font-size:84px;margin-top:10px}.names span{display:block}.amp{font-size:46px;line-height:1.15}
.rule{width:300px;margin:12px auto 0}
.f{margin-top:16px;font:600 34px Cor;color:#f4ead9}.f i{font-style:normal;color:#d2ae6d;padding:0 14px}
.s{margin-top:6px;font:400 20px Man;color:#d9cbb4}
.jas{width:230px}.tl{z-index:2}
</style></head><body><div class="pat"></div><div class="glow"></div>
<div class="jas tl">${jasmine}</div><div class="jas br2">${jasmine}</div><div class="photo"><div></div></div>
<div class="c"><div class="rings">${rings}</div><div class="k">${L.k}</div>
<div class="names"><span>${L.g}</span><span class="amp">${L.and}</span><span>Дилноза</span></div>
<div class="rule">${rule}</div>
<div class="f">${L.date}<i>·</i>${L.time}<i>·</i>${L.place}</div>
<div class="s">${L.dow} · ${L.pl}</div></div></body></html>`;

const banner = (L, url) => `<!doctype html><html><head>${base(1080, 1920)}<style>
.arch{position:absolute;left:70px;right:70px;top:120px;bottom:90px;border:3px solid rgba(210,174,109,.6);border-radius:50% 50% 36px 36px/330px 330px 36px 36px;background:linear-gradient(180deg,rgba(42,29,40,.45),rgba(18,15,20,.65));box-shadow:inset 0 0 0 14px rgba(18,15,20,0),inset 0 0 0 16px rgba(210,174,109,.22)}
.c{position:absolute;left:110px;right:110px;top:200px;text-align:center}
.photo{width:520px;height:620px;margin:0 auto;padding:9px;border-radius:50% 50% 20px 20px/36% 36% 20px 20px;background:linear-gradient(160deg,#f6dea8,#a9844a 40%,#e9c785 70%,#8f6a32);box-shadow:0 30px 70px rgba(0,0,0,.55)}
.photo div{width:100%;height:100%;border-radius:inherit;background:url(file://${root}/public/img/hero-1100.webp) 50% 30%/cover}
.rings{width:230px;margin:-70px auto 0;position:relative;filter:drop-shadow(0 10px 20px rgba(0,0,0,.6))}
.k{font-size:28px;letter-spacing:.42em;margin-top:24px;padding-left:.42em}
.names{font-size:98px;line-height:1;margin-top:10px}.amp{font-size:52px;padding:0 .2em}
.rule{width:480px;margin:26px auto 0}
.dear{font:italic 500 54px Cor;color:#f4ead9;margin-top:22px}
.inv{font:italic 500 40px/1.3 Cor;color:#d9cbb4;margin-top:10px}
.facts{display:grid;grid-template-columns:1fr 1fr 1fr;margin-top:36px;border-top:2px solid rgba(210,174,109,.35);border-bottom:2px solid rgba(210,174,109,.35);padding:34px 0}
.fa+.fa{border-left:2px solid rgba(210,174,109,.35)}
.fb{font:600 50px/1.1 Cor;color:#f4ead9;white-space:nowrap}.fs{font:400 26px/1.35 Man;color:#d9cbb4;margin-top:8px}
.link{display:inline-block;margin-top:40px;padding:26px 50px;border-radius:999px;background:linear-gradient(180deg,#f1d597,#c99c55);color:#22170f}
.lk{font:600 22px Man;letter-spacing:.3em;text-transform:uppercase}.lu{font:600 32px Man;margin-top:6px}
.jas{width:340px}
</style></head><body><div class="pat"></div><div class="glow"></div><div class="arch"></div>
<div class="jas tl">${jasmine}</div><div class="jas br2">${jasmine}</div>
<div class="c"><div class="photo"><div></div></div><div class="rings">${rings}</div><div class="k">${L.k}</div>
<div class="names">${L.g}<span class="amp">${L.and}</span>Дилноза</div>
<div class="rule">${rule}</div>
<div class="dear">Меҳмонони гиромӣ!</div>
<div class="inv">${L.inv}</div>
<div class="facts"><div class="fa"><div class="fb">19 декабри</div><div class="fs">соли 2026<br>${L.dow}</div></div>
<div class="fa"><div class="fb">18:00</div><div class="fs">${L.tl}</div></div>
<div class="fa"><div class="fb">${L.place}</div><div class="fs">тарабхона<br>ш. Душанбе</div></div></div>
<div class="link"><div class="lk">Даъватнома ва харита</div><div class="lu">${url}</div></div>
</div></body></html>`;

function shot(name, html, w, h, out) {
  const p = path.join(here, name + '.html');
  writeFileSync(p, html);
  execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', `--window-size=${w},${h}`,
    '--virtual-time-budget=4000', `--screenshot=${out}`, `file://${p}`], { stdio: 'ignore' });
  console.log('ok', out);
}
shot('og', og(T.tj), 1200, 630, path.join(here, 'og.png'));
shot('og-ru', og(T.ru), 1200, 630, path.join(here, 'og-ru.png'));
shot('banner', banner(T.tj, 'kebato14.github.io/tuy-mehrubon-dilnoza'), 1080, 1920, path.join(here, 'banner-tj.png'));
