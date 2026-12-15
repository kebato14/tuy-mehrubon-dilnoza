// Ветка жасмина (SVG)
export const jasmine = (() => {
  const flower = (x, y, r, rot) => {
    let p = '';
    for (let i = 0; i < 5; i++) {
      const a = rot + (i * Math.PI * 2) / 5;
      const px = x + Math.cos(a) * r * 0.55, py = y + Math.sin(a) * r * 0.55;
      p += `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${(r * 0.55).toFixed(1)}" ry="${(r * 0.28).toFixed(1)}" transform="rotate(${((a * 180) / Math.PI).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})"/>`;
    }
    return `<g class="fl">${p}<circle cx="${x}" cy="${y}" r="${(r * 0.16).toFixed(1)}" class="fc"/></g>`;
  };
  const leaf = (x, y, l, a) => `<path class="lf" d="M${x} ${y}q${(l * 0.5 * Math.cos(a - 0.5)).toFixed(1)} ${(l * 0.5 * Math.sin(a - 0.5)).toFixed(1)} ${(l * Math.cos(a)).toFixed(1)} ${(l * Math.sin(a)).toFixed(1)}q${(-l * 0.5 * Math.cos(a + 0.5) + 0).toFixed(1)} ${(-l * 0.5 * Math.sin(a + 0.5)).toFixed(1)} ${(-l * Math.cos(a)).toFixed(1)} ${(-l * Math.sin(a)).toFixed(1)}z"/>`;
  return `<svg viewBox="0 0 220 220" aria-hidden="true"><path class="br" d="M0 30C60 40 100 70 130 120S170 200 175 220" /><path class="br" d="M0 95c40 0 70 20 85 55"/>
${leaf(40, 36, 34, -0.3)}${leaf(95, 75, 30, 1.9)}${leaf(128, 118, 34, 0.2)}${leaf(60, 110, 26, 2.4)}${leaf(155, 170, 28, 2.6)}
${flower(70, 45, 22, 0.2)}${flower(118, 92, 18, 0.9)}${flower(30, 72, 14, 0.4)}${flower(150, 145, 20, 0.1)}${flower(88, 140, 13, 1.2)}${flower(20, 22, 11, 0.6)}</svg>`;
})();
