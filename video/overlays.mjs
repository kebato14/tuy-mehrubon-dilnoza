// Рисует прозрачные текстовые слои 1080×1920 для каждой сцены ролика (Chrome headless).
// Запуск: node video/overlays.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { star8Path } from '../src/ornaments.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const out = path.join(here, 'build'); mkdirSync(out, { recursive: true });
const F = `${root}/node_modules/@fontsource`;
const ff = (fam, file, style, weight) => ['cyrillic-ext', 'cyrillic', 'latin']
  .map((sub) => `@font-face{font-family:${fam};font-style:${style};font-weight:${weight};src:url(file://${F}/${file.replace('SUB', sub)})}`).join('\n');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const rule = `<svg viewBox="0 0 320 24"><path d="M8 12H130M190 12H312" stroke="#e2c182" stroke-width="1"/><path d="M130 12c10-9 20-9 30 0-10 9-20 9-30 0zM160 12c10-9 20-9 30 0-10 9-20 9-30 0z" fill="none" stroke="#e2c182" stroke-width="1"/><path d="${star8Path(5, 160, 12)}" fill="#e2c182"/></svg>`;

const css = `<meta charset="utf-8"><style>
${ff('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-600-normal.woff2', 'normal', 600)}
${ff('Cor', 'cormorant-garamond/files/cormorant-garamond-SUB-500-italic.woff2', 'italic', 500)}
${ff('Man', 'manrope/files/manrope-SUB-600-normal.woff2', 'normal', 600)}
${ff('Man', 'manrope/files/manrope-SUB-400-normal.woff2', 'normal', 400)}
html,body{margin:0;width:1080px;height:1920px;background:transparent;overflow:hidden}
.shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(14,10,14,.55) 0%,rgba(14,10,14,0) 22%,rgba(14,10,14,0) 36%,rgba(14,10,14,.84) 62%,rgba(14,10,14,.95) 100%)}
.frame{position:absolute;inset:36px;border:2px solid rgba(226,193,130,.7);border-radius:44px}
.frame::after{content:'';position:absolute;inset:12px;border:1px solid rgba(226,193,130,.35);border-radius:34px}
.box{position:absolute;left:90px;right:90px;bottom:220px;text-align:center;color:#f6ecdb}
.top{position:absolute;left:0;right:0;top:120px;text-align:center}
.k{font:600 30px Man;letter-spacing:.42em;text-transform:uppercase;color:#f0d59c;padding-left:.42em;text-shadow:0 2px 12px rgba(0,0,0,.6)}
.g{background:linear-gradient(180deg,#fff0c6 5%,#e2b96d 55%,#b38848 95%);-webkit-background-clip:text;color:transparent;filter:drop-shadow(0 4px 14px rgba(0,0,0,.55))}
.h{font:italic 500 112px/1.05 Cor}
.hh{font:italic 500 150px/1 Cor}
.amp{font:italic 500 70px/1.2 Cor;color:#e2c182;display:block}
.p{font:500 54px/1.32 Cor;font-style:italic;text-shadow:0 2px 14px rgba(0,0,0,.7)}
.p b{font-style:normal;font-weight:600;color:#fff4dc}
.rule{width:420px;margin:30px auto}.rule svg{width:100%;display:block}
.facts{display:grid;gap:26px;margin-top:10px}
.f{font:600 72px/1.1 Cor;color:#fff4dc;text-shadow:0 3px 14px rgba(0,0,0,.7)}
.fs{font:400 34px/1.35 Man;color:#e9dcc6;margin-top:4px}
.pill{display:inline-block;margin-top:40px;padding:24px 46px;border-radius:999px;background:linear-gradient(180deg,#f1d597,#c99c55);color:#22170f;font:600 34px Man}
</style>`;

const S = [
  // 1
  `<div class="shade"></div><div class="frame"></div>
   <div class="top"><div class="k">Тӯйи арӯсӣ</div></div>
   <div class="box"><div class="h g">Меҳмонони<br>гиромӣ!</div><div class="rule">${rule}</div></div>`,
  // 2
  `<div class="shade"></div><div class="frame"></div>
   <div class="box"><div class="p">Оилаҳои <b>Алиакбаровҳо</b><br>ва <b>Ҳикматовҳо</b><br>бо камоли эҳтиром ва хушнудӣ<br>Шуморо ба тӯйи арӯсии<br>фарзандонамон</div></div>`,
  // 3
  `<div class="shade"></div><div class="frame"></div>
   <div class="box"><div class="hh g">Меҳрубон</div><span class="amp">ва</span><div class="hh g">Дилноза</div><div class="rule">${rule}</div></div>`,
  // 4
  `<div class="shade"></div><div class="frame"></div>
   <div class="box"><div class="facts">
     <div><div class="f">19 декабри 2026</div><div class="fs">рӯзи шанбе</div></div>
     <div><div class="f">Соати 18:00</div></div>
     <div><div class="f">Тарабхонаи «Кристалл»</div></div>
   </div><div class="p" style="margin-top:26px">даъват менамоянд</div></div>`,
  // 5 — текст сверху, пара внизу кадра
  `<div class="shade" style="background:linear-gradient(180deg,rgba(14,10,14,.9) 0%,rgba(14,10,14,.72) 34%,rgba(14,10,14,0) 56%)"></div><div class="frame"></div>
   <div class="box" style="top:190px;bottom:auto"><div class="k" style="margin-bottom:22px">Суроға</div>
   <div class="f" style="font-size:64px">кӯчаи Абдулаҳад Қаҳҳоров, 76</div><div class="rule">${rule}</div>
   <div class="k" style="margin-bottom:22px">Нишонӣ</div>
   <div class="p">дар наздикии дарвозаи<br><b>«Колхоз России»</b></div></div>`,
  // 6
  `<div class="shade"></div><div class="frame"></div>
   <div class="box"><div class="p" style="font-size:66px">Бо ҳузури хеш<br>шодии ин рӯзи фараҳбахшро<br>бо мо шарик бошед</div></div>`,
  // 7
  `<div class="shade"></div><div class="frame"></div>
   <div class="box"><div class="p">Бо эҳтиром,</div><div class="h g" style="font-size:84px;margin-top:10px">оилаҳои Алиакбаровҳо<br>ва Ҳикматовҳо</div><div class="rule">${rule}</div>
   <div class="pill">kebato14.github.io/tuy-mehrubon-dilnoza</div></div>`,
];

S.forEach((body, i) => {
  const p = path.join(out, `ov${i + 1}.html`);
  writeFileSync(p, `<!doctype html><html><head>${css}</head><body>${body}</body></html>`);
  execFileSync(CHROME, ['--headless=new', '--hide-scrollbars', '--allow-file-access-from-files', '--window-size=1080,1920',
    '--default-background-color=00000000', '--virtual-time-budget=3000', `--screenshot=${path.join(out, `ov${i + 1}.png`)}`, `file://${p}`], { stdio: 'ignore' });
  console.log('ov', i + 1);
});
