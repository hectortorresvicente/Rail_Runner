# Rail Runner

Juego de carrera infinita para navegadores. Un corredor recorre tres vías, recoge monedas y esquiva trenes, barreras y arcos en una ciudad mediterránea.

## Jugar en tu ordenador

1. Descomprime el ZIP.
2. Entra en la carpeta `rail-runner`.
3. Abre `index.html` con tu navegador y pulsa **Jugar**.

HTML, CSS y JavaScript nativos. No necesitas instalar Node.js, paquetes, herramientas de compilación ni una base de datos. El juego es independiente de ChatGPT y no utiliza recursos externos.

También puedes usar un servidor estático de tu editor. Si tienes Python 3 instalado, desde la raíz del proyecto:

~~~sh
python -m http.server 8000
~~~

Abre http://localhost:8000. Detén el servidor con Ctrl+C.

## Controles

| Acción | Teclado | Móvil |
| --- | --- | --- |
| Vía izquierda | Flecha izquierda o A | Deslizar a la izquierda o botón Izq. |
| Vía derecha | Flecha derecha o D | Deslizar a la derecha o botón Der. |
| Saltar | Flecha arriba, W o espacio | Deslizar hacia arriba o botón Saltar |
| Deslizar bajo arcos | Flecha abajo o S | Deslizar hacia abajo o botón Deslizar |
| Pausar o continuar | P o Esc | Botón Pausa o Seguir |

Los controles de teclado se activan al interactuar con el juego. Los botones admiten el orden normal de tabulación.

## Mecánica

- Tres vías, cambio lateral suave y velocidad progresiva.
- Monedas, puntuación, distancia y récord local.
- Trenes que se esquivan cambiando de vía.
- Barreras que se saltan y arcos que se atraviesan deslizando.
- Imán temporal que atrae monedas de las tres vías.
- Pausa automática al perder el foco.
- Sonido opcional sintetizado en el navegador, desactivado al inicio.

La puntuación suma tres puntos por metro, redondeados hacia abajo, y 25 puntos por moneda. El récord pertenece al navegador y al origen web; no se sincroniza entre dispositivos. El juego sigue funcionando si el navegador bloquea el almacenamiento local.

## Archivos

| Ruta | Función |
| --- | --- |
| `index.html` | Entrada de la web y estructura del juego. |
| `assets/css/styles.css` | Apariencia y adaptación a pantallas. |
| `assets/js/engine.js` | Física, generación de obstáculos, puntuación y colisiones. |
| `assets/js/game.js` | Canvas, controles, interfaz, audio y récord. |
| `docs/PUBLICACION.md` | Publicación paso a paso en GitHub Pages. |
| `docs/ARQUITECTURA.md` | Organización y criterios técnicos. |
| `.github/workflows/pages.yml` | Publicación con GitHub Actions. |
| `.nojekyll` | Web estática sin Jekyll. |
| `.gitignore` | Exclusiones de Git. |
| `.gitattributes` | Normalización de archivos de texto. |
| `VERSION` | Versión del proyecto. |

## Subir a GitHub y publicar

Sube **el contenido de la carpeta** `rail-runner` a la raíz del repositorio. `index.html` debe quedar en la raíz y se deben conservar `assets/` y `.github/`.

1. Crea un repositorio llamado, por ejemplo, **rail-runner** y sube los archivos a **main**.
2. Abre **Settings → Pages → Build and deployment**.
3. En **Source**, selecciona **GitHub Actions**.
4. En **Actions**, abre **Publicar Rail Runner** y ejecuta **Run workflow** en **main**.
5. GitHub mostrará la dirección de la web al completar la publicación.

Las siguientes subidas a main publicarán las actualizaciones automáticamente. Consulta [las instrucciones completas](docs/PUBLICACION.md).

## Compatibilidad y alcance

Diseñado para versiones recientes de Chrome, Edge, Firefox y Safari, con soporte de Canvas 2D. Incluye controles táctiles y respeta la preferencia del sistema para reducir movimiento decorativo.

Esta versión es un prototipo jugable local. El ZIP incluye la configuración de publicación; no crea el repositorio ni activa GitHub Pages por sí mismo.

## Verificación de esta entrega

Se han verificado la sintaxis de los scripts, las referencias entre archivos, la estructura del ZIP y las reglas de puntuación, recogida, salto, deslizamiento, colisión, pausa y reinicio mediante simulación. Queda pendiente una prueba visual y de juego en navegadores reales.

Versión: 1.0.0.
