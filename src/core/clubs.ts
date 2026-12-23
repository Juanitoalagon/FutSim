/**
 * Clubes reales de LaLiga EA Sports y LaLiga Hypermotion 2026-27 (nombres, ciudad, estadio y colores públicos).
 * Las plantillas que trae el juego son inventadas hasta que se importan las reales.
 */

export type Pattern = 'solid' | 'stripes' | 'hoops' | 'sash' | 'halves';
export interface Kit {
  shirt: string;
  shirt2: string;
  shorts: string;
  socks: string;
  pattern: Pattern;
}
export interface ClubDef {
  name: string;
  full: string;
  short: string;
  city: string;
  stadium: string;
  capacity: number;
  tier: 1 | 2;
  /** Media aproximada del once titular (para generar la plantilla provisional). */
  level: number;
  /** Presupuesto de fichajes (M€). */
  budgetM: number;
  home: Kit;
  away: Kit;
  /** Estilo de la casa (la IA lo mezcla con lo que permite la plantilla). */
  style?: Partial<StyleHint>;
  /** Alias para cruzar con los datos importados. */
  aliases?: string[];
}
export interface StyleHint {
  formation: string;
  press: number;
  line: number;
  passing: number;
  tempo: number;
  width: number;
}

const k = (shirt: string, shorts: string, pattern: Pattern = 'solid', shirt2 = shirt, socks = shorts): Kit => ({ shirt, shirt2, shorts, socks, pattern });

