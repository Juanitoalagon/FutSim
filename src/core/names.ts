/** Nombres inventados para las plantillas provisionales. No corresponden a personas reales. */
import { Rng } from './rng';

const P: Record<string, [string[], string[]]> = {
  ES: [
    ['Álex', 'Adrián', 'Aitor', 'Alberto', 'Álvaro', 'Ander', 'Andrés', 'Asier', 'Borja', 'Bruno', 'Carlos', 'César', 'Dani', 'David', 'Diego', 'Eneko', 'Eric', 'Fer', 'Gonzalo', 'Guillem', 'Hugo', 'Iker', 'Iñaki', 'Isma', 'Iván', 'Javi', 'Jon', 'Jorge', 'José', 'Juan', 'Juanma', 'Kike', 'Lucas', 'Luis', 'Manu', 'Marc', 'Mario', 'Martín', 'Miguel', 'Nacho', 'Nico', 'Óscar', 'Pablo', 'Pau', 'Pedro', 'Rafa', 'Raúl', 'Rodri', 'Rubén', 'Samu', 'Sergio', 'Toni', 'Unai', 'Víctor', 'Xabi', 'Yeray'],
    ['Aguirre', 'Alonso', 'Arrieta', 'Arribas', 'Bermejo', 'Blanco', 'Bravo', 'Cabello', 'Calvo', 'Camacho', 'Cano', 'Carrasco', 'Castro', 'Cortés', 'Crespo', 'Delgado', 'Domínguez', 'Echeverría', 'Escudero', 'Esteban', 'Fuentes', 'Gallego', 'Garrido', 'Gil', 'Gómez', 'Herrera', 'Ibarra', 'Iglesias', 'Lafuente', 'Lozano', 'Luque', 'Marín', 'Mateos', 'Medina', 'Molina', 'Montero', 'Moreno', 'Navarro', 'Nieto', 'Olmedo', 'Ortega', 'Pastor', 'Peña', 'Prieto', 'Quintana', 'Ramos', 'Reyes', 'Rubio', 'Salinas', 'Sanz', 'Serrano', 'Soler', 'Tello', 'Toledo', 'Urquiza', 'Valero', 'Vidal', 'Zamora', 'Zubiaurre']],
  AR: [['Agustín', 'Facundo', 'Franco', 'Gonzalo', 'Joaquín', 'Lautaro', 'Leandro', 'Matías', 'Nahuel', 'Santiago', 'Thiago', 'Valentín'], ['Acosta', 'Benítez', 'Ferreyra', 'Gómez', 'Medina', 'Ojeda', 'Paz', 'Pereyra', 'Romero', 'Sosa', 'Correa', 'Rivas']],
  UY: [['Facundo', 'Federico', 'Maximiliano', 'Nicolás', 'Rodrigo', 'Sebastián', 'Brian'], ['Araújo', 'Cabrera', 'Fernández', 'Olivera', 'Pereira', 'Suárez', 'Viña']],
  BR: [['Bruno', 'Caio', 'Diego', 'Gabriel', 'João', 'Lucas', 'Matheus', 'Rafael', 'Vinícius', 'Thiago', 'Wesley', 'Igor'], ['Almeida', 'Barbosa', 'Carvalho', 'Costa', 'Moura', 'Nascimento', 'Oliveira', 'Ribeiro', 'Santos', 'Silva', 'Souza', 'Teixeira']],
  FR: [['Antoine', 'Axel', 'Enzo', 'Hugo', 'Lucas', 'Mathis', 'Théo', 'Yanis', 'Moussa', 'Ibrahim', 'Baptiste', 'Nathan'], ['Bernard', 'Dubois', 'Fontaine', 'Girard', 'Lambert', 'Mercier', 'Moreau', 'Petit', 'Diarra', 'Koné', 'Traoré', 'Camara']],
  PT: [['André', 'Diogo', 'Francisco', 'Gonçalo', 'João', 'Rúben', 'Tiago', 'Rafael'], ['Andrade', 'Correia', 'Ferreira', 'Gonçalves', 'Lopes', 'Mendes', 'Pinto', 'Sousa']],
  CO: [['Andrés', 'Camilo', 'Jhon', 'Juan David', 'Luis', 'Harold', 'Jefferson'], ['Arias', 'Cárdenas', 'Mosquera', 'Murillo', 'Quintero', 'Valencia', 'Zapata']],
  MA: [['Mehdi', 'Ayoub', 'Bilal', 'Hamza', 'Ilias', 'Youssef', 'Soufiane', 'Anas'], ['Berrada', 'Bennani', 'El Idrissi', 'Chraibi', 'Hamdi', 'Ouahbi', 'Tazi']],
  SN: [['Cheikh', 'Ibrahima', 'Mamadou', 'Ousmane', 'Pape', 'Moussa'], ['Ba', 'Cissé', 'Diallo', 'Diop', 'Faye', 'Ndiaye', 'Sarr', 'Gueye']],
  NG: [['Chidera', 'Emeka', 'Samuel', 'Tunde', 'Ifeanyi'], ['Okafor', 'Eze', 'Nwosu', 'Obi', 'Ogundipe', 'Balogun']],
  GH: [['Kwame', 'Kofi', 'Yaw', 'Abdul'], ['Mensah', 'Boateng', 'Owusu', 'Asante']],
  CI: [['Serge', 'Yann', 'Franck', 'Arsène'], ['Koffi', 'Bamba', 'Yao', 'Kouassi']],
  NL: [['Daan', 'Jesper', 'Luuk', 'Sem', 'Bram', 'Thijs', 'Niels'], ['Bakker', 'Visser', 'de Vries', 'Smit', 'Mulder', 'van Leeuwen', 'Hendriks']],
  DE: [['Felix', 'Jonas', 'Leon', 'Lukas', 'Niklas'], ['Becker', 'Hoffmann', 'Müller', 'Schulz', 'Weber']],
  IT: [['Alessandro', 'Davide', 'Lorenzo', 'Matteo', 'Riccardo'], ['Colombo', 'Esposito', 'Ferrari', 'Ricci', 'Romano']],
  GB: [['Harry', 'Jack', 'Oliver', 'George', 'Kieran'], ['Walker', 'Taylor', 'Hughes', 'Clarke', 'Wright']],
  BE: [['Arthur', 'Lucas', 'Maxime', 'Thibault'], ['Peeters', 'Janssens', 'Maes', 'Lemaire']],
  HR: [['Ante', 'Ivan', 'Luka', 'Marko', 'Josip'], ['Jurić', 'Marić', 'Perić', 'Šarić', 'Babić']],
  RS: [['Aleksa', 'Lazar', 'Nemanja', 'Stefan'], ['Jović', 'Marković', 'Nikolić', 'Petrović']],
  JP: [['Haruto', 'Sota', 'Yuma', 'Ren', 'Daiki', 'Kenta'], ['Tanaka', 'Suzuki', 'Watanabe', 'Kobayashi', 'Yamada', 'Mori']],
  MX: [['Jesús', 'Ricardo', 'Emilio', 'Santiago', 'Omar'], ['Hernández', 'Guzmán', 'Navarro', 'Ríos', 'Salcedo']],
  VE: [['Jhonder', 'Wilmer', 'Eduard', 'Carlos'], ['Herrera', 'Colmenares', 'Machado', 'Peraza']],
  ML: [['Amadou', 'Boubacar', 'Sékou', 'Lassana'], ['Haïdara', 'Coulibaly', 'Sangaré', 'Dembélé']],
  CM: [['André', 'Bryan', 'Franck', 'Joël'], ['Mballa', 'Ngono', 'Etoundi', 'Fotso']],
  DK: [['Mikkel', 'Rasmus', 'Andreas'], ['Hansen', 'Nielsen', 'Jensen']],
  SE: [['Viktor', 'Alexander', 'Emil'], ['Lindberg', 'Svensson', 'Johansson']],
  NO: [['Sander', 'Kristian', 'Henrik', 'Magnus'], ['Berg', 'Haugen', 'Larsen', 'Solberg']],
  AT: [['Marcel', 'David', 'Florian'], ['Gruber', 'Huber', 'Wimmer']],
  CH: [['Fabian', 'Remo', 'Nico'], ['Keller', 'Frei', 'Meier']],
  PY: [['Miguel', 'Julio', 'Derlis', 'Arnaldo'], ['Benítez', 'Villalba', 'Cáceres', 'Ayala']],
  EC: [['Byron', 'Alexis', 'Joao', 'Kevin'], ['Mosquera', 'Quiñónez', 'Preciado', 'Angulo']],
  DZ: [['Nabil', 'Ismaël', 'Saïd', 'Karim'], ['Belkacem', 'Bouzid', 'Hamidi', 'Zerrouki']],
  GN: [['Alseny', 'Fodé', 'Morlaye', 'Abdoulaye'], ['Camara', 'Bangoura', 'Soumah', 'Sylla']],
  KR: [['Ji-ho', 'Seo-jun', 'Hyun-woo', 'Do-yun', 'Jun-seo'], ['Park', 'Choi', 'Jung', 'Kang', 'Yoon']],
  TR: [['Emre', 'Burak', 'Kerem', 'Mert', 'Yusuf', 'Ozan', 'Cenk'], ['Yıldız', 'Demir', 'Şahin', 'Kaya', 'Aydın', 'Koç', 'Arslan']],
  GR: [['Giorgos', 'Dimitris', 'Kostas', 'Nikos', 'Panagiotis', 'Christos'], ['Papadopoulos', 'Georgiou', 'Nikolaidis', 'Vlachos', 'Makris', 'Pappas']],
  PL: [['Jakub', 'Kacper', 'Mateusz', 'Piotr', 'Bartosz', 'Michał'], ['Kowalski', 'Nowak', 'Wiśniewski', 'Zieliński', 'Kamiński', 'Wójcik']],
  CZ: [['Tomáš', 'Jan', 'Lukáš', 'Ondřej', 'Adam', 'Vojtěch'], ['Novák', 'Dvořák', 'Procházka', 'Kučera', 'Veselý', 'Horák']],
  SK: [['Marek', 'Peter', 'Matúš', 'Dávid'], ['Kováč', 'Horváth', 'Varga', 'Baláž']],
  SI: [['Žan', 'Luka', 'Jan', 'Matej'], ['Kovačič', 'Zupan', 'Krajnc', 'Golob']],
  HU: [['Bence', 'Dániel', 'Ádám', 'Balázs'], ['Nagy', 'Tóth', 'Szabó', 'Kiss', 'Molnár']],
  RO: [['Andrei', 'Mihai', 'Darius', 'Răzvan'], ['Popescu', 'Ionescu', 'Radu', 'Stan', 'Dumitru']],
  BG: [['Georgi', 'Ivaylo', 'Martin', 'Kiril'], ['Ivanov', 'Dimitrov', 'Petrov', 'Georgiev']],
  UA: [['Oleksandr', 'Andriy', 'Mykola', 'Dmytro', 'Vladyslav'], ['Kovalenko', 'Bondarenko', 'Tkachenko', 'Shevchuk', 'Kravchenko']],
  AZ: [['Elvin', 'Rashad', 'Tural', 'Kamran'], ['Mammadov', 'Aliyev', 'Huseynov', 'Guliyev']],
  IL: [['Omer', 'Eitan', 'Yonatan', 'Idan'], ['Cohen', 'Levi', 'Mizrahi', 'Peretz']],
  CY: [['Andreas', 'Marios', 'Kyriakos', 'Stelios'], ['Charalambous', 'Christodoulou', 'Ioannou', 'Savva']],
  KZ: [['Aslan', 'Daniyar', 'Yerlan', 'Timur'], ['Akhmetov', 'Nurgaliyev', 'Suleimenov', 'Zhumabayev']],
  IE: [['Conor', 'Sean', 'Cian', 'Declan'], ['Murphy', 'Byrne', 'Kelly', 'Doyle', 'Walsh']],
  IS: [['Aron', 'Birkir', 'Jón', 'Viktor'], ['Jónsson', 'Sigurðsson', 'Ólafsson', 'Einarsson']],
  BA: [['Amar', 'Edin', 'Haris', 'Tarik'], ['Hadžić', 'Hodžić', 'Delić', 'Mujić']],
  FI: [['Eetu', 'Joonas', 'Ville', 'Antti'], ['Virtanen', 'Korhonen', 'Mäkinen', 'Laine']],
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
  // ya están todos cogidos: con dos apellidos no se repite
  let n = '';
  for (let i = 0; i < 200 && (!n || used.has(n)); i++) n = `${rng.pick(pool[0])} ${rng.pick(pool[1])} ${rng.pick(pool[1])}`;
  used.add(n);
  return n;
}

