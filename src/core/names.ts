/** Nombres inventados para las plantillas provisionales. No corresponden a personas reales. */
import { Rng } from './rng';

const P: Record<string, [string[], string[]]> = {
  ES: [
    ['Álex', 'Adrián', 'Aitor', 'Alberto', 'Álvaro', 'Ander', 'Andrés', 'Asier', 'Borja', 'Bruno', 'Carlos', 'César', 'Dani', 'David', 'Diego', 'Eneko', 'Eric', 'Fer', 'Gonzalo', 'Guillem', 'Hugo', 'Iker', 'Iñaki', 'Isma', 'Iván', 'Javi', 'Jon', 'Jorge', 'José', 'Juan', 'Juanma', 'Kike', 'Lucas', 'Luis', 'Manu', 'Marc', 'Mario', 'Martín', 'Miguel', 'Nacho', 'Nico', 'Óscar', 'Pablo', 'Pau', 'Pedro', 'Rafa', 'Raúl', 'Rodri', 'Rubén', 'Samu', 'Sergio', 'Toni', 'Unai', 'Víctor', 'Xabi', 'Yeray'],
    ['Aguirre', 'Alonso', 'Arrieta', 'Arribas', 'Bermejo', 'Blanco', 'Bravo', 'Cabello', 'Calvo', 'Camacho', 'Cano', 'Carrasco', 'Castro', 'Cortés', 'Crespo', 'Delgado', 'Domínguez', 'Echeverría', 'Escudero', 'Esteban', 'Fuentes', 'Gallego', 'Garrido', 'Gil', 'Gómez', 'Herrera', 'Ibarra', 'Iglesias', 'Lafuente', 'Lozano', 'Luque', 'Marín', 'Mateos', 'Medina', 'Molina', 'Montero', 'Moreno', 'Navarro', 'Nieto', 'Olmedo', 'Ortega', 'Pastor', 'Peña', 'Prieto', 'Quintana', 'Ramos', 'Reyes', 'Rubio', 'Salinas', 'Sanz', 'Serrano', 'Soler', 'Tello', 'Toledo', 'Urquiza', 'Valero', 'Vidal', 'Zamora', 'Zubiaurre']],
  AR: [['Agustín', 'Facundo', 'Franco', 'Gonzalo', 'Joaquín', 'Lautaro', 'Leandro', 'Matías', 'Nahuel', 'Santiago', 'Thiago', 'Valentín'], ['Acosta', 'Benítez', 'Ferreyra', 'Gómez', 'Medina', 'Ojeda', 'Paz', 'Pereyra', 'Romero', 'Sosa', 'Correa', 'Rivas']],
  UY: [['Facundo', 'Federico', 'Maximiliano', 'Nicolás', 'Rodrigo', 'Sebastián', 'Brian'], ['Araújo', 'Cabrera', 'Fernández', 'Olivera', 'Pereira', 'Suárez', 'Viña']],
  BR: [['Bruno', 'Caio', 'Diego', 'Gabriel', 'João', 'Lucas', 'Matheus', 'Rafael', 'Vinícius', 'Thiago', 'Wesley', 'Igor'], ['Almeida', 'Barbosa', 'Carvalho', 'Costa', 'Moura', 'Nascimento', 'Oliveira', 'Ribeiro', 'Santos', 'Silva', 'Souza', 'Teixeira']],
  FR: [['Antoine', 'Axel', 'Enzo', 'Hugo', 'Lucas', 'Mathis', 'Théo', 'Yanis', 'Moussa', 'Ibrahim', 'Kylian', 'Nathan'], ['Bernard', 'Dubois', 'Fontaine', 'Girard', 'Lambert', 'Mercier', 'Moreau', 'Petit', 'Diarra', 'Koné', 'Traoré', 'Camara']],
  PT: [['André', 'Diogo', 'Francisco', 'Gonçalo', 'João', 'Rúben', 'Tiago', 'Rafael'], ['Andrade', 'Correia', 'Ferreira', 'Gonçalves', 'Lopes', 'Mendes', 'Pinto', 'Sousa']],
  CO: [['Andrés', 'Camilo', 'Jhon', 'Juan David', 'Luis', 'Yerry', 'Jefferson'], ['Arias', 'Cuadrado', 'Mina', 'Murillo', 'Quintero', 'Valencia', 'Zapata']],
  MA: [['Achraf', 'Ayoub', 'Bilal', 'Hakim', 'Ilias', 'Youssef', 'Sofiane', 'Abde'], ['Amrabat', 'Bennani', 'El Idrissi', 'Ezzalzouli', 'Hamdi', 'Ouahbi', 'Tazi']],
  SN: [['Cheikh', 'Ibrahima', 'Mamadou', 'Ousmane', 'Pape', 'Moussa'], ['Ba', 'Cissé', 'Diallo', 'Diop', 'Faye', 'Ndiaye', 'Sarr', 'Gueye']],
  NG: [['Chidera', 'Emeka', 'Samuel', 'Kelechi', 'Victor', 'Ademola'], ['Okafor', 'Eze', 'Adeyemi', 'Nwosu', 'Obi', 'Ogundipe']],
  GH: [['Kwame', 'Kofi', 'Yaw', 'Abdul'], ['Mensah', 'Boateng', 'Owusu', 'Asante']],
  CI: [['Serge', 'Wilfried', 'Yann', 'Franck'], ['Kessié', 'Koffi', 'Gbamin', 'Bamba']],
  NL: [['Daan', 'Jesper', 'Luuk', 'Sem', 'Bram'], ['de Jong', 'van Dijk', 'Bakker', 'Visser', 'de Vries']],
  DE: [['Felix', 'Jonas', 'Leon', 'Lukas', 'Niklas'], ['Becker', 'Hoffmann', 'Müller', 'Schulz', 'Weber']],
  IT: [['Alessandro', 'Davide', 'Lorenzo', 'Matteo', 'Riccardo'], ['Colombo', 'Esposito', 'Ferrari', 'Ricci', 'Romano']],
  GB: [['Harry', 'Jack', 'Oliver', 'George', 'Kieran'], ['Walker', 'Taylor', 'Hughes', 'Clarke', 'Wright']],
  BE: [['Arthur', 'Lucas', 'Maxime', 'Thibault'], ['Peeters', 'Janssens', 'Maes', 'Lemaire']],
  HR: [['Ante', 'Ivan', 'Luka', 'Marko', 'Josip'], ['Jurić', 'Marić', 'Perić', 'Šarić', 'Babić']],
  RS: [['Aleksa', 'Lazar', 'Nemanja', 'Stefan'], ['Jović', 'Marković', 'Nikolić', 'Petrović']],
  JP: [['Takefusa', 'Kaoru', 'Daichi', 'Ritsu'], ['Tanaka', 'Suzuki', 'Kubo', 'Watanabe']],
  MX: [['Jesús', 'Hirving', 'Edson', 'Santiago'], ['Hernández', 'Álvarez', 'Lozano', 'Guzmán']],
  VE: [['Yangel', 'Salomón', 'Jhonder'], ['Herrera', 'Rondón', 'Machís']],
  ML: [['Amadou', 'Yves', 'Sékou'], ['Haïdara', 'Bissouma', 'Koïta']],
  CM: [['André', 'Bryan', 'Frank'], ['Mbeumo', 'Onana', 'Anguissa']],
  DK: [['Mikkel', 'Rasmus', 'Andreas'], ['Hansen', 'Nielsen', 'Jensen']],
  SE: [['Viktor', 'Alexander', 'Emil'], ['Lindberg', 'Svensson', 'Johansson']],
  NO: [['Sander', 'Kristian', 'Erling'], ['Berg', 'Haugen', 'Larsen']],
  AT: [['Marcel', 'David', 'Florian'], ['Gruber', 'Huber', 'Wimmer']],
  CH: [['Fabian', 'Remo', 'Nico'], ['Keller', 'Frei', 'Meier']],
  PY: [['Miguel', 'Julio', 'Diego'], ['Almirón', 'Enciso', 'Gómez']],
  EC: [['Piero', 'Moisés', 'Pervis'], ['Hincapié', 'Caicedo', 'Estupiñán']],
  DZ: [['Riyad', 'Ismaël', 'Saïd'], ['Benrahma', 'Bennacer', 'Mahrez']],
  GN: [['Naby', 'Serhou', 'Ilaix'], ['Keïta', 'Guirassy', 'Moriba']],
  KR: [['Kang-in', 'Min-jae', 'Hee-chan'], ['Lee', 'Kim', 'Hwang']],
};