export const CLUBS: ClubDef[] = [
  // LaLiga EA Sports 2026-27
  { name: 'Real Madrid', full: 'Real Madrid CF', short: 'RMA', city: 'Madrid', stadium: 'Santiago Bernabéu', capacity: 83186, tier: 1, level: 86, budgetM: 140, home: k('#f4f4f4', '#f4f4f4', 'solid', '#f4f4f4', '#f4f4f4'), away: k('#1d1d3b', '#1d1d3b'), style: { formation: '4-3-3', passing: 55, tempo: 65, press: 55 }, aliases: ['real madrid cf'] },
  { name: 'Barcelona', full: 'FC Barcelona', short: 'FCB', city: 'Barcelona', stadium: 'Spotify Camp Nou', capacity: 99354, tier: 1, level: 85, budgetM: 70, home: k('#a50044', '#003a80', 'stripes', '#0b4ea2'), away: k('#f3d34a', '#f3d34a'), style: { formation: '4-3-3', passing: 25, tempo: 70, press: 80, line: 85, width: 70 }, aliases: ['fc barcelona', 'barça', 'fc barcelona'] },
  { name: 'Atlético', full: 'Atlético de Madrid', short: 'ATM', city: 'Madrid', stadium: 'Riyadh Air Metropolitano', capacity: 70692, tier: 1, level: 83, budgetM: 90, home: k('#cb3524', '#262f61', 'stripes', '#f4f4f4', '#cb3524'), away: k('#1f2a44', '#1f2a44'), style: { formation: '4-4-2', press: 55, line: 40, passing: 60, tempo: 55 }, aliases: ['atlético de madrid', 'atletico madrid', 'atlético madrid', 'atletico de madrid'] },
  { name: 'Athletic', full: 'Athletic Club', short: 'ATH', city: 'Bilbao', stadium: 'San Mamés', capacity: 53289, tier: 1, level: 79, budgetM: 40, home: k('#ee2523', '#111111', 'stripes', '#f4f4f4'), away: k('#2c2c2c', '#2c2c2c'), style: { formation: '4-2-3-1', press: 80, passing: 70, tempo: 70 }, aliases: ['athletic club', 'athletic bilbao', 'athletic club de bilbao'] },
  { name: 'Villarreal', full: 'Villarreal CF', short: 'VIL', city: 'Vila-real', stadium: 'Estadio de la Cerámica', capacity: 23500, tier: 1, level: 79, budgetM: 45, home: k('#ffe14d', '#ffe14d'), away: k('#173e7a', '#173e7a'), style: { formation: '4-4-2', passing: 35 }, aliases: ['villarreal cf'] },
  { name: 'Real Betis', full: 'Real Betis Balompié', short: 'BET', city: 'Sevilla', stadium: 'La Cartuja', capacity: 57619, tier: 1, level: 79, budgetM: 35, home: k('#00954c', '#f4f4f4', 'stripes', '#f4f4f4', '#00954c'), away: k('#1e1e1e', '#1e1e1e'), style: { formation: '4-2-3-1', passing: 30, tempo: 60 }, aliases: ['real betis', 'betis', 'real betis balompié'] },
  { name: 'Real Sociedad', full: 'Real Sociedad de Fútbol', short: 'RSO', city: 'San Sebastián', stadium: 'Reale Arena', capacity: 39500, tier: 1, level: 78, budgetM: 40, home: k('#0067b1', '#f4f4f4', 'stripes', '#f4f4f4', '#0067b1'), away: k('#f08a1c', '#f08a1c'), style: { formation: '4-3-3', press: 70, passing: 40 }, aliases: ['real sociedad'] },
  { name: 'Sevilla', full: 'Sevilla FC', short: 'SEV', city: 'Sevilla', stadium: 'Ramón Sánchez-Pizjuán', capacity: 43883, tier: 1, level: 76, budgetM: 25, home: k('#f4f4f4', '#f4f4f4', 'solid', '#f4f4f4', '#f4f4f4'), away: k('#c8102e', '#111111'), aliases: ['sevilla fc'] },
  { name: 'Valencia', full: 'Valencia CF', short: 'VAL', city: 'Valencia', stadium: 'Mestalla', capacity: 49430, tier: 1, level: 75, budgetM: 20, home: k('#f4f4f4', '#111111', 'solid', '#f4f4f4', '#111111'), away: k('#f08a1c', '#111111'), style: { formation: '4-4-2', line: 45 }, aliases: ['valencia cf'] },
  { name: 'Celta', full: 'RC Celta de Vigo', short: 'CEL', city: 'Vigo', stadium: 'Balaídos', capacity: 24870, tier: 1, level: 76, budgetM: 25, home: k('#8ac3ee', '#f4f4f4', 'solid', '#8ac3ee', '#8ac3ee'), away: k('#c8102e', '#c8102e'), style: { formation: '3-4-3', passing: 35, press: 65 }, aliases: ['rc celta', 'celta de vigo', 'celta vigo', 'rc celta de vigo'] },
  { name: 'Osasuna', full: 'CA Osasuna', short: 'OSA', city: 'Pamplona', stadium: 'El Sadar', capacity: 23576, tier: 1, level: 75, budgetM: 15, home: k('#d91a21', '#0a346f'), away: k('#f4f4f4', '#f4f4f4'), style: { formation: '4-2-3-1', passing: 65, press: 65 }, aliases: ['ca osasuna'] },
  { name: 'Rayo Vallecano', full: 'Rayo Vallecano de Madrid', short: 'RAY', city: 'Madrid', stadium: 'Vallecas', capacity: 14708, tier: 1, level: 75, budgetM: 12, home: k('#f4f4f4', '#f4f4f4', 'sash', '#e53027'), away: k('#111111', '#111111', 'sash', '#e53027'), style: { formation: '4-2-3-1', press: 80, tempo: 70 }, aliases: ['rayo vallecano', 'rayo'] },
  { name: 'Getafe', full: 'Getafe CF', short: 'GET', city: 'Getafe', stadium: 'Coliseum', capacity: 16500, tier: 1, level: 74, budgetM: 10, home: k('#0055a5', '#0055a5'), away: k('#c8102e', '#c8102e'), style: { formation: '4-4-2', line: 30, press: 55, passing: 80, tempo: 40 }, aliases: ['getafe cf'] },
  { name: 'Espanyol', full: 'RCD Espanyol de Barcelona', short: 'ESP', city: 'Cornellà de Llobregat', stadium: 'RCDE Stadium', capacity: 40000, tier: 1, level: 74, budgetM: 15, home: k('#007fc8', '#007fc8', 'stripes', '#f4f4f4'), away: k('#1c1c1c', '#1c1c1c'), style: { formation: '4-4-2', line: 40 }, aliases: ['rcd espanyol', 'espanyol de barcelona', 'rcd espanyol de barcelona'] },
  { name: 'Alavés', full: 'Deportivo Alavés', short: 'ALA', city: 'Vitoria-Gasteiz', stadium: 'Mendizorrotza', capacity: 19840, tier: 1, level: 73, budgetM: 10, home: k('#009ad7', '#0a2a5c', 'stripes', '#f4f4f4'), away: k('#f08a1c', '#f08a1c'), style: { formation: '4-4-2', press: 60 }, aliases: ['deportivo alavés', 'alaves', 'd. alavés'] },
  { name: 'Elche', full: 'Elche CF', short: 'ELC', city: 'Elche', stadium: 'Martínez Valero', capacity: 31388, tier: 1, level: 73, budgetM: 10, home: k('#f4f4f4', '#05642c', 'hoops', '#05642c'), away: k('#05642c', '#05642c'), style: { formation: '3-5-2', passing: 35 }, aliases: ['elche cf'] },
  { name: 'Levante', full: 'Levante UD', short: 'LEV', city: 'Valencia', stadium: 'Ciutat de València', capacity: 26354, tier: 1, level: 72, budgetM: 8, home: k('#b4053f', '#1c3f94', 'stripes', '#1c3f94'), away: k('#f4f4f4', '#f4f4f4'), aliases: ['levante ud'] },
  { name: 'Deportivo', full: 'RC Deportivo de La Coruña', short: 'DEP', city: 'A Coruña', stadium: 'Riazor', capacity: 32490, tier: 1, level: 72, budgetM: 12, home: k('#0067b1', '#0067b1', 'stripes', '#f4f4f4'), away: k('#2a2a2a', '#2a2a2a'), style: { formation: '4-2-3-1' }, aliases: ['rc deportivo', 'deportivo de la coruña', 'deportivo la coruña', 'rc deportivo de la coruña'] },
  { name: 'Racing', full: 'Real Racing Club de Santander', short: 'RAC', city: 'Santander', stadium: 'El Sardinero', capacity: 22222, tier: 1, level: 71, budgetM: 8, home: k('#f4f4f4', '#00754a', 'solid', '#f4f4f4', '#00754a'), away: k('#00754a', '#00754a'), style: { formation: '4-4-2', tempo: 65 }, aliases: ['racing santander', 'racing de santander', 'real racing club'] },
  { name: 'Málaga', full: 'Málaga CF', short: 'MAL', city: 'Málaga', stadium: 'La Rosaleda', capacity: 30044, tier: 1, level: 71, budgetM: 8, home: k('#2aa3e0', '#0a3a7a', 'stripes', '#f4f4f4'), away: k('#111111', '#111111'), style: { formation: '4-2-3-1' }, aliases: ['málaga cf', 'malaga'] },
  // LaLiga Hypermotion 2026-27
  { name: 'Girona', full: 'Girona FC', short: 'GIR', city: 'Girona', stadium: 'Montilivi', capacity: 14624, tier: 2, level: 73, budgetM: 10, home: k('#cd2534', '#f4f4f4', 'stripes', '#f4f4f4', '#cd2534'), away: k('#1d2d5a', '#1d2d5a'), style: { formation: '4-3-3', passing: 30 }, aliases: ['girona fc'] },
  { name: 'Mallorca', full: 'RCD Mallorca', short: 'MLL', city: 'Palma', stadium: 'Son Moix', capacity: 26020, tier: 2, level: 73, budgetM: 10, home: k('#e20613', '#111111'), away: k('#f4f4f4', '#f4f4f4'), style: { formation: '5-3-2', line: 35 }, aliases: ['rcd mallorca'] },
  { name: 'Real Oviedo', full: 'Real Oviedo', short: 'OVI', city: 'Oviedo', stadium: 'Carlos Tartiere', capacity: 30500, tier: 2, level: 71, budgetM: 6, home: k('#0c4da2', '#f4f4f4', 'solid', '#0c4da2', '#0c4da2'), away: k('#f4f4f4', '#f4f4f4'), aliases: ['oviedo'] },
  { name: 'Las Palmas', full: 'UD Las Palmas', short: 'LPA', city: 'Las Palmas', stadium: 'Gran Canaria', capacity: 32400, tier: 2, level: 70, budgetM: 6, home: k('#ffe400', '#0055a5', 'solid', '#ffe400', '#ffe400'), away: k('#0055a5', '#0055a5'), style: { passing: 30 }, aliases: ['ud las palmas'] },
  { name: 'Valladolid', full: 'Real Valladolid CF', short: 'VLL', city: 'Valladolid', stadium: 'José Zorrilla', capacity: 27618, tier: 2, level: 69, budgetM: 6, home: k('#7a2a8c', '#7a2a8c', 'stripes', '#f4f4f4'), away: k('#111111', '#111111'), aliases: ['real valladolid', 'real valladolid cf'] },
  { name: 'Leganés', full: 'CD Leganés', short: 'LEG', city: 'Leganés', stadium: 'Butarque', capacity: 12450, tier: 2, level: 69, budgetM: 5, home: k('#0c58a4', '#0c58a4', 'stripes', '#f4f4f4'), away: k('#2a2a2a', '#2a2a2a'), aliases: ['cd leganés', 'leganes'] },
  { name: 'Granada', full: 'Granada CF', short: 'GRA', city: 'Granada', stadium: 'Nuevo Los Cármenes', capacity: 19336, tier: 2, level: 69, budgetM: 5, home: k('#c31d3a', '#0b2a5b', 'hoops', '#f4f4f4'), away: k('#0b2a5b', '#0b2a5b'), aliases: ['granada cf'] },
  { name: 'Almería', full: 'UD Almería', short: 'ALM', city: 'Almería', stadium: 'UD Almería Stadium', capacity: 18331, tier: 2, level: 70, budgetM: 6, home: k('#ee1119', '#ee1119', 'stripes', '#f4f4f4'), away: k('#0a2a5c', '#0a2a5c'), aliases: ['ud almería', 'almeria'] },
  { name: 'Sporting', full: 'Real Sporting de Gijón', short: 'SPO', city: 'Gijón', stadium: 'El Molinón', capacity: 29371, tier: 2, level: 67, budgetM: 4, home: k('#e30613', '#0b2a5b', 'stripes', '#f4f4f4'), away: k('#0b2a5b', '#0b2a5b'), aliases: ['sporting gijón', 'real sporting', 'sporting de gijón'] },
  { name: 'Cádiz', full: 'Cádiz CF', short: 'CAD', city: 'Cádiz', stadium: 'Nuevo Mirandilla', capacity: 20724, tier: 2, level: 67, budgetM: 4, home: k('#fde200', '#0045a7', 'solid', '#fde200', '#fde200'), away: k('#0045a7', '#0045a7'), aliases: ['cádiz cf', 'cadiz'] },
  { name: 'Eibar', full: 'SD Eibar', short: 'EIB', city: 'Eibar', stadium: 'Ipurua', capacity: 8164, tier: 2, level: 67, budgetM: 3, home: k('#a8203f', '#0a4592', 'stripes', '#0a4592', '#a8203f'), away: k('#f4f4f4', '#f4f4f4'), style: { press: 70, passing: 65 }, aliases: ['sd eibar'] },
  { name: 'Castellón', full: 'CD Castellón', short: 'CAS', city: 'Castellón de la Plana', stadium: 'Castàlia', capacity: 15500, tier: 2, level: 67, budgetM: 4, home: k('#f4f4f4', '#111111', 'stripes', '#111111'), away: k('#111111', '#111111'), style: { passing: 30, tempo: 70 }, aliases: ['cd castellón', 'castellon'] },
  { name: 'Burgos', full: 'Burgos CF', short: 'BUR', city: 'Burgos', stadium: 'El Plantío', capacity: 12194, tier: 2, level: 66, budgetM: 3, home: k('#f4f4f4', '#111111'), away: k('#111111', '#111111'), style: { line: 35, passing: 65 }, aliases: ['burgos cf'] },
  { name: 'Córdoba', full: 'Córdoba CF', short: 'COR', city: 'Córdoba', stadium: 'Nuevo Arcángel', capacity: 21822, tier: 2, level: 66, budgetM: 3, home: k('#0b8a3e', '#f4f4f4', 'stripes', '#f4f4f4', '#0b8a3e'), away: k('#2a2a2a', '#2a2a2a'), aliases: ['córdoba cf', 'cordoba'] },
  { name: 'Albacete', full: 'Albacete Balompié', short: 'ALB', city: 'Albacete', stadium: 'Carlos Belmonte', capacity: 17524, tier: 2, level: 65, budgetM: 3, home: k('#f4f4f4', '#f4f4f4', 'solid', '#f4f4f4', '#f4f4f4'), away: k('#1a1a1a', '#1a1a1a'), aliases: ['albacete balompié', 'albacete bp'] },
  { name: 'Andorra', full: 'FC Andorra', short: 'AND', city: 'Andorra la Vella', stadium: 'Nou Estadi Encamp', capacity: 3306, tier: 2, level: 65, budgetM: 4, home: k('#0b3c8c', '#0b3c8c'), away: k('#f2c12e', '#f2c12e'), style: { passing: 25 }, aliases: ['fc andorra'] },
  { name: 'Tenerife', full: 'CD Tenerife', short: 'TEN', city: 'Santa Cruz de Tenerife', stadium: 'Heliodoro Rodríguez López', capacity: 22824, tier: 2, level: 65, budgetM: 3, home: k('#f4f4f4', '#0a3a8a', 'solid', '#f4f4f4', '#0a3a8a'), away: k('#0a3a8a', '#0a3a8a'), aliases: ['cd tenerife'] },
  { name: 'Eldense', full: 'CD Eldense', short: 'ELD', city: 'Elda', stadium: 'Pepico Amat', capacity: 4036, tier: 2, level: 64, budgetM: 2, home: k('#c8102e', '#003da5', 'stripes', '#003da5'), away: k('#f4f4f4', '#f4f4f4'), aliases: ['cd eldense'] },
  { name: 'Sabadell', full: 'CE Sabadell', short: 'SAB', city: 'Sabadell', stadium: 'Nova Creu Alta', capacity: 11981, tier: 2, level: 63, budgetM: 2, home: k('#1a9ad6', '#f4f4f4', 'halves', '#f4f4f4'), away: k('#2a2a2a', '#2a2a2a'), aliases: ['ce sabadell'] },
  { name: 'Ceuta', full: 'AD Ceuta FC', short: 'CEU', city: 'Ceuta', stadium: 'Alfonso Murube', capacity: 6500, tier: 2, level: 62, budgetM: 2, home: k('#f4f4f4', '#111111'), away: k('#111111', '#111111'), aliases: ['ad ceuta', 'ad ceuta fc'] },
  { name: 'Celta Fortuna', full: 'Celta Fortuna', short: 'CEB', city: 'Vigo', stadium: 'Balaídos', capacity: 24870, tier: 2, level: 62, budgetM: 1, home: k('#8ac3ee', '#f4f4f4', 'solid', '#8ac3ee', '#8ac3ee'), away: k('#c8102e', '#c8102e'), aliases: ['celta b', 'rc celta fortuna'] },
  { name: 'Real Sociedad B', full: 'Real Sociedad B', short: 'RSB', city: 'San Sebastián', stadium: 'Zubieta', capacity: 2500, tier: 2, level: 62, budgetM: 1, home: k('#0067b1', '#f4f4f4', 'stripes', '#f4f4f4', '#0067b1'), away: k('#f08a1c', '#f08a1c'), aliases: ['sanse', 'real sociedad ii'] },
];

