'use strict';

// Convierte la vista previa del documento en un PDF y lo descarga directamente.
// Usa la librería pdfmake (carpeta lib/), que se carga solo cuando se necesita.

const ANCHO_PDF = 515; // ancho útil de una hoja A4, en puntos
let libreriaPDF;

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
    if (hijo.tagName === 'A') return { text: texto(hijo), link: hijo.href, color: '#1a4fa0', decoration: 'underline' };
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
  return {
    fontSize: tamano,
    margin: [0, 3, 0, 6],
    table: {
      headerRows: 1,
      dontBreakRows: true,
      widths: anchosColumnas(textos, tamano),
      body: filas.map((f, i) => [...f.children].map(c =>
        i === 0 ? { text: texto(c), bold: true, fillColor: '#e9ecf3' } : { text: enLinea(c) }))
    },
    layout: {
      hLineWidth: () => 0.5, vLineWidth: () => 0.5,
      hLineColor: () => '#c8cedb', vLineColor: () => '#c8cedb',
      paddingLeft: () => 4, paddingRight: () => 4
    }
  };
}

function cronogramaPDF() {
  const c = datosCronograma();
  if (!c) return { text: 'Sin registros.' };
  const etiqueta = 80;
  const pista = ANCHO_PDF - etiqueta - 4;
  const colores = { hecha: '#2f7d4f', curso: '#d58a17', '': '#b7bfd1' };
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
          { type: 'rect', x: 0, y: 0, w: pista, h: 8, color: '#f1f2f6' },
          { type: 'rect', x: pista * f.inicio, y: 0, w: pista * f.ancho, h: 8, color: colores[f.clase] }
        ] }
      ],
      columnGap: 4, margin: [0, 1.5, 0, 1.5]
    }))]
  };
}

function bloquePDF(nodo) {
  const hijos = () => [...nodo.children].map(bloquePDF).filter(Boolean);
  if (nodo.classList.contains('cronograma')) return cronogramaPDF();
  switch (nodo.tagName) {
    case 'H1': return { text: texto(nodo), style: 'h1' };
    case 'H2': return { text: texto(nodo), style: 'h2', pageBreak: 'before' };
    case 'H3': return { text: texto(nodo), style: 'h3', headlineLevel: 3 };
    case 'H4': return { text: texto(nodo), style: 'h4', headlineLevel: 4 };
    case 'P':
    case 'STRONG':
    case 'SMALL': return {
      text: enLinea(nodo), margin: [0, 1.5, 0, 1.5],
      bold: nodo.tagName === 'STRONG', fontSize: nodo.tagName === 'SMALL' ? 8 : undefined
    };
    case 'UL': return { ul: [...nodo.children].map(li => texto(li)), margin: [0, 2, 0, 2] };
    case 'OL': return { ol: [...nodo.children].map(li => texto(li)), margin: [0, 2, 0, 2] };
    case 'PRE': return {
      table: { widths: ['*'], body: [[{ text: partirLargos(texto(nodo)), fillColor: '#f4f5f7', preserveLeadingSpaces: true }]] },
      layout: 'noBorders', fontSize: 8.5, margin: [0, 2, 0, 2]
    };
    case 'TABLE': return tablaPDF(nodo);
    case 'FIGURE': return { unbreakable: true, stack: hijos(), margin: [0, 6, 0, 6] };
    case 'IMG': return { image: nodo.getAttribute('src'), fit: [ANCHO_PDF, 290], margin: [0, 0, 0, 4] };
    default: return { stack: hijos() };
  }
}

function definicionPDF(hoja, titulo) {
  return {
    info: { title: titulo, author: datos.proyecto.estudiante || '' },
    pageSize: 'A4',
    pageMargins: [40, 42, 40, 48],
    content: [...hoja.children].map(bloquePDF),
    footer: (pagina, total) => ({ text: `${pagina} / ${total}`, alignment: 'center', fontSize: 8, margin: [0, 18, 0, 0] }),
    // Evita que un subtítulo quede solo al final de una página.
    pageBreakBefore: (nodo, consulta) => Boolean(nodo.headlineLevel) &&
      (nodo.startPosition.verticalRatio > 0.9 || consulta.getFollowingNodesOnPage().length === 0),
    // Sin ligaduras: si no, al copiar o buscar en el PDF "fi" aparece solo como "f".
    defaultStyle: { fontSize: 9.5, color: '#1d2330', fontFeatures: { liga: false } },
    styles: {
      h1: { fontSize: 20, bold: true, margin: [0, 0, 0, 18] },
      h2: { fontSize: 14, bold: true, margin: [0, 0, 0, 8] },
      h3: { fontSize: 11.5, bold: true, margin: [0, 12, 0, 4] },
      h4: { fontSize: 10, bold: true, margin: [0, 9, 0, 2] }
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
    const nombre = `Informe TI3062-${datos.proyecto.numeroLista} ${datos.proyecto.estudiante || ''}`
      .replace(/[\\/:*?"<>|]/g, '').trim();
    await pdfMake.createPdf(definicionPDF(hoja, nombre)).download(nombre + '.pdf');
    avisar('PDF descargado. Búscalo en tu carpeta Descargas.', 'ok');
  } catch (e) {
    avisar('No se pudo generar el PDF: ' + e.message);
  }
  boton.disabled = false;
}
