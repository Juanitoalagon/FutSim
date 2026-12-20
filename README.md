# FutSim

Simulador y gestión de fútbol para el móvil. Funciona sin conexión y todo se guarda en el dispositivo (SQLite en el navegador). Hecho con la misma base que *Basketball Manager Advanced*.

**Versión 1.1.0**

## Novedades de la 1.1

- **Nombre nuevo: FutSim.** Las copias de partida ahora son `.futsim`.
- **Partida con plantillas reales de todo el mundo** (archivo del extractor de fifacm.com, EA FC 27): eliges país y se juegan con el motor su 1.ª, su 2.ª (si está en los datos) y su copa, con ascensos, descensos y play-off parecidos a los reales. Las demás ligas (unas 40) se simulan en modo rápido para que haya clasificaciones y campeones, y sus jugadores se pueden fichar.
- Se cargan **media, potencial, posiciones, los 34 atributos, altura, peso, pie, pierna mala, filigranas, valor, sueldo, cláusula, contrato, dorsal, roles de EA, PlayStyles (y PlayStyles+), ritmo de trabajo y cesiones** (quién está cedido y dónde); de cada club, **estadio y aforo, entrenador real, formación y estilo (salida de balón, presión, altura de la línea), lanzadores, presupuesto, rival y colores de las equipaciones**.
- **Entrenador** (antes «segundo entrenador»): el real del club, con táctica, motivación y desarrollo de jóvenes. **Mercado de entrenadores**: libres o con contrato (pagando indemnización). Cada entrenador de la IA juega con su formación y su estilo.
- **La altura cuenta**: los duelos aéreos los decide el alcance (altura + salto), luego el cabezazo y la fuerza. Un 1,99 bueno de cabeza gana casi siempre a un 1,65; los equipos con un delantero así centran más y le buscan, y él ataca el área cuando el balón está en banda.
- PlayStyles con efecto en el partido (dominio aéreo, cabezazo potente/preciso, centro tenso, balón parado, tiro colocado, anticipación, incansable…).
- Motor recalibrado para los atributos reales (son más altos y dispersos que los inventados), con algo de «forma del día» para que haya sorpresas.

## Qué trae

- **LaLiga EA Sports y LaLiga Hypermotion 2026-27** con los 42 clubes reales (nombre, ciudad, estadio y colores), **Copa del Rey** a partido único y **play-off de ascenso**. Debajo, la Primera Federación (Real Zaragoza, Huesca, Mirandés, Cultural…), de donde suben 4 cada verano.
- **Plantillas provisionales inventadas** (25 por club, nivel parecido al real) hasta que importas las reales en *Club › Datos*.
- **Motor de partido posicional**: 22 jugadores se mueven según formación, rol e instrucciones; pases, regates, centros, tiros, faltas, tarjetas, balón parado, fueras de juego, lesiones y cansancio salen de sus atributos (los 34 de EA). Calibrado con medias de LaLiga: unos 2,6 goles, 25 tiros, 83 % de acierto en el pase, 24 faltas, 4 amarillas y 10 córners por partido; el local gana ~45 % y empata ~27 %.
- **Directo en 3D sencillo**: campo horizontal, gradas, porterías con red, jugadores con su equipación (rayas, aros, banda…), balón con sombra. Cámaras **TV** (lateral con teleobjetivo), **Detrás** (sigue el ataque de tu equipo) y **Todo**. Velocidades x1 a x16 y **Resumen**, que va rápido y frena solo en las jugadas clave; «Frenar en lo clave» hace lo mismo con cualquier velocidad. **Repetición** de cada gol. Pantalla completa en horizontal.
- **Entrenador**: previa del rival con consejos, avisos en directo (cansancio, amarillas, quién no está en el partido, cómo va el xG) con botón «Hacerlo», y puedes delegarle los cambios o todo.
- **Pizarra táctica tipo Football Manager**: 11 formaciones o la tuya propia moviendo huecos por 30 zonas. Al tocar un jugador, cada zona muestra **su media allí y el rol en el que rinde mejor**. 26 roles con su propia media (lateral defensivo, lateral ofensivo, lateral por dentro, carrilero, pivote, organizador, interior llegador, extremo a pierna cambiada, falso 9, ariete…), que cambian cómo se mueve el jugador. Instrucciones de ataque (mentalidad, pase, ritmo, amplitud, centros, por dónde jugar, contragolpe…) y de defensa (línea, presión, compactación, entradas, fuera de juego). Lanzadores, capitán y banquillo de 9.
- Cada equipo de la IA juega distinto según sus jugadores (y el estilo de la casa) y prepara el partido según el rival.
- **Estadísticas**: clasificación con xG, jornadas, líderes (goles, asistencias, nota, xG, pases clave, regates, duelos, porterías a cero…), estadísticas de equipo, ficha del partido con xG por minutos, notas, relato y mapa de calor de la temporada de cada jugador.
- **Mercado** en verano y enero: buscar, ofertar (traspaso, sueldo y años con contraofertas), agentes libres, ofertas de la IA por tus jugadores, transferibles, renovaciones, rescisiones, máximo 3 extracomunitarios convocados. La IA ficha durante las ventanas.
- **Fin de temporada**: ascensos y descensos, evolución de los jugadores (jóvenes hacia su potencial, veteranos a la baja), retiradas, contratos que acaban, canteranos y temporadas sin fin.
- Copias de la partida (.futsim) para pasarla entre móvil y ordenador.

