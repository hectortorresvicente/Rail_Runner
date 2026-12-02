# Publicar Rail Runner en GitHub Pages

El proyecto es una web estática y se puede publicar sin compilar.

## Preparar el repositorio

1. Extrae el ZIP y entra en `rail-runner`.
2. Crea un repositorio en GitHub, por ejemplo `rail-runner`.
3. Sube el contenido de la carpeta a la raíz del repositorio en la rama `main`.
4. Comprueba que ves `index.html` directamente en la raíz y que las carpetas `assets` y `.github` mantienen su estructura.

Con Git instalado, puedes hacerlo desde esa carpeta. Sustituye TU_USUARIO y el nombre del repositorio por los tuyos:

~~~sh
git init
git add .
git commit -m "Añadir Rail Runner 1.0.0"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/rail-runner.git
git push -u origin main
~~~

También puedes usar GitHub Desktop. Si usas la subida de archivos de GitHub, conserva las carpetas y revisa que se hayan incluido los archivos que empiezan por punto.

## Activar GitHub Pages

1. Abre **Settings** del repositorio.
2. Entra en **Pages**.
3. En **Build and deployment**, elige **Source: GitHub Actions**.
4. En **Actions**, selecciona el flujo **Publicar Rail Runner**.
5. Si los archivos ya se habían subido, pulsa **Run workflow** en la rama **main**.
6. Abre la URL del entorno **github-pages** cuando termine.

La URL de un repositorio de proyecto suele tener esta forma; es un ejemplo y no una web ya publicada:

~~~text
https://TU_USUARIO.github.io/rail-runner/
~~~

## Qué hace el flujo incluido

El archivo `.github/workflows/pages.yml` se ejecuta al subir cambios a main o manualmente. Obtiene el código, configura Pages, copia solo index.html, assets/ y .nojekyll al artefacto de la web y lo publica. No utiliza paquetes ni compilación.

Si cambias el nombre de la rama principal, adapta branches en el flujo.

Si la primera ejecución se lanzó antes de activar GitHub Pages, activa la configuración anterior y vuelve a ejecutar el flujo.

## Mantener la web

Edita los archivos, guarda los cambios y súbelos a main. El flujo volverá a publicar el juego.

## Si la web no carga

- Si aparece un 404, comprueba que Pages esté activado, que la publicación haya terminado y que index.html esté en la raíz del repositorio.
- Si falta el diseño o el juego, comprueba que se haya subido assets/ y respeta las mayúsculas de los nombres.
- Si el flujo falla, abre Actions y revisa el paso que ha fallado.
- Si falta .github/, vuelve a subir esa carpeta con Git o GitHub Desktop.
- Puedes configurar un dominio propio después desde Settings → Pages.

## Documentación oficial

- [Configurar el origen de publicación](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
- [Usar flujos de GitHub Actions con Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)
