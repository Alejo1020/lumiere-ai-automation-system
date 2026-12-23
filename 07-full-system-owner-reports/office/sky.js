// Lumière · Oficina de IA — the Sonoran sky behind the office: dithered pixel art that follows the clock.
// El cielo de Scottsdale detrás de la oficina: pixel art con tramado que sigue el reloj (amanecer, día, atardecer, noche).
window.LumiSky = (() => {
  'use strict';
  // hour, sky top, sky middle, sky at the horizon, far ridge, near ridge, ground.
  // Top and middle stay dark enough for bone text at every hour. / Arriba y al medio siempre dan contraste al texto claro.
  const KEYS = [
    [0,    '#170E1D', '#271830', '#46294A', '#2C1A30', '#1F1222', '#241623'],
    [5,    '#170E1D', '#2A1932', '#54304F', '#301C34', '#211324', '#271825'],
    [6.4,  '#33234A', '#7A3A5B', '#E39A78', '#5B3350', '#3B2137', '#4B2F38'],
    [8,    '#34536C', '#466A7E', '#D9C3A0', '#6A5063', '#4A3144', '#7D5C4B'],
    [12,   '#2F526D', '#41687E', '#BFCBBB', '#6B5566', '#4B3546', '#84624E'],
    [16.5, '#34506A', '#4D6A7D', '#DDBB92', '#6B4E60', '#4A3043', '#7F5B49'],
    [18.6, '#3A2147', '#8C3058', '#EE9E68', '#5E2C4B', '#381E35', '#532F38'],
    [20,   '#1D1124', '#3A2140', '#7A3C5A', '#371E38', '#231425', '#2B1A27'],
    [21.5, '#170E1D', '#271830', '#46294A', '#2C1A30', '#1F1222', '#241623'],
    [24,   '#170E1D', '#271830', '#46294A', '#2C1A30', '#1F1222', '#241623']
  ].map(k => k.map((v, i) => i ? [1, 3, 5].map(o => parseInt(v.slice(o, o + 2), 16)) : v));
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + 0.5) / 16);
  const css = c => `rgb(${c.map(Math.round).join(',')})`;
  function palette(h) {
    let i = 1; while (KEYS[i][0] < h) i++;
    const a = KEYS[i - 1], b = KEYS[i], t = (h - a[0]) / (b[0] - a[0]);
    return a.slice(1).map((c, j) => c.map((v, n) => v + (b[j + 1][n] - v) * t));
  }
  // Camelback Mountain, seen from Old Town: head on the left, hump on the right. Heights 0-1 along the ridge.
  // Camelback, la montaña de Scottsdale: cabeza a la izquierda, joroba a la derecha.
  const CAMEL = [[0, 0.05], [0.10, 0.22], [0.19, 0.55], [0.25, 0.62], [0.29, 0.50], [0.36, 0.42], [0.45, 0.66], [0.55, 0.95], [0.61, 1], [0.70, 0.84], [0.82, 0.45], [0.93, 0.16], [1, 0.04]];
  const lerpLine = (pts, x) => { for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i]; return y0 + (y1 - y0) * (x - x0) / (x1 - x0); } return 0; };
  const noise = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };

  function saguaro(g, x, base, h, color) {
    g.fillStyle = color; x = Math.round(x);
    g.fillRect(x, base - h, 3, h);
    g.fillRect(x - 4, base - Math.round(h * 0.45), 4, 2); g.fillRect(x - 4, base - Math.round(h * 0.75), 2, Math.round(h * 0.3));
    g.fillRect(x + 3, base - Math.round(h * 0.55), 4, 2); g.fillRect(x + 5, base - Math.round(h * 0.88), 2, Math.round(h * 0.35));
  }

  // w, h, horizon and sun.x in art pixels (same pixel size as the office) / en píxeles de arte, del mismo tamaño que la oficina
  const BAND = 24;   // the light strip at the horizon stays low, away from the text / la franja clara queda abajo, lejos del texto
  function draw(cv, { w, h, horizon, hour, sunX, sunY }) {
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const g = cv.getContext('2d'), [top, mid, low, far, near, ground] = palette(hour);
    const img = g.createImageData(w, h), d = img.data, hz = Math.max(1, horizon);
    const LEVELS = 9;   // few bands + dithering = pixel-art gradient / pocas bandas + tramado
    for (let y = 0; y < hz; y++) {
      for (let x = 0; x < w; x++) {
        const up = y < hz - BAND, p = up ? y / Math.max(1, hz - BAND) : (y - hz + BAND) / BAND;
        const t = Math.min(1, Math.floor(p * LEVELS + BAYER[(y & 3) * 4 + (x & 3)]) / LEVELS), c0 = up ? top : mid, c1 = up ? mid : low;
        const o = (y * w + x) * 4;
        d[o] = c0[0] + (c1[0] - c0[0]) * t; d[o + 1] = c0[1] + (c1[1] - c0[1]) * t; d[o + 2] = c0[2] + (c1[2] - c0[2]) * t; d[o + 3] = 255;
      }
    }
    g.putImageData(img, 0, 0);

    // stars, fading with the light / estrellas
    const dark = hour < 5 || hour > 21 ? 1 : hour < 6.4 ? (6.4 - hour) / 1.4 : hour > 19 ? (hour - 19) / 2 : 0;
    if (dark > 0) for (let i = 0; i < w / 7; i++) {
      g.fillStyle = `rgba(246, 240, 225, ${(0.25 + noise(i + 3) * 0.6) * dark})`;
      g.fillRect(Math.floor(noise(i) * w), Math.floor(noise(i + 77) * hz * 0.7), 1, 1);
    }
    // sun 6-19 h, moon the rest: both rise and set behind Camelback / sol y luna salen y se ponen detrás de la montaña
    const isSun = hour >= 5.6 && hour <= 19.2;
    const p = isSun ? (hour - 5.6) / 13.6 : ((hour + 24 - 19.2) % 24) / 10.4;
    const r = isSun ? 11 : 8, cy = sunY || Math.round(hz - Math.sin(p * Math.PI) * (hz - 34)) + 4, cx = Math.round(sunX + (sunY ? 0 : (p - 0.5) * 34));
    if (sunY) g.globalAlpha = Math.min(1, Math.sin(p * Math.PI) * 3.5);   // phones: no free path to the horizon, so it fades in place / celular: aparece y se va en su sitio
    const disc = (R, color) => { g.fillStyle = color; for (let yy = -R; yy <= R; yy++) { const hw = Math.round(Math.sqrt(R * R - yy * yy)); g.fillRect(cx - hw, cy + yy, hw * 2 + 1, 1); } };
    disc(r + 9, isSun ? 'rgba(255, 214, 160, 0.10)' : 'rgba(230, 232, 225, 0.05)'); disc(r + 4, isSun ? 'rgba(255, 214, 160, 0.18)' : 'rgba(230, 232, 225, 0.08)');
    disc(r, isSun ? '#FFE3B5' : '#E6E8E1');
    if (!isSun) { g.fillStyle = '#C9CBC6'; g.fillRect(cx - 3, cy - 3, 3, 2); g.fillRect(cx + 2, cy + 1, 2, 2); g.fillRect(cx - 2, cy + 4, 2, 1); }

    g.globalAlpha = 1;
    // ridges / montañas
    const camelW = Math.min(300, w * 0.62), camelX = sunX - camelW * 0.56, camelH = Math.min(34, hz * 0.26);
    for (let x = 0; x < w; x++) {
      const roll = 7 + Math.sin(x / 31) * 3 + Math.sin(x / 13 + 2) * 1.6;
      const u = (x - camelX) / camelW, peak = u > 0 && u < 1 ? lerpLine(CAMEL, u) * camelH + noise(x >> 1) * 1.4 : 0;
      const fy = Math.round(Math.max(roll + 3, peak)), ny = Math.round(4 + Math.sin(x / 23 + 1) * 2 + Math.sin(x / 7) * 0.8);
      g.fillStyle = css(far); g.fillRect(x, hz - fy, 1, fy);
      if (peak > roll + 6 && (x + fy) % 5 === 0) { g.fillStyle = css(far.map((v, i) => v + (low[i] - v) * 0.22)); g.fillRect(x, hz - fy + 2, 1, Math.round(fy * 0.35)); }
      g.fillStyle = css(near); g.fillRect(x, hz - ny, 1, ny);
    }
    // ground with scrub / suelo con matorrales
    g.fillStyle = css(ground); g.fillRect(0, hz, w, h - hz);
    const speck = css(ground.map((v, i) => v + (near[i] - v) * 0.45)), lit = css(ground.map((v, i) => v + (low[i] - v) * 0.16));
    for (let i = 0; i < (w * (h - hz)) / 900; i++) {
      const x = Math.floor(noise(i + 11) * w), y = hz + 3 + Math.floor(noise(i + 31) * (h - hz - 4));
      g.fillStyle = i % 3 ? speck : lit; g.fillRect(x, y, 2 + (i % 3), 1);
    }
    const plantColor = css(near.map(v => v * 0.82));
    for (const [k, hh] of [[0.03, 22], [0.985, 26], [0.34, 13], [0.70, 15]]) saguaro(g, k * (w - 8) + 2, hz + 2, hh, plantColor);
  }
  return { draw, palette };
})();
