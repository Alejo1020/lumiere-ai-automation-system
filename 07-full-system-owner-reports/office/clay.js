// Lumière · the clay office in 2D: photos of the 3D model (estudio/) plus people that move over them.
// Every photo has a twin that stores how tall each point is. On the same line of sight the taller point is the one
// closer to the camera, so comparing heights hides people behind desks and walls without any 3D.
// La oficina de plastilina en 2D: fotos del modelo 3D y personajes encima. Cada foto tiene una gemela con la altura de
// cada punto: en la misma línea de visión, el más alto está más cerca; así alguien pasa por detrás de un escritorio.
window.LumiClay = (() => {
  'use strict';
  const K = 56, W = 1776, H = 832, OX = 104, OY = 157, CW = 102, CH = 140, AX = 51, AY = 124, COLS = 12;   // same numbers as estudio/exportar.mjs
  const V = (document.currentScript.src.split('?')[1] || '');
  const url = n => `clay/${n}.webp${V ? '?' + V : ''}`;
  const project = (x, z, y = 0) => [OX + x * K, OY + z * K * 0.6325 - y * K * 0.7746];   // office units → photo pixels
  const load = n => { const i = new Image(); i.src = url(n); return i.decode().then(() => i); };
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const pixels = (img, w = img.naturalWidth, h = img.naturalHeight) => { const g = canvas(w, h).getContext('2d', { willReadFrequently: true }); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; };
  const red = d => { const o = new Uint8Array(d.length / 4); for (let i = 0; i < o.length; i++) o[i] = d[i * 4]; return o; };

  // ---------- light: five photos of the empty office, cross-faded by the hour / cinco fotos de la oficina, según la hora ----------
  const STOPS = [[0, 'noche'], [5.7, 'noche'], [7.2, 'manana'], [8.6, 'manana'], [11, 'mediodia'], [13.6, 'mediodia'], [16, 'tarde'], [17.1, 'tarde'], [18.3, 'ocaso'], [18.9, 'ocaso'], [20, 'noche'], [24, 'noche']];
  const mix = h => { let i = 0; while (STOPS[i + 1][0] < h) i++; const [a, b] = [STOPS[i], STOPS[i + 1]]; return [a[1], b[1], a[1] === b[1] ? 0 : (h - a[0]) / (b[0] - a[0])]; };
  const small = {}, SW = W / 16, SH = H / 16;
  let layers = {}, now = ['tarde', 'tarde', 0], tall = null, even = null;
  function mount(box) {
    for (const n of ['noche', 'manana', 'mediodia', 'tarde', 'ocaso']) {
      const i = box.querySelector(`[data-light="${n}"]`) || Object.assign(new Image(), { alt: '' }); i.dataset.light = n; if (!i.src) i.src = url('fondo-' + n); if (!i.parentNode) box.append(i);
      layers[n] = i; i.decode().then(() => { small[n] = pixels(i, SW, SH); }).catch(() => { /* that hour keeps the photo before it */ });
    }
  }
  function setHour(h) {
    let [a, b, f] = mix(h); if (!small[a]) a = small[b] ? b : 'tarde'; if (!small[b]) { b = a; f = 0; }
    now = [a, b, f];
    for (const n in layers) { const o = n === a ? 1 : n === b ? f : 0, s = layers[n].style; const v = o.toFixed(2); if (s.opacity !== v) s.opacity = v; s.zIndex = n === b && a !== b ? 1 : 0; }
  }
  // how much brighter or warmer this spot is than the even studio light / qué tan clara o cálida es la luz de ese lugar
  function tintAt(px, py) {
    const [a, b, f] = now, A = small[a], B = small[b]; if (!A || !B || !even) return [1, 1, 1];
    const cx = Math.max(1, Math.min(SW - 2, Math.round(px / 16))), cy = Math.max(1, Math.min(SH - 2, Math.round((py - 14) / 16))), out = [0, 0, 0], ref = [1, 1, 1];
    for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) { const i = ((cy + y) * SW + cx + x) * 4; if (even[i + 3] < 200) continue; for (let c = 0; c < 3; c++) { out[c] += A[i + c] * (1 - f) + B[i + c] * f; ref[c] += even[i + c]; } }
    return out.map((v, c) => ref[c] < 2 ? 1 : Math.round(Math.max(0.36, Math.min(1.16, v / ref[c])) * 32) / 32);
  }

  // ---------- people / personajes ----------
  const sheets = {};
  async function sheet(n) {
    const [img, high] = await Promise.all([load(n), load(n + '-altura')]), w = high.naturalWidth, raw = red(pixels(high)), h = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) h[i] = raw[i] || Math.max(raw[i - 1] || 0, raw[i + 1] || 0, raw[i - w] || 0, raw[i + w] || 0);   // grow one pixel so outlines are not cut / crece un píxel
    sheets[n] = { data: pixels(img), h, w: img.naturalWidth, hw: w };
  }
  const essentials = names => Promise.all([load('altura').then(i => { tall = red(pixels(i)); }), load('parejo').then(i => { even = pixels(i, SW, SH); }), ...names.map(sheet)]);

  const FLOOR = 6, BIAS = 4;   // heights are stored at 75 steps per unit
  function draw(g, actor, name, frame, px, py, ring) {
    const S = sheets[name]; if (!S || !tall) return;
    px = Math.round(px); py = Math.round(py);
    const t = tintAt(px, py), key = [frame, px, py, t, ring, name].join(); if (!actor.cell) { actor.cell = canvas(CW, CH); actor.cg = actor.cell.getContext('2d'); actor.img = actor.cg.createImageData(CW, CH); }
    if (actor.key !== key) {
      actor.key = key; const o = actor.img.data, ox = frame % COLS * CW, oy = Math.floor(frame / COLS) * CH; let k = 0;
      for (let y = 0; y < CH; y++) for (let x = 0; x < CW; x++, k += 4) {
        const sx = px - AX + x, sy = py - AY + y, there = sx >= 0 && sy >= 0 && sx < W && sy < H ? tall[sy * W + sx] : 0, i = ((oy + y) * S.w + ox + x) * 4;
        let a = S.data[i + 3]; if (a && S.h[((oy + y) >> 1) * S.hw + ((ox + x) >> 1)] + BIAS < there) a = 0;
        let sh = 0, r = 58, gr = 28, b = 48;
        if (a < 255 && there < FLOOR) { const dx = (x - AX) / 24.5, dy = (y - AY + 2) / 15, d = Math.sqrt(dx * dx + dy * dy); if (d < 1) sh = 92 * (1 - d * d); if (ring && Math.abs(d - 1.3) < 0.13) { sh = 235; r = 246; gr = 245; b = 241; } }
        if (!a) { o[k] = r; o[k + 1] = gr; o[k + 2] = b; o[k + 3] = sh; continue; }
        const m = a / 255, all = a + sh * (1 - m), q = a / all; o[k] = S.data[i] * t[0] * q + r * (1 - q); o[k + 1] = S.data[i + 1] * t[1] * q + gr * (1 - q); o[k + 2] = S.data[i + 2] * t[2] * q + b * (1 - q); o[k + 3] = all;
      }
      actor.cg.putImageData(actor.img, 0, 0);
    }
    g.drawImage(actor.cell, px - AX, py - AY);
  }

  // ---------- speech bubbles, same clay look / globos ----------
  const P = { plum: '#43293e', pear: '#b8446e', leaf: '#4c7a5a', gold: '#d59a2e', wood: '#8a5a3c', bone: '#f6f1e8' };
  const dot = (g, x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, line = (g, ...p) => { g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); }, rr = (g, x, y, w, h, r, how = 'fill') => { g.beginPath(); g.roundRect(x, y, w, h, r); g[how](); };
  const starPath = (g, cx, cy, R) => { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, q = i % 2 ? R * 0.52 : R; g.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); } g.closePath(); g.lineWidth = R * 0.3; g.stroke(); g.fill(); };
  const face = g => { rr(g, 58, 40, 16, 26, 8); rr(g, 106, 40, 16, 26, 8); g.beginPath(); g.arc(90, 72, 32, 0.35, Math.PI - 0.35); g.stroke(); };
  const heart = g => { g.beginPath(); g.moveTo(90, 114); g.bezierCurveTo(16, 66, 58, 16, 90, 52); g.bezierCurveTo(122, 16, 164, 66, 90, 114); g.fill(); };
  const PAINT = {
    chat: [P.plum, g => [52, 90, 128].forEach(x => dot(g, x, 73, 12))], dots: [P.plum, g => [52, 90, 128].forEach(x => dot(g, x, 73, 9))], smile: [P.plum, face], heart: [P.pear, heart],
    calendar: [P.leaf, g => { rr(g, 48, 36, 84, 74, 12, 'stroke'); g.fillRect(48, 40, 84, 18); line(g, [70, 82], [84, 96], [112, 72]); }],
    check: [P.leaf, g => { g.lineWidth = 18; line(g, [54, 76], [80, 100], [128, 46]); }], star: [P.gold, g => starPath(g, 90, 76, 38)],
    envelope: [P.plum, g => { rr(g, 44, 42, 92, 64, 10, 'stroke'); line(g, [48, 50], [90, 82], [132, 50]); }],
    person: [P.wood, g => { dot(g, 90, 50, 20); g.beginPath(); g.arc(90, 114, 36, Math.PI, 0); g.fill(); }],
    bell: [P.pear, g => { g.beginPath(); g.moveTo(52, 96); g.quadraticCurveTo(62, 88, 62, 68); g.bezierCurveTo(62, 28, 118, 28, 118, 68); g.quadraticCurveTo(118, 88, 128, 96); g.closePath(); g.fill(); g.lineWidth = 8; g.stroke(); dot(g, 90, 110, 11); }],
    alert: [P.pear, g => { rr(g, 80, 32, 20, 50, 10); dot(g, 90, 104, 12); }],
    cup: [P.wood, g => { rr(g, 52, 58, 62, 50, 14); g.lineWidth = 10; g.beginPath(); g.arc(114, 80, 16, -1.4, 1.4); g.stroke(); g.lineWidth = 7; for (const x of [70, 94]) { g.beginPath(); g.moveTo(x, 46); g.bezierCurveTo(x - 9, 38, x + 9, 32, x, 24); g.stroke(); } }]
  };
  const icons = {};
  for (const n in PAINT) {
    const c = canvas(180, 180), g = c.getContext('2d'), [color, paint] = PAINT[n]; g.lineCap = g.lineJoin = 'round';
    g.shadowColor = 'rgba(46,29,43,.45)'; g.shadowBlur = 10; g.shadowOffsetY = 5; g.fillStyle = P.bone; rr(g, 14, 12, 152, 122, 44); g.shadowColor = 'transparent'; g.beginPath(); g.moveTo(66, 126); g.quadraticCurveTo(88, 178, 94, 172); g.quadraticCurveTo(102, 168, 116, 126); g.fill();
    const hi = g.createLinearGradient(0, 10, 0, 140); hi.addColorStop(0, 'rgba(255,255,255,.9)'); hi.addColorStop(0.5, 'rgba(255,255,255,0)'); hi.addColorStop(1, 'rgba(190,160,140,.35)'); g.fillStyle = hi; rr(g, 16, 14, 148, 118, 42);
    g.fillStyle = g.strokeStyle = color; g.lineWidth = 13; paint(g); icons[n] = c;
  }
  // pop: 0..1, overshoots a little / rebota un poco al salir
  function bubble(g, name, x, y, pop, size = 1) { const e = Math.min(1, pop), k = 1 + 2.7 * (e - 1) ** 3 + 1.7 * (e - 1) ** 2, s = 88 * size * Math.max(0.05, k); g.drawImage(icons[name] || icons.chat, x - s / 2, y - s * 0.95, s, s); }
  function star(g, x, y, r) { g.fillStyle = g.strokeStyle = '#efb743'; g.lineJoin = 'round'; starPath(g, x, y, r); }
  return { K, W, H, project, mount, setHour, tintAt, sheet, essentials, draw, bubble, star, url, sheets };
})();
