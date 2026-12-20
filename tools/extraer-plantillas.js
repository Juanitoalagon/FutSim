/*
 * Extrae las plantillas de LaLiga y LaLiga Hypermotion para Fútbol Manager Advanced.
 *
 * Uso: abre en Chrome (ordenador) una de estas páginas, pulsa F12 > Consola, pega este script y pulsa Intro:
 *   - https://www.fifaindex.com/es/players/   (FIFA Index)
 *   - https://www.ea.com/es/games/ea-sports-fc/ratings   (base oficial de EA, por si FIFA Index falla)
 * Al terminar descarga «plantillas-laliga.json». Pásalo al móvil (Drive) e impórtalo en Club > Datos.
 * Los datos se quedan en tu dispositivo: no se suben a ningún sitio.
 */
(async () => {
  const LEAGUES = { 53: 'LaLiga EA Sports', 54: 'LaLiga Hypermotion' };
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const log = (...a) => console.log('%c[plantillas]', 'color:#2fbf71;font-weight:bold', ...a);
  const save = (players, source) => {
    const blob = new Blob([JSON.stringify({ source, date: new Date().toISOString(), players }, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'plantillas-laliga.json';
    document.body.appendChild(a);
    a.click();
    log(`Hecho: ${players.length} jugadores. Fichero descargado.`);
    window.__plantillas = players;
  };
  async function get(url, json = false) {
    for (let i = 0; i < 5; i++) {
      try {
        const r = await fetch(url, { credentials: 'include' });
        if (r.ok) return json ? await r.json() : await r.text();
        if (r.status === 404) return null;
      } catch (e) {
        /* reintento */
      }
      await sleep(700 * (i + 1));
    }
    return null;
  }

  /* ---------- Base oficial de EA (JSON) ---------- */
  if (location.hostname.endsWith('ea.com')) {
    const players = [];
    for (const lg of Object.keys(LEAGUES)) {
      for (let off = 0; off < 2000; off += 100) {
        const j = await get(`https://drop-api.ea.com/rating/ea-sports-fc?locale=es&limit=100&offset=${off}&league=${lg}`, true);
        const items = j?.items ?? [];
        for (const it of items) {
          const attrs = {};
          for (const [k, v] of Object.entries(it.stats ?? {})) attrs[k] = typeof v === 'object' ? v.value : v;
          const name = it.commonName || [it.firstName, it.lastName].filter(Boolean).join(' ');
          players.push({
            id: it.id, name: [it.firstName, it.lastName].filter(Boolean).join(' ') || name, short: it.commonName || undefined,
            club: it.team?.label, league: LEAGUES[lg], nation: it.nationality?.label,
            positions: [it.position?.shortLabel, ...(it.alternatePositions ?? []).map((p) => p.shortLabel)].filter(Boolean).join(','),
            ovr: it.overallRating, age: it.birthdate ? new Date().getFullYear() - Number(String(it.birthdate).slice(-4)) : undefined,
            birth: it.birthdate, height: it.height, weight: it.weight, foot: it.preferredFoot === 2 ? 'Izquierdo' : 'Derecho',
            weakFoot: it.weakFootAbility, skillMoves: it.skillMoves, attrs,
          });
        }
        log(`${LEAGUES[lg]}: ${players.length} jugadores…`);
        if (items.length < 100) break;
        await sleep(250);
      }
    }
    return save(players, 'EA SPORTS FC ratings');
  }

  /* ---------- FIFA Index (HTML) ---------- */
  const lang = location.pathname.startsWith('/es/') ? '/es' : '';
  const parse = (html) => new DOMParser().parseFromString(html, 'text/html');
  const txt = (el) => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();
  const rows = new Map();
  for (const lg of Object.keys(LEAGUES)) {
    for (let page = 1; page <= 60; page++) {
      const html = await get(`${location.origin}${lang}/players/?league=${lg}&page=${page}`);
      if (!html) break;
      const doc = parse(html);
      let added = 0;
      for (const a of doc.querySelectorAll('a[href*="/player/"]')) {
        const m = a.getAttribute('href').match(/\/player\/(\d+)\//);
        if (!m || rows.has(m[1])) continue;
        const tr = a.closest('tr') ?? a.closest('.row') ?? a.parentElement;
        const team = tr?.querySelector('a[href*="/team/"]');
        const ratings = [...(tr?.querySelectorAll('.rating') ?? [])].map((x) => Number(txt(x))).filter(Number.isFinite);
        const pos = [...(tr?.querySelectorAll('.position, [class*="position"]') ?? [])].map(txt).filter((x) => x && x.length <= 4);
        const nat = tr?.querySelector('a[href*="nationality"], img[title]');
        const ageCell = [...(tr?.querySelectorAll('td') ?? [])].map(txt).find((x) => /^\d{2}$/.test(x));
        rows.set(m[1], {
          id: m[1], url: new URL(a.getAttribute('href'), location.origin).href, name: a.getAttribute('title') || txt(a), league: LEAGUES[lg],
          club: team ? team.getAttribute('title') || txt(team) : '', ovr: ratings[0], pot: ratings[1], positions: [...new Set(pos)].join(','),
          nation: nat ? nat.getAttribute('title') || txt(nat) : '', age: ageCell ? Number(ageCell) : undefined,
        });
        added++;
      }
      log(`${LEAGUES[lg]} pág. ${page}: ${rows.size} jugadores`);
      if (!added) break;
      await sleep(300);
    }
  }
  if (!rows.size) return log('No encuentro jugadores. ¿Estás en https://www.fifaindex.com/es/players/ ? Prueba con la página de EA.');
  const players = [];
  let n = 0;
  for (const r of rows.values()) {
    n++;
    const html = await get(r.url);
    if (!html) continue;
    const doc = parse(html);
    const attrs = {};
    const extra = {};
    // atributos y datos: «Etiqueta 85» o «Etiqueta: valor»
    for (const el of doc.querySelectorAll('p, li, tr')) {
      if (el.querySelector('p, li, tr')) continue;
      const t = txt(el);
      if (!t || t.length > 60) continue;
      let m = t.match(/^(.{3,32}?)\s+(\d{1,2})$/);
      if (m && !/\d/.test(m[1])) {
        attrs[m[1]] = Number(m[2]);
        continue;
      }
      m = t.match(/^(Altura|Peso|Pie preferido|Pierna mala|Filigranas|Valor|Sueldo|Salario|Edad|Fecha de nacimiento|Contrato|Dorsal|Número|Height|Weight|Preferred Foot|Weak Foot|Skill Moves|Value|Wage|Age|Birth Date|Contract|Kit Number)\s*:?\s*(.+)$/i);
      if (m) {
        const stars = (m[2].match(/★/g) || []).length;
        extra[m[1]] = stars || m[2].replace(/\s*(cm|kg)$/i, '');
      }
    }
    const h1 = txt(doc.querySelector('h1')).replace(/\s*(FC|FIFA)\s*\d+.*$/i, '');
    players.push({ ...r, name: h1 || r.name, ...extra, attrs });
    if (n % 25 === 0) log(`Fichas: ${n}/${rows.size}`);
    await sleep(120);
  }
  save(players, 'FIFA Index');
})();
