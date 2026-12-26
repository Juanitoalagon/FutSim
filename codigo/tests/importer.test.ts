import { describe, expect, it } from 'vitest';
import { freshDb } from './helpers';
import { newGame, chooseClub } from '../src/core/game';
import { importPlayers, parseImportFile, parseMoney, nationCode } from '../src/core/importer';

const csv = `Nombre;Equipo;Posiciones;Media;Potencial;Edad;Altura;Pie preferido;Valor;Sueldo;Nacionalidad;Aceleración;Velocidad;Definición;Pase corto;Control del balón;Regate;Entrada de pie;Conciencia defensiva
Mario Ejemplo;FC Barcelona;ED,MCO;89;95;19;180;Izquierdo;€150M;€250K;España;91;88;82;85;91;93;30;28
Pablo Prueba;FC Barcelona;MC;87;91;23;174;Derecho;€110M;€200K;España;80;72;74;91;91;88;65;70
Desconocido;Atlético Inventado;DC;80;82;27;185;Derecho;€30M;€90K;Italia;70;71;80;70;76;72;30;30
`;

describe('importación de plantillas', () => {
  it('lee importes y países', () => {
    expect(parseMoney('€150M')).toBe(150e6);
    expect(parseMoney('80,5 M€')).toBe(80.5e6);
    expect(parseMoney('250K')).toBe(250e3);
    expect(nationCode('España')).toBe('ES');
    expect(nationCode('Brazil')).toBe('BR');
  });
  it('CSV en español: reconoce clubes y sustituye la plantilla', async () => {
    const db = await freshDb();
    newGame(db, 7);
    const list = parseImportFile(csv);
    expect(list.length).toBe(3);
    expect(list[0]!.attrs.ball_control).toBe(91);
    const pre = importPlayers(db, list, true);
    expect(pre.matchedClubs.map((c) => c.name)).toEqual(['Barcelona']);
    expect(pre.unmatched[0]!.club).toBe('Atlético Inventado');
    importPlayers(db, list);
    const barca = db.rows<{ name: string; ovr: number; origin: string; foot: string; positions: string; value: number }>("SELECT p.name, p.ovr, p.origin, p.foot, p.positions, p.value FROM player p JOIN club c ON c.id = p.club_id WHERE c.short = 'FCB' ORDER BY p.ovr DESC");
    expect(barca.length).toBe(2);
    expect(barca[0]).toMatchObject({ name: 'Mario Ejemplo', ovr: 89, origin: 'real', foot: 'I', positions: 'RW,CAM', value: 150e6 });
  });
  it('JSON del script (formato de EA) se importa con todos los atributos', async () => {
    const db = await freshDb();
    newGame(db, 8);
    const stats = { acceleration: { value: 80 }, sprintSpeed: { value: 82 }, positioning: { value: 88 }, finishing: { value: 90 }, shotPower: { value: 85 }, longShots: { value: 80 }, volleys: { value: 82 }, penalties: { value: 85 }, vision: { value: 75 }, crossing: { value: 70 }, freeKickAccuracy: { value: 70 }, shortPassing: { value: 78 }, longPassing: { value: 65 }, curve: { value: 75 }, agility: { value: 78 }, balance: { value: 72 }, reactions: { value: 90 }, ballControl: { value: 86 }, dribbling: { value: 84 }, composure: { value: 88 }, interceptions: { value: 30 }, headingAccuracy: { value: 82 }, defensiveAwareness: { value: 30 }, standingTackle: { value: 35 }, slidingTackle: { value: 30 }, jumping: { value: 80 }, stamina: { value: 78 }, strength: { value: 84 }, aggression: { value: 70 }, gkDiving: { value: 10 }, gkHandling: { value: 10 }, gkKicking: { value: 10 }, gkPositioning: { value: 10 }, gkReflexes: { value: 10 } };
    const attrs = Object.fromEntries(Object.entries(stats).map(([k, v]) => [k, v.value]));
    const json = JSON.stringify({ source: 'EA', players: [{ id: 1, name: 'Karim Muestra Test', short: 'Muestra', club: 'Real Madrid', positions: 'DC,EI', ovr: 91, age: 27, height: 178, foot: 'Derecho', weakFoot: 4, skillMoves: 5, nation: 'Francia', attrs }] });
    const sum = importPlayers(db, parseImportFile(json));
    expect(sum.estimatedAttrs).toBe(0);
    const p = db.rows<{ short: string; finishing: number; heading: number; positions: string; nationality: string }>("SELECT short, finishing, heading, positions, nationality FROM player WHERE name = 'Karim Muestra Test'")[0]!;
    expect(p).toMatchObject({ short: 'Muestra', finishing: 90, heading: 82, positions: 'ST,LW', nationality: 'FR' });
  });
  it('tras importar, el usuario sigue teniendo once y se puede jugar', async () => {
    const db = await freshDb();
    newGame(db, 9);
    const fcb = db.rows<{ id: number }>("SELECT id FROM club WHERE short = 'FCB'")[0]!.id;
    chooseClub(db, fcb);
    importPlayers(db, parseImportFile(csv));
    const { tacticScreen } = await import('../src/core/game');
    const t = tacticScreen(db);
    expect(t.tactic.slots.filter((s) => s.pid !== null).length).toBeGreaterThanOrEqual(2);
  });
});
