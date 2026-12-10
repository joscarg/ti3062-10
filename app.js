'use strict';

const ARCHIVO = 'data/proyecto-10.json';
const ESTADOS = ['Pendiente', 'En curso', 'Completada'];
const ROLES = ['Administración', 'Desarrollo', 'Auditoría'];
const COLECCIONES = ['hitos', 'tareas', 'requerimientos', 'alternativas', 'controles',
  'bitacora', 'pruebas', 'hallazgos', 'riesgos'];

const TIPOS_REQ = ['Funcional', 'Seguridad', 'Disponibilidad', 'Rendimiento'];

// En las listas, cada línea del cuadro de texto es un elemento.
const CAMPOS_PROBLEMATICA = [
  { id: 'contexto', texto: 'Contexto', tipo: 'textarea' },
  { id: 'actores', texto: 'Actores (uno por línea)', tipo: 'textarea', lista: true },
  { id: 'procesosAfectados', texto: 'Procesos afectados (uno por línea)', tipo: 'textarea', lista: true },
  { id: 'necesidadesCriticas', texto: 'Necesidades críticas (una por línea)', tipo: 'textarea', lista: true },
  { id: 'caracteristicasClave', texto: 'Características clave (una por línea)', tipo: 'textarea', lista: true },
  { id: 'dependencias', texto: 'Dependencias (una por línea)', tipo: 'textarea', lista: true },
  { id: 'limitaciones', texto: 'Limitaciones (una por línea)', tipo: 'textarea', lista: true }
];

const CAMPOS_ALTERNATIVA = [
  { id: 'proveedor', texto: 'Proveedor', requerido: true },
  { id: 'servicio', texto: 'Servicio equivalente', tipo: 'textarea', requerido: true },
  { id: 'seguridad', texto: 'Seguridad', tipo: 'textarea', requerido: true },
  { id: 'disponibilidad', texto: 'Disponibilidad', tipo: 'textarea', requerido: true },
  { id: 'costo', texto: 'Costo mensual estimado (USD)' },
  { id: 'fuente', texto: 'Fuente (enlace de la calculadora oficial)', tipo: 'url' },
  { id: 'beneficios', texto: 'Beneficios', tipo: 'textarea', requerido: true },
  { id: 'limitaciones', texto: 'Limitaciones', tipo: 'textarea', requerido: true },
  { id: 'riesgos', texto: 'Riesgos', tipo: 'textarea', requerido: true }
];

const CAPAS = ['Identidad', 'Red', 'Aplicación', 'Proveedor'];
const ESTADOS_CONTROL = ['Planificado', 'Implementado', 'Heredado del proveedor'];

const CAMPOS_CAPAS = CAPAS.map(c => ({ id: c, texto: 'Rol técnico de la capa ' + c, tipo: 'textarea' }));

