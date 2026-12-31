# Flappy Bird

Clon de Flappy Bird en pixel art para navegador, hecho con HTML, Canvas y JavaScript puro. Al vuelo de siempre le suma un ciclo de día y noche, clima, viento, monedas y una tienda.

![Partida de día en un ordenador](docs/capturas/pc-dia.png)

## Capturas

| Menú | Día | Atardecer | Noche |
|:---:|:---:|:---:|:---:|
| ![Menú principal](docs/capturas/menu.png) | ![Partida de día](docs/capturas/dia.png) | ![Partida al atardecer](docs/capturas/atardecer.png) | ![Partida de noche](docs/capturas/noche.png) |
| **Tormenta** | **Nieve** | **Niebla** | **Tienda** |
| ![Partida con tormenta](docs/capturas/tormenta.png) | ![Partida con nieve](docs/capturas/nieve.png) | ![Partida con niebla](docs/capturas/niebla.png) | ![Tienda de pájaros](docs/capturas/tienda.png) |

![Tormenta en un ordenador](docs/capturas/pc-tormenta.png)

## Características

- **Ciclo de día y noche** de 2 minutos. El sol y la luna cruzan el cielo, y con ellos cambian la luz, las sombras y los bordes de cada sprite.
- **Clima:** lluvia, tormenta, nieve y niebla. El agua y la nieve se acumulan en las tuberías y en el suelo, y el pájaro se las sacude al aletear.
- **Viento** en las tormentas, a menudo con lluvia y rara vez con buen tiempo. A favor, el pájaro se adelanta y las tuberías llegan más rápido; en contra, al revés.
- **Dificultad progresiva:** la velocidad aumenta hasta los 50 puntos, y las tuberías se separan a la vez. En un ordenador se llega a más del doble; en un móvil, donde se ven más tarde, a un 60 % más.
- **Tienda** con 9 pájaros y 4 tuberías, que se compran con las monedas de la partida.
- **Tintas** poco frecuentes que cambian el color del pájaro hasta el final de la partida.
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
│   ├── config.js       Constantes de juego: física, dificultad, monedas, clima…
│   ├── core/           Motor: pantalla, dibujo, entrada, bucle y guardado
│   ├── data/           Datos: recortes de sprites, paletas, textos, canciones y catálogo
│   ├── audio/          Efectos, música y sonido ambiente
│   ├── world/          Partida y paisaje: pájaro, tuberías, luz, mar y cielo
│   │   └── weather/    Clima: viento, lluvia, nieve, niebla y rayos
│   ├── ui/             Botones, paneles, fuentes y marcador
│   └── scenes/         Una clase por pantalla
├── assets/             Sprites e iconos
├── docs/capturas/      Imágenes de este documento
└── tools/              Servidor de desarrollo
```

Para ajustar el juego, empieza por [`js/config.js`](js/config.js). Los climas y su frecuencia están en [`js/data/weather-types.js`](js/data/weather-types.js), y las canciones, en [`js/data/songs.js`](js/data/songs.js).

## Tecnología

- **Canvas 2D** con escala entera y sin suavizado, para que cada píxel se vea nítido.
- **Módulos ES**, sin bibliotecas ni proceso de compilación.
- **Web Audio API** para la música y los efectos.
- **`localStorage`** para guardar el progreso.

## Créditos

Juego y pixel art de **KSA Studios**. Inspirado en *Flappy Bird*, de Dong Nguyen (.GEARS). Es un proyecto de aficionado, sin relación con el juego original.
