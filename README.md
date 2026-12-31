# Flappy Bird

Clon de Flappy Bird en pixel art para navegador, hecho con HTML, Canvas y JavaScript puro. Al vuelo de siempre le suma un ciclo de día y noche, clima, viento, power-ups, monedas y una tienda con decoraciones.

![Partida de día en un ordenador](docs/capturas/pc-dia.png)

## Capturas

| Menú | Día | Atardecer | Noche |
|:---:|:---:|:---:|:---:|
| ![Menú principal](docs/capturas/menu.png) | ![Partida de día](docs/capturas/dia.png) | ![Partida al atardecer en el desierto](docs/capturas/atardecer.png) | ![Partida de noche, con luz en las tuberías y una farola](docs/capturas/noche.png) |
| **Tormenta** | **Ventisca** | **Niebla** | **Power-up gigante** |
| ![Partida con tormenta y sombrilla](docs/capturas/tormenta.png) | ![Partida con ventisca](docs/capturas/ventisca.png) | ![Partida con niebla](docs/capturas/niebla.png) | ![El pájaro gigante rompe una tubería](docs/capturas/gigante.png) |
| **Pájaros** | **Decoración del pájaro** | **Suelos** | **Adornos** |
| ![Tienda de pájaros](docs/capturas/tienda.png) | ![Tienda de sombreros](docs/capturas/tienda-pajaro.png) | ![Tienda de suelos](docs/capturas/tienda-suelo.png) | ![Tienda de adornos](docs/capturas/tienda-adornos.png) |

![Partida de noche en un ordenador](docs/capturas/pc-noche.png)

## Características

- **Ciclo de día y noche** de 2 minutos. El sol y la luna cruzan el cielo, y con ellos cambian la luz, las sombras y los bordes de cada sprite. Al oscurecer, las tuberías de arriba iluminan el camino con un cono de luz.
- **Clima:** lluvia, tormenta, nieve y niebla. El agua y la nieve se acumulan en las tuberías y en el suelo, y el pájaro se las sacude al aletear. La niebla también pasa por delante y solo deja ver siluetas.
- **Viento** normal o fuerte. Siempre sopla en las tormentas, a veces con lluvia o nieve (ventisca) y rara vez con buen tiempo. A favor, todo va más rápido y las tuberías se separan; en contra, va más lento y se juntan. Cuando las tuberías llegan demasiado rápido para verlas venir, una flecha avisa de la altura del siguiente hueco.
- **Dificultad progresiva:** la velocidad aumenta hasta los 50 puntos, y las tuberías se separan a la vez. En un ordenador se llega a más del doble; en un móvil, donde se ven más tarde, a un 60 % más.
- **Power-ups** poco frecuentes:
  - **Escudo:** perdona un choque.
  - **Gigante:** el pájaro dobla su tamaño y rompe las tuberías.
  - **Planear:** vuela solo por los huecos.
  - **Imán:** atrae las monedas.
- **Tienda** con 9 pájaros, 4 tuberías y decoraciones que se combinan entre sí:
  - **Para el pájaro:** sombreros, gafas, pajaritas, bufandas y sombrillas. La sombrilla se abre sola con lluvia o nieve: lo mantiene seco y reduce a la mitad el empuje del viento.
  - **Para el fondo:** suelos, arbustos y adornos que aparecen de vez en cuando, como farolas con banco, barcos, aves o un globo.
- **Medallas** a los 5, 10, 20, 50 y 100 puntos, y clasificación con las 10 mejores partidas.
- **Sonido generado por código:** tres músicas de partida, una de derrota y todos los efectos, sin archivos de audio.
- **Cualquier pantalla:** en móvil vertical, tableta u ordenador, el paisaje llena la ventana sin deformarse, y el zoom del navegador no cambia el tamaño del juego.
- **Español e inglés.**

El progreso se guarda en el navegador. La clasificación es local: no se comparte entre dispositivos.

## Cómo ejecutarlo

Necesitas [Node.js](https://nodejs.org) para el servidor local. No hay dependencias que instalar ni nada que compilar.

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

## Estructura

```text
├── index.html          Página y lienzo
├── css/                Estilos mínimos
├── js/
│   ├── main.js         Arranque
│   ├── game.js         Une los servicios y las pantallas
│   ├── config.js       Constantes de juego: física, dificultad, monedas, power-ups, viento…
│   ├── core/           Motor: pantalla, dibujo, entrada, bucle y guardado
│   ├── data/           Datos: recortes de sprites, paletas, textos, canciones y catálogo
│   ├── art/            Pixel art dibujado por código: accesorios, suelos, arbustos y adornos
│   ├── audio/          Efectos, música y sonido ambiente
│   ├── world/          Partida y paisaje: pájaro, tuberías, luz, mar y cielo
│   │   └── weather/    Clima: viento, lluvia, nieve, niebla y rayos
│   ├── ui/             Botones, paneles, fuentes, marcador y cursor
│   └── scenes/         Una clase por pantalla
├── assets/             Sprites e iconos
├── docs/capturas/      Imágenes de este documento
└── tools/              Servidor de desarrollo
```

Para ajustar el juego, empieza por [`js/config.js`](js/config.js). Los climas y su frecuencia están en [`js/data/weather-types.js`](js/data/weather-types.js); los artículos de la tienda y sus precios, en [`js/data/shop-catalog.js`](js/data/shop-catalog.js), y las canciones, en [`js/data/songs.js`](js/data/songs.js).

## Tecnología

- **Canvas 2D** con escala entera y sin suavizado, para que cada píxel se vea nítido.
- **Módulos ES**, sin bibliotecas ni proceso de compilación.
- **Web Audio API** para la música y los efectos.
- **`localStorage`** para guardar el progreso.

## Créditos

Juego y pixel art de **KSA Studios**. Inspirado en *Flappy Bird*, de Dong Nguyen (.GEARS). Es un proyecto de aficionado, sin relación con el juego original.
