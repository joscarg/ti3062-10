'use strict';

// Convierte la vista previa del documento en un PDF y lo descarga directamente.
// Usa la librería pdfmake (carpeta lib/), que se carga solo cuando se necesita.

const ANCHO_PDF = 515; // ancho útil de una hoja A4, en puntos
let libreriaPDF;

const MARINO = '#14213d';
const AZUL = '#2457d6';
const GRIS = '#5b6780';
const LINEA = '#dde3ee';
const COLOR_ESTADO = { ok: '#17704a', curso: '#9a5b00', mal: '#b01a38', info: '#1d47ad' };
const ESCUDO = '<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">' +
  '<path fill="#7aa2ff" d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z"/>' +
  '<path fill="none" stroke="#14213d" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="m8.5 12 2.5 2.5 4.5-5"/></svg>';

// Color para un valor de estado o de nivel (mismos tonos que en pantalla).
function colorDeEstado(valor) {
  return COLOR_ESTADO[TONOS[valor] || TONOS['Impacto ' + valor]];
}

function cargarScript(ruta) {
  return new Promise((ok, error) => {
    const script = crear('script', null, { src: ruta });
    script.onload = ok;
    script.onerror = () => { script.remove(); error(new Error('no se pudo cargar ' + ruta)); };
    document.head.append(script);
  });
}

function cargarLibreria() {
  libreriaPDF = libreriaPDF || cargarScript('lib/pdfmake.min.js')
    .then(() => cargarScript('lib/vfs_fonts.js'))
    .catch(e => { libreriaPDF = undefined; throw e; });
  return libreriaPDF;
}

// La letra del PDF no trae estos símbolos, así que se escriben con caracteres comunes.
const SIMBOLOS = { '\u2192': '->', '\u2190': '<-', '\u2194': '<->', '\u21D2': '=>', '\u2713': 'sí', '\u2714': 'sí', '\u2717': 'no', '\u2718': 'no' };

function texto(nodo) {
  return nodo.textContent.replace(/[\u2190\u2192\u2194\u21D2\u2713\u2714\u2717\u2718]/g, s => SIMBOLOS[s]);
}

// Corta las palabras muy largas de un comando para que no se salgan de la hoja.
function partirLargos(cadena) {
  return cadena.replace(/\S{95}(?=\S)/g, '$&\n');
}

// Texto con negritas y enlaces dentro de un párrafo.
function enLinea(nodo) {
  return [...nodo.childNodes].map(hijo => {
    if (hijo.nodeType === Node.TEXT_NODE) return { text: texto(hijo) };
    if (hijo.tagName === 'STRONG') return { text: texto(hijo), bold: true };
    if (hijo.tagName === 'A') return { text: texto(hijo), link: hijo.href, color: AZUL, decoration: 'underline' };
    return { text: texto(hijo) };
  });
}

// Reparte el ancho: primero lo que ocupa la palabra más larga de cada columna.
function anchosColumnas(filas, tamano) {
  const columnas = filas[0].length;
  const disponible = ANCHO_PDF - columnas * 8.5 - 1;
  const textos = [...Array(columnas).keys()].map(i => filas.map(f => f[i]));
  const minimos = textos.map(col => Math.min(14, Math.max(...col.map(t =>
    Math.max(...t.split(/\s+/).map(p => p.length))))) * tamano * 0.6);
  const pesos = textos.map(col => Math.min(70, Math.max(...col.map(t => t.length))));
  const libre = Math.max(0, disponible - minimos.reduce((a, b) => a + b, 0));
  const total = pesos.reduce((a, b) => a + b, 0) || 1;
  const anchos = minimos.map((m, i) => m + libre * pesos[i] / total);
  const escala = Math.min(1, disponible / anchos.reduce((a, b) => a + b, 0));
  return anchos.map(a => a * escala);
}

function tablaPDF(elemento) {
  const tamano = elemento.classList.contains('chica') ? 7.5 : 8.5;
  const filas = [...elemento.querySelectorAll('tr')];
  const textos = filas.map(f => [...f.children].map(c => texto(c)));
  const celda = (c, fila, columna) => {
    if (fila === 0) return { text: texto(c), bold: true, color: '#fff', fillColor: MARINO };
    const base = { text: enLinea(c), fillColor: fila % 2 ? undefined : '#f4f6fb' };
    const color = /^(Estado|Nivel)/.test(textos[0][columna]) && colorDeEstado(textos[fila][columna]);
    if (color) Object.assign(base, { color, bold: true });
    if (c.classList.contains('codigo')) Object.assign(base, { color: AZUL, bold: true });
    return base;
  };
  return {
    fontSize: tamano,
    margin: [0, 2, 0, 5],
    table: {
      headerRows: 1,
      dontBreakRows: true,
      widths: anchosColumnas(textos, tamano),
      body: filas.map((f, i) => [...f.children].map((c, j) => celda(c, i, j)))
    },
    layout: {
      hLineWidth: () => 0.5, vLineWidth: () => 0,
      hLineColor: () => LINEA,
      paddingLeft: () => 4, paddingRight: () => 4,
      paddingTop: () => 2.2, paddingBottom: () => 2.2
    }
  };
}