/** Primera Federación: no se juega, pero de aquí suben cuatro clubes cada verano (y aquí bajan los de Segunda). */
export const LOWER_CLUBS: ClubDef[] = [
  { name: 'Real Zaragoza', full: 'Real Zaragoza', short: 'ZAR', city: 'Zaragoza', stadium: 'Ibercaja Estadio', capacity: 20000, tier: 2, level: 65, budgetM: 4, home: k('#f4f4f4', '#0a3a8a', 'solid', '#f4f4f4', '#f4f4f4'), away: k('#0a3a8a', '#0a3a8a'), aliases: ['zaragoza'] },
  { name: 'Huesca', full: 'SD Huesca', short: 'HUE', city: 'Huesca', stadium: 'El Alcoraz', capacity: 9100, tier: 2, level: 63, budgetM: 2, home: k('#a8203f', '#0a3a8a', 'stripes', '#0a3a8a'), away: k('#f4f4f4', '#f4f4f4'), aliases: ['sd huesca'] },
  { name: 'Mirandés', full: 'CD Mirandés', short: 'MIR', city: 'Miranda de Ebro', stadium: 'Anduva', capacity: 5759, tier: 2, level: 63, budgetM: 2, home: k('#c8102e', '#111111'), away: k('#f4f4f4', '#f4f4f4'), aliases: ['cd mirandés'] },
  { name: 'Cultural Leonesa', full: 'Cultural y Deportiva Leonesa', short: 'CUL', city: 'León', stadium: 'Reino de León', capacity: 13346, tier: 2, level: 62, budgetM: 2, home: k('#f4f4f4', '#f4f4f4'), away: k('#c8102e', '#c8102e'), aliases: ['cultural', 'cultural leonesa'] },
  { name: 'Real Murcia', full: 'Real Murcia CF', short: 'MUR', city: 'Murcia', stadium: 'Enrique Roca', capacity: 31179, tier: 2, level: 61, budgetM: 2, home: k('#c8102e', '#f4f4f4'), away: k('#0a3a8a', '#0a3a8a'), aliases: ['real murcia'] },
  { name: 'Hércules', full: 'Hércules CF', short: 'HER', city: 'Alicante', stadium: 'José Rico Pérez', capacity: 29500, tier: 2, level: 60, budgetM: 2, home: k('#0a3a8a', '#111111', 'stripes', '#f4f4f4'), away: k('#c8102e', '#c8102e'), aliases: ['hércules cf'] },
  { name: 'Alcorcón', full: 'AD Alcorcón', short: 'ALC', city: 'Alcorcón', stadium: 'Santo Domingo', capacity: 5100, tier: 2, level: 60, budgetM: 1, home: k('#f2c12e', '#0a3a8a'), away: k('#0a3a8a', '#0a3a8a'), aliases: ['ad alcorcón'] },
  { name: 'Racing Ferrol', full: 'Racing Club Ferrol', short: 'FER', city: 'Ferrol', stadium: 'A Malata', capacity: 12042, tier: 2, level: 60, budgetM: 1, home: k('#1f5aa8', '#f4f4f4'), away: k('#2a2a2a', '#2a2a2a'), aliases: ['racing de ferrol'] },
  { name: 'Ponferradina', full: 'SD Ponferradina', short: 'PON', city: 'Ponferrada', stadium: 'El Toralín', capacity: 8800, tier: 2, level: 60, budgetM: 1, home: k('#1f5aa8', '#f4f4f4', 'stripes', '#f4f4f4'), away: k('#f2c12e', '#f2c12e'), aliases: ['sd ponferradina'] },
  { name: 'Gimnàstic', full: 'Gimnàstic de Tarragona', short: 'NAS', city: 'Tarragona', stadium: 'Nou Estadi', capacity: 14591, tier: 2, level: 60, budgetM: 1, home: k('#c8102e', '#111111'), away: k('#f4f4f4', '#f4f4f4'), aliases: ['nàstic', 'gimnastic'] },
  { name: 'Recreativo', full: 'Recreativo de Huelva', short: 'REC', city: 'Huelva', stadium: 'Nuevo Colombino', capacity: 21670, tier: 2, level: 59, budgetM: 1, home: k('#1f5aa8', '#f4f4f4', 'stripes', '#f4f4f4'), away: k('#c8102e', '#c8102e'), aliases: ['recreativo de huelva'] },
  { name: 'Ibiza', full: 'UD Ibiza', short: 'IBI', city: 'Ibiza', stadium: 'Can Misses', capacity: 6000, tier: 2, level: 60, budgetM: 1, home: k('#2aa3e0', '#f4f4f4'), away: k('#111111', '#111111'), aliases: ['ud ibiza'] },
];

