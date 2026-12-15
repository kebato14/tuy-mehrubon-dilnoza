import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/500-italic.css';
import '@fontsource/manrope/400.css';
import '@fontsource/manrope/600.css';
import './style.css';
import { T, unit, detectLang } from './i18n.js';
import { star8Path } from './ornaments.js';
import { jasmine } from './jasmine.js';

// 19.12.2026 18:00 по Душанбе (UTC+5) = 13:00 UTC. Окончание — ориентировочно 23:00.
const EVENT = { start: Date.UTC(2026, 11, 19, 13), end: Date.UTC(2026, 11, 19, 18) };
const PLACE_Q = 'Тарабхонаи Кристалл, улица Абдулахада Каххорова 76, Душанбе';

const $ = (s) => document.querySelector(s);
const root = document.documentElement;
const mqRM = matchMedia('(prefers-reduced-motion: reduce)');
const conn = navigator.connection || {};
const LITE = mqRM.matches || conn.saveData || (navigator.deviceMemory && navigator.deviceMemory <= 2) ||
  (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) || !hasWebGL() ||
  new URLSearchParams(location.search).has('lite');
if (LITE) root.classList.add('lite');
if (mqRM.matches) root.classList.add('rm');

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch (e) { return false; }
}

// ---------- иконки и орнаменты ----------
const ICONS = {
  cal: '<rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r=".9"/><circle cx="12" cy="14.5" r=".9"/><circle cx="15.5" cy="14.5" r=".9"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  pin: '<path d="M12 21s-6.5-6.2-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.8-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4"/>',
  route: '<circle cx="6" cy="18" r="2"/><circle cx="18" cy="6" r="2"/><path d="M8 18h6.5a3.5 3.5 0 0 0 0-7h-5a3.5 3.5 0 0 1 0-7H16"/>',
  share: '<circle cx="18" cy="5.5" r="2.3"/><circle cx="6" cy="12" r="2.3"/><circle cx="18" cy="18.5" r="2.3"/><path d="M8 11l7.8-4.3M8 13l7.8 4.3"/>',
};
document.querySelectorAll('[data-ic]').forEach((el) => {
  el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[el.dataset.ic]}</svg>`;
});
$('.rule').innerHTML = `<svg viewBox="0 0 320 24" aria-hidden="true"><path d="M8 12H130M190 12H312" stroke="currentColor" stroke-width=".8"/><path d="M130 12c10-9 20-9 30 0-10 9-20 9-30 0zM160 12c10-9 20-9 30 0-10 9-20 9-30 0z" fill="none" stroke="currentColor" stroke-width=".8"/><path d="${star8Path(5, 160, 12)}" fill="currentColor"/><circle cx="4" cy="12" r="2" fill="currentColor"/><circle cx="316" cy="12" r="2" fill="currentColor"/></svg>`;
// запасные кольца (SVG), если нет WebGL / облегчённый режим
$('.rings-space').innerHTML = `<svg class="rings-svg" viewBox="0 0 200 110" aria-hidden="true"><defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3d9a0"/><stop offset=".5" stop-color="#c99a52"/><stop offset="1" stop-color="#f0cf8e"/></linearGradient></defs><ellipse cx="80" cy="58" rx="40" ry="40" fill="none" stroke="url(#gg)" stroke-width="7"/><ellipse cx="120" cy="58" rx="40" ry="40" fill="none" stroke="url(#gg)" stroke-width="7"/></svg>`;
document.querySelectorAll('.jasmine').forEach((el) => (el.innerHTML = jasmine));

// ---------- язык ----------
let lang = detectLang();
let L = T[lang];

const icsDate = (ms) => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
function applyLinks() {
  const q = encodeURIComponent(PLACE_Q);
  $('#mapBtn').href = `https://www.google.com/maps/search/?api=1&query=${q}`;
  $('#routeBtn').href = `https://www.google.com/maps/dir/?api=1&destination=${q}`;
  $('#yaLink').href = `https://yandex.ru/maps/?text=${q}`;
  const g = new URLSearchParams({
    action: 'TEMPLATE', text: L.calTitle, dates: `${icsDate(EVENT.start)}/${icsDate(EVENT.end)}`,
    details: L.calDetails + '\n' + location.href.split('?')[0], location: `${L.place}, ${L.addr}`, ctz: 'Asia/Dushanbe',
  });
  $('#gcalLink').href = 'https://calendar.google.com/calendar/render?' + g.toString();
  const icsHref = $('#calBtn').getAttribute('href').replace(/tuy(-ru)?\.ics/, L.ics);
  $('#icsLink').setAttribute('href', icsHref);
  // на Android .ics открывается неудобно — сразу Google Календарь
  if (/Android/i.test(navigator.userAgent)) {
    $('#calBtn').href = $('#gcalLink').href; $('#calBtn').removeAttribute('download'); $('#calBtn').target = '_blank';
  } else $('#calBtn').setAttribute('href', icsHref);
  $('#credits').textContent = L.creditText;
}

function applyLang(next, save) {
  lang = next; L = T[lang];
  root.lang = lang === 'tj' ? 'tg' : 'ru';
  document.title = L.title;
  document.querySelectorAll('[data-i18n]').forEach((el) => { const v = L[el.dataset.i18n]; if (typeof v === 'string') el.textContent = v; });
  document.querySelectorAll('[data-i18n-html]').forEach((el) => { el.innerHTML = L[el.dataset.i18nHtml]; });
  document.querySelectorAll('.lang [data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
  $('#musicBtn').setAttribute('aria-label', L.musicAria);
  if (save) try { localStorage.setItem('tuy-lang', lang); } catch (e) {}
  applyLinks(); setMusicUI(); tick();
}
document.querySelectorAll('.lang [data-lang]').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); applyLang(b.dataset.lang, true); }));