// Recuadro con una barra a la izquierda, para subtítulos y comandos.
function recuadro(contenido, fondo, barra, ancho) {
  return {
    table: { widths: ['*'], body: [[{ ...contenido, fillColor: fondo }]] },
    layout: {
      hLineWidth: () => 0, vLineWidth: i => i === 0 ? ancho : 0, vLineColor: () => barra,
      paddingLeft: () => 8, paddingRight: () => 8, paddingTop: () => 4, paddingBottom: () => 4
    }
  };
}

// Portada: el título va sobre la franja azul oscuro que dibuja "background".
function portadaPDF(portada) {
  const filas = [...portada.querySelectorAll('p')].map(parrafo => {
    const [etiqueta, ...valor] = parrafo.childNodes;
    return [
      { text: texto(etiqueta).replace(/:\s*$/, ''), color: GRIS },
      { text: enLinea({ childNodes: valor }), bold: true }
    ];
  });
  return {
    stack: [
      {
        absolutePosition: { x: 40, y: 66 },
        stack: [
          { svg: ESCUDO, width: 56, margin: [0, 0, 0, 22] },
          { text: texto(portada.querySelector('h1')), color: '#fff', fontSize: 28, bold: true, lineHeight: 1.1 }
        ]
      },
      {
        margin: [0, 288, 0, 26], fontSize: 10.5,
        table: { widths: [120, '*'], body: filas },
        layout: {
          hLineWidth: i => i === 0 || i === filas.length ? 0 : 0.5, vLineWidth: () => 0, hLineColor: () => LINEA,
          paddingLeft: () => 0, paddingTop: () => 5, paddingBottom: () => 5
        }
      },
      { toc: { title: { text: 'Índice', style: 'h3' }, numberStyle: { bold: true, color: AZUL } }, fontSize: 10.5 }
    ]
  };
}

function cronogramaPDF() {
  const c = datosCronograma();
  if (!c) return { text: 'Sin registros.' };
  const etiqueta = 80;
  const pista = ANCHO_PDF - etiqueta - 4;
  const colores = { hecha: '#1f8a5b', curso: '#d58a17', '': '#b7bfd1' };
  const escala = {
    columns: [{ width: etiqueta, text: 'Tarea', bold: true },
      ...c.marcas.map((m, i) => ({ width: pista * ((c.marcas[i + 1]?.posicion ?? 1) - m.posicion), text: m.texto }))],
    columnGap: 0, fontSize: 7, margin: [0, 0, 0, 3]
  };
  return {
    unbreakable: c.filas.length < 40,
    stack: [escala, ...c.filas.map(f => ({
      columns: [
        { width: etiqueta, text: f.texto, fontSize: 7.5 },
        { width: pista, canvas: [
          { type: 'rect', x: 0, y: 0, w: pista, h: 8, color: '#eef1f8' },
          { type: 'rect', x: pista * f.inicio, y: 0, w: pista * f.ancho, h: 8, color: colores[f.clase] }
        ] }
      ],
      columnGap: 4, margin: [0, 1.5, 0, 1.5]
    }))]
  };
}