export const COMPS = [
  { id: 1, code: 'L1', name: 'LaLiga EA Sports', short: 'LaLiga', kind: 'league', tier: 1 },
  { id: 2, code: 'L2', name: 'LaLiga Hypermotion', short: 'Segunda', kind: 'league', tier: 2 },
  { id: 3, code: 'CDR', name: 'Copa del Rey', short: 'Copa', kind: 'cup', tier: 0 },
] as const;
export const COMP_NAME: Record<number, string> = { 1: 'LaLiga', 2: 'Segunda', 3: 'Copa del Rey' };

const GK_KITS: [string, string][] = [['#c8ec3a', '#1c2a10'], ['#ff8a1f', '#2a1606'], ['#22c7d6', '#07282c'], ['#a45be0', '#1f0d2e'], ['#ffd21f', '#2b2405'], ['#8f979f', '#1c2024']];
/** Equipación del portero: la que menos se parezca a los colores que hay en el campo. */
export function gkKitFor(avoid: string[]): Kit {
  const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const d = (a: string, b: string) => { const x = rgb(a), y = rgb(b); return Math.hypot(x[0]! - y[0]!, x[1]! - y[1]!, x[2]! - y[2]!); };
  const far = (c: string) => Math.min(...avoid.map((a) => d(a, c)));
  const [s, k] = [...GK_KITS].sort((a, b) => far(b[0]) - far(a[0]))[0]!;
  return { shirt: s, shirt2: k, shorts: k, socks: s, pattern: 'solid' };
}
export function gkKitsOf(home: Kit, away: Kit): [Kit, Kit] {
  const all = [home.shirt, away.shirt, home.shirt2, away.shirt2];
  const h = gkKitFor(all);
  return [h, gkKitFor([...all, h.shirt])];
}