/** Reparto aproximado de nacionalidades en el fútbol español. */
const NAT_WEIGHTS: [string, number][] = [
  ['ES', 60], ['AR', 4], ['UY', 2], ['BR', 3], ['FR', 4], ['PT', 2], ['CO', 2], ['MA', 3], ['SN', 1.5], ['NG', 1.2], ['GH', 0.8],
  ['CI', 0.8], ['NL', 1], ['DE', 0.7], ['IT', 0.6], ['GB', 0.5], ['BE', 0.7], ['HR', 0.6], ['RS', 0.6], ['JP', 0.6], ['MX', 0.6],
  ['VE', 0.6], ['ML', 0.6], ['CM', 0.6], ['DK', 0.5], ['SE', 0.5], ['NO', 0.4], ['AT', 0.4], ['CH', 0.4], ['PY', 0.5], ['EC', 0.5],
  ['DZ', 0.5], ['GN', 0.5], ['KR', 0.4],
];
const NAT_TOTAL = NAT_WEIGHTS.reduce((a, b) => a + b[1], 0);

export function pickNationality(rng: Rng, spanishBias = 1): string {
  let r = rng.next() * (NAT_TOTAL + 60 * (spanishBias - 1));
  if (r < 60 * spanishBias) return 'ES';
  r -= 60 * spanishBias;
  for (const [n, w] of NAT_WEIGHTS) {
    if (n === 'ES') continue;
    if (r < w) return n;
    r -= w;
  }
  return 'ES';
}

