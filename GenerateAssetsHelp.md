# Ayuda para generar el PDF (con LaTeX) y los recursos en PreTeXt-Codespace

Hay tres imágenes de Docker disponibles, según prefieras un tamaño menor o más funciones.  Si ves que la imagen predeterminada, "small", causa errores de compilación al procesar LaTeX o al generar algunos recursos, cambia a la etiqueta "full".  Si solo generas la versión web y no tienes recursos de tipo latex-image, puedes usar la etiqueta "lite" para ahorrar más espacio.

Para cambiar la imagen de Docker, abre el archivo `.devcontainer/devcontainer.json`, convierte en comentario la línea que comienza con `"image":` y quítale la marca de comentario a la línea alternativa que corresponda, más abajo.

Una vez que guardes el archivo `devcontainer.json`, VS Code debería ofrecerte reconstruir tu contenedor.  También puedes forzar la reconstrucción desde la paleta de comandos o haciendo clic en el botón "Codespaces" de la barra de estado inferior.