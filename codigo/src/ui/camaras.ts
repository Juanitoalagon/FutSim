/** Cámaras del 3D, en el orden del botón. Las de `REPES` son las que mejor quedan en una repetición. */
export const CAMARAS: [string, string, string][] = [
  ['top', 'Cerca', 'Sigue el balón de cerca'], ['topfull', 'Todo el campo', 'Para ver la táctica'], ['toplat', 'Televisión', 'Desde la tribuna, como en la tele'], ['topotra', 'Tribuna contraria', 'El mismo plano desde enfrente'],
  ['topup', 'A lo largo', 'El campo de portería a portería'], ['topgol', 'Tras la portería', 'Desde el fondo donde está el balón'], ['topjug', 'Tras el balón', 'Detrás de quien la lleva, a ras de juego'], ['toppie', 'A pie de campo', 'Desde la banda, a la altura de los jugadores'],
  ['topcen', 'Desde arriba', 'En vertical, como una pizarra'], ['topdron', 'Dron', 'En diagonal, desde una esquina'], ['toplibre', 'Libre', 'Arrastra para girar y pellizca para acercar'],
];
export const REPES = ['topzoom', 'topgol', 'topjug', 'toplat', 'topotra', 'topcen', 'toppie', 'topfull'];