// ---------- отсчёт ----------
const units = { d: 86400000, h: 3600000, m: 60000, s: 1000 };
function tick() {
  const now = Date.now();
  const label = $('#countLabel'), row = $('#countRow'), msg = $('#countMsg');
  if (now < EVENT.start) {
    let left = EVENT.start - now;
    label.textContent = L.countL; row.hidden = false; msg.hidden = true;
    for (const u of ['d', 'h', 'm', 's']) {
      const n = Math.floor(left / units[u]); left -= n * units[u];
      row.querySelector(`[data-u="${u}"]`).textContent = u === 'd' ? n : String(n).padStart(2, '0');
      row.querySelector(`[data-l="${u}"]`).textContent = unit(lang, u, n);
    }
  } else {
    const during = now < EVENT.end;
    label.textContent = during ? L.duringL : L.afterL;
    row.hidden = true; msg.hidden = false; msg.textContent = during ? L.duringM : L.afterM;
    $('#countdown').classList.toggle('is-live', during);
  }
}
setInterval(tick, 1000);

// ---------- музыка ----------
const audio = $('#bgm');
var playing = false;
function setMusicUI() {
  const b = $('#musicBtn'); if (!b) return;
  b.setAttribute('aria-pressed', String(playing));
  b.classList.toggle('is-on', playing);
  b.querySelector('.music__label').textContent = playing ? L.musicOn : L.musicOff;
}
let fadeId = 0;
function fade(to, ms, done) {
  const id = ++fadeId, from = audio.volume, t0 = performance.now();
  const step = (t) => {
    if (id !== fadeId) return; // новая плавность отменяет старую
    const k = Math.min(1, (t - t0) / ms);
    audio.volume = Math.min(1, Math.max(0, from + (to - from) * k));
    k < 1 ? requestAnimationFrame(step) : done && done();
  };
  requestAnimationFrame(step);
}
function playMusic() {
  audio.volume = 0; const p = audio.play();
  playing = true; setMusicUI();
  if (p && p.catch) p.catch(() => { playing = false; setMusicUI(); });
  fade(0.5, 1800);
}
function stopMusic() { playing = false; setMusicUI(); fade(0, 500, () => audio.pause()); }
$('#musicBtn').addEventListener('click', (e) => { e.stopPropagation(); userTouched = true; playing ? stopMusic() : playMusic(); });
// музыка начинается после первого касания страницы (браузеры не дают играть без жеста)
let userTouched = false;
const firstTouch = (e) => {
  if (userTouched) return; userTouched = true;
  if (e.target.closest && e.target.closest('a,button,summary')) return; // ссылки/кнопки — не мешаем
  playMusic();
};
document.addEventListener('pointerdown', firstTouch, { once: false, passive: true });

// ---------- поделиться ----------
$('#shareBtn').addEventListener('click', async () => {
  const url = location.href.split('?')[0];
  try {
    if (navigator.share) { await navigator.share({ title: L.calTitle, text: L.shareText, url }); return; }
    await navigator.clipboard.writeText(`${L.shareText}\n${url}`);
    toast(L.copied);
  } catch (e) {}
});
function toast(text) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = text;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2200);
}

// ---------- галерея ----------
const PH = [1, 2, 3, 4, 5, 6, 7];
const gal = $('#gal'), lb = $('#lb'), lbImg = $('#lbImg');
gal.innerHTML = PH.map((n, i) => `<button type="button" class="ph" data-i="${i}"><img src="./img/p${n}-s.webp" loading="lazy" decoding="async" alt=""></button>`).join('');
let cur = 0;
const show = (i) => { cur = (i + PH.length) % PH.length; lbImg.src = `./img/p${PH[cur]}.webp`; };
gal.addEventListener('click', (e) => {
  const b = e.target.closest('.ph'); if (!b) return;
  show(+b.dataset.i);
  if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
});
$('#lbClose').onclick = () => lb.close();
$('#lbPrev').onclick = (e) => { e.stopPropagation(); show(cur - 1); };
$('#lbNext').onclick = (e) => { e.stopPropagation(); show(cur + 1); };
lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
addEventListener('keydown', (e) => { if (!lb.open) return; if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
let sx = null;
lb.addEventListener('touchstart', (e) => { sx = e.touches[0].clientX; }, { passive: true });
lb.addEventListener('touchend', (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) show(cur + (dx < 0 ? 1 : -1)); sx = null; });

applyLang(lang, false);
requestAnimationFrame(() => root.classList.add('ready'));

// ---------- 3D ----------
if (!LITE) {
  import('./scene3d.js').then(({ createScene }) => {
    const s = createScene($('#gl'), $('.rings-space'), { lowPower: matchMedia('(pointer: coarse)').matches });
    root.classList.add('gl-on');
    s.onSlow(() => { s.stop(); root.classList.remove('gl-on'); root.classList.add('lite'); });
    if (matchMedia('(pointer: fine)').matches) {
      addEventListener('pointermove', (e) => s.setPointer((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
    } else {
      addEventListener('deviceorientation', (e) => {
        if (e.gamma == null) return;
        s.setPointer(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
      }, { passive: true });
    }
  }).catch(() => root.classList.add('lite'));
}