export function makeName(rng: Rng, nat: string, used: Set<string>): string {
  const pool = P[nat] ?? P.ES!;
  for (let i = 0; i < 40; i++) {
    let n = `${rng.pick(pool[0])} ${rng.pick(pool[1])}`;
    if (nat === 'ES' && rng.chance(0.35)) n += ` ${rng.pick(P.ES![1])}`;
    if (!used.has(n)) {
      used.add(n);
      return n;
    }
  }
  const n = `${rng.pick(pool[0])} ${rng.pick(pool[1])} ${used.size}`;
  used.add(n);
  return n;
}

export const COUNTRY_ES: Record<string, string> = {
  ES: 'España', AR: 'Argentina', UY: 'Uruguay', BR: 'Brasil', FR: 'Francia', PT: 'Portugal', CO: 'Colombia', MA: 'Marruecos',
  SN: 'Senegal', NG: 'Nigeria', GH: 'Ghana', CI: 'Costa de Marfil', NL: 'Países Bajos', DE: 'Alemania', IT: 'Italia', GB: 'Inglaterra',
  BE: 'Bélgica', HR: 'Croacia', RS: 'Serbia', JP: 'Japón', MX: 'México', VE: 'Venezuela', ML: 'Malí', CM: 'Camerún', DK: 'Dinamarca',
  SE: 'Suecia', NO: 'Noruega', AT: 'Austria', CH: 'Suiza', PY: 'Paraguay', EC: 'Ecuador', DZ: 'Argelia', GN: 'Guinea', KR: 'Corea del Sur',
};

/** Países de la UE y asimilados (comunitarios) para la regla de extracomunitarios de LaLiga (máx. 3). */
const EU = new Set(['ES', 'FR', 'PT', 'NL', 'DE', 'IT', 'BE', 'HR', 'DK', 'SE', 'AT', 'IE', 'PL', 'CZ', 'SK', 'SI', 'HU', 'RO', 'BG', 'GR', 'FI', 'EE', 'LV', 'LT', 'LU', 'MT', 'CY', 'NO', 'CH', 'IS', 'LI', 'AD']);
export type Cupo = 'NAC' | 'COM' | 'EXT';
export function cupoOf(nat: string): Cupo {
  if (nat === 'ES') return 'NAC';
  return EU.has(nat) ? 'COM' : 'EXT';
}
