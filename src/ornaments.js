// Генераторы национальных орнаментов (SVG): хатам (8-конечная звезда),
// розетта-сузани, майоликовый угол, гирих-фон.

export const C = {
  ivory: '#f6efe3',
  ivory2: '#efe4d1',
  emerald: '#0f4a3c',
  emeraldDeep: '#0a3129',
  turq: '#2c9a94',
  turqLight: '#7cc7bd',
  sand: '#d8c19c',
  gold: '#b8935a',
  goldLight: '#dcc08a',
  cobalt: '#1f4f7a',
};

const f = (n) => +n.toFixed(2);

/** Вершины 8-конечной звезды (хатам), радиус R */
export function star8Points(R, cx = 0, cy = 0, rot = 0) {
  const r = R * 0.7654; // пересечение двух квадратов
  const pts = [];
  for (let i = 0; i < 16; i++) {
    const a = rot + (i * Math.PI) / 8 - Math.PI / 2;
    const rr = i % 2 === 0 ? R : r;
    pts.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]);
  }
  return pts;
}

export function star8Path(R, cx = 0, cy = 0, rot = 0) {
  return 'M' + star8Points(R, cx, cy, rot).map(([x, y]) => `${f(x)} ${f(y)}`).join('L') + 'Z';
}

function petal(cx, cy, len, wid, angle) {
  // заострённый лепесток (миндалевидный) от центра наружу
  const a = angle;
  const x2 = cx + len * Math.cos(a), y2 = cy + len * Math.sin(a);
  const nx = -Math.sin(a) * wid, ny = Math.cos(a) * wid;
  const mx = cx + len * 0.5 * Math.cos(a), my = cy + len * 0.5 * Math.sin(a);
  return `M${f(cx)} ${f(cy)}Q${f(mx + nx)} ${f(my + ny)} ${f(x2)} ${f(y2)}Q${f(mx - nx)} ${f(my - ny)} ${f(cx)} ${f(cy)}Z`;
}

/** Розетта в духе сузани / изразца */
export function rosetteSVG({ size = 200, palette = 'tile' } = {}) {
  const P = palette === 'gold'
    ? { a: 'none', b: C.gold, c: C.gold, d: C.goldLight, line: C.gold, fillOp: 0 }
    : { a: C.emerald, b: C.turq, c: C.ivory, d: C.gold, line: C.gold, fillOp: 1 };
  const R = 100;
  let s = `<svg viewBox="-100 -100 200 200" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg">`;
  s += `<circle r="98" fill="${P.a}" fill-opacity="${P.fillOp}" stroke="${P.line}" stroke-width="1.2"/>`;
  s += `<circle r="92" fill="none" stroke="${P.line}" stroke-width=".6" stroke-dasharray="1.5 3"/>`;
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    s += `<path d="${petal(0, 0, 88, 13, a)}" fill="${P.b}" fill-opacity="${palette === 'gold' ? 0 : 0.95}" stroke="${P.line}" stroke-width=".9"/>`;
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    s += `<path d="${petal(0, 0, 62, 15, a)}" fill="${P.c}" fill-opacity="${palette === 'gold' ? 0 : 1}" stroke="${P.line}" stroke-width=".9"/>`;
  }
  s += `<path d="${star8Path(38)}" fill="${palette === 'gold' ? 'none' : P.a}" stroke="${P.d}" stroke-width="1.4"/>`;
  s += `<path d="${star8Path(24, 0, 0, Math.PI / 8)}" fill="${palette === 'gold' ? 'none' : P.d}" stroke="${P.d}" stroke-width="1"/>`;
  s += `<circle r="7" fill="${palette === 'gold' ? 'none' : P.c}" stroke="${P.d}" stroke-width="1"/>`;
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 + Math.PI / 16;
    s += `<circle cx="${f(95 * Math.cos(a) * 0.86)}" cy="${f(95 * Math.sin(a) * 0.86)}" r="1.8" fill="${P.d}"/>`;
  }
  return s + '</svg>';
}

/**
 * Майоликовый угол с фестончатым краем (вдохновлён изразцами медресе).
 * Центр медальона в углу (0,0), рисуется четверть.
 */