// Cada módulo con tabla y formulario se describe aquí.
const MODULOS = {
  hitos: {
    titulo: 'Hitos',
    campos: [
      { id: 'id', texto: 'ID', requerido: true },
      { id: 'nombre', texto: 'Nombre', requerido: true },
      { id: 'fecha', texto: 'Fecha', tipo: 'date', requerido: true }
    ]
  },
  requerimientos: {
    titulo: 'Requerimientos',
    campos: [
      { id: 'id', texto: 'ID (RF-XX o RNF-XX)', corto: 'ID', requerido: true },
      { id: 'tipo', texto: 'Tipo', opciones: () => TIPOS_REQ, requerido: true },
      { id: 'descripcion', texto: 'Descripción', tipo: 'textarea', requerido: true }
    ]
  },
  componentes: {
    titulo: 'Componentes con control de acceso',
    campos: [
      { id: 'id', texto: 'ID', requerido: true },
      { id: 'nombre', texto: 'Componente', requerido: true },
      { id: 'tipo', texto: 'Tipo', opciones: () => ['Usuarios', 'Roles', 'Endpoint', 'Base de datos', 'Servidor'], requerido: true },
      { id: 'acceso', texto: 'Control de acceso', tipo: 'textarea', requerido: true },
      { id: 'rolProtector', texto: 'Rol protector', tipo: 'textarea', requerido: true }
    ]
  },
  controles: {
    titulo: 'Controles NIST SP 800-53 Rev. 5',
    campos: [
      { id: 'id', texto: 'Código (ej. AC-6 o IA-2(1))', corto: 'Código', requerido: true },
      { id: 'nombre', texto: 'Nombre del control', corto: 'Control', requerido: true },
      { id: 'capa', texto: 'Capa', opciones: () => CAPAS, requerido: true },
      { id: 'riesgo', texto: 'Riesgo mitigado', tipo: 'textarea', requerido: true },
      { id: 'punto', texto: 'Punto de aplicación', tipo: 'textarea', requerido: true },
      { id: 'requerimiento', texto: 'Requerimientos (IDs separados por coma)', corto: 'Requerimiento', requerido: true },
      { id: 'impacto', texto: 'Impacto', tipo: 'textarea', requerido: true },
      { id: 'estado', texto: 'Estado', opciones: () => ESTADOS_CONTROL, requerido: true }
    ]
  },
  tareas: {
    titulo: 'Tareas',
    campos: [
      { id: 'id', texto: 'ID', requerido: true },
      { id: 'nombre', texto: 'Tarea', requerido: true },
      { id: 'hito', texto: 'Hito', opciones: () => datos.hitos.map(h => h.id), requerido: true },
      { id: 'responsable', texto: 'Responsable (vacío = estudiante)' },
      { id: 'rol', texto: 'Rol', opciones: () => ROLES, requerido: true },
      { id: 'inicio', texto: 'Inicio', tipo: 'date', requerido: true },
      { id: 'termino', texto: 'Término', tipo: 'date', requerido: true },
      { id: 'dependencia', texto: 'Depende de (IDs separados por coma)' },
      { id: 'estado', texto: 'Estado', opciones: () => ESTADOS, requerido: true }
    ]
  }
};

const CATEGORIAS = ['Análisis y planificación', 'Topología de red', 'Security Groups',
  'Aplicación y base de datos', 'Endurecimiento', 'Disponibilidad y respaldo'];

const CAMPOS_BITACORA = [
  { id: 'id', texto: 'ID', requerido: true },
  { id: 'fecha', texto: 'Fecha', tipo: 'date', requerido: true },
  { id: 'categoria', texto: 'Categoría', opciones: () => CATEGORIAS, requerido: true },
  { id: 'responsable', texto: 'Responsable (vacío = estudiante)' },
  { id: 'referencia', texto: 'Tareas o controles relacionados (ej. T04, SC-7)', requerido: true },
  { id: 'configuracion', texto: 'Qué se configuró', requerido: true },
  { id: 'comando', texto: 'Comando o archivo usado', tipo: 'textarea', requerido: true },
  { id: 'justificacion', texto: 'Justificación', tipo: 'textarea', requerido: true }
];

const CAMPOS_EVIDENCIA = [
  { id: 'archivo', texto: 'Captura (PNG o JPG)', tipo: 'file' },
  { id: 'titulo', texto: 'Título', requerido: true },
  { id: 'referencia', texto: 'Tarea o control relacionado', requerido: true },
  { id: 'descripcion', texto: 'Descripción: qué se ve en la captura', tipo: 'textarea', requerido: true }
];

// Cloudflare Pages no publica archivos de más de 25 MiB.
const MAXIMO_MB = 25;
const LADO_MAXIMO = 1600;

const CAMPOS_PROYECTO = [
  { id: 'nombre', texto: 'Nombre del proyecto', requerido: true },
  { id: 'numeroLista', texto: 'Número de lista', requerido: true },
  { id: 'estudiante', texto: 'Estudiante' },
  { id: 'urlSistema', texto: 'URL del sistema', tipo: 'url' },
  { id: 'urlRepositorio', texto: 'URL del repositorio', tipo: 'url' }
];