## Publicar en GitHub Pages (una vez)

1. Crea un repositorio nuevo en GitHub (por ejemplo `FutSim`), público.
2. **Add file › Upload files**: arrastra todo el contenido de esta carpeta (incluida `docs`) y **Commit changes**.
3. **Settings › Pages** › *Deploy from a branch* › rama **main**, carpeta **/docs** › Save.
4. En uno o dos minutos: `https://juanitoalagon.github.io/FutSim/`. En el móvil, Chrome › menú › *Añadir a pantalla de inicio*.

La web publicada **no lleva jugadores reales**: las plantillas reales se cargan solo en tu móvil.

## Cargar las plantillas reales

1. En el ordenador, abre Chrome en `https://www.fifacm.com/teams`.
2. F12 › Consola › pega **todo** `tools/extraer-fifacm.js` › Intro › escribe `FCX.start()` › Intro.
   Recorre los ~660 clubes masculinos y ~19.000 fichas (1,5–3 h; va despacio a propósito para no saturar la web). Puedes ver el avance con `FCX.status()`. Si se corta, vuelve a pegarlo y `FCX.start()`: sigue donde iba.
   Para probar solo España: `FCX.start({ leagues: [53, 54] })`.
3. Al terminar se descarga `futsim-plantillas-AAAA-MM-DD.json`. Pásalo al móvil (Drive, cable…).
4. En FutSim: pantalla de inicio › **Con plantillas reales › Elegir archivo** › elige país › **Nueva partida real**. El archivo se queda guardado en el móvil para próximas partidas.

**No subas ese archivo al repositorio**: es para uso personal. La web publicada solo lleva datos inventados.

En una partida ficticia también puedes cargar un CSV o el JSON antiguo de FIFA Index desde *Club › Datos* (reemplaza las plantillas de los clubes que reconozca).

## Desarrollo

```
npm install
npm test          # pruebas automáticas (motor, tácticas, importación, temporada, mercado)
npm run build     # genera docs/
npm run dev       # servidor local
```

Scripts de calibración (`scripts/`): `scripts/run.sh scripts/calib.ts 100` (estadísticas medias, plantillas inventadas), `scripts/run.sh scripts/realcalib.ts archivo.json 190` (con plantillas reales), `scripts/run.sh scripts/aerial.ts` (efecto de la altura), `scripts/season.ts 1` y `scripts/realseason.ts archivo.json Spain 1` (temporadas completas).

Los mandos del motor están arriba de `src/core/engine.ts` (`setCalibration` tiene los valores para plantillas inventadas y reales: `XG_SCALE`, `DEF_PRESSURE`, `ATTR_COMPRESS`, `DAY_FORM`; además `HOME_BOOST`, `RATING_OFFSET`).