function bloquePDF(nodo) {
  const hijos = () => [...nodo.children].map(bloquePDF).filter(Boolean);
  if (nodo.classList.contains('portada')) return portadaPDF(nodo);
  if (nodo.classList.contains('cronograma')) return cronogramaPDF();
  switch (nodo.tagName) {
    case 'H2': {
      const [, numero, nombre] = /^(\d+\.)\s*(.*)$/.exec(texto(nodo)) || [null, '', texto(nodo)];
      return {
        pageBreak: 'before',
        stack: [
          { text: [{ text: numero + ' ', color: AZUL }, { text: nombre }], style: 'h2', tocItem: true, tocMargin: [0, 3, 0, 3] },
          { canvas: [{ type: 'rect', x: 0, y: 0, w: 48, h: 3.5, color: AZUL }], margin: [0, 0, 0, 12] }
        ]
      };
    }
    case 'H3': return { text: texto(nodo), style: 'h3', headlineLevel: 3 };
    case 'H4': return { ...recuadro({ text: texto(nodo), style: 'h4' }, '#e8eefc', AZUL, 3), headlineLevel: 4, margin: [0, 9, 0, 4] };
    case 'P': {
      const partes = enLinea(nodo);
      if (partes[0]?.text === 'Estado: ' && colorDeEstado(partes[1]?.text)) {
        Object.assign(partes[1], { color: colorDeEstado(partes[1].text), bold: true });
      }
      return { text: partes, margin: [0, 1.5, 0, 1.5] };
    }
    case 'STRONG': return { text: enLinea(nodo), bold: true, color: MARINO, margin: [0, 1.5, 0, 1.5] };
    case 'SMALL': return { text: enLinea(nodo), fontSize: 8, color: GRIS, margin: [0, 1.5, 0, 1.5] };
    case 'UL': return { ul: [...nodo.children].map(li => texto(li)), markerColor: AZUL, margin: [0, 2, 0, 4] };
    case 'PRE': return {
      ...recuadro({ text: partirLargos(texto(nodo)), preserveLeadingSpaces: true }, '#f3f5fa', '#9aaad0', 2),
      fontSize: 8.3, margin: [0, 3, 0, 4]
    };
    case 'TABLE': return tablaPDF(nodo);
    case 'FIGURE': return { unbreakable: true, stack: hijos(), margin: [0, 8, 0, 6] };
    case 'IMG': return {
      table: { widths: ['*'], body: [[{ image: nodo.getAttribute('src'), fit: [ANCHO_PDF - 16, 282], alignment: 'center' }]] },
      layout: {
        hLineWidth: () => 0.7, vLineWidth: () => 0.7, hLineColor: () => LINEA, vLineColor: () => LINEA,
        paddingLeft: () => 6, paddingRight: () => 6, paddingTop: () => 6, paddingBottom: () => 6
      },
      margin: [0, 0, 0, 5]
    };
    default: return { stack: hijos() };
  }
}

function definicionPDF(hoja, titulo) {
  return {
    info: { title: titulo, author: datos.proyecto.estudiante || '' },
    pageSize: 'A4',
    pageMargins: [40, 50, 40, 48],
    content: [...hoja.children].map(bloquePDF),
    // Franja de color de la portada.
    background: (pagina, tamano) => pagina === 1 ? {
      canvas: [
        { type: 'rect', x: 0, y: 0, w: tamano.width, h: 300, color: MARINO },
        { type: 'rect', x: 0, y: 300, w: tamano.width, h: 6, color: AZUL }
      ]
    } : null,
    header: pagina => pagina === 1 ? null : {
      columns: [
        { text: datos.proyecto.nombre },
        { text: datos.proyecto.estudiante || '', alignment: 'right' }
      ],
      fontSize: 7.5, color: GRIS, margin: [40, 22, 40, 0]
    },
    footer: (pagina, total) => ({ text: `${pagina} / ${total}`, alignment: 'right', fontSize: 8, color: GRIS, margin: [40, 18, 40, 0] }),
    // Evita que un subtítulo quede solo al final de una página.
    pageBreakBefore: (nodo, consulta) => {
      if (nodo.headlineLevel === 4) return nodo.startPosition.verticalRatio > 0.84;
      return nodo.headlineLevel === 3 &&
        (nodo.startPosition.verticalRatio > 0.9 || consulta.getFollowingNodesOnPage().length === 0);
    },
    // Sin ligaduras: si no, al copiar o buscar en el PDF "fi" aparece solo como "f".
    defaultStyle: { fontSize: 9.5, color: '#1d2330', fontFeatures: { liga: false } },
    styles: {
      h2: { fontSize: 19, bold: true, color: MARINO, margin: [0, 0, 0, 5] },
      h3: { fontSize: 12, bold: true, color: AZUL, margin: [0, 10, 0, 4] },
      h4: { fontSize: 10, bold: true, color: MARINO }
    }
  };
}

async function generarPDF(boton) {
  boton.disabled = true;
  avisar('Generando el PDF…', 'espera');
  try {
    await cargarLibreria();
    // Se vuelve a armar para que use los datos y la fecha de este momento.
    const hoja = armarDocumento();
    document.querySelector('.documento')?.replaceWith(hoja);
    // Los proyectos adicionales agregan su nombre para no confundir los archivos.
    const otro = claveActiva === PRINCIPAL ? '' : ' ' + datos.proyecto.nombre;
    const nombre = `Informe TI3062-${datos.proyecto.numeroLista} ${datos.proyecto.estudiante || ''}${otro}`
      .replace(/[\\/:*?"<>|]/g, '').trim();
    await pdfMake.createPdf(definicionPDF(hoja, nombre)).download(nombre + '.pdf');
    avisar('PDF descargado. Búscalo en tu carpeta Descargas.', 'ok');
  } catch (e) {
    avisar('No se pudo generar el PDF: ' + e.message);
  }
  boton.disabled = false;
}