let datos;
let vistaActual = 'panel';

// ---------- Persistencia (IndexedDB) ----------
function abrirBD() {
  return new Promise((ok, error) => {
    const pedido = indexedDB.open('ti3062-10', 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore('proyecto');
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => error(pedido.error);
  });
}

async function leerGuardado() {
  const bd = await abrirBD();
  return new Promise((ok, error) => {
    const pedido = bd.transaction('proyecto').objectStore('proyecto').get('actual');
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => error(pedido.error);
  });
}

async function guardar() {
  const bd = await abrirBD();
  return new Promise((ok, error) => {
    const tx = bd.transaction('proyecto', 'readwrite');
    tx.objectStore('proyecto').put(datos, 'actual');
    tx.oncomplete = () => ok();
    tx.onerror = () => error(tx.error);
  });
}

function validar(obj) {
  const esObjeto = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  if (!esObjeto(obj) || !esObjeto(obj.proyecto)) throw new Error('falta la sección "proyecto"');
  for (const c of COLECCIONES) {
    if (!Array.isArray(obj[c]) || !obj[c].every(esObjeto)) throw new Error(`la sección "${c}" no es una lista válida`);
  }
  for (const r of obj.bitacora) {
    if (r.evidencias !== undefined && !(Array.isArray(r.evidencias) && r.evidencias.every(esObjeto))) {
      throw new Error('las evidencias de la bitácora no son una lista válida');
    }
  }
  return obj;
}

// ---------- Utilidades ----------
// Se usa textContent y nunca innerHTML, para que un JSON importado no pueda inyectar código.
function crear(etiqueta, texto, atributos = {}) {
  const el = document.createElement(etiqueta);
  if (texto !== undefined && texto !== null) el.textContent = texto;
  for (const [k, v] of Object.entries(atributos)) el.setAttribute(k, v);
  return el;
}

function avisar(mensaje) {
  document.getElementById('aviso').textContent = mensaje;
}

function dependencias(tarea) {
  return String(tarea.dependencia || '').split(',').map(x => x.trim()).filter(Boolean);
}

// ---------- Vistas ----------
function dibujar() {
  document.getElementById('titulo').textContent = datos.proyecto.nombre;
  document.querySelectorAll('nav button').forEach(b =>
    b.classList.toggle('activo', b.dataset.vista === vistaActual));
  const main = document.getElementById('vista');
  main.replaceChildren();
  if (vistaActual === 'panel') dibujarPanel(main);
  else if (vistaActual === 'proyecto') dibujarProyecto(main);
  else if (vistaActual === 'problematica') dibujarProblematica(main);
  else if (vistaActual === 'cloud') dibujarCloud(main);
  else if (vistaActual === 'nist') dibujarNist(main);
  else if (vistaActual === 'bitacora') dibujarBitacora(main);
  else dibujarModulo(main, vistaActual);
}

function dibujarPanel(main) {
  const total = datos.tareas.length;
  const cuenta = (lista, estado) => lista.filter(x => x.estado === estado).length;
  const avance = total ? Math.round(100 * cuenta(datos.tareas, 'Completada') / total) : 0;
  const indicadores = [
    ['Avance', avance + ' %'],
    ...ESTADOS.map(e => ['Tareas: ' + e, cuenta(datos.tareas, e)]),
    ['Controles implementados', cuenta(datos.controles, 'Implementado')],
    ['Pruebas aprobadas', cuenta(datos.pruebas, 'Aprobada')],
    ['Pruebas fallidas', cuenta(datos.pruebas, 'Fallida')],
    ['Riesgos residuales', datos.riesgos.length]
  ];
  const grilla = crear('div', null, { class: 'tarjetas' });
  for (const [texto, valor] of indicadores) {
    const t = crear('div', texto, { class: 'tarjeta' });
    t.append(crear('strong', valor));
    grilla.append(t);
  }
  main.append(crear('h2', 'Resumen'), grilla);
}

function crearFormulario(campos, valores, alGuardar) {
  const form = crear('form');
  for (const campo of campos) {
    const etiqueta = crear('label', campo.texto);
    let control;
    if (campo.opciones) {
      control = crear('select');
      for (const op of ['', ...campo.opciones()]) control.append(crear('option', op, { value: op }));
    } else if (campo.tipo === 'textarea') {
      control = crear('textarea', null, { rows: campo.lista ? 5 : 3 });
      etiqueta.className = 'ancho';
    } else {
      control = crear('input', null, { type: campo.tipo || 'text' });
    }
    control.name = campo.id;
    control.required = Boolean(campo.requerido);
    if (campo.tipo === 'file') control.accept = 'image/png,image/jpeg';
    else control.value = valores[campo.id] || '';
    etiqueta.append(control);
    form.append(etiqueta);
  }
  const botones = crear('div', null, { class: 'botones' });
  botones.append(crear('button', 'Guardar', { type: 'submit' }));
  const cancelar = crear('button', 'Cancelar', { type: 'button' });
  cancelar.onclick = () => { avisar(''); dibujar(); };
  botones.append(cancelar);
  form.append(botones);
  form.onsubmit = evento => {
    evento.preventDefault();
    const nuevo = {};
    for (const campo of campos) {
      const control = form.elements[campo.id];
      nuevo[campo.id] = campo.tipo === 'file' ? control.files[0] : control.value.trim();
    }
    alGuardar(nuevo);
  };
  return form;
}

async function guardarYAvisar(mensaje) {
  try {
    await guardar();
    avisar(mensaje);
  } catch (e) {
    avisar('No se pudo guardar en el navegador. Exporta el JSON para no perder los cambios.');
  }
  dibujar();
}

function revisar(nombre, nuevo, original) {
  if (datos[nombre].some(x => x !== original && x.id === nuevo.id)) return `El ID ${nuevo.id} ya existe.`;
  const enUso = original && original.id !== nuevo.id && usos(nombre, original.id);
  if (enUso) return `No se puede cambiar el ID: lo usa ${enUso}.`;
  if (nombre === 'requerimientos') {
    const patron = nuevo.tipo === 'Funcional' ? /^RF-\d{2}$/ : /^RNF-\d{2}$/;
    if (!patron.test(nuevo.id)) return 'Usa RF-XX para los funcionales y RNF-XX para los no funcionales.';
  }
  if (nombre === 'controles') {
    if (!/^[A-Z]{2}-\d{1,2}(\(\d{1,2}\))?$/.test(nuevo.id)) return 'El código debe verse como AC-6 o IA-2(1).';
    const malos = lista(nuevo.requerimiento).filter(x => !datos.requerimientos.some(q => q.id === x));
    if (malos.length) return `Requerimiento no existe: ${malos.join(', ')}.`;
  }
  if (nombre === 'tareas') {
    if (nuevo.termino < nuevo.inicio) return 'El término no puede ser anterior al inicio.';
    const malas = dependencias(nuevo).filter(d => d === nuevo.id || !datos.tareas.some(t => t.id === d));
    if (malas.length) return `Dependencia no válida: ${malas.join(', ')}.`;
  }
  return '';
}

function lista(texto) {
  return String(texto || '').split(',').map(x => x.trim()).filter(Boolean);
}

function usoEnBitacora(id) {
  const registro = datos.bitacora.find(r => lista(r.referencia).includes(id)
    || (r.evidencias || []).some(e => lista(e.referencia).includes(id)));
  return registro ? 'el registro ' + registro.id + ' de la bitácora' : '';
}

function usos(nombre, id) {
  if ((nombre === 'tareas' || nombre === 'controles') && usoEnBitacora(id)) return usoEnBitacora(id);
  if (nombre === 'requerimientos') {
    const control = datos.controles.find(c => lista(c.requerimiento).includes(id));
    return control ? 'el control ' + control.id : '';
  }
  if (nombre !== 'hitos' && nombre !== 'tareas') return '';
  const tarea = datos.tareas.find(t => nombre === 'hitos' ? t.hito === id : dependencias(t).includes(id));
  return tarea ? 'la tarea ' + tarea.id : '';
}

function dibujarModulo(main, nombre) {
  const { titulo, campos } = MODULOS[nombre];
  const tabla = crear('table');
  const cabecera = crear('tr');
  campos.forEach(c => cabecera.append(crear('th', c.corto ? c.corto : c.id === 'responsable' ? 'Responsable'
    : c.id === 'dependencia' ? 'Depende de' : c.texto)));
  cabecera.append(crear('th', 'Acciones'));
  tabla.append(cabecera);

  const abrirFormulario = original => {
    main.querySelector('form')?.remove();
    const form = crearFormulario(campos, original || {}, nuevo => {
      const error = revisar(nombre, nuevo, original);
      if (error) return avisar(error);
      if (original) Object.assign(original, nuevo);
      else datos[nombre].push(nuevo);
      guardarYAvisar('Cambios guardados.');
    });
    main.append(form);
    form.scrollIntoView({ behavior: 'smooth' });
  };

  for (const registro of datos[nombre]) {
    const fila = crear('tr');
    for (const c of campos) {
      const valor = c.id === 'responsable' ? registro[c.id] || datos.proyecto.estudiante : registro[c.id];
      fila.append(crear('td', valor || '—'));
    }
    const acciones = crear('td');
    const editar = crear('button', 'Editar', { type: 'button' });
    editar.onclick = () => abrirFormulario(registro);
    const borrar = crear('button', 'Eliminar', { type: 'button' });
    borrar.onclick = () => {
      const enUso = usos(nombre, registro.id);
      if (enUso) return avisar(`No se puede eliminar ${registro.id}: lo usa ${enUso}.`);
      if (!confirm(`¿Eliminar ${registro.id}?`)) return;
      datos[nombre] = datos[nombre].filter(x => x !== registro);
      guardarYAvisar('Registro eliminado.');
    };
    acciones.append(editar, borrar);
    fila.append(acciones);
    tabla.append(fila);
  }

  const agregar = crear('button', 'Agregar', { type: 'button' });
  agregar.onclick = () => abrirFormulario(null);
  const contenedor = crear('div', null, { class: 'tabla' });
  contenedor.append(tabla);
  main.append(crear('h2', titulo), agregar, crear('p'), contenedor);
}

function dibujarProyecto(main) {
  main.append(crear('h2', 'Datos del proyecto'),
    crearFormulario(CAMPOS_PROYECTO, datos.proyecto, nuevo => {
      Object.assign(datos.proyecto, nuevo);
      guardarYAvisar('Datos del proyecto guardados.');
    }));
}

function dibujarProblematica(main) {
  const actual = datos.problematica || {};
  const valores = {};
  for (const c of CAMPOS_PROBLEMATICA) {
    valores[c.id] = c.lista ? (actual[c.id] || []).join('\n') : actual[c.id];
  }
  main.append(crear('h2', 'Problemática'),
    crearFormulario(CAMPOS_PROBLEMATICA, valores, nuevo => {
      for (const c of CAMPOS_PROBLEMATICA) {
        if (c.lista) nuevo[c.id] = nuevo[c.id].split('\n').map(x => x.trim()).filter(Boolean);
      }
      datos.problematica = nuevo;
      guardarYAvisar('Problemática guardada.');
    }));
}

// Comparación: los criterios van en las filas y los proveedores en las columnas.
function dibujarCloud(main) {
  const seleccion = datos.seleccion || {};

  const abrirFormulario = original => {
    main.querySelector('#formAlternativa')?.remove();
    const form = crearFormulario(CAMPOS_ALTERNATIVA, original || {}, nuevo => {
      if (datos.alternativas.some(a => a !== original && a.proveedor === nuevo.proveedor)) {
        return avisar('Ese proveedor ya existe.');
      }
      if (original && seleccion.proveedor === original.proveedor) seleccion.proveedor = nuevo.proveedor;
      if (original) Object.assign(original, nuevo);
      else datos.alternativas.push(nuevo);
      guardarYAvisar('Alternativa guardada.');
    });
    form.id = 'formAlternativa';
    contenedor.after(form);
    form.scrollIntoView({ behavior: 'smooth' });
  };

  const tabla = crear('table', null, { class: 'comparacion' });
  for (const campo of CAMPOS_ALTERNATIVA) {
    const fila = crear('tr');
    fila.append(crear('th', campo.texto));
    for (const alternativa of datos.alternativas) {
      const valor = alternativa[campo.id];
      const celda = crear('td', valor || 'Pendiente');
      if (campo.id === 'fuente' && /^https:\/\//.test(valor || '')) {
        celda.replaceChildren(crear('a', 'Ver fuente', { href: valor, target: '_blank', rel: 'noopener' }));
      }
      fila.append(celda);
    }
    tabla.append(fila);
  }
  const filaAcciones = crear('tr');
  filaAcciones.append(crear('th', 'Acciones'));
  for (const alternativa of datos.alternativas) {
    const celda = crear('td');
    const editar = crear('button', 'Editar', { type: 'button' });
    editar.onclick = () => abrirFormulario(alternativa);
    const borrar = crear('button', 'Eliminar', { type: 'button' });
    borrar.onclick = () => {
      if (seleccion.proveedor === alternativa.proveedor) return avisar('No se puede eliminar el proveedor seleccionado.');
      if (!confirm(`¿Eliminar ${alternativa.proveedor}?`)) return;
      datos.alternativas = datos.alternativas.filter(a => a !== alternativa);
      guardarYAvisar('Alternativa eliminada.');
    };
    celda.append(editar, borrar);
    filaAcciones.append(celda);
  }
  tabla.append(filaAcciones);

  const agregar = crear('button', 'Agregar alternativa', { type: 'button' });
  agregar.onclick = () => abrirFormulario(null);
  const contenedor = crear('div', null, { class: 'tabla' });
  contenedor.append(tabla);

  const camposSeleccion = [
    { id: 'proveedor', texto: 'Proveedor seleccionado', opciones: () => datos.alternativas.map(a => a.proveedor), requerido: true },
    { id: 'justificacion', texto: 'Justificación frente a los RF/RNF', tipo: 'textarea', requerido: true },
    { id: 'gobiernoTI', texto: 'Relación con Gobierno TI', tipo: 'textarea', requerido: true }
  ];
  main.append(crear('h2', 'Análisis cloud y multicloud'), agregar, crear('p'), contenedor,
    crear('h2', 'Selección'),
    crearFormulario(camposSeleccion, seleccion, nuevo => {
      datos.seleccion = nuevo;
      guardarYAvisar('Selección guardada.');
    }));
}

function dibujarNist(main) {
  datos.componentes = datos.componentes || [];
  for (const nombre of ['componentes', 'controles']) {
    const seccion = crear('section');
    main.append(seccion);
    dibujarModulo(seccion, nombre);
  }
  main.append(crear('h2', 'Integración por capas'),
    crearFormulario(CAMPOS_CAPAS, datos.capas || {}, nuevo => {
      datos.capas = nuevo;
      guardarYAvisar('Capas guardadas.');
    }));
}

// ---------- Bitácora ----------
function revisarReferencia(texto) {
  const ids = lista(texto);
  if (!ids.length) return 'Indica al menos una tarea o un control.';
  const malos = ids.filter(x => !datos.tareas.some(t => t.id === x) && !datos.controles.some(c => c.id === x));
  return malos.length ? `No existe la tarea o el control: ${malos.join(', ')}.` : '';
}

// Reduce la captura antes de guardarla y se queda con el formato que pese menos.
async function comprimirImagen(archivo) {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  const dibujo = lienzo.getContext('2d');
  dibujo.fillStyle = '#fff';
  dibujo.fillRect(0, 0, lienzo.width, lienzo.height);
  dibujo.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  const png = lienzo.toDataURL('image/png');
  const jpg = lienzo.toDataURL('image/jpeg', 0.85);
  return png.length <= jpg.length ? png : jpg;
}

// Solo se muestran imágenes incluidas en el propio JSON, nunca enlaces externos.
function esImagen(texto) {
  return /^data:image\/(png|jpeg);base64,/.test(texto || '');
}

function ampliar(evidencia) {
  const visor = crear('dialog', null, { class: 'visor' });
  const cerrar = crear('button', 'Cerrar', { type: 'button' });
  cerrar.onclick = () => visor.close();
  visor.onclose = () => visor.remove();
  visor.append(cerrar, crear('img', null, { src: evidencia.imagen, alt: evidencia.titulo }));
  document.body.append(visor);
  visor.showModal();
}

function siguienteId() {
  const numeros = datos.bitacora.map(r => Number(String(r.id).replace(/\D/g, '')) || 0);
  return 'B' + String(Math.max(0, ...numeros) + 1).padStart(2, '0');
}

function hoy() {
  const d = new Date();
  const dos = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
}

function abrirEn(main, despuesDe, form) {
  main.querySelector('form')?.remove();
  despuesDe.after(form);
  form.scrollIntoView({ behavior: 'smooth' });
}

function formularioRegistro(original) {
  return crearFormulario(CAMPOS_BITACORA, original || { id: siguienteId(), fecha: hoy() }, nuevo => {
    if (datos.bitacora.some(r => r !== original && r.id === nuevo.id)) return avisar(`El ID ${nuevo.id} ya existe.`);
    const error = revisarReferencia(nuevo.referencia);
    if (error) return avisar(error);
    if (original) Object.assign(original, nuevo);
    else datos.bitacora.push({ ...nuevo, evidencias: [] });
    guardarYAvisar('Registro guardado.');
  });
}

function formularioEvidencia(registro, original) {
  return crearFormulario(CAMPOS_EVIDENCIA, original || { referencia: lista(registro.referencia)[0] }, async nuevo => {
    const { archivo, ...evidencia } = nuevo;
    const error = revisarReferencia(evidencia.referencia);
    if (error) return avisar(error);
    if (!archivo && !original) return avisar('Elige el archivo de la captura.');
    if (archivo) {
      try {
        evidencia.imagen = await comprimirImagen(archivo);
      } catch (e) {
        return avisar('No se pudo leer la imagen. Usa un archivo PNG o JPG.');
      }
    }
    if (original) Object.assign(original, evidencia);
    else (registro.evidencias = registro.evidencias || []).push(evidencia);
    guardarYAvisar('Evidencia guardada.');
  });
}

function dibujarBitacora(main) {
  const agregar = crear('button', 'Agregar registro', { type: 'button' });
  agregar.onclick = () => abrirEn(main, aviso, formularioRegistro(null));
  const megas = new Blob([JSON.stringify(datos, null, 2)]).size / 1048576;
  const aviso = crear('p', 'Este archivo se publica en GitHub: no subas capturas con claves, contraseñas, ' +
    'tokens, secretos MFA, códigos QR ni códigos de emergencia. Revisa cada imagen antes de adjuntarla.', { class: 'cuidado' });
  const espacio = crear('p', `Tamaño del proyecto: ${megas.toFixed(1)} MB de ${MAXIMO_MB} MB.` +
    (megas > MAXIMO_MB * 0.8 ? ' ¡Queda poco espacio!' : ''));
  main.append(crear('h2', 'Bitácora de implementación'), agregar, espacio, aviso);

  const ordenados = [...datos.bitacora].sort((a, b) =>
    String(a.fecha).localeCompare(String(b.fecha)) || String(a.id).localeCompare(String(b.id)));
  if (!ordenados.length) main.append(crear('p', 'Todavía no hay registros.'));

  for (const registro of ordenados) {
    const ficha = crear('article', null, { class: 'ficha' });
    ficha.append(
      crear('h3', `${registro.id} · ${registro.fecha} · ${registro.configuracion}`),
      crear('p', `${registro.categoria} · Responsable: ${registro.responsable || datos.proyecto.estudiante}` +
        ` · Relacionado: ${registro.referencia}`, { class: 'detalle' }),
      crear('pre', registro.comando),
      crear('p', registro.justificacion, { class: 'texto' }));

    const galeria = crear('div', null, { class: 'galeria' });
    for (const evidencia of registro.evidencias || []) {
      const figura = crear('figure');
      if (esImagen(evidencia.imagen)) {
        const boton = crear('button', null, { type: 'button', class: 'miniatura', title: 'Ampliar' });
        boton.append(crear('img', null, { src: evidencia.imagen, alt: evidencia.titulo }));
        boton.onclick = () => ampliar(evidencia);
        figura.append(boton);
      }
      const pie = crear('figcaption');
      pie.append(crear('strong', evidencia.titulo), crear('p', evidencia.descripcion),
        crear('small', 'Referencia: ' + evidencia.referencia));
      const editar = crear('button', 'Editar', { type: 'button' });
      editar.onclick = () => abrirEn(main, ficha, formularioEvidencia(registro, evidencia));
      const quitar = crear('button', 'Eliminar', { type: 'button' });
      quitar.onclick = () => {
        if (!confirm(`¿Eliminar la evidencia "${evidencia.titulo}"?`)) return;
        registro.evidencias = registro.evidencias.filter(e => e !== evidencia);
        guardarYAvisar('Evidencia eliminada.');
      };
      const botones = crear('div');
      botones.append(editar, quitar);
      figura.append(pie, botones);
      galeria.append(figura);
    }

    const adjuntar = crear('button', 'Adjuntar captura', { type: 'button' });
    adjuntar.onclick = () => abrirEn(main, ficha, formularioEvidencia(registro, null));
    const editar = crear('button', 'Editar registro', { type: 'button' });
    editar.onclick = () => abrirEn(main, ficha, formularioRegistro(registro));
    const borrar = crear('button', 'Eliminar registro', { type: 'button' });
    borrar.onclick = () => {
      if (!confirm(`¿Eliminar ${registro.id} y sus capturas?`)) return;
      datos.bitacora = datos.bitacora.filter(r => r !== registro);
      guardarYAvisar('Registro eliminado.');
    };
    const botones = crear('div', null, { class: 'acciones' });
    botones.append(adjuntar, editar, borrar);
    ficha.append(galeria, botones);
    main.append(ficha);
  }
}

// ---------- Exportar / importar ----------
function exportar() {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
  const enlace = crear('a', null, { href: URL.createObjectURL(blob), download: 'proyecto-10.json' });
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

async function importar(evento) {
  const archivo = evento.target.files[0];
  if (!archivo) return;
  try {
    const nuevo = validar(JSON.parse(await archivo.text()));
    if (confirm('Se reemplazarán los datos actuales. ¿Continuar?')) {
      datos = nuevo;
      await guardarYAvisar('Proyecto importado.');
    }
  } catch (e) {
    avisar('No se pudo importar: ' + e.message);
  }
  evento.target.value = '';
}

// ---------- Inicio ----------
async function iniciar() {
  try {
    datos = await leerGuardado().catch(() => undefined);
    if (!datos) {
      const respuesta = await fetch(ARCHIVO);
      if (!respuesta.ok) throw new Error('no se encontró ' + ARCHIVO);
      datos = validar(await respuesta.json());
    }
  } catch (e) {
    avisar('No se pudieron cargar los datos: ' + e.message);
    return;
  }
  document.querySelectorAll('nav button').forEach(b => {
    b.onclick = () => { vistaActual = b.dataset.vista; avisar(''); dibujar(); };
  });
  document.getElementById('exportar').onclick = exportar;
  document.getElementById('importar').onchange = importar;
  dibujar();
}

iniciar();
