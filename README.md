# Flappy Bird

Clon de Flappy Bird en pixel art para navegador, hecho con HTML, Canvas y JavaScript puro. Al vuelo de siempre le suma un ciclo de día y noche, clima, viento, power-ups, monedas, logros y una tienda con decoraciones.

**[Jugar en el navegador](https://ksaplay.github.io/flappy-bird/)** · [Cómo jugar](https://ksaplay.github.io/flappy-bird/como-jugar/) · [How to play](https://ksaplay.github.io/flappy-bird/how-to-play/)

![Cuatro momentos del juego en franjas, con el título encima: de día entre cerezos, al atardecer en la playa, de noche con un casco con foco y una farola, y en una ventisca entre pinos](docs/capturas/portada.png)

## Capturas

| Menú | Día | Atardecer | Noche |
|:---:|:---:|:---:|:---:|
| ![Menú principal](docs/capturas/menu.png) | ![Partida de día](docs/capturas/dia.png) | ![Partida al atardecer en el desierto](docs/capturas/atardecer.png) | ![Partida de noche, con una farola y el casco con foco](docs/capturas/noche.png) |
| **Tormenta** | **Ventisca** | **Niebla densa** | **Power-ups** |
| ![Partida con tormenta y sombrilla](docs/capturas/tormenta.png) | ![Partida con ventisca](docs/capturas/ventisca.png) | ![Partida con niebla tan densa que solo se ven siluetas tenues](docs/capturas/niebla.png) | ![El pájaro con cinco power-ups a la vez, rompiendo una tubería](docs/capturas/gigante.png) |
| **Pájaros** | **Decoración del pájaro** | **Árboles** | **Adornos** |
| ![Tienda de pájaros](docs/capturas/tienda.png) | ![Tienda de sombrillas, con el pájaro de vista previa llevando capa y gafas de aviador](docs/capturas/tienda-pajaro.png) | ![Tienda de árboles](docs/capturas/tienda-arboles.png) | ![Tienda de adornos](docs/capturas/tienda-adornos.png) |
| **Logros** | **Cuenta atrás** | **Resultado** | **Compartir** |
| ![Pantalla de logros, con los conseguidos en color y los pendientes en gris](docs/capturas/logros.png) | ![Cuenta atrás al salir de la pausa](docs/capturas/cuenta-atras.png) | ![Resultado de una partida, con las monedas ganadas y dos logros conseguidos](docs/capturas/resultado.png) | ![Imagen para compartir la puntuación, con el resultado y la dirección del juego](docs/capturas/compartir.png) |

![Partida de noche en un ordenador, con farolas, un faro en el mar y suelo volcánico](docs/capturas/pc-noche.png)

![Partida con huracán en un ordenador, con lluvia inclinada, rachas de viento y hojas volando](docs/capturas/pc-huracan.png)

## Características

- **Ciclo de día y noche** de 2 minutos. El sol y la luna cruzan el cielo, y con ellos cambian la luz, las sombras y los bordes de cada sprite. Al oscurecer se encienden el faro, las farolas y el foco del casco; las farolas, además, devuelven el color a lo que iluminan.
- **Clima:** lluvia, tormenta, nieve y niebla. El agua y la nieve se acumulan en las tuberías, el suelo, los árboles y los adornos, y el pájaro se las sacude al aletear. La niebla también pasa por delante, y cada cierto tiempo se cierra unos segundos hasta dejar solo siluetas muy tenues.
- **Viento** que avanza por fases: calma, normal, fuerte y huracán. Siempre sopla en las tormentas, a menudo con lluvia o nieve (ventisca) y a veces por sí solo con el cielo despejado. En cada fase hay una pequeña probabilidad de que suba a la siguiente, y entonces ese clima dura más. A favor, que es lo más frecuente, todo va más rápido y las tuberías se separan; en contra, va más lento y se juntan. Cuando las tuberías llegan demasiado rápido para verlas venir, una flecha avisa de la altura del siguiente hueco.
- **Huracanes:** poco frecuentes y siempre a favor. Llegan con viento normal y fuerte antes, nublan el cielo, arrastran hojas y llevan la partida, como mínimo, al 400 % de la velocidad inicial.
- **Dificultad progresiva:** la velocidad aumenta hasta los 30 puntos, y las tuberías se separan a la vez. En un ordenador llega al 350 % de la inicial; en un móvil, donde las tuberías se ven más tarde, al 250 %.
- **Power-ups**, uno cada 7 u 8 tuberías de media. Se pueden llevar varios a la vez, y repetir uno reinicia su tiempo:
  - **Escudo** (20 s): perdona un choque.
  - **Gigante** (8 s): el pájaro dobla su tamaño y rompe las tuberías.
  - **Planear** (8 s): vuela solo por los huecos.
  - **Imán** (12 s): atrae las monedas, y siempre hay grupos a su alcance.
  - **Turbo** (18 s): acelera y junta las tuberías, así que los puntos llegan más deprisa.
  - **Monedas ×2** (15 s): cada moneda vale por dos, y salen más grupos.
- **Tienda** con 9 pájaros, 4 tuberías y decoraciones que se combinan entre sí:
  - **Para el pájaro:** 6 sombreros, 6 gafas y antifaces, 6 adornos para el cuello (pajarita, bufanda, collar de flores, capa…) y 6 sombrillas. La sombrilla se abre sola con lluvia o nieve: lo mantiene seco y reduce a la mitad el empuje del viento. El casco lleva un foco que se enciende de noche y hace que el pájaro se vea con los colores del día.
  - **Para el fondo:** 6 suelos, 6 arbustos y 6 especies de árboles con su propio terreno, además de barcos, aves, un globo, un faro, bancos y farolas, que de noche forman una calle iluminada.
  - Una vista previa enseña el pájaro volando con todo lo que lleva puesto.
- **30 logros**, desde pasar la primera tubería hasta cruzar 30 seguidas en la misma niebla. Cada uno da entre 25 y 300 monedas, y suman 3300: algo más de la mitad de lo que cuesta la tienda. Los pendientes salen en gris y, al tocarlos, se ve qué piden y cuánto se lleva.
- **Medallas** a los 5, 10, 20, 50 y 100 puntos, y clasificación con las 10 mejores partidas.
- **Cuenta atrás** (3, 2, 1) al salir de la pausa, para no caer de golpe. Un toque la salta.
- **Compartir la puntuación:** al perder, un botón copia una imagen vertical con el resultado y la dirección del juego, lista para pegarla en un chat. Tiene formato de móvil aunque se juegue en un ordenador, y si el navegador no deja copiarla, se descarga.
- **Sonido generado por código:** una música para el menú, cinco para las partidas, otra para la derrota y todos los efectos. El juego no carga ningún archivo de audio; las canciones se pueden [escuchar aparte](#música).
- **Cualquier pantalla:** en móvil vertical, tableta u ordenador, el paisaje llena la ventana sin deformarse, y el zoom del navegador no cambia el tamaño del juego. En Ajustes se puede poner a pantalla completa, si el navegador lo permite.
- **Sin conexión:** después de abrirlo una vez, el juego también funciona sin internet.
- **Español e inglés.**

El progreso se guarda en el navegador y se puede borrar desde Ajustes, con una confirmación antes. La clasificación es local: no se comparte entre dispositivos.

## Cómo ejecutarlo

Para jugar basta con abrir <https://ksaplay.github.io/flappy-bird/>. Para probarlo en tu equipo necesitas [Node.js](https://nodejs.org) para el servidor local. No hay dependencias que instalar ni nada que compilar.

```bash
git clone https://github.com/KSAplay/flappy-bird.git
cd flappy-bird
npm start
```

Después abre <http://localhost:3000>. El juego no funciona abriendo `index.html` con doble clic, porque los módulos de JavaScript necesitan un servidor.

## Controles

| Acción | Ratón o pantalla táctil | Teclado |
|---|---|---|
| Aletear | Clic o toque | `Espacio`, `Enter`, `↑` o `W` |
| Pausar y continuar | Botón de pausa | `Esc` o `P` |
| Moverse por los menús | Clic o toque | Flechas y `Enter` |

## Modo desarrollador

Sirve para probar el juego y se activa en Ajustes; mientras lo está, el menú lo avisa con una etiqueta roja. La máquina juega sola, sin perder, y desde un panel se elige qué pasa en la partida:

![Panel del modo desarrollador, con clima, velocidad, viento y power-ups](docs/capturas/desarrollador.png)

- **Clima, velocidad y viento:** cada botón fija una opción, que se queda en verde. Al pulsarlo otra vez, vuelve a cambiar sola. El del tornado, debajo de «Perder», es el huracán.
- **Power-ups:** cada toque hace salir uno en una tubería de más adelante, nunca dos en la misma. El número indica cuántos hay en camino, con un máximo de 5 de cada tipo.
- **Perder:** la máquina se queda sin power-ups y empieza a jugar mal hasta que choca.

En estas partidas las monedas empiezan en 0, y no se guardan ni ellas ni la puntuación ni los logros.

## Estructura

```text
├── index.html          Página y lienzo
├── como-jugar/         Guía del juego en español
├── how-to-play/        La misma guía en inglés
├── sitemap.xml         Páginas que deben conocer los buscadores
├── service-worker.js   Copia del juego para jugar sin conexión
├── css/                Estilos del juego y de la guía
├── js/
│   ├── main.js         Arranque
│   ├── game.js         Une los servicios y las pantallas
│   ├── config.js       Constantes de juego: física, dificultad, monedas, power-ups, viento…
│   ├── core/           Motor: pantalla, dibujo, entrada, bucle, guardado y logros
│   ├── data/           Datos: recortes de sprites, paletas, textos, canciones y catálogo
│   ├── audio/          Efectos, música y sonido ambiente
│   ├── world/          Partida y paisaje: pájaro, tuberías, luz, mar y cielo
│   │   └── weather/    Clima: viento, lluvia, nieve, niebla y rayos
│   ├── ui/             Botones, paneles, fuentes, marcador y cursor
│   └── scenes/         Una clase por pantalla
├── assets/             Sprites, iconos y las canciones en MP3
├── docs/capturas/      Imágenes de este documento y de la guía
└── tools/              Servidor de desarrollo
```

Para ajustar el juego, empieza por [`js/config.js`](js/config.js). Los climas, su frecuencia y las probabilidades de su viento están en [`js/data/weather-types.js`](js/data/weather-types.js); los artículos de la tienda y sus precios, en [`js/data/shop-catalog.js`](js/data/shop-catalog.js); los logros y sus premios, en [`js/data/achievements.js`](js/data/achievements.js), y las canciones, en [`js/data/songs.js`](js/data/songs.js).

## Sprites

Todos los dibujos están en [`assets/sprites/`](assets/sprites) y sus recortes, en [`js/data/sprites.js`](js/data/sprites.js). Las tiras de suelos, árboles y arbustos encajan al repetirse a lo ancho.

| Hoja | Contenido |
|---|---|
| [`pajaros.png`](assets/sprites/pajaros.png) | Los 9 pájaros, con 3 fotogramas cada uno, y sus miniaturas para la tienda |
| [`accesorios.png`](assets/sprites/accesorios.png) | Los 24 accesorios del pájaro: sombreros, gafas, adornos para el cuello y sombrillas |
| [`tuberias.png`](assets/sprites/tuberias.png) | Las 4 tuberías |
| [`objetos.png`](assets/sprites/objetos.png) | Monedas, destellos y power-ups |
| [`superficie.png`](assets/sprites/superficie.png) | Los 6 suelos |
| [`arbustos.png`](assets/sprites/arbustos.png) | Los 6 arbustos |
| [`arboles.png`](assets/sprites/arboles.png) | Las 6 especies de árboles con su terreno y sus muestras para la tienda |
| [`adornos.png`](assets/sprites/adornos.png) | Farola, banco, barcos, gaviotas, globo y faro |
| [`astros.png`](assets/sprites/astros.png) | Sol y luna |
| [`nubes.png`](assets/sprites/nubes.png), [`mar.png`](assets/sprites/mar.png) | Nubes y mar, que cambian de color con la hora |
| [`ui.png`](assets/sprites/ui.png), [`cursor.png`](assets/sprites/cursor.png) | Títulos, paneles, botones, medallas, cursor y flechas |
| [`menu.png`](assets/sprites/menu.png) | Botones del menú: jugar, clasificación, tienda, logros y ayuda |
| [`enlaces.png`](assets/sprites/enlaces.png) | Botones del menú que llevan a este repositorio |
| [`logros.png`](assets/sprites/logros.png) | Los 30 iconos de los logros, su título y el trofeo. El gris de los pendientes se calcula por código |
| [`desarrollador.png`](assets/sprites/desarrollador.png) | Botones e iconos del modo desarrollador |
| [`fuente-marcador.png`](assets/sprites/fuente-marcador.png) | Los números grandes de la puntuación durante la partida |
| [`fuente-score.png`](assets/sprites/fuente-score.png), [`fuente-texto.png`](assets/sprites/fuente-texto.png) | Los números de las monedas y los resultados, y la letra de los textos |

El cielo, las estrellas, la lluvia, la nieve, los rayos y las luces se dibujan por código, porque cambian en cada momento.

## Música

El juego toca sus canciones nota a nota con código, a partir de [`js/data/songs.js`](js/data/songs.js). Los MP3 de [`assets/music/`](assets/music) son copias grabadas con ese mismo código para poder escucharlas sin jugar:

| Canción | Cuándo suena | Cómo es |
|---|---|---|
| [Menú](https://ksaplay.github.io/flappy-bird/assets/music/menu.mp3) | En el menú, la tienda, la clasificación y los logros | Tranquila y acogedora |
| [Partida 1](https://ksaplay.github.io/flappy-bird/assets/music/partida-1.mp3) | En una partida; cada una pasa a la siguiente | Alegre |
| [Partida 2](https://ksaplay.github.io/flappy-bird/assets/music/partida-2.mp3) | En una partida | Saltarina |
| [Partida 3](https://ksaplay.github.io/flappy-bird/assets/music/partida-3.mp3) | En una partida | Juguetona |
| [Partida 4](https://ksaplay.github.io/flappy-bird/assets/music/partida-4.mp3) | En una partida | Aventurera, la más rápida |
| [Partida 5](https://ksaplay.github.io/flappy-bird/assets/music/partida-5.mp3) | En una partida | Tropical, a contratiempo |
| [Derrota](https://ksaplay.github.io/flappy-bird/assets/music/derrota.mp3) | En el resultado, al perder | Lenta y melancólica |

## Tecnología

- **Canvas 2D** con escala entera y sin suavizado, para que cada píxel se vea nítido.
- **Módulos ES**, sin bibliotecas ni proceso de compilación.
- **Web Audio API** para la música y los efectos.
- **`localStorage`** para guardar el progreso.
- **Service worker** para jugar sin conexión. Pide siempre primero la versión publicada y solo usa su copia si falla la red.

## Créditos

Juego y pixel art de **KSA Studios**. Inspirado en *Flappy Bird*, de Dong Nguyen (.GEARS). Es un proyecto de aficionado, sin relación con el juego original.
