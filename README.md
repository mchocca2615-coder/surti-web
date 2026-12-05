# SURTI+ · Validación técnica del plan de negocio

Visor web estático de las diez láminas de Seminario de Tesis II. El índice, la navegación, los enlaces directos y los resúmenes se ejecutan en el navegador. Las láminas son imágenes de la presentación y el PDF conserva una copia completa.

## Abrir y editar

Abre `index.html` o ejecuta `python3 -m http.server 8000` desde este directorio y visita `http://localhost:8000`.

- `index.html` contiene la estructura y los controles.
- `estilos.css` define la interfaz adaptable.
- `laminas.js` contiene títulos, secciones y resúmenes.
- `app.js` controla la navegación, el índice, el modo presentación y los enlaces.
- `assets/laminas/` contiene las láminas y miniaturas numeradas del 08 al 17.
- `assets/surti-presentacion.pdf` es la presentación descargable.

## Publicar en GitHub Pages

1. Coloca el contenido de esta carpeta en la raíz de la rama `main` de tu repositorio. Incluye `.nojekyll`.
2. En el repositorio, abre **Settings → Pages → Build and deployment**.
3. Elige **Deploy from a branch**. Selecciona `main` y `/(root)`, y guarda.
4. Usa la URL que aparece en **Settings → Pages** cuando termine el despliegue. Para enlaces directos añade, por ejemplo, `#lamina-14`.

[Documentación de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
