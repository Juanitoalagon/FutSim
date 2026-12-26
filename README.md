# FutSim

Simulador y gestión de fútbol para el móvil. Funciona sin conexión y todo se guarda en el dispositivo (SQLite en el navegador). Hecho con la misma base que *Basketball Manager Advanced*.

**Versión 2.4.0**

## Novedades de la 2.4

**Torneos de clubes del mundo**

- **Copa Intercontinental** cada diciembre: el campeón de la Champions espera en la final al que sale de los demás continentes.
- **Mundial de Clubes** de 32 equipos cada cuatro años (junio de 2029, 2033…), con ocho grupos, cuadro y premios. Europa lleva 12, por títulos y resultados de los cuatro años anteriores.
- Clubes reales de Sudamérica, Norteamérica, Asia, África y Oceanía.

**Más ligas y jugadores** (con el archivo adicional de plantillas, que no va en el repositorio)

- **Primeira Liga**, **Championship**, **Süper Lig** y **MLS** (30 equipos, 34 jornadas) con calendario y clasificación.
- **Agentes libres** conocidos que siguen sin equipo.
- El resto de **clubes que juegan en Europa** con sus plantillas.
- De los demás países, los mejores jugadores y los que van con su selección, cada uno en su club.
- **Primera Federación** con sus jugadores, puesto a puesto, y una media que sale de cómo les va esta temporada.
- Se añade al empezar o **a una partida en marcha**, en Club › Datos › Más ligas y jugadores. Tu equipo y lo que ya has jugado no cambian.

**Arreglos**

- Algún club rival podía empezar el verano sin porteros en la plantilla. Ya no.
- **Mercado** se abre mucho antes: los recomendados tardaban varios segundos.
- Al buscar a un jugador **por su nombre** se mira en todo el mundo, no solo en tu país.

Lo de las versiones anteriores está en `CAMBIOS.md`.

## Qué trae

- **LaLiga EA Sports y LaLiga Hypermotion 2026-27** con los 42 clubes reales (nombre, ciudad, estadio y colores), **Copa del Rey** a partido único y **play-off de ascenso**. Debajo, la **Primera Federación** en dos grupos (Real Zaragoza, Huesca, Mirandés, Cultural…), de donde suben 4 cada verano.
- **Plantillas provisionales inventadas** (25 por club, nivel parecido al real) hasta que importas las reales en *Club › Datos*.
- **Motor de partido posicional**: 22 jugadores se mueven según formación, rol e instrucciones; pases, regates, centros, tiros, faltas, tarjetas, balón parado, fueras de juego, lesiones y cansancio salen de sus atributos (los 34 de EA). Calibrado con medias de LaLiga: unos 2,7 goles, 25 tiros, 82 % de acierto en el pase, 26 faltas, 4-5 amarillas y 10 córners por partido; el local gana ~45 % y empata ~26 %.
- **Directo desde arriba con chapas**, con cámaras De cerca, Campo entero y De pie.
- **Entrenador**: previa del rival con consejos, avisos en directo (cansancio, amarillas, quién no está en el partido, cómo va el xG) con botón «Hacerlo», y puedes delegarle los cambios o todo.
- **Pizarra táctica tipo Football Manager**: 11 formaciones o la tuya propia moviendo huecos por 30 zonas. Al tocar un jugador, cada zona muestra **su media allí y el rol en el que rinde mejor**. 26 roles con su propia media (lateral defensivo, lateral ofensivo, lateral por dentro, carrilero, pivote, organizador, interior llegador, extremo a pierna cambiada, falso 9, ariete…), que cambian cómo se mueve el jugador. Instrucciones de ataque (mentalidad, pase, ritmo, amplitud, centros, por dónde jugar, contragolpe…) y de defensa (línea, presión, compactación, entradas, fuera de juego). Lanzadores, capitán y banquillo de 9.
- Cada equipo de la IA juega distinto según sus jugadores (y el estilo de la casa) y prepara el partido según el rival.
- **Estadísticas**: clasificación con xG, jornadas, líderes (goles, asistencias, nota, xG, pases clave, regates, duelos, porterías a cero…), estadísticas de equipo, ficha del partido con xG por minutos, notas, relato y mapa de calor de la temporada de cada jugador.
- **Mercado** en verano y enero: buscar, ofertar (traspaso, sueldo y años con contraofertas), agentes libres, ofertas de la IA por tus jugadores, transferibles, renovaciones, rescisiones, máximo 3 extracomunitarios convocados. La IA ficha durante las ventanas.
- **Fin de temporada**: ascensos y descensos, evolución de los jugadores (jóvenes hacia su potencial, veteranos a la baja), retiradas, contratos que acaban, canteranos y temporadas sin fin.
- Copias de la partida (.futsim) para pasarla entre móvil y ordenador.

## Actualizar desde una versión anterior

En tu repositorio, **Add file › Upload files**, arrastra todo lo que hay dentro de esta carpeta y **Commit changes** (se sobrescribe lo que cambia). Los archivos viejos de `docs/assets` pueden quedarse: no se usan. Tu partida no se toca, porque está en el móvil.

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
npm test          # pruebas automáticas (motor, tácticas, importación, temporada, Europa, mercado y cesiones)
npm run build     # genera docs/
npm run dev       # servidor local
```

Scripts de calibración (`scripts/`): `scripts/run.sh scripts/calib.ts 100` (estadísticas medias, plantillas inventadas), `scripts/run.sh scripts/realcalib.ts archivo.json 190` (con plantillas reales), `scripts/run.sh scripts/aerial.ts` (efecto de la altura), `scripts/season.ts 1` y `scripts/realseason.ts archivo.json Spain 1` (temporadas completas).

`scripts/largo.ts archivo.json 10` pasa diez temporadas en un minuto para vigilar edades, medias, dinero y plantillas; `scripts/movimiento.ts` mide cómo corren (velocidades, giros, línea defensiva), `scripts/notas.ts` mira el reparto de notas por puesto, `scripts/azar.ts` juega con órdenes al azar para equilibrarlas y `scripts/planes.ts` comprueba que el plan del entrenador ayuda.

`scripts/ia.ts archivo.json 16` es la radiografía de la IA: mano a mano, robos, líneas, medios que suben, portero, tiros y pases. Los iconos se generan con `tools/iconos.py`. `scripts/duracion.ts` mide lo que dura un partido en pantalla.

La colocación y los desmarques están en `src/core/brain.ts`; las decisiones, la física y las reglas, en `src/core/engine.ts`. Los mandos están arriba de cada uno (`BRAIN`, `TUNE`, `MOVE`), y `setCalibration` tiene los valores para plantillas inventadas y reales (`XG_SCALE`, `ATTR_COMPRESS`, `DAY_FORM`).