export function cornerSVG() {
  const R = 300;
  let s = `<svg viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMinYMin meet">`;
  s += `<defs>
    <clipPath id="cq"><rect x="0" y="0" width="320" height="320"/></clipPath>
    <radialGradient id="cg" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="scale(300)">
      <stop offset="0" stop-color="${C.emerald}"/><stop offset=".72" stop-color="${C.emeraldDeep}"/><stop offset="1" stop-color="#082721"/>
    </radialGradient></defs>`;
  s += `<g clip-path="url(#cq)">`;
  // фестончатый край
  const n = 9; let d = `M0 0L${R} 0`;
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * (Math.PI / 2), a1 = ((i + 1) / n) * (Math.PI / 2);
    const x1 = R * Math.cos(a1), y1 = R * Math.sin(a1);
    d += `A${f(R * Math.sin(Math.PI / 4 / n) * 1.25)} ${f(R * Math.sin(Math.PI / 4 / n) * 1.25)} 0 0 1 ${f(x1)} ${f(y1)}`;
  }
  d += 'Z';
  s += `<path d="${d}" fill="url(#cg)" stroke="${C.gold}" stroke-width="3"/>`;
  s += `<path d="${d}" fill="none" stroke="${C.goldLight}" stroke-width="1" transform="scale(.94)"/>`;
  // кольца
  s += `<circle r="250" fill="none" stroke="${C.gold}" stroke-width="1.2"/>`;
  s += `<circle r="244" fill="none" stroke="${C.turqLight}" stroke-width=".8" stroke-dasharray="2 5"/>`;
  // пояс лепестков
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * (Math.PI / 2);
    const cx = 196 * Math.cos(a), cy = 196 * Math.sin(a);
    s += `<path d="${petal(cx - 36 * Math.cos(a), cy - 36 * Math.sin(a), 72, 14, a)}" fill="${C.turq}" stroke="${C.ivory}" stroke-width="1.1"/>`;
  }
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) / 12) * (Math.PI / 2);
    s += `<path d="${star8Path(13, 222 * Math.cos(a), 222 * Math.sin(a), a)}" fill="${C.gold}" />`;
    s += `<circle cx="${f(160 * Math.cos(a))}" cy="${f(160 * Math.sin(a))}" r="3" fill="${C.goldLight}"/>`;
  }
  s += `<circle r="150" fill="${C.ivory}" stroke="${C.gold}" stroke-width="2"/>`;
  // внутренняя розетта
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * (Math.PI / 2);
    s += `<path d="${petal(0, 0, 140, 22, a)}" fill="${C.emerald}" stroke="${C.gold}" stroke-width="1"/>`;
  }
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * (Math.PI / 2);
    s += `<path d="${petal(0, 0, 110, 15, a)}" fill="${C.turq}" stroke="${C.ivory}" stroke-width="1"/>`;
  }
  s += `<path d="${star8Path(70)}" fill="${C.ivory}" stroke="${C.gold}" stroke-width="2"/>`;
  s += `<path d="${star8Path(46, 0, 0, Math.PI / 8)}" fill="${C.gold}" />`;
  s += `</g></svg>`;
  return s;
}

/** Плитка гирих-узора для фона (CSS background) */
export function girihTile(color = C.gold, op = 0.16) {
  const s = 80;
  const st = star8Path(22, 40, 40);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${s}" height="${s}" viewBox="0 0 80 80">
    <g fill="none" stroke="${color}" stroke-opacity="${op}" stroke-width="1">
      <path d="${st}"/>
      <path d="M40 18L40 0M40 62L40 80M18 40L0 40M62 40L80 40"/>
      <path d="M24.4 24.4L0 0M55.6 24.4L80 0M24.4 55.6L0 80M55.6 55.6L80 80"/>
      <rect x="31" y="31" width="18" height="18" transform="rotate(45 40 40)"/>
    </g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function starSVG(color = C.gold) {
  return `<svg viewBox="-50 -50 100 100" xmlns="http://www.w3.org/2000/svg">
    <path d="${star8Path(46)}" fill="none" stroke="${color}" stroke-width="2"/>
    <path d="${star8Path(34, 0, 0, Math.PI / 8)}" fill="none" stroke="${color}" stroke-width="1.2"/>
    <circle r="9" fill="none" stroke="${color}" stroke-width="1.2"/>
  </svg>`;
}

/** Разделитель: линия — звезда — линия */
export function ruleSVG(color = C.gold) {
  return `<svg viewBox="0 0 220 24" xmlns="http://www.w3.org/2000/svg">
    <path d="M0 12H86M134 12H220" stroke="${color}" stroke-width="1"/>
    <path d="${star8Path(10, 110, 12)}" fill="none" stroke="${color}" stroke-width="1.2"/>
    <circle cx="110" cy="12" r="2.6" fill="${color}"/>
    <circle cx="92" cy="12" r="1.6" fill="${color}"/><circle cx="128" cy="12" r="1.6" fill="${color}"/>
  </svg>`;
}