export const COUNTRY_ES: Record<string, string> = {
  ES: 'España', AR: 'Argentina', UY: 'Uruguay', BR: 'Brasil', FR: 'Francia', PT: 'Portugal', CO: 'Colombia', MA: 'Marruecos',
  SN: 'Senegal', NG: 'Nigeria', GH: 'Ghana', CI: 'Costa de Marfil', NL: 'Países Bajos', DE: 'Alemania', IT: 'Italia', GB: 'Inglaterra',
  BE: 'Bélgica', HR: 'Croacia', RS: 'Serbia', JP: 'Japón', MX: 'México', VE: 'Venezuela', ML: 'Malí', CM: 'Camerún', DK: 'Dinamarca',
  SE: 'Suecia', NO: 'Noruega', AT: 'Austria', CH: 'Suiza', PY: 'Paraguay', EC: 'Ecuador', DZ: 'Argelia', GN: 'Guinea', KR: 'Corea del Sur',
  TR: 'Turquía', GR: 'Grecia', PL: 'Polonia', CZ: 'Chequia', SK: 'Eslovaquia', SI: 'Eslovenia', HU: 'Hungría', RO: 'Rumanía', BG: 'Bulgaria', UA: 'Ucrania', AZ: 'Azerbaiyán', IL: 'Israel', CY: 'Chipre',
  KZ: 'Kazajistán', IE: 'Irlanda', IS: 'Islandia', BA: 'Bosnia', FI: 'Finlandia', US: 'Estados Unidos', CA: 'Canadá', CL: 'Chile', PE: 'Perú', BO: 'Bolivia', DO: 'República Dominicana', GQ: 'Guinea Ecuatorial', CV: 'Cabo Verde', GA: 'Gabón', CD: 'RD Congo', AO: 'Angola', MZ: 'Mozambique', TN: 'Túnez', EG: 'Egipto', AU: 'Australia', NZ: 'Nueva Zelanda', HN: 'Honduras', CR: 'Costa Rica', PA: 'Panamá', JM: 'Jamaica', HT: 'Haití', XK: 'Kosovo', AL: 'Albania', ME: 'Montenegro', MK: 'Macedonia del Norte', LU: 'Luxemburgo', AD: 'Andorra', AM: 'Armenia', RU: 'Rusia', BF: 'Burkina Faso', TG: 'Togo', BJ: 'Benín', GM: 'Gambia', SL: 'Sierra Leona', ZM: 'Zambia', ZW: 'Zimbabue', ZA: 'Sudáfrica', LT: 'Lituania', LV: 'Letonia', EE: 'Estonia', CU: 'Cuba', SV: 'El Salvador', GT: 'Guatemala', GE: 'Georgia', SA: 'Arabia Saudí', IR: 'Irán', IQ: 'Irak',
};

/** Países de la UE y asimilados (comunitarios) para la regla de extracomunitarios de LaLiga (máx. 3). */
const EU = new Set(['ES', 'FR', 'PT', 'NL', 'DE', 'IT', 'BE', 'HR', 'DK', 'SE', 'AT', 'IE', 'PL', 'CZ', 'SK', 'SI', 'HU', 'RO', 'BG', 'GR', 'FI', 'EE', 'LV', 'LT', 'LU', 'MT', 'CY', 'NO', 'CH', 'IS', 'LI', 'AD']);
export type Cupo = 'NAC' | 'COM' | 'EXT';
export function cupoOf(nat: string): Cupo {
  if (nat === 'ES') return 'NAC';
  return EU.has(nat) ? 'COM' : 'EXT';
}
