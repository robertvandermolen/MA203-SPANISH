/* Etiquetas en español para los controles de las páginas.

   PreTeXt 2.59 todavía trae en inglés algunas etiquetas de sus propios controles:
   la lectura en voz alta, la caja de búsqueda, las flechas del índice y las imágenes
   que se amplían.  No se pueden cambiar desde docinfo.ptx, así que este archivo las
   pasa al español al abrir cada página.  También prepara la búsqueda para el español.
   No toca el texto del libro.

   Se carga desde project.ptx, con el parámetro html.js.extra.  Si una versión futura
   de PreTeXt ya trae estas etiquetas en español, este archivo se puede quitar. */
(function () {
  "use strict";

  const ETIQUETAS = {
    "Logo image": "Portada del libro",
    "PreTeXt logo": "Logo de PreTeXt",
    "Runestone Academy logo": "Logo de Runestone Academy",
    "MathJax logo": "Logo de MathJax",

    "Search term": "Término de búsqueda",
    "Search terms": "Términos de búsqueda",

    "Read aloud": "Leer en voz alta",
    "Hide reading controls": "Ocultar los controles de lectura",
    "Previous sentence": "Oración anterior",
    "Next sentence": "Próxima oración",
    "Play": "Reproducir",
    "Pause": "Pausar",
    "Continue": "Continuar",
    "Reading settings": "Opciones de la lectura en voz alta",
    "Read aloud settings": "Opciones de la lectura en voz alta",
    "Voice": "Voz",
    "Reading speed": "Velocidad de lectura",
    "Collapsed content": "Contenido plegado",
    "Announce, do not read": "Anunciarlo sin leerlo",
    "Read automatically": "Leerlo automáticamente",
    "Follow along (auto-scroll)": "Seguir la lectura en la página",
    "Continue to the next page automatically": "Pasar a la próxima página automáticamente",

    "Expand image": "Ampliar la imagen",
    "Expanded image": "Imagen ampliada",
    "Close dialog": "Cerrar",
    "Close": "Cerrar",

    "Link to": "Enlace a",
    "copied to clipboard": "copiado al portapapeles"
  };

  // Etiquetas que llevan al final un nombre, por ejemplo el de un capítulo
  const PATRONES = [
    [/^Expand image: ([\s\S]+)$/, "Ampliar la imagen: $1"],
    [/^Expand ([\s\S]+)$/, "Abrir $1"],
    [/^Close ([\s\S]+)$/, "Cerrar $1"],
    [/^Reveal ([\s\S]+)$/, "Mostrar $1"]
  ];

  // Frases que dice la lectura en voz alta
  const FRASES = [
    ["Table. Skipping.", "Tabla. Se omite."],
    ["Code. Skipping.", "Código. Se omite."],
    ["Interactive element. Skipping.", "Elemento interactivo. Se omite."],
    ["Interactive exercise.", "Ejercicio interactivo."],
    ["Image. Alt text is:", "Imagen. Texto alternativo:"],
    ["Continuing to the next page.", "Pasando a la próxima página."],
    ["equation", "ecuación"],
    ["Press space to open.", "Presiona la barra espaciadora para abrir."]
  ];

  // Colores que MathJax nombra en inglés cuando describe una fórmula
  const COLORES = {
    red: "rojo",
    blue: "azul",
    green: "verde",
    orange: "anaranjado",
    purple: "morado"
  };
  const COLOR = new RegExp(`(^|\\s|columna)(${Object.keys(COLORES).join("|")})\\b`, "g");

  // Mensajes de la búsqueda
  const MENSAJES = {
    'No results found for "{{terms}}".': (d) => `No se encontraron resultados para “${d.terms}”.`,
    "{{count}} results found.": (d) =>
      d.count === 1 ? "Se encontró 1 resultado." : `Se encontraron ${d.count} resultados.`
  };

  function traducir(texto) {
    const limpio = texto.trim();
    if (Object.prototype.hasOwnProperty.call(ETIQUETAS, limpio)) {
      return texto.replace(limpio, ETIQUETAS[limpio]);
    }
    for (const [patron, nuevo] of PATRONES) {
      if (patron.test(limpio)) return limpio.replace(patron, nuevo);
    }
    return texto;
  }

  function traducirFormula(descripcion) {
    return descripcion.replace(COLOR, (todo, antes, color) =>
      (antes === "columna" ? "columna " : antes) + COLORES[color]
    );
  }

  const ATRIBUTOS = ["title", "aria-label", "placeholder", "alt"];
  const CON_ATRIBUTOS = ATRIBUTOS.map((a) => `[${a}]`).join(",");

  function traducirAtributos(elemento) {
    for (const atributo of ATRIBUTOS) {
      const viejo = elemento.getAttribute(atributo);
      if (!viejo) continue;
      const nuevo = elemento.localName === "mjx-speech" ? traducirFormula(viejo) : traducir(viejo);
      if (nuevo !== viejo) elemento.setAttribute(atributo, nuevo);
    }
  }

  function traducirTextos(elemento) {
    const textos = document.createTreeWalker(elemento, NodeFilter.SHOW_TEXT);
    while (textos.nextNode()) {
      const nuevo = traducir(textos.currentNode.data);
      if (nuevo !== textos.currentNode.data) textos.currentNode.data = nuevo;
    }
  }

  function revisar(elemento) {
    if (elemento.matches(CON_ATRIBUTOS)) traducirAtributos(elemento);
    elemento.querySelectorAll(CON_ATRIBUTOS).forEach(traducirAtributos);
    if (elemento.matches(".permalink-alert")) traducirTextos(elemento);
  }

  revisar(document.body);
  document
    .querySelectorAll("#ptx-read-aloud-button, #ptx-read-aloud-player, #ptx-read-aloud-settings-popup")
    .forEach(traducirTextos);

  // Algunas etiquetas se crean o cambian después, al usar los controles
  new MutationObserver((cambios) => {
    for (const cambio of cambios) {
      if (cambio.type === "attributes") {
        traducirAtributos(cambio.target);
      } else {
        cambio.addedNodes.forEach((nodo) => {
          if (nodo.nodeType === Node.ELEMENT_NODE) revisar(nodo);
        });
      }
    }
  }).observe(document.body, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ["title", "aria-label"]
  });

  const anterior = window.i18next;
  window.i18next = {
    t(clave, datos = {}) {
      if (MENSAJES[clave]) return MENSAJES[clave](datos);
      return anterior ? anterior.t(clave, datos) : clave;
    }
  };

  /* La búsqueda de PreTeXt está hecha para el inglés: a cada palabra le recorta las letras
     con acento del comienzo y del final, así que no encuentra “índice” ni “demostró”.  La
     primera vez que se busca algo, se prepara aquí otro índice de búsqueda que encuentra
     las palabras escritas con acento o sin él.  Además, si se buscan varias palabras, no
     se cuentan las que aparecen en todas partes, como “de” o “la”. */
  const PALABRAS_VACIAS = new Set(
    ["", ..."a al con de del e el en es la las lo los o para por que se su u un una y".split(" ")]
  );

  function prepararBusqueda() {
    const original = window.ptx_lunr_idx;
    const lunr = window.lunr;
    if (!original || !lunr) return;

    const recortar = (palabra) =>
      palabra.update((texto) => texto.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ""));
    const quitarAcentos = (palabra) =>
      palabra.update((texto) => texto.normalize("NFD").replace(/\p{M}+/gu, ""));
    lunr.Pipeline.registerFunction(recortar, "recortar");
    lunr.Pipeline.registerFunction(quitarAcentos, "quitarAcentos");

    let indice = null;

    function crearIndice() {
      const partes = window.ptx_lunr_docs;
      for (const parte of partes) {
        parte.type = parte.type.replace("(with a defined term)", "(con un término definido)");
      }
      return lunr(function () {
        this.ref("id");
        this.field("title");
        this.field("body");
        this.metadataWhitelist = ["position"];
        this.pipeline.reset();
        this.pipeline.add(recortar, quitarAcentos, lunr.stemmer);
        this.searchPipeline.reset();
        this.searchPipeline.add(quitarAcentos, lunr.stemmer);
        partes.forEach((parte) => this.add(parte));
      });
    }

    original.query = (consulta) => {
      indice = indice || crearIndice();
      return indice.query((q) => {
        const buscar = q.term.bind(q);
        const pedidas = [];
        q.term = (palabra, opciones) => {
          pedidas.push([palabra, opciones]);
          return q;
        };
        consulta(q);
        const utiles = pedidas.filter(([palabra]) => !PALABRAS_VACIAS.has(palabra));
        for (const [palabra, opciones] of utiles.length ? utiles : pedidas) buscar(palabra, opciones);
      });
    };
  }

  window.addEventListener("load", prepararBusqueda);

  if (window.SpeechSynthesisUtterance) {
    const Original = window.SpeechSynthesisUtterance;
    const Traducida = function (texto = "") {
      for (const [ingles, espanol] of FRASES) texto = texto.split(ingles).join(espanol);
      return new Original(texto);
    };
    Traducida.prototype = Original.prototype;
    window.SpeechSynthesisUtterance = Traducida;
  }
})();
