// Lumière · Oficina de IA — clay office, the live demo of the system.
// Six AI agents (one per Lumière flow) work at their desks; clients walk in; only milestones animate.
// Simulation mode replays October demo events (no tokens, no messages). Live mode polls P36e - Lumière Office Feed.
// Seis agentes de IA (uno por flujo) en sus escritorios; las clientas entran caminando; solo se animan los hitos.
(() => {
  'use strict';
  const M = window.LumiMap, C = window.LumiClay;
  const { T, U } = M, { W, H } = C;
  const cv = document.getElementById('canvas'), g = cv.getContext('2d');   // people and bubbles; the rooms are photos below / personajes y globos; las salas son fotos debajo
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const params = new URLSearchParams(location.search);

  // ---------- language / idioma (?lang=en, remembered per viewer) ----------
  const I = window.LumiI18n;
  const store = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } } };
  let lang = ['es', 'en'].includes(params.get('lang')) ? params.get('lang') : (store.get('lumiere-office-lang') === 'en' ? 'en' : 'es');
  const L = () => I.STR[lang];

  // ---------- the team / el equipo (workflow key stays internal: the office shows people, not P-numbers) ----------
  const AGENTS = [
    { key: 'P30', name: 'Valentina', role: 'Recepción',     accent: '#C9A15F', sheet: 'valentina' },
    { key: 'P31', name: 'Sofía',     role: 'Atención',      accent: '#7FA67A', sheet: 'sofia' },
    { key: 'P32', name: 'Mateo',     role: 'Seguimiento',   accent: '#C9805E', sheet: 'mateo' },
    { key: 'P33', name: 'Lucía',     role: 'Agenda',        accent: '#7393B3', sheet: 'lucia' },
    { key: 'P34', name: 'Elena',     role: 'Post-servicio', accent: '#B07AA1', sheet: 'elena' },
    { key: 'P35', name: 'Daniel',    role: 'Fidelización',  accent: '#D99A3E', sheet: 'daniel' }
  ];
  const AGENT = Object.fromEntries(AGENTS.map(a => [a.key, a]));
  const CLIENT_LOOKS = ['clienta0', 'clienta1', 'clienta2', 'clienta3', 'clienta4', 'clienta5'];

  const TIPO = {
    lead_llega:              { icon: 'person',   color: '#8A6A3E' },
    cita_agendada:           { icon: 'calendar', color: '#3F7A43' },
    toque_enviado:           { icon: 'envelope', color: '#6B5A4C' },
    recordatorio_confirmado: { icon: 'check',    color: '#3F7A43' },
    resena:                  { icon: 'star',     color: '#B8862E' },
    clienta_vuelve:          { icon: 'heart',    color: '#B4445A' },
    escalamiento:            { icon: 'bell',     color: '#B4445A' },
    error:                   { icon: 'alert',    color: '#B4445A' }
  };

  // ---------- paths (BFS on half-unit tiles) / rutas ----------
  const tileOf = p => ({ c: Math.max(0, Math.min(M.COLS - 1, Math.floor(p.x / T))), r: Math.max(0, Math.min(M.ROWS - 1, Math.floor(p.y / T))) });
  const center = (c, r) => ({ x: c * T + 8, y: r * T + 8 });
  // seats are furniture: people step to the nearest free tile first / los asientos son muebles: primero al espacio libre más cercano
  function openTile(p) {
    const t = tileOf(p); if (!M.blocked[t.r][t.c]) return t;
    let best = t, far = Infinity;
    for (let r = Math.max(0, t.r - 5); r <= Math.min(M.ROWS - 1, t.r + 5); r++) for (let c = Math.max(0, t.c - 5); c <= Math.min(M.COLS - 1, t.c + 5); c++) {
      if (M.blocked[r][c]) continue; const k = center(c, r), d = Math.hypot(k.x - p.x, k.y - p.y); if (d < far) { far = d; best = { c, r }; }
    }
    return best;
  }
  function route(p, dest) {
    const from = openTile(p), to = openTile(dest), key = (c, r) => r * M.COLS + c, prev = new Map([[key(from.c, from.r), -1]]), q = [[from.c, from.r]];
    while (q.length) {
      const [c, r] = q.shift();
      if (c === to.c && r === to.r) break;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc, nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= M.COLS || nr >= M.ROWS || prev.has(key(nc, nr)) || M.blocked[nr][nc]) continue;
        prev.set(key(nc, nr), key(c, r)); q.push([nc, nr]);
      }
    }
    const out = [{ x: dest.x, y: dest.y }];
    if (prev.has(key(to.c, to.r))) for (let k = key(to.c, to.r); k !== -1; k = prev.get(k)) out.unshift(center(k % M.COLS, Math.floor(k / M.COLS)));
    // skip the first tile when it only means stepping back / sin devolverse al centro de la primera baldosa
    if (out.length > 2 && !M.blocked[tileOf(p).r][tileOf(p).c]) out.shift();
    return out;
  }

  // ---------- characters / personajes ----------
  let tale = null, before = null;   // the story being told / la historia que se está contando
  let people = [], cards = [], sparks = [], bell = 0, now = 0, afterHours = false, light = 'auto';
  const tf = () => (mode === 'sim' ? Math.sqrt(speed) : 1);   // animation pace follows the sim speed / ritmo según la velocidad
  function person(o) {
    return { x: 0, y: 0, dir: 'down', pose: 'stand', path: [], walk: 0, wait: 0, next: null, bubble: null, busy: 0, alpha: 1, speedMul: 1, claims: [], ...o };
  }
  function goTo(p, dest, then, extra) {
    p.pose = 'stand';
    p.path = route(p, dest);
    if (extra) p.path.push(...extra);
    p.next = then || null; p.wait = 0;
    if (!p.path.length && then) { p.next = null; then(); }
  }
  function later(p, ms, then) { p.wait = ms / tf(); p.next = then; }
  function say(p, icon, color, ms) { p.bubble = { icon, color, from: now, until: now + ms / tf() }; }
  const act = (p, k, ms) => { p.mood = { k, until: now + ms / tf() }; };   // wave, cheer / saludar, celebrar

  const desks = Object.fromEntries(M.DESKS.map(d => [d.id, d]));
  for (const a of AGENTS) {
    const d = desks[a.key];
    a.p = person({ name: a.name, kind: 'agent', sheet: a.sheet, x: d.seat.x, y: d.seat.y, desk: d, atDesk: true, agent: a });
    people.push(a.p);
  }
  const owner = person({ name: 'Lumière', kind: 'owner', sheet: 'lumiere',
    x: desks.OWNER.seat.x, y: desks.OWNER.seat.y, desk: desks.OWNER, atDesk: true });
  people.push(owner);
  const BOSS = { key: 'OWNER', name: 'Lumière', p: owner };

  function update(p, dt) {
    if (p.path.length) {
      const t = p.path[0], dx = t.x - p.x, dy = t.y - p.y, d = Math.hypot(dx, dy), step = 0.056 * tf() * p.speedMul * dt;
      if (Math.abs(dx) > Math.abs(dy)) p.dir = dx > 0 ? 'right' : 'left'; else if (d > 0.5) p.dir = dy > 0 ? 'down' : 'up';
      if (d <= step) { p.x = t.x; p.y = t.y; p.path.shift(); } else { p.x += dx / d * step; p.y += dy / d * step; }
      p.walk += step;
      if (!p.path.length && p.next) { const f = p.next; p.next = null; f(); }
    } else if (p.wait > 0) {
      p.wait -= dt;
      if (p.wait <= 0 && p.next) { const f = p.next; p.next = null; f(); }
    }
    p.busy = Math.max(0, p.busy - dt);
  }
  // Which photo of the sheet; the order is the one in estudio/exportar.mjs / qué foto de la hoja va
  const DIR = { down: 0, right: 1, up: 2, left: 3 }, TALKS = new Set(['chat', 'smile', 'dots']);
  let seeds = 0;
  function frameOf(p) {
    const d = DIR[p.dir], s = p.seed ?? (p.seed = ++seeds * 777), t = now + s, icon = p.bubble && p.bubble.until > now ? p.bubble.icon : '', blink = t % 3400 < 130;
    if (p.path.length) return 12 + d * 8 + Math.floor(p.walk * 0.2865) % 8;
    if (reduce) return p.pose === 'sit' ? 60 + d * 3 : p.atDesk ? 80 : d * 3;
    if (p.mood && p.mood.until > now && p.dir === 'down') return (p.mood.k === 'wave' ? 88 : 92) + Math.floor(now / 110) % 4;
    if (p.pose === 'sit') return icon === 'cup' ? 72 + d * 2 + Math.floor(t / 620) % 2 : 60 + d * 3 + (blink ? 2 : Math.floor(t / 900) % 2);
    if (p.atDesk && (p.busy > 0 || Math.floor(t / 2600) % 4)) return 80 + Math.floor(t / (p.busy > 0 ? 70 : 125)) % 8;
    if (TALKS.has(icon)) return 44 + d * 4 + Math.floor(t / 210) % 4;
    return d * 3 + (blink ? 2 : Math.floor(t / 750) % 2);
  }
  const spotOf = p => C.project(p.x / U, p.y / U);

  // ---------- clients / clientas ----------
  const ENTRY = M.SPOTS.afuera, PORCH = M.SPOTS.porche, DOOR = M.SPOTS.entrada;   // they come out from behind the front door / salen de detrás de la puerta
  const free = list => list.filter(s => !s.taken);
  const pick = list => list[Math.floor(Math.random() * list.length)];
  function spawnClient() {
    if (reduce || people.filter(p => p.kind === 'client').length >= 6) return null;
    const p = person({ kind: 'client', sheet: pick(CLIENT_LOOKS), x: ENTRY.x, y: ENTRY.y, dir: 'down' });
    p.path = [{ x: PORCH.x, y: PORCH.y }, { x: DOOR.x, y: DOOR.y }];
    people.push(p);
    return p;
  }
  function leave(p) {
    if (p.seat) { p.seat.taken = false; p.seat = null; }
    goTo(p, DOOR, () => { p.gone = true; }, [{ ...PORCH }, { ...ENTRY }]);
  }
  function sitOn(p, seat, ms, icon, color) {
    seat.taken = true; p.seat = seat;
    goTo(p, seat, () => {
      p.pose = 'sit'; p.dir = seat.dir;
      if (icon) say(p, icon, color, ms);
      later(p, ms, () => { p.pose = 'stand'; leave(p); });
    });
  }
  function leadArrives() {
    const p = spawnClient(); if (!p) return;
    p.next = () => {
      const spot = pick(M.SPOTS.mostrador);
      goTo(p, spot, () => {
        p.dir = 'up'; say(p, 'chat', '#8A6A3E', 1600); if (AGENT.P30.p.atDesk) act(AGENT.P30.p, 'wave', 1300);
        later(p, 1600, () => { const s = free(M.SEATS.sofaRecepcion); s.length ? sitOn(p, pick(s), 2600) : leave(p); });
      });
    };
  }
  function clientReturns() {
    const seat = M.SEATS.sillaDaniel;
    if (seat.taken) return;
    const p = spawnClient(); if (!p) return;
    seat.taken = true;
    p.next = () => { seat.taken = false; sitOn(p, seat, 2600, 'heart', TIPO.clienta_vuelve.color); };
  }

  // ---------- life in the office: breaks, chats, hurrying back / vida en la oficina ----------
  // Between events the agents take short breaks (coffee, water, sofa, a chat). Work always wins:
  // an event for an agent who is away makes them hurry back to the desk before it shows as handled.
  // Entre eventos los agentes hacen pausas cortas; el trabajo manda: si llega un evento, vuelven de afán al escritorio.
  const claim = (p, s) => { s.taken = true; p.claims.push(s); };
  const release = p => { p.claims.forEach(s => { s.taken = false; }); p.claims = []; };
  function leaveDesk(p, dest, then) {
    p.atDesk = false; p.away = true; p.pose = 'stand'; p.wait = 0; p.mood = null;
    p.path = route(p, dest);
    p.next = then;
  }
  function backToDesk(p, then) {
    goTo(p, p.desk.seat, () => {
      p.dir = 'down'; p.pose = 'stand';
      p.atDesk = true; p.away = false; p.speedMul = 1;
      if (then) then();
    });
  }
  function goSit(p, seat, then) {
    goTo(p, seat, () => { p.pose = 'sit'; p.dir = seat.dir; then(); });
  }
  function begin(...actors) { const tok = { alive: true, actors }; actors.forEach(a => { a.act = tok; }); return tok; }
  const ok = (a, tok, fn) => (...args) => { if (tok.alive && a.act === tok) fn(...args); };
  function scheduleBreak(a, mult = 1) { a.nextBreak = now + (a === BOSS ? 22000 + Math.random() * 16000 : 6000 + Math.random() * 9000) * mult / tf(); }
  function finish(a) { release(a.p); a.act = null; a.doing = 'back'; backToDesk(a.p, () => scheduleBreak(a)); }
  // stop whatever the actor (and a chat partner) was doing / corta la actividad (y la del compañero de charla)
  function cancel(a) {
    const tok = a.act; if (!tok) return;
    tok.alive = false;
    for (const m of tok.actors) {
      m.act = null; m.doing = 'back'; release(m.p); m.p.next = null; m.p.wait = 0;
      if (m !== a) backToDesk(m.p, () => scheduleBreak(m));
    }
  }
  function hurryBack(a, then) {
    cancel(a);
    a.doing = 'back'; a.p.speedMul = 1.8;
    backToDesk(a.p, () => { scheduleBreak(a); if (then) then(); });
  }
  const idle = a => !a.p.away && a.p.busy <= 0 && !a.act;

  function coffee(a) {
    const spot = M.SPOTS.cafetera;
    if (spot.taken) return water(a);
    const tok = begin(a); claim(a.p, spot); a.doing = 'coffee';
    leaveDesk(a.p, spot, ok(a, tok, () => {
      a.p.dir = 'up'; say(a.p, 'cup', '#6A452C', 1400);
      later(a.p, 1400, ok(a, tok, () => {
        release(a.p);
        const seats = free(M.SEATS.banquitos);
        if (!seats.length || Math.random() < 0.35) return finish(a);
        const seat = pick(seats); claim(a.p, seat);
        goSit(a.p, seat, ok(a, tok, () => { say(a.p, 'cup', '#6A452C', 2600); later(a.p, 2800, ok(a, tok, () => finish(a))); }));
      }));
    }));
  }
  function water(a) {
    const spot = M.SPOTS.agua;
    if (spot.taken) return lounge(a);
    const tok = begin(a); claim(a.p, spot); a.doing = 'water';
    leaveDesk(a.p, spot, ok(a, tok, () => { a.p.dir = 'up'; later(a.p, 1300, ok(a, tok, () => finish(a))); }));
  }
  function lounge(a) {
    const seats = free([...M.SEATS.sofaA, ...M.SEATS.sofaB]);
    if (!seats.length) return scheduleBreak(a, 0.5);
    const tok = begin(a), seat = pick(seats); claim(a.p, seat); a.doing = 'lounge';
    leaveDesk(a.p, seat, ok(a, tok, () => {
      goSit(a.p, seat, ok(a, tok, () => { if (Math.random() < 0.5) say(a.p, 'cup', '#6A452C', 1600); later(a.p, 3200, ok(a, tok, () => finish(a))); }));
    }));
  }
  // Two agents meet somewhere and talk (standing or at the meeting table) / dos agentes se juntan a conversar
  const PAIRS = [
    ...M.CHATS.map(([a, b]) => ({ a, b })),
    { a: M.SEATS.reunion[0], b: M.SEATS.reunion[2], sit: true },
    { a: M.SEATS.reunion[1], b: M.SEATS.reunion[3], sit: true }
  ];
  const TALK = ['chat', 'smile', 'dots', 'smile', 'chat', 'cup'];
  function chat(a, b) {
    const pair = pick(PAIRS.filter(x => !x.taken && !x.a.taken && !x.b.taken));
    if (!pair) return coffee(a);
    const tok = begin(a, b); claim(a.p, pair); claim(a.p, pair.a); claim(b.p, pair.b); a.doing = b.doing = 'chat';
    let arrived = 0;
    const arrive = (m, spot) => ok(m, tok, () => {
      const settle = () => { m.p.dir = spot.dir; if (++arrived === 2) talk(0); };
      if (pair.sit) goSit(m.p, spot, ok(m, tok, settle)); else settle();
    });
    leaveDesk(a.p, pair.a, arrive(a, pair.a));
    leaveDesk(b.p, pair.b, arrive(b, pair.b));
    const rounds = 3 + Math.floor(Math.random() * 3), color = '#6B5A4C';
    function talk(i) {
      if (!tok.alive) return;
      if (i >= rounds) { tok.alive = false; finish(a); finish(b); return; }
      const speaker = i % 2 ? b.p : a.p;
      say(speaker, i === 0 ? 'chat' : pick(TALK), color, 950);
      later(a.p, 1000, ok(a, tok, () => talk(i + 1)));
    }
  }
  // Escalation: the agent walks to the owner's door, the bell rings / escalamiento: el agente va a la puerta de la dueña
  function toOwnerDoor(a) {
    cancel(a);
    const spot = M.SPOTS.puertaDuena;
    const tok = begin(a); a.p.speedMul = 1.6; a.doing = 'door';
    const there = ok(a, tok, () => { a.p.dir = 'up'; later(a.p, 1700, ok(a, tok, () => { a.p.speedMul = 1.6; finish(a); })); });
    if (a.p.atDesk) leaveDesk(a.p, spot, there); else goTo(a.p, spot, there);
  }
  function startBreak(a) {
    if (a === BOSS) return Math.random() < 0.6 ? coffee(a) : lounge(a);
    const r = Math.random();
    if (r < 0.4) { const mates = AGENTS.filter(x => x !== a && idle(x)); if (mates.length) return chat(a, pick(mates)); }
    if (r < 0.72) return coffee(a);
    if (r < 0.86) return water(a);
    return lounge(a);
  }
  function brain() {
    if (reduce) return;
    const away = AGENTS.filter(a => a.p.away).length;
    for (const a of [...AGENTS, BOSS]) {
      if (!idle(a) || now < a.nextBreak || (tale && tale.cast.has(a.key))) continue;
      if (a !== BOSS && away >= 2) { scheduleBreak(a, 0.4); continue; }   // most of the team stays at the desk / la mayoría sigue trabajando
      startBreak(a);
      return;
    }
  }

  // ---------- the office cat / la gata de la oficina ----------
  const cat = { x: M.CAT.x, y: M.CAT.y, dir: 'left', path: [], walk: 0, wait: 6000, next: null, speedMul: 0.6, pose: 'sleep', isCat: true };
  const CAT_AREA = [];
  M.blocked.forEach((row, r) => row.forEach((b, c) => { if (!b && r > 1 && r < M.ROWS - 2) CAT_AREA.push(center(c, r)); }));
  function catBrain() {
    if (reduce || cat.path.length || cat.wait > 0) return;
    const dest = pick(CAT_AREA);
    cat.pose = 'walk';
    cat.path = route(cat, dest);
    cat.next = () => { cat.pose = Math.random() < 0.35 ? 'sleep' : 'sit'; cat.wait = (cat.pose === 'sleep' ? 7000 : 3000) + Math.random() * 3000; };
  }
  const catFrame = () => cat.path.length ? 6 + DIR[cat.dir] * 4 + Math.floor(cat.walk * 0.24) % 4 : cat.pose === 'sleep' ? Math.floor(now / 1300) % 2 : 2 + DIR[cat.dir];

  // ---------- events → animation / eventos → animación ----------
  const NEEDS_DESK = new Set(['lead_llega', 'clienta_vuelve']);
  function busy(key, tipo, ms) {
    const a = AGENT[key]; if (!a) return;
    const t = TIPO[tipo];
    say(a.p, t.icon, t.color, ms);
    a.flash = null;
    if (a.p.away || a.act) {
      // Messages are handled from wherever the agent is (the AI needs no desk); a client walking in needs
      // someone at the desk, so Reception and Loyalty hurry back. / Los mensajes se atienden desde donde esté
      // el agente; si entra una clienta, Recepción y Fidelización vuelven de afán al escritorio.
      if (!NEEDS_DESK.has(tipo)) return;
      if (!a.hurrying) { a.hurrying = true; hurryBack(a, () => { a.hurrying = false; a.p.busy = ms; say(a.p, t.icon, t.color, ms); }); }
    } else a.p.busy = ms;
  }
  function fire(e) { animate(e); addLog(e); count(e); ingest(e); }
  function animate(e) {
    const a = AGENT[e.proyecto];
    const hold = tale ? 2600 : Math.max(700, 1300 / Math.sqrt(speed));
    switch (e.tipo) {
      case 'lead_llega': busy('P30', e.tipo, hold); if (!tale) leadArrives(); break;
      case 'cita_agendada':
        busy(e.proyecto, e.tipo, hold);
        if (!reduce && e.proyecto === 'P31') { const s = AGENT.P31.p, l = AGENT.P33.p; act(s, 'cheer', 900); const [x0, y0] = spotOf(s), [x1, y1] = spotOf(l); cards.push({ x0, y0: y0 - 105, x1, y1: y1 - 105, t: 0, dur: 900 / Math.sqrt(speed) }); }
        break;
      case 'recordatorio_confirmado': busy('P33', e.tipo, hold); AGENT.P33.flash = { color: '134, 184, 124', until: now + 600 }; break;
      case 'resena': busy('P34', e.tipo, hold); if (!reduce) { burst(AGENT.P34.p); if (AGENT.P34.p.atDesk) act(AGENT.P34.p, 'cheer', 1100); } break;
      case 'clienta_vuelve': busy('P35', e.tipo, hold * 1.5); if (!tale) clientReturns(); break;
      case 'escalamiento':
        bell = now + 2200; say(owner, 'bell', TIPO.escalamiento.color, 2200);
        if (a) { say(a.p, 'bell', TIPO.escalamiento.color, 2200); if (reduce) busy(a.key, e.tipo, hold * 1.5); else toOwnerDoor(a); }
        break;
      case 'error': if (a) { busy(a.key, e.tipo, hold); a.flash = { color: '224, 108, 90', until: now + 1200 }; } break;
      default: if (a) busy(a.key, e.tipo, hold);
    }
  }
  function burst(p) { const [x, y] = spotOf(p); for (let i = 0; i < 5; i++) sparks.push({ x: x - 46 + i * 23, y: y - 112 - (i % 2) * 14, vy: -0.05 - Math.random() * 0.03, t: 0, dur: 1100 + i * 90 }); }

  // ---------- frame / cuadro ----------
  C.mount(document.getElementById('rooms'));
  C.essentials([...AGENTS.map(a => a.sheet), 'lumiere', 'gata']).then(() => Promise.all(CLIENT_LOOKS.map(C.sheet))).catch(e => console.error('clay', e));
  let shown = null, painted = '';
  // the light travels to the chosen hour instead of jumping / la luz viaja hasta la hora elegida
  function travel(hour, dt) { if (shown === null || reduce) return (shown = hour); const gap = ((hour - shown + 36) % 24) - 12; shown = Math.abs(gap) < 0.01 ? hour : (shown + gap * (1 - Math.exp(-dt / 260)) + 24) % 24; return shown; }
  function paint(dt) {
    const actors = [...people, cat].sort((a, b) => a.y - b.y).map(p => ({ p, at: spotOf(p), f: p.isCat ? catFrame() : frameOf(p) }));
    const talking = people.filter(p => p.bubble && p.bubble.until > now), moving = cards.length || sparks.length || talking.some(p => now - p.bubble.from < 300) || AGENTS.some(a => a.flash && a.flash.until > now);
    const steam = reduce ? 0 : Math.floor(now / 80), key = [steam, shown.toFixed(1), selected.key, Object.keys(C.sheets).length, talking.map(p => p.name + p.bubble.icon), actors.map(a => [a.f, a.at.map(Math.round)])].join();
    if (!moving && key === painted) return; painted = key;
    g.clearRect(0, 0, W, H);
    for (const a of AGENTS) if (a.flash && a.flash.until > now) { const [x, y] = C.project(...a.p.desk.plate.slice(0, 2), 0.7), k = g.createRadialGradient(x, y, 4, x, y, 140); k.addColorStop(0, `rgba(${a.flash.color}, ${0.55 + 0.2 * Math.sin(now / 60)})`); k.addColorStop(1, `rgba(${a.flash.color}, 0)`); g.fillStyle = k; g.fillRect(x - 140, y - 140, 280, 280); }
    for (const { p, at, f } of actors) C.draw(g, p, p.isCat ? 'gata' : p.sheet, f, at[0], at[1], selected && p === selected.p && !p.atDesk);
    if (!reduce) { const [x, y] = C.project(...M.COFFEE); g.fillStyle = '#fff'; for (let i = 0; i < 4; i++) { const t = (steam / 22 + i / 4) % 1; g.globalAlpha = 0.3 * Math.sin(t * Math.PI); g.beginPath(); g.arc(x + Math.sin(t * 5 + i) * 5, y - t * 44, 4 + t * 6, 0, 7); g.fill(); } g.globalAlpha = 1; }
    drawCards(dt); drawSparks(dt);
    for (const p of talking) { const [x, y] = spotOf(p); C.bubble(g, p.bubble.icon, x, y - (p.pose === 'sit' ? 114 : 107), reduce ? 1 : (now - p.bubble.from) / 260, big()); }
  }

  const big = () => geo ? Math.max(1, Math.min(2, 0.42 / geo.px)) : 1;   // small screens: bigger bubbles / pantallas pequeñas: globos más grandes

  let last = performance.now();
  function frame(t) {
    const real = Math.min(1000, t - last), dt = Math.min(64, real); last = t; now = t;
    tick(real);   // the clock follows real time even if the browser drops frames / el reloj sigue el tiempo real
    brain(); catBrain();
    people.forEach(p => update(p, dt)); update(cat, dt);
    people = people.filter(p => !p.gone);

    const hour = light === 'auto' ? nowHour + nowMin / 60 : light === 'night' ? 23 : 12.5;
    const h = travel(hour, dt); C.setHour(h); drawSky(h); paint(dt);
    placeTags();
    if (now - lastUi > 250) { lastUi = now; updateUi(); }
    requestAnimationFrame(frame);
  }
  let lastUi = 0;

  // ---------- scene: sky + sizes / escena: cielo y tamaños ----------
  const sky = document.getElementById('sky'), scene = document.getElementById('scene'), office = document.getElementById('office');
  let geo = null, lastSky = { hour: -1, at: 0 };
  const orb = document.getElementById('orb');
  function layout() {
    const o = cv.getBoundingClientRect(), s = scene.getBoundingClientRect(); if (!o.width) return;
    geo = { px: o.width / W };
    // sun and moon hang in the free space of the header / el sol y la luna cuelgan en el espacio libre de arriba
    const a = document.getElementById('after-hours').getBoundingClientRect(), b = document.querySelector('.top-controls').getBoundingClientRect(), gap = b.left - a.right;
    orb.hidden = gap < 100 || Math.abs(a.top - b.top) > 40; orb.style.left = (a.right + gap / 2 - s.left) + 'px';
    lastSky.hour = -1;
  }
  new ResizeObserver(layout).observe(scene);
  if (document.fonts) document.fonts.ready.then(layout);
  function drawSky(hour) {
    if (!geo || now - lastSky.at < 90 || Math.abs(hour - lastSky.hour) < 0.03) return;
    lastSky = { hour, at: now };
    const up = Math.sin(Math.max(0, Math.min(1, (hour - 5.6) / 13.6)) * Math.PI), day = Math.max(0, Math.min(1, (up - 0.15) / 0.45)) * 0.3;
    const paper = [[126, 178, 190], [186, 212, 208], [243, 222, 204]], [a, b, c] = window.LumiSky.palette(hour).slice(0, 3).map((v, k) => `rgb(${v.map((x, i) => Math.round(x + (paper[k][i] - x) * day * (k ? 2.4 : 1))).join()})`);
    sky.style.background = `linear-gradient(${a}, ${b} 42%, ${c} 76%)`;
    scene.classList.toggle('night', hour < 6.2 || hour > 18.9);
  }
  function drawCards(dt) {
    for (const k of cards) {
      k.t += dt; const p = Math.min(1, k.t / k.dur);
      const x = k.x0 + (k.x1 - k.x0) * p, y = k.y0 + (k.y1 - k.y0) * p - Math.sin(p * Math.PI) * 90;
      C.bubble(g, 'calendar', x, y + 40, 1, big());
    }
    cards = cards.filter(k => k.t < k.dur);
  }
  function drawSparks(dt) {
    for (const s of sparks) {
      s.t += dt; s.y += s.vy * dt;
      g.globalAlpha = Math.max(0, 1 - s.t / s.dur);
      C.star(g, s.x, s.y, 11);
    }
    g.globalAlpha = 1;
    sparks = sparks.filter(s => s.t < s.dur);
  }

  // ---------- name tags + zone labels (HTML over the canvas) / nombres sobre el canvas ----------
  const $ = id => document.getElementById(id);
  const tagsEl = $('tags'), zonesEl = $('room-labels');
  for (const p of [...AGENTS.map(a => a.p), owner]) {
    const el = document.createElement('span'), nm = document.createElement('span'), txt = document.createElement('span'), st = document.createElement('span');
    el.className = 'tag' + (p.kind === 'owner' ? ' tag-owner' : '');
    nm.className = 'tag-name'; st.className = 'tag-state';
    txt.textContent = p.kind === 'owner' ? L().ownerTag : p.name;
    nm.append(txt); el.append(nm, st);
    tagsEl.appendChild(el); p.tag = el; p.tagText = txt; p.tagState = st;
  }
  function placeTags() {
    if (!geo) return;
    for (const p of people) {
      if (!p.tag) continue;
      const [x, y] = p.atDesk ? C.project(...p.desk.plate) : spotOf(p), at = `translate(${(x * geo.px).toFixed(1)}px, ${((y + (p.atDesk ? 0 : 12)) * geo.px).toFixed(1)}px) translate(-50%, ${p.atDesk ? '-50%' : '0'})`;
      if (p.tagAt !== at) { p.tagAt = at; p.tag.style.transform = at; }
    }
  }
  const zoneEls = [];
  for (const z of M.ZONES) {
    const el = document.createElement('div');
    el.dataset.zone = z.key; zoneEls.push(el);
    el.className = 'room-label';
    const [x, y] = C.project(...z.label); el.style.left = (x / W * 100) + '%'; el.style.top = (y / H * 100) + '%';
    zonesEl.appendChild(el);
  }

  // ---------- event log + owner numbers / registro + números de la dueña ----------
  const logEl = $('log');
  function human(e) {
    const t = L();
    if (e.tipo !== 'toque_enviado') return I.detail(String(e.detalle).replace(/\bP3\d\b/, k => AGENT[k] ? AGENT[k].name : k), lang);
    const [seq, paso = ''] = String(e.detalle).split(' · ');
    const base = t.seq[seq] || t.seq.otro;
    if (seq === 'recordatorio_cita') return `${base} ${t.before(paso.replace('h', ''))}`;
    if (seq === 'wa_sin_respuesta' || seq === 'conversacion_sin_cita') return `${base} ${t.touch(paso)}`;
    if (paso === 'recordatorio' || paso === 'recordatorio_nota') return base + t.reminder;
    return base;
  }
  const LOG_MAX = 14;
  let logData = [];
  // "2026-10-02 09:00" → "2 oct, 9:00"; the feed's middle dots become commas / fechas legibles y comas
  function pretty(text) {
    return text.replace(/(\d{4})-(\d\d)-(\d\d) (\d\d):(\d\d)/, (m, y, mo, d, h, mi) =>
      `${shortDate[lang].format(new Date(Date.UTC(y, mo - 1, d))).replace('.', '')}, ${Number(h)}:${mi}`).replace(/ · /g, ', ');
  }
  const shortDate = { es: new Intl.DateTimeFormat('es', { day: 'numeric', month: 'short', timeZone: 'UTC' }), en: new Intl.DateTimeFormat('en-US', { day: 'numeric', month: 'short', timeZone: 'UTC' }) };
  const lower = t => t.charAt(0).toLowerCase() + t.slice(1);
  function addLog(e) {
    logData.unshift(e); logData = logData.slice(0, LOG_MAX);
    const li = logItem(e); li.classList.add('fresh');
    logEl.prepend(li);
    while (logEl.children.length > LOG_MAX) logEl.lastChild.remove();
  }
  function renderLog() { logEl.textContent = ''; logData.forEach(e => logEl.append(logItem(e))); }
  function clearLog() { logData = []; logEl.textContent = ''; }
  function logItem(e) {
    const a = AGENT[e.proyecto];
    const li = document.createElement('li');
    li.className = 'log-item' + (e.tipo === 'escalamiento' || e.tipo === 'error' ? ' alert' : '');
    const time = document.createElement('span'); time.className = 'log-time'; time.textContent = e.when;
    if (day && e.day && e.day !== day) { const d = document.createElement('span'); d.className = 'log-day'; d.textContent = shortDate[lang].format(new Date(e.day + 'T00:00:00Z')).replace('.', ''); time.append(d); }
    const body = document.createElement('div'), what = document.createElement('span'), text = document.createElement('span');
    what.className = 'log-what'; what.textContent = `${a ? a.name : L().system}${L().tipo[e.tipo] ? ', ' + lower(L().tipo[e.tipo]) : ''}`;
    text.className = 'log-text'; text.textContent = pretty(human(e));
    body.append(what, text); li.append(time, body);
    return li;
  }
  const K = { valor: $('k-valor'), roi: $('k-roi'), horas: $('k-horas'), leads: $('k-leads'), citas: $('k-citas'), resenas: $('k-resenas'), vuelven: $('k-vuelven'), escal: $('k-escal') };
  const fmt = n => Math.round(n).toLocaleString('en-US');
  function setKpi(key, text) {
    const el = K[key]; if (el.textContent === text) return;
    el.textContent = text;
    el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  }
  let counts;
  function resetCounts() { counts = { leads: 0, citas: 0, resenas: 0, vuelven: 0, escal: 0, fired: 0 }; renderSimKpis(); }
  function count(e) {
    if (mode !== 'sim') return;
    counts.fired++;
    if (e.tipo === 'lead_llega') counts.leads++;
    if (e.tipo === 'cita_agendada') counts.citas++;
    if (e.tipo === 'resena') counts.resenas++;
    if (e.tipo === 'clienta_vuelve') counts.vuelven++;
    if (e.tipo === 'escalamiento') counts.escal++;
    renderSimKpis();
  }
  function renderSimKpis(final) {
    const D = window.DEMO_KPIS || {};
    const p = final ? 1 : counts.fired / Math.max(1, EVENTS.length);   // value grows with the month's activity, lands on the report number
    const valor = (D.total_usd || 0) * p;
    setKpi('valor', '$' + fmt(valor));
    setKpi('roi', (D.costo_sistema_usd ? valor / D.costo_sistema_usd : 0).toFixed(1) + 'x');
    setKpi('horas', fmt((D.horas_ahorradas || 0) * p));
    setKpi('leads', fmt(counts.leads)); setKpi('citas', fmt(counts.citas)); setKpi('resenas', fmt(counts.resenas));
    setKpi('vuelven', fmt(counts.vuelven)); setKpi('escal', fmt(counts.escal));
  }

  // ---------- simulation clock / reloj de la simulación ----------
  const DAYS = 31, START = Date.UTC(2026, 9, 1);
  const isAfterHours = (weekday, h) => weekday === 0 || h < 9 || h >= (weekday === 6 ? 16 : 19);   // Negocio: L-V 9-19, S 9-16, D cerrado
  // demo clients that share a name with an agent get another one (display only) / clientas demo con el nombre de un agente
  const CLASH = { 'Valentina': 'Victoria', 'Sofía': 'Sophie', 'Lucía': 'Lucy', 'Mateo': 'Marcos', 'Elena': 'Elisa', 'Daniel': 'Diego' };
  const renameClient = d => String(d).replace(/^(Valentina|Sofía|Lucía|Mateo|Elena|Daniel)(?= )/, n => CLASH[n]);
  const EVENTS = (window.DEMO_EVENTS || []).map(([md, tipo, proyecto, detalle]) => {
    const [mm, dd] = md.slice(0, 5).split('-').map(Number), [hh, mi] = md.slice(6).split(':').map(Number);
    return { min: (dd - 1) * 1440 + hh * 60 + mi, tipo, proyecto, detalle: renameClient(detalle), when: md.slice(6), day: `2026-${md.slice(0, 5)}`, hour: hh,
      after: isAfterHours(new Date(Date.UTC(2026, mm - 1, dd)).getUTCDay(), hh) };
  }).filter(e => e.min >= 0).sort((a, b) => a.min - b.min);
  const BASE_DAY_MS = 40000;   // slow enough to follow each event / con calma, para alcanzar a seguir cada evento
  const START_MIN = 19 * 1440 + 15 * 60 + 55;   // opens on Oct 20, 3:55 PM: results on screen, a booking seconds away, then dusk / abre el 20 de octubre a las 15:55: ya hay resultados y viene una cita y el atardecer
  let mode = 'sim', playing = true, speed = 1, simMin = START_MIN, idx = 0, holdUntil = 0;
  const dayFmts = { es: new Intl.DateTimeFormat('es', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }),
    en: new Intl.DateTimeFormat('en-US', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }) };
  function showClock(dateUtcMs) {
    const d = new Date(dateUtcMs);
    $('clock-day').textContent = dayFmts[lang].format(d).replace(/\./g, '');
    $('clock-time').textContent = String(d.getUTCHours()).padStart(2, '0') + ':' + String(d.getUTCMinutes()).padStart(2, '0');
    afterHours = isAfterHours(d.getUTCDay(), d.getUTCHours());
    $('after-hours').classList.toggle('off', !afterHours);
    nowHour = d.getUTCHours(); nowMin = d.getUTCMinutes();
    rollDay(d.toISOString().slice(0, 10));
  }
  function tick(dt) {
    if (tale) return tell(dt);
    if (mode === 'sim') {
      if (!playing) return;
      if (holdUntil) { if (now > holdUntil) restart(); return; }
      simMin += dt * 1440 / (BASE_DAY_MS / speed);
      while (idx < EVENTS.length && EVENTS[idx].min <= simMin) fire(EVENTS[idx++]);
      if (simMin >= DAYS * 1440) { renderSimKpis(true); holdUntil = now + 8000; simMin = DAYS * 1440 - 1; }
      showClock(START + simMin * 60000);
    } else {
      const az = new Date(Date.now() - 7 * 3600000);   // Arizona = UTC-7 all year (no DST)
      showClock(az.getTime());
      if (liveQueue.length && now >= nextLiveAt) { fire(liveQueue.shift()); nextLiveAt = now + 700; }
    }
  }
  function clearScene() {
    people = people.filter(p => p.kind !== 'client');
    [...Object.values(M.SEATS).flat(), ...Object.values(M.SPOTS).flat(), ...PAIRS].forEach(s => { s.taken = false; });
    cards = []; sparks = []; bell = 0;
    for (const a of [...AGENTS, BOSS]) {
      const p = a.p;
      a.act = null; a.flash = null; a.hurrying = false;
      Object.assign(p, { x: p.desk.seat.x, y: p.desk.seat.y, dir: 'down', pose: 'stand', path: [], next: null, wait: 0, busy: 0, bubble: null,
        atDesk: true, away: false, speedMul: 1, claims: [], mood: null });
      scheduleBreak(a, 0.3 + Math.random());   // staggered first breaks / primeras pausas escalonadas
    }
  }
  function restart() {
    simMin = START_MIN; idx = 0; holdUntil = 0; day = ''; clearScene();
    clearLog(); resetCounts(); resetDay('');
    while (idx < EVENTS.length && EVENTS[idx].min < simMin) { if (EVENTS[idx].min > simMin - 1440) addLog(EVENTS[idx]); count(EVENTS[idx]); ingest(EVENTS[idx++]); }   // earlier events only count / lo anterior solo suma
  }

  // ---------- live mode / modo en vivo ----------
  const CFG = window.OFFICE_CONFIG || {};
  const FEED = params.get('feed') || CFG.feedUrl;
  let liveOk = true, liveQueue = [], nextLiveAt = 0, lastId = '', pollTimer = null, firstPoll = true;
  let visit = 0;   // answers that arrive after leaving live mode are dropped / lo que llega después de salir de En vivo se descarta
  async function poll() {
    const mine = visit;
    try {
      const res = await fetch(FEED + (lastId ? '?since=' + encodeURIComponent(lastId) : ''), { cache: 'no-store' });
      if (!res.ok) throw new Error(res.status);
      const j = await res.json();
      if (mine !== visit) return;
      setBadge('badgeLive', 'live'); liveOk = true;
      const evs = (j.eventos || []).map(e => {
        const f = String(e.fecha), dd = f.slice(0, 10), hh = Number(f.slice(11, 13)) || 0;
        return { ...e, when: f.slice(11, 16), day: dd, hour: hh, after: isAfterHours(new Date(dd + 'T00:00:00Z').getUTCDay(), hh) };
      });
      if (firstPoll) { evs.slice(-LOG_MAX).forEach(addLog); evs.forEach(ingest); firstPoll = false; } else liveQueue.push(...evs);
      if (j.ultimo) lastId = j.ultimo;
      if (j.kpis) renderLiveKpis(j.kpis);
    } catch (err) { if (mine !== visit) return; setBadge('badgeOff', 'off'); liveOk = false; }
    if (mode === 'live') pollTimer = setTimeout(poll, CFG.pollMs || 4000);
  }
  function renderLiveKpis(k) {
    setKpi('valor', '$' + fmt(k.total_usd || 0)); setKpi('roi', (k.roi_x || 0).toFixed(1) + 'x'); setKpi('horas', fmt(k.horas_ahorradas || 0));
    setKpi('leads', fmt(k.leads || 0)); setKpi('citas', fmt(k.citas_agendadas || 0)); setKpi('resenas', fmt(k.resenas_pedidas || 0));
    setKpi('vuelven', fmt(k.clientas_que_vuelven || 0)); setKpi('escal', fmt(k.casos_abiertos || 0));
  }
  let badge = ['badgeDemo', ''];
  function setBadge(key, kind = '') { badge = [key, kind]; const b = $('data-badge'); b.textContent = L()[key]; b.className = 'badge' + (kind === 'live' ? ' live' : ''); }

  // ---------- controls / controles ----------
  function setMode(m) {
    if (m === mode) return;
    if (tale) closeTale();
    mode = m; $('story-toggle').disabled = m === 'live';
    $('mode-sim').setAttribute('aria-pressed', String(m === 'sim'));
    $('mode-live').setAttribute('aria-pressed', String(m === 'live'));
    ['play', 'speed', 'restart'].forEach(id => { $(id).disabled = m === 'live'; });
    visit++; clearTimeout(pollTimer); liveQueue = []; lastId = ''; firstPoll = true;
    modeTexts();
    if (m === 'sim') {
      logEl.setAttribute('aria-live', 'off'); setBadge('badgeDemo');
      restart();
    } else {
      clearScene(); resetDay('');
      logEl.setAttribute('aria-live', 'polite'); clearLog();
      Object.keys(K).forEach(k => setKpi(k, '–'));   // demo numbers never pass as live ones / los de la demo nunca pasan por reales
      setBadge('badgeConnecting'); poll();
    }
  }
  $('mode-sim').addEventListener('click', () => setMode('sim'));
  $('mode-live').addEventListener('click', () => setMode('live'));
  $('play').addEventListener('click', () => {
    playing = !playing;
    $('play-icon').setAttribute('d', playing ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M4 2l10 6-10 6z');
    $('play').setAttribute('aria-label', playing ? L().pause : L().play);
  });
  $('speed').addEventListener('click', () => { speed = speed === 1 ? 3 : speed === 3 ? 6 : 1; $('speed').textContent = speed + 'x'; });
  $('restart').addEventListener('click', restart);
  if (params.get('speed')) { speed = Math.max(1, Math.min(10, Number(params.get('speed')) || 1)); $('speed').textContent = speed + 'x'; }

  // ---------- dashboard: team, today's activity, agent card / tablero: equipo, actividad de hoy, ficha del agente ----------
  // Every number here comes from the events the page has seen (no made-up figures).
  // Todo número sale de los eventos que la página ha visto (nada inventado).
  let day = '', nowHour = 0, nowMin = 0, hours = Array(24).fill(0), today = { events: 0, leads: 0, citas: 0, after: 0 };
  function resetDay(d) {
    day = d; hours = Array(24).fill(0); today = { events: 0, leads: 0, citas: 0, after: 0 };
    AGENTS.forEach(a => { a.tasks = 0; a.last = null; });
    renderLog();   // yesterday's rows get their date / las filas de ayer muestran la fecha
  }
  function rollDay(d) { if (d !== day) { if (day) resetDay(d); else day = d; } }
  function ingest(e) {
    if (!e.day) return;
    if (e.day > day) resetDay(e.day);
    if (e.day !== day) return;
    hours[e.hour] = (hours[e.hour] || 0) + 1;
    today.events++;
    if (e.tipo === 'lead_llega') today.leads++;
    if (e.tipo === 'cita_agendada' || e.tipo === 'clienta_vuelve') today.citas++;
    if (e.after) today.after++;
    const a = AGENT[e.proyecto];
    if (a) { a.tasks = (a.tasks || 0) + 1; a.last = e; }
  }
  function stateOf(a) {
    if (a.p.atDesk) return a.p.busy > 0 ? 'busy' : 'online';
    return a.doing || 'back';
  }
  const STATE_CLASS = { busy: 'st-busy', online: 'st-online', coffee: 'st-break', water: 'st-break', lounge: 'st-break', back: 'st-break', chat: 'st-chat', door: 'st-alert' };
  const setText = (el, v) => { if (el.textContent !== String(v)) el.textContent = v; };
  const setState = (el, key) => { const c = STATE_CLASS[key]; if (!el.classList.contains(c)) { Object.values(STATE_CLASS).forEach(k => el.classList.remove(k)); el.classList.add(c); } };

  // avatars: a studio portrait of each one / avatares: retrato de estudio de cada uno
  const avatarsEl = $('team-avatars');
  let selected = AGENT[params.get('agent')] || AGENT.P31;
  for (const a of AGENTS) {
    const b = document.createElement('button'), c = new Image(192, 192);
    b.type = 'button'; b.className = 'avatar'; b.style.setProperty('--accent', a.accent);
    c.alt = ''; c.src = C.url('cara-' + a.sheet);
    b.append(c); avatarsEl.appendChild(b);
    b.addEventListener('click', () => select(a));
    a.btn = b;
  }
  function select(a, smooth = true) {
    selected = a; stateKeys.clear(); updateUi(true);
    if (geo && box.scrollWidth > box.clientWidth) box.scrollTo({ left: spotOf(a.p)[0] * geo.px - box.clientWidth / 2, behavior: smooth && !reduce ? 'smooth' : 'auto' });
  }

  // click an agent on the map / clic en un agente del mapa
  function agentAt(ev) {
    const r = cv.getBoundingClientRect(), x = (ev.clientX - r.left) * W / r.width, y = (ev.clientY - r.top) * H / r.height;
    return AGENTS.map(a => ({ a, at: spotOf(a.p) })).filter(({ at }) => Math.abs(x - at[0]) < 38 && y > at[1] - 112 && y < at[1] + 8).sort((m, n) => n.at[1] - m.at[1]).map(k => k.a)[0];
  }
  cv.addEventListener('click', ev => { const a = agentAt(ev), r = cv.getBoundingClientRect(); if (a && !tale) select(a); if (narrow.matches && !near) zoom(true, (ev.clientX - r.left) / r.width); });
  // phones: the whole office first, closer on tap / celular: primero la oficina completa; al tocarla se acerca
  const narrow = window.matchMedia('(max-width: 700px)'), box = $('office-scroll');
  let near = false;
  function zoom(on, at) {
    near = on; box.classList.toggle('near', on); layout(); $('zoom').textContent = on ? L().zoomOut : L().zoomIn;
    if (on) box.scrollLeft = (at ?? spotOf(selected.p)[0] / W) * box.scrollWidth - box.clientWidth / 2;
  }
  $('zoom').addEventListener('click', () => zoom(!near));
  cv.addEventListener('mousemove', ev => cv.classList.toggle('pointer', !!agentAt(ev)));

  function spark() {
    const max = Math.max(3, ...hours), svg = $('st-spark');
    let html = '';
    for (let h = 0; h < 24; h++) {
      const v = hours[h], bh = v ? Math.max(2, Math.round(v / max * 22)) : 1;
      html += `<rect x="${h * 4}" y="${24 - bh}" width="3" height="${bh}"${h === nowHour ? ' class="now"' : v ? ' class="on"' : ''}/>`;
    }
    if (svg.innerHTML !== html) svg.innerHTML = html;
  }
  const stateKeys = new Map();
  function updateUi(force) {
    const t = L();
    // team strip / franja del equipo
    for (const a of AGENTS) {
      const k = stateOf(a);
      if (force || stateKeys.get(a) !== k) {
        stateKeys.set(a, k);
        a.btn.classList.toggle('away', !a.p.atDesk);
        setText(a.p.tagState, ', ' + lower(t.states[k]));
      }
      a.btn.setAttribute('aria-pressed', String(a === selected));
      a.p.tag.classList.toggle('selected', a === selected);
    }
    setText($('today'), t.today(today));
    spark();
    // agent card / ficha del agente
    const a = selected, card = $('agent');
    card.style.setProperty('--accent', a.accent);
    setText($('ag-name'), a.name); setText($('ag-role'), t.roles[a.key]);
    const k = stateOf(a), st = $('ag-state'); setState(st, k); setText(st, lower(t.states[k]));
    setText($('ag-tasks'), a.tasks || 0);
    setText($('ag-last'), a.last ? `${a.last.when}, ${pretty(human(a.last))}` : t.none);
    setText($('ag-channel'), t.channel[a.key]); setText($('ag-desc'), t.desc[a.key]);
  }
  function setLight(k) { light = k; ['auto', 'day', 'night'].forEach(x => $('light-' + x).setAttribute('aria-pressed', String(x === k))); }
  ['auto', 'day', 'night'].forEach(k => $('light-' + k).addEventListener('click', () => setLight(k)));
  if (['day', 'night'].includes(params.get('light'))) setLight(params.get('light'));

  // ---------- follow a client: example stories, simulation only / sigue a una clienta: historias de ejemplo, solo en simulación ----------
  // Fictional clients and chats (data/historias.js). Live mode never shows a chat.
  // Clientas y chats ficticios. El modo en vivo nunca muestra un chat.
  const STORIES = window.LUMI_STORIES || [];
  const pickLang = pair => pair[lang === 'en' ? 1 : 0];
  const dayOf = (s, at) => 1 + Math.round((Date.parse(at.slice(0, 10)) - Date.parse(s.scenes[0].at.slice(0, 10))) / 864e5);
  const actorOf = key => key === 'OWNER' ? BOSS : AGENT[key];
  const castEls = STORIES.map(s => {
    const b = document.createElement('button'), i = new Image(192, 192), t = document.createElement('span'), n = document.createElement('strong'), h = document.createElement('span');
    b.type = 'button'; b.className = 'cast'; b.style.setProperty('--accent', s.accent); i.alt = ''; i.loading = 'lazy'; i.src = C.url('cara-' + s.sheet); n.textContent = s.name;
    t.append(n, h); b.append(i, t); b.addEventListener('click', () => openTale(s.id)); $('casts').append(b); return { s, b, h };
  });
  function openTale(id) {
    if (mode !== 'sim') return;
    const s = STORIES.find(x => x.id === id) || STORIES[0], first = !tale;
    if (first) { before = selected; setLight('auto'); }
    dropHero(); clearScene();
    tale = { s, i: -1, shown: 0, wait: 0, typing: false, playing: !reduce, done: false, cast: new Set(s.scenes.map(c => c.who)), hero: null };
    const p = tale.hero = person({ kind: 'client', name: s.name, sheet: s.sheet, x: ENTRY.x, y: ENTRY.y, dir: 'down' }), tag = document.createElement('span');
    tag.className = 'tag tag-client'; tag.textContent = s.name; tagsEl.append(tag); p.tag = tag; people.push(p);
    document.body.classList.add('telling'); $('story').hidden = $('chapter').hidden = false;
    setBadge('badgeStory'); playScene(0);
    if (first && narrow.matches) $('owner').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  function dropHero() { if (tale && tale.hero) { tale.hero.tag.remove(); people = people.filter(p => p !== tale.hero); } }
  function closeTale() {
    dropHero(); tale = null; document.body.classList.remove('telling'); $('story').hidden = $('chapter').hidden = true;
    setBadge('badgeDemo'); $('story-toggle').textContent = L().storyOpen; restart(); select(before || AGENT.P31, false);
  }
  function playScene(i) {
    const { s, hero } = tale, c = s.scenes[i], a = actorOf(c.who), spot = M.VISIT[c.spot || c.who];
    Object.assign(tale, { i, shown: 0, wait: 1100, typing: false, fired: false });
    showClock(Date.parse(c.at + ':00Z')); select(a);
    for (const k of tale.cast) { const m = actorOf(k); if (m.p.away && !m.hurrying && !m.act) hurryBack(m); }
    const settle = () => { hero.dir = spot.dir; if (c.spot === 'sofa') hero.pose = 'sit'; };
    if (reduce) { hero.path = []; hero.x = spot.x; hero.y = spot.y; settle(); tale.shown = c.chat.length; beat(c); }
    else {
      hero.bubble = null; hero.speedMul = i ? 2.2 : 1.6;
      if (i || hero.y > PORCH.y - 8 || hero.x > 0) goTo(hero, spot, settle); else { hero.path = [{ ...PORCH }, { ...DOOR }]; hero.next = () => goTo(hero, spot, settle); }
      if (c.first && c.who === 'P30') { beat(c); act(a.p, 'wave', 2200); }
    }
    drawTale();
  }
  function beat(c) {
    if (tale.fired || !c.ev) return; tale.fired = true;
    if (c.who === 'OWNER') { bell = now + 2200; say(owner, 'bell', '', 2600); } else animate({ tipo: c.ev, proyecto: c.who });
  }
  // one message at a time, with time to read it / un mensaje a la vez, con tiempo para leerlo
  function tell(dt) {
    if (!tale.playing || (tale.wait -= dt) > 0) return;
    const c = tale.s.scenes[tale.i], m = c.chat[tale.shown];
    if (!m) { if (tale.i < tale.s.scenes.length - 1) playScene(tale.i + 1); else { tale.playing = false; tale.done = true; drawSteps(); } return; }
    const a = actorOf(c.who), mine = m[0] !== 'her';
    if (!tale.typing) { tale.typing = true; tale.wait = mine ? 1100 : 800; say(mine ? a.p : tale.hero, 'dots', '', tale.wait * tf()); drawChat(); return; }
    tale.typing = false; tale.shown++; tale.wait = Math.min(5200, 1300 + pickLang(m.slice(2)).length * 26);
    say(mine ? a.p : tale.hero, 'chat', '', 1500);
    if (tale.shown - 1 === (c.evAt ?? c.chat.length - 1)) beat(c);
    if (tale.shown === c.chat.length) tale.wait += 1200;
    drawChat();
  }
  // *bold* like in WhatsApp / *negrita* como en WhatsApp
  const rich = (el, text) => text.replace(/ (?=[ap]\. m\.|[AP]M)/g, '\u00a0').replace(/([ap]\.) m\./g, '$1\u00a0m.').split(/\*([^*]+)\*/).forEach((part, k) => { if (!part) return; if (k % 2) { const b = document.createElement('strong'); b.textContent = part; el.append(b); } else el.append(part); });
  function drawChat() {
    const { s, i, shown, typing } = tale, now_ = s.scenes[i], isOwner = c => c.chat[0][0] === 'alert', box = $('chat'), rows = []; let day_ = 0;
    s.scenes.slice(0, i + 1).filter(c => isOwner(c) === isOwner(now_)).forEach(c => {
      const list = c === now_ ? c.chat.slice(0, shown) : c.chat, d = dayOf(s, c.at);
      if (d !== day_ && (list.length || typing)) { const li = document.createElement('li'); li.className = 'chat-day'; li.textContent = L().dayN(d); rows.push(li); day_ = d; }
      for (const m of list) {
        const li = document.createElement('li'), time = document.createElement('span'); li.className = 'msg ' + (m[0] === 'her' ? 'her' : 'us');
        if (m[0] === 'boss') { const who = document.createElement('span'); who.className = 'msg-who'; who.textContent = L().bossName; li.append(who); }
        rich(li, pickLang(m.slice(2))); time.className = 'msg-time'; time.textContent = m[1]; li.append(time); rows.push(li);
      }
    });
    if (typing) { const li = document.createElement('li'); li.className = 'msg typing ' + (now_.chat[shown][0] === 'her' ? 'her' : 'us'); li.setAttribute('aria-label', L().typing); li.append(...[0, 1, 2].map(() => document.createElement('i'))); rows.push(li); }
    // keep what is already there: only new rows animate / se conserva lo que ya está; solo se anima lo nuevo
    const same = [...box.children].findIndex((el, k) => !rows[k] || el.className !== rows[k].className || el.textContent !== rows[k].textContent), keep = same < 0 ? box.children.length : same;
    while (box.children.length > keep) box.lastChild.remove();
    box.append(...rows.slice(keep)); box.scrollTop = box.scrollHeight;
  }
  function drawSteps() {
    const { s, i } = tale, t = L(), end = i === s.scenes.length - 1, nx = STORIES[(STORIES.indexOf(s) + 1) % STORIES.length], dots = $('st-dots');
    if (dots.children.length !== s.scenes.length) dots.replaceChildren(...s.scenes.map((c, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'dot'; b.addEventListener('click', () => go(k)); return b; }));
    [...dots.children].forEach((b, k) => { b.setAttribute('aria-label', t.stepN(k + 1, s.scenes.length)); b.setAttribute('aria-current', k === i ? 'step' : 'false'); b.classList.toggle('past', k < i); });
    $('st-prev').disabled = !i; $('st-next').textContent = end ? t.nextStory(nx.name) : t.next;
    $('st-play').disabled = tale.done || reduce; $('st-play').setAttribute('aria-label', tale.playing ? t.pause : t.play); $('st-play-icon').setAttribute('d', tale.playing ? 'M4 3h3v10H4zM9 3h3v10H9z' : 'M4 2l10 6-10 6z');
  }
  function drawTale() {
    const { s, i } = tale, t = L(), c = s.scenes[i], boss = c.who === 'OWNER', a = actorOf(c.who);
    $('story-toggle').textContent = t.storyClose; $('story-title').textContent = t.storyTitle;
    castEls.forEach(({ s: x, b, h }) => { b.setAttribute('aria-pressed', String(x === s)); h.textContent = pickLang(x.hook); });
    $('ch-day').textContent = t.dayN(dayOf(s, c.at)); $('ch-title').textContent = pickLang(c.t); $('ch-why').textContent = pickLang(c.why);
    $('by-face').src = C.url('cara-' + a.p.sheet); $('by-name').textContent = boss ? t.bossName + '.' : `${a.name}, ${t.roles[c.who].toLowerCase()}.`; $('by-desc').textContent = boss ? t.ownerDesc : t.desc[c.who];
    $('chat-name').textContent = c.chat[0][0] === 'alert' ? t.chatOwner : t.chatClient(s.name);
    drawChat(); drawSteps();
  }
  function go(k) { tale.done = false; tale.playing = !reduce; playScene(k); }
  $('st-prev').addEventListener('click', () => go(tale.i - 1));
  $('st-next').addEventListener('click', () => tale.i < tale.s.scenes.length - 1 ? go(tale.i + 1) : openTale(STORIES[(STORIES.indexOf(tale.s) + 1) % STORIES.length].id));
  $('st-play').addEventListener('click', () => { tale.playing = !tale.playing; drawSteps(); });
  $('story-toggle').addEventListener('click', () => tale ? closeTale() : openTale(STORIES[0].id));

  // ---------- texts in the current language / textos en el idioma actual ----------
  function modeTexts() {
    const t = L();
    $('owner-period').textContent = mode === 'sim' ? t.periodSim : t.periodLive;
    $('k-escal-label').textContent = mode === 'sim' ? t.kEscalSim : t.kEscalLive;
    $('foot-mode').textContent = mode === 'sim' ? t.footSim : t.footLive;
  }
  function applyLang() {
    const t = L();
    document.documentElement.lang = lang;
    document.title = t.title;
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t[el.dataset.i18n]; });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', t[el.dataset.i18nAria]); });
    $('play').setAttribute('aria-label', playing ? t.pause : t.play);
    $('lang-es').setAttribute('aria-pressed', String(lang === 'es'));
    $('lang-en').setAttribute('aria-pressed', String(lang === 'en'));
    zoneEls.forEach(el => { el.textContent = t.zones[el.dataset.zone]; });
    owner.tagText.textContent = t.ownerTag;
    for (const a of AGENTS) a.btn.setAttribute('aria-label', t.viewAgent(a.name, t.roles[a.key]));
    ['auto', 'day', 'night'].forEach(k => $('light-' + k).setAttribute('aria-pressed', String(light === k)));
    $('zoom').textContent = near ? t.zoomOut : t.zoomIn;
    modeTexts(); setBadge(...badge); if (tale) drawTale(); renderLog(); stateKeys.clear(); updateUi(true);
  }
  function setLang(l) { if (l === lang) return; lang = l; store.set('lumiere-office-lang', l); applyLang(); }
  $('lang-es').addEventListener('click', () => setLang('es'));
  $('lang-en').addEventListener('click', () => setLang('en'));
  applyLang();

  if (params.get('debug')) window.__office = { AGENTS, BOSS, cat, PAIRS, M, C, route, coffee, water, lounge, chat, leadArrives, clientReturns, toOwnerDoor, fire, openTale, people: () => people, tale: () => tale };   // read-only inspection for testing / solo para pruebas
  restart();
  if (params.get('mode') === 'live') setMode('live');
  else if (STORIES.some(s => s.id === params.get('story'))) openTale(params.get('story'));
  layout(); select(selected, false);
  requestAnimationFrame(frame);
})();
