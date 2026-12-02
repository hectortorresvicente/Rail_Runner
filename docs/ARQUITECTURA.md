# Arquitectura de Rail Runner

La web se ejecuta en el navegador y no utiliza servidor de aplicación, cuentas ni base de datos.

| Componente | Responsabilidad |
| --- | --- |
| HTML | Estructura semántica y controles. |
| CSS | Estética, disposición responsive y adaptación a la ventana. |
| Motor RailRun | Estado y reglas del juego, sin dependencias del DOM. |
| game.js | Canvas 2D, entradas, audio, interfaz y persistencia del récord. |

Los scripts clásicos se cargan con defer en orden: primero el motor, después la interfaz. Las rutas relativas admiten GitHub Pages bajo un subdirectorio y la apertura local de index.html.

## Estados

| Estado | Comportamiento |
| --- | --- |
| ready | Presentación y escenario de fondo. |
| running | Actualización del jugador, obstáculos, monedas y dibujo. |
| paused | La física se detiene y se muestra Continuar. |
| over | Resultado, explicación de la colisión y reinicio. |

## Bucle y perspectiva

La interfaz utiliza requestAnimationFrame. El motor limita cada paso de tiempo a 50 ms para evitar saltos grandes en la simulación. La carrera se pausa al perder el foco o esconder la pestaña.

Los objetos usan coordenadas de mundo: vía lateral, altura y distancia. La interfaz las proyecta en Canvas para producir una vista en perspectiva.

## Generación y dificultad

Cada fila de obstáculos deja libre al menos una vía. La separación entre filas es de 32 a 40 unidades de mundo. La velocidad aumenta progresivamente desde 15 hasta un máximo de 31 unidades por segundo.

El motor mantiene separadas la vía objetivo y la posición lateral interpolada. Las colisiones se comprueban con la posición real interpolada.

## Persistencia y sonido

El récord se guarda con la clave rail-runner-best-v1 en localStorage. Si el almacenamiento no está disponible, se mantiene un récord de sesión.

El sonido se genera con Web Audio y se activa mediante interacción con el botón Sonido. No se descargan pistas ni recursos de audio.

## Personalización

| Cambio | Archivo |
| --- | --- |
| Apariencia y tamaños | assets/css/styles.css |
| Velocidad, puntuación y generación | assets/js/engine.js |
| Dibujos y escenario | assets/js/game.js |
| Textos y controles | index.html y assets/js/game.js |
