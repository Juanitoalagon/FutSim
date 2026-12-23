/*
 * FutSim · extractor de plantillas desde fifacm.com (EA FC 27, modo carrera)
 * ---------------------------------------------------------------------------
 * Uso (en tu ordenador, con Chrome):
 *   1. Abre https://www.fifacm.com/teams
 *   2. Abre la consola (F12 → Consola), pega TODO este archivo y pulsa Intro.
 *   3. Escribe   FCX.start()   y espera. Puedes ver el progreso con  FCX.status()
 *      (todas las ligas masculinas tardan 1,5–3 h; el servidor responde despacio
 *      y el script va a ritmo tranquilo para no saturarlo).
 *   4. Al terminar se descarga solo «futsim-plantillas-AAAA-MM-DD.json».
 *      Si se corta, vuelve a pegar el script y ejecuta FCX.start(): continúa
 *      donde lo dejó (guarda lo ya leído en el navegador). FCX.download() baja lo
 *      que haya en cualquier momento.
 *   5. En FutSim: Club › Datos › Importar plantillas → elige ese archivo.
 *
 * Opciones: FCX.start({ leagues: [53, 54] })  → solo esas ligas (ids de fifacm)
 *           FCX.start({ women: true })        → incluye ligas femeninas
 *           FCX.start({ concurrency: 3 })     → peticiones en paralelo (1–4)
 *           FCX.reset()                        → borra lo guardado y empieza de cero
 *
 * El archivo es solo para uso personal: no lo subas al repositorio público.
 */
(() => {
  const VERSION = 2;
  const ORIGIN = location.origin;
  const DBNAME = 'futsim-extract-v' + VERSION;
  const log = (...a) => console.log('%c[FutSim]', 'color:#2fbf71;font-weight:bold', ...a);

  // ---------- almacenamiento persistente (IndexedDB) ----------
  const idb = () => new Promise((res, rej) => {
    const r = indexedDB.open(DBNAME, 1);
    r.onupgradeneeded = () => { const d = r.result; d.createObjectStore('teams'); d.createObjectStore('players'); d.createObjectStore('meta'); };
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  let DB = null;
  const store = async (name, mode) => { DB = DB || await idb(); return DB.transaction(name, mode).objectStore(name); };
  const put = async (name, key, val) => { const s = await store(name, 'readwrite'); return new Promise((res, rej) => { const q = s.put(val, key); q.onsuccess = () => res(); q.onerror = () => rej(q.error); }); };
  const getAll = async (name) => { const s = await store(name, 'readonly'); return new Promise((res, rej) => { const out = new Map(); const q = s.openCursor(); q.onsuccess = () => { const c = q.result; if (c) { out.set(c.key, c.value); c.continue(); } else res(out); }; q.onerror = () => rej(q.error); }); };
  const clearAll = async () => { for (const n of ['teams', 'players', 'meta']) { const s = await store(n, 'readwrite'); await new Promise(r => { const q = s.clear(); q.onsuccess = r; q.onerror = r; }); } };

  // ---------- utilidades ----------
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  const clean = (h) => (h || '').split('?')[0].split('#')[0];
  const money = (s) => {
    if (!s) return null; const m = String(s).replace(/[,\s]/g, '').match(/(-?[\d.]+)([KMB])?/i); if (!m) return null;
    const v = parseFloat(m[1]); const k = (m[2] || '').toUpperCase();
    return Math.round(v * (k === 'B' ? 1e9 : k === 'M' ? 1e6 : k === 'K' ? 1e3 : 1));
  };
  const int = (s) => { const m = String(s ?? '').replace(/,/g, '').match(/-?\d+/); return m ? parseInt(m[0], 10) : null; };
  const lines = (doc) => {
    const out = []; const w = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const p = n.parentElement; if (!p || /^(SCRIPT|STYLE|NOSCRIPT|OPTION|TEMPLATE)$/.test(p.tagName)) continue; const t = n.textContent.replace(/\s+/g, ' ').trim(); if (t) out.push(t); }
    return out;
  };
  const find = (L, re, from = 0) => { for (let i = from; i < L.length; i++) if (re.test(L[i])) return i; return -1; };
  const after = (L, re, from = 0, to = L.length) => { const i = find(L, re, from); return i >= 0 && i + 1 < to ? L[i + 1] : undefined; };
  const POS = new Set(['GK', 'CB', 'LB', 'RB', 'LWB', 'RWB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST', 'CF', 'LCB', 'RCB', 'LDM', 'RDM', 'LCM', 'RCM', 'LAM', 'RAM', 'LF', 'RF', 'LS', 'RS']);

  async function get(url, tries = 6) {
    let wait = 1500;
    for (let k = 0; k < tries; k++) {
      try {
        const r = await fetch(url, { credentials: 'omit' });
        if (r.ok) { const t = await r.text(); if (t.length > 5000) return t; }
        if (r.status === 404 && k >= 3) return null;
      } catch (e) { /* red */ }
      await sleep(wait + Math.random() * 800); wait = Math.min(wait * 1.8, 20000);
    }
    return null;
  }
  const parse = (html) => new DOMParser().parseFromString(html, 'text/html');

  // ---------- colores de equipación (desde las imágenes de la web) ----------
  function kitColors(src) {
    return new Promise((res) => {
      const img = new Image(); img.crossOrigin = 'anonymous';
      img.onload = () => {
        try {
          const W = 40, H = 40; const c = document.createElement('canvas'); c.width = W; c.height = H;
          const g = c.getContext('2d'); g.drawImage(img, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data;
          const bins = new Map();
          for (let i = 0; i < d.length; i += 4) {
            if (d[i + 3] < 200) continue;
            const key = (d[i] >> 5) + ',' + (d[i + 1] >> 5) + ',' + (d[i + 2] >> 5);
            const b = bins.get(key) || { n: 0, r: 0, g: 0, b: 0 }; b.n++; b.r += d[i]; b.g += d[i + 1]; b.b += d[i + 2]; bins.set(key, b);
          }
          const arr = [...bins.values()].sort((a, b) => b.n - a.n);
          const total = arr.reduce((s, b) => s + b.n, 0) || 1;
          const hex = (b) => '#' + [b.r, b.g, b.b].map(v => Math.round(v / b.n).toString(16).padStart(2, '0')).join('');
          const out = []; const dist = (a, b) => { const A = [a.r / a.n, a.g / a.n, a.b / a.n], B = [b.r / b.n, b.g / b.n, b.b / b.n]; return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
          for (const b of arr) { if (out.length >= 3) break; if (b.n / total < 0.04) break; if (out.every(o => dist(o, b) > 60)) out.push(b); }
          res(out.map(b => ({ hex: hex(b), share: +(b.n / total).toFixed(2) })));
        } catch (e) { res(null); }
      };
      img.onerror = () => res(null);
      img.src = src;
    });
  }

  // ---------- lista de equipos ----------
  async function teamList(opts) {
    const html = await get(ORIGIN + '/teams'); if (!html) throw new Error('No se pudo leer /teams');
    const d = parse(html);
    return [...d.querySelectorAll('a.tc')].map(a => ({
      id: int(clean(a.getAttribute('href')).split('/team/')[1]), href: clean(a.getAttribute('href')),
      slug: a.dataset.name, women: a.dataset.g === '1', lg: int(a.dataset.lg), ovr: int(a.dataset.ovr), worth: int(a.dataset.worth),
      kit: (a.getAttribute('style') || '').match(/--kit:\s*([\d\s,]+)/)?.[1]?.split(',').map(x => int(x)),
    })).filter(t => t.id && (opts.women || !t.women));
  }

  // ---------- página de equipo ----------
  async function team(t) {
    const html = await get(ORIGIN + t.href); if (!html) return null;
    const d = parse(html); const L = lines(d);
    const iStart = find(L, /^Starting XI$/i); const iId = find(L, /^Id$/i);
    const head = L.slice(Math.max(0, iId - 40), iId);
    const iOvr = head.lastIndexOf('OVR');
    // cabecera: … NOMBRE | Liga | País | Estadio | Entrenador | 85 | OVR | 86 | ATT | …
    // cabecera: … EA FC 27 | NOMBRE | Liga | País | [Estadio] | [Entrenador] | 85 | OVR …
    const iEA = head.lastIndexOf('EA FC 27', iOvr);
    const name = head[iEA + 1], league = head[iEA + 2], country = head[iEA + 3];
    const extra = head.slice(iEA + 4, iOvr - 1); const stadium = extra[0] || null; let manager = extra[1] || null;
    const T = { id: t.id, slug: t.slug, women: t.women, lg: t.lg, name, league, country, stadium, manager,
      ovr: int(head[iOvr - 1]), mid: int(head[head.indexOf('MID') - 1]), def: int(head[head.indexOf('DEF') - 1]) };
    T.att = int(head[head.indexOf('ATT') - 1]);
    T.worth = money(after(head, /^Worth$/i)); T.budget = money(after(head, /^Budget$/i));
    T.avgAge = int(after(head, /^AVG Age$/i)); T.titles = int(after(head, /^Titles$/i));
    T.lastSeason = after(head, /^Last season$/i); T.founded = int(after(head, /^Founded$/i)); T.rival = after(head, /^Rival team$/i) || after(L, /^Rival Team$/i);
    const iTac = find(L, /^Tactics$/i, iStart);
    if (iTac > 0) {
      T.formation = after(L, /^Formation$/i, iTac); T.buildUp = after(L, /^Build up style$/i, iTac);
      T.defApproach = after(L, /^Defensive approach$/i, iTac); T.lineHeight = int(after(L, /^Line height$/i, iTac));
      T.setPieces = { fkL: after(L, /^Left free kick$/i, iTac), fkR: after(L, /^Right free kick$/i, iTac), longKick: after(L, /^Long kick$/i, iTac),
        cornerL: after(L, /^Left corner$/i, iTac), cornerR: after(L, /^Right corner$/i, iTac), pen: after(L, /^Penalty$/i, iTac) };
    }
    const iClub = find(L, /^Domestic Prestige$/i);
    if (iClub > 0) {
      T.prestigeDom = int(L[iClub + 1]); T.prestigeInt = int(after(L, /^Intl\. Prestige$/i, iClub));
      T.youth = int(after(L, /^Youth Development$/i, iClub)); T.profitability = int(after(L, /^Profitability$/i, iClub));
      T.popularity = int(after(L, /^Popularity$/i, iClub));
      const iSt = find(L, /^Stadium$/i, iClub); if (iSt > 0) { T.stadium = L[iSt + 1] || T.stadium; T.capacity = int(L[iSt + 2]); }
      const iMan = find(L, /^Manager$/i, iClub - 10);
      if (iMan > 0 && iMan < iClub && !/^(Rival Team|Domestic Prestige)$/i.test(L[iMan + 1] || '')) T.manager = L[iMan + 1];
    }
    // jugadores: XI (primeros 11 enlaces), tabla de plantilla, cedidos (tarjetas que no están en la tabla)
    const pid = (a) => { const p = clean(a.getAttribute('href')).match(/\/player\/(\d+)\/([^/]+)/); return p ? { id: +p[1], slug: p[2] } : null; };
    const anchors = [...d.querySelectorAll('a[href*="/player/"]')];
    const rows = [...d.querySelectorAll('table tbody tr')].filter(tr => tr.querySelector('a[href*="/player/"]'));
    const squad = []; const seen = new Set();
    for (const tr of rows) {
      const p = pid(tr.querySelector('a[href*="/player/"]')); if (!p || seen.has(p.id)) continue; seen.add(p.id);
      const tds = [...tr.querySelectorAll('td')].map(td => td.textContent.replace(/\s+/g, ' ').trim());
      squad.push({ ...p, number: int(tds[0]) });
    }
    const xi = []; const xiSeen = new Set();
    for (const a of anchors) { const p = pid(a); if (!p || xiSeen.has(p.id)) continue; xiSeen.add(p.id); xi.push(p.id); if (xi.length === 11) break; }
    const xiInfo = []; // posición en el XI + rol + enfoque, leído del texto
    if (iStart > 0) {
      let k = iStart + 1; const stop = find(L, /^Build this squad$/i, iStart);
      while (k < stop && xiInfo.length < 11) {
        if (/^\d{2}$/.test(L[k]) && POS.has(L[k + 2])) { xiInfo.push({ slot: L[k + 2], role: L[k + 3], focus: (L[k + 4] || '').replace(/^·\s*/, '') }); k += 5; }
        else k++;
      }
    }
    T.xi = xi.map((id, i) => ({ id, ...(xiInfo[i] || {}) }));
    const iLoan = find(L, /^Loaned Players/i);
    const loaned = [];
    if (iLoan > 0) {
      const inTable = new Set(squad.map(s => s.id));
      for (const a of anchors) { const p = pid(a); if (p && !inTable.has(p.id) && !loaned.some(x => x.id === p.id) && !xiSeen.has(p.id)) loaned.push(p); }
    }
    T.squad = squad;
    T.loanedOut = loaned;
    // equipaciones
    const kitImgs = [...d.querySelectorAll('img')].map(i => i.getAttribute('src') || '').filter(s => /\/kits\/j\d_/.test(s));
    const kitBy = {}; for (const s of kitImgs) { const m = s.match(/\/kits\/j(\d)_/); if (m && !kitBy[m[1]]) kitBy[m[1]] = new URL(s, ORIGIN).href; }
    T.kits = {};
    for (const [k, name] of [['0', 'home'], ['1', 'away'], ['3', 'third'], ['2', 'gk']]) if (kitBy[k]) T.kits[name] = await kitColors(kitBy[k]);
    T.kitRgb = t.kit || null;
    return T;
  }

  // ---------- página de jugador ----------
  const ATTRS = ['Acceleration', 'Sprint Speed', 'Agility', 'Balance', 'Jumping', 'Reactions', 'Stamina', 'Strength', 'Aggression', 'Att. Position', 'Composure',
    'Interceptions', 'Vision', 'Ball Control', 'Crossing', 'Curve', 'Def. Awareness', 'Dribbling', 'FK Acc.', 'Finishing', 'Heading Acc.', 'Long Pass', 'Long Shots',
    'Penalties', 'Short Pass', 'Shot Power', 'Slide Tackle', 'Stand Tackle', 'Volleys', 'GK Diving', 'GK Handling', 'GK Kicking', 'GK Positioning', 'GK Reflexes',
    'Diving', 'Handling', 'Kicking', 'Positioning', 'Reflexes'];
  const ATTRSET = new Map(ATTRS.map(a => [a.toLowerCase(), a]));

  async function player(id, slug) {
    const html = await get(`${ORIGIN}/27/player/${id}/${slug}`); if (!html) return null;
    const d = parse(html); const L = lines(d);
    const iC = find(L, /^Compare$/i); if (iC < 0) return null;
    const iO = find(L, /^OVR$/, iC);
    const P = { id, slug };
    P.ovr = int(L[iO - 1]); { const ip = find(L, /^POT$/, iO); P.pot = ip > 0 ? int(L[ip - 1]) : null; }
    let k = iO - 2; const pos = [];
    while (k > iC && (POS.has(L[k]) || L[k] === '·')) { if (L[k] !== '·') pos.unshift(L[k]); k--; }
    P.pos = pos; P.nation = L[k]; P.league = L[k - 1]; P.club = L[k - 2]; P.name = L[k - 3]; P.full = L[k - 4];
    if (/^-?\d+$/.test(P.full)) P.full = P.name;
    const iKit = find(L, /^Kit number$/i, iO); if (iKit > 0) P.number = int(L[iKit + 1]);
    const iCat = find(L, /^Category$/i, iO); const iPR = find(L, /^Positions & roles$/i, iCat);
    P.attrs = {};
    for (let j = iCat; j > 0 && j < iPR; j++) { const a = ATTRSET.get(L[j].toLowerCase()); if (a && P.attrs[a] === undefined && /^\d{1,2}$/.test(L[j + 1])) P.attrs[a] = +L[j + 1]; }
    const iR = find(L, /^Roles$/i, iPR); const iPS = find(L, /^PlayStyles$/i, iPR); const iSp = find(L, /^Specialities$/i, iPR); const iF = find(L, /^Finance$/i, iPR);
    P.rpp = {}; for (let j = iPR + 2; j + 1 < iR; j += 2) if (/^\d+$/.test(L[j]) && POS.has(L[j + 1])) P.rpp[L[j + 1]] = +L[j];
    P.roles = []; for (let j = iR + 1; j < iPS; j++) { if (POS.has(L[j]) && L[j + 1] && !POS.has(L[j + 1]) && !/^\++$/.test(L[j + 1])) { const plus = /^\++$/.test(L[j + 2] || '') ? L[j + 2].length : 0; P.roles.push([L[j], L[j + 1], plus]); } }
    P.playstyles = []; P.playstylesPlus = [];
    for (let j = iPS + 1; j < iSp; j++) { if (L[j] === '+') continue; if (L[j + 1] === '+') P.playstylesPlus.push(L[j]); else P.playstyles.push(L[j]); }
    P.specialities = L.slice(iSp + 1, iF).filter(x => x !== 'None');
    P.value = money(after(L, /^Value$/i, iF)); P.wage = money(after(L, /^Wage$/i, iF)); P.clause = money(after(L, /^Rel\. Clause$/i, iF));
    P.until = int(after(L, /^Until$/i, iF)); P.joined = int(after(L, /^Joined$/i, iF));
    const iPD = find(L, /^Player data$/i, iF);
    const pd = (re) => after(L, re, iPD, iPD + 60);
    P.age = int(pd(/^Age$/i)); P.foot = pd(/^Preferred Foot$/i); P.height = int(pd(/^Height$/i)); P.weight = int(pd(/^Weight$/i));
    P.body = pd(/^Body type$/i); P.accelerate = pd(/^AcceleRATE$/i); P.sm = int(pd(/^Skill Moves$/i)); P.wf = int(pd(/^Weak Foot$/i));
    P.realFace = pd(/^Real face$/i) === 'Yes'; P.nationality = pd(/^Nationality$/i) || P.nation; P.rep = int(pd(/^Int\. Rep$/i));
    P.personality = pd(/^Personality$/i); P.temper = pd(/^Temper$/i); P.growth = pd(/^Growth profile$/i);
    const about = L.find(x => /workrates are/i.test(x)); const wr = about && about.match(/workrates are (\w+)\/(\w+)/i); if (wr) P.wr = wr[1] + '/' + wr[2];
    const iIRL = find(L, /^IRL$/, iPD);
    if (iIRL > 0) { P.irl = { comp: L[iIRL + 1], matches: int(L[iIRL + 2]), goals: int(L[iIRL + 4]), assists: int(L[iIRL + 6]) }; if (!/^Matches$/i.test(L[iIRL + 3] || '')) delete P.irl; }
    return P;
  }

  // ---------- orden de prioridad de ligas ----------
  const PRIORITY = [53, 54, 13, 31, 19, 16, 308, 10, 14, 32, 20, 17, 4, 68, 350, 39, 341, 189, 50, 60, 61];
  const prio = (lg) => { const i = PRIORITY.indexOf(lg); return i < 0 ? 100 + lg : i; };

  // ---------- orquestación ----------
  const state = { running: false, phase: 'parado', teams: 0, teamsDone: 0, players: 0, playersDone: 0, errors: 0, started: 0, last: '' };
  async function pool(items, n, fn) {
    let i = 0; const run = async () => { while (state.running && i < items.length) { const it = items[i++]; try { await fn(it); } catch (e) { state.errors++; console.warn(e); } } };
    await Promise.all(Array.from({ length: n }, run));
  }

  async function start(opts = {}) {
    if (state.running) return log('Ya está en marcha. FCX.status()');
    const o = { concurrency: 3, women: false, includeNational: false, ...opts };
    state.running = true; state.started = Date.now(); state.errors = 0;
    try {
      state.phase = 'lista de equipos';
      let list = await teamList(o);
      if (!o.includeNational) list = list.filter(t => t.lg !== 78);
      if (o.leagues) list = list.filter(t => o.leagues.includes(t.lg));
      list.sort((a, b) => prio(a.lg) - prio(b.lg) || (b.ovr || 0) - (a.ovr || 0));
      await put('meta', 'list', list);
      const teams = await getAll('teams'); const players = await getAll('players');
      state.teams = list.length; state.teamsDone = list.filter(t => teams.has(t.id)).length;
      state.phase = 'equipos';
      log(`${list.length} equipos (${state.teamsDone} ya guardados). Leyendo equipos…`);
      await pool(list.filter(t => !teams.has(t.id)), Math.min(2, o.concurrency), async (t) => {
        const T = await team(t); if (T) { await put('teams', t.id, T); teams.set(t.id, T); state.teamsDone++; state.last = T.name; } else state.errors++;
      });
      // jugadores, en el orden de las ligas
      const queue = []; const qs = new Set();
      for (const t of list) { const T = teams.get(t.id); if (!T) continue; for (const p of [...T.squad, ...T.loanedOut]) if (!qs.has(p.id)) { qs.add(p.id); queue.push(p); } }
      state.players = queue.length; state.playersDone = queue.filter(p => players.has(p.id)).length;
      state.phase = 'jugadores';
      log(`${queue.length} jugadores (${state.playersDone} ya guardados). Leyendo fichas…`);
      await pool(queue.filter(p => !players.has(p.id)), Math.max(1, Math.min(4, o.concurrency)), async (p) => {
        const P = await player(p.id, p.slug); if (P) { await put('players', p.id, P); state.playersDone++; state.last = P.name; } else state.errors++;
      });
      if (state.running) { state.phase = 'terminado'; log('Terminado. Descargando…'); await download(); }
    } finally { state.running = false; }
  }

  async function build() {
    const list = (await getAll('meta')).get('list') || [];
    const teams = await getAll('teams'); const players = await getAll('players');
    const leagues = new Map(); const owner = new Map();
    for (const T of teams.values()) {
      const l = leagues.get(T.lg) || { id: T.lg, name: T.league, country: T.country, women: T.women, tier: int((T.league || '').match(/\((\d)\)/)?.[1]) || null, clubs: 0 };
      l.clubs++; leagues.set(T.lg, l);
      for (const p of T.loanedOut || []) owner.set(p.id, T.id);
    }
    const clubOf = new Map(); for (const T of teams.values()) for (const p of T.squad) clubOf.set(p.id, T.id);
    const numOf = new Map(); for (const T of teams.values()) for (const p of T.squad) if (p.number != null) numOf.set(p.id, p.number);
    const ps = [];
    for (const P of players.values()) {
      const q = { ...P, clubId: clubOf.get(P.id) ?? null, loanFrom: owner.get(P.id) ?? null };
      if (numOf.has(P.id)) q.number = numOf.get(P.id);
      ps.push(q);
    }
    const order = new Map(list.map((t, i) => [t.id, i]));
    const clubs = [...teams.values()].sort((a, b) => (order.get(a.id) ?? 1e9) - (order.get(b.id) ?? 1e9));
    return { format: 'futsim-squads', version: VERSION, source: 'fifacm.com', game: 'EA FC 27', extracted: new Date().toISOString(),
      leagues: [...leagues.values()], clubs, players: ps };
  }

  async function download() {
    const data = await build();
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `futsim-plantillas-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove();
    log(`Descargado: ${data.clubs.length} clubes, ${data.players.length} jugadores, ${data.leagues.length} ligas.`);
    return { clubs: data.clubs.length, players: data.players.length, leagues: data.leagues.length };
  }

  function status() {
    const el = (Date.now() - state.started) / 1000; const rate = state.playersDone && el ? state.playersDone / el : 0;
    const left = rate && state.phase === 'jugadores' ? Math.round((state.players - state.playersDone) / rate / 60) : null;
    return { ...state, minutos: Math.round(el / 60), quedanMin: left };
  }
  async function stop() { state.running = false; log('Parando tras las peticiones en curso…'); }
  async function reset() { await clearAll(); log('Datos guardados borrados.'); }

  window.FCX = { start, stop, status, download, build, reset, _team: team, _player: player, _teamList: teamList, _state: state };
  log('Listo. Escribe FCX.start() para empezar (o FCX.start({ leagues: [53, 54] }) solo para España).');
})();
