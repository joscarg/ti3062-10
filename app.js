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

const ESTADOS_PRUEBA = ['Pendiente', 'Aprobada', 'Fallida'];
const CLASES_HALLAZGO = ['Falla', 'Desviación', 'Comportamiento esperado', 'Riesgo'];
const NIVELES = ['Alto', 'Medio', 'Bajo'];
const AREAS_GOBIERNO = ['Identidad', 'Acceso', 'Monitoreo', 'Continuidad', 'Respaldo'];

const CAMPOS_PRUEBA = [
  { id: 'id', texto: 'ID', requerido: true },
  { id: 'objetivo', texto: 'Objetivo', requerido: true },
  { id: 'control', texto: 'Controles NIST que verifica (separados por coma)', corto: 'Control NIST', requerido: true },
  { id: 'comando', texto: 'Comando ejecutado', tipo: 'textarea', requerido: true, codigo: true },
  { id: 'esperado', texto: 'Resultado esperado', tipo: 'textarea', requerido: true },
  { id: 'obtenido', texto: 'Resultado obtenido (después de ejecutar)', corto: 'Resultado obtenido', tipo: 'textarea' },
  { id: 'interpretacion', texto: 'Interpretación del resultado', corto: 'Interpretación', tipo: 'textarea' },
  { id: 'fecha', texto: 'Fecha de ejecución', tipo: 'date' },
  { id: 'estado', texto: 'Estado', opciones: () => ESTADOS_PRUEBA, requerido: true }
];

const CAMPOS_HALLAZGO = [
  { id: 'id', texto: 'ID', requerido: true },
  { id: 'clasificacion', texto: 'Clasificación', opciones: () => CLASES_HALLAZGO, requerido: true },
  { id: 'prueba', texto: 'Prueba donde apareció (opcional)', corto: 'Prueba', opciones: () => datos.pruebas.map(p => p.id) },
  { id: 'descripcion', texto: 'Descripción', tipo: 'textarea', requerido: true },
  { id: 'impacto', texto: 'Riesgo e impacto', tipo: 'textarea', requerido: true },
  { id: 'requerimiento', texto: 'RF/RNF relacionados (separados por coma)', corto: 'Requerimiento', requerido: true },
  { id: 'control', texto: 'Controles NIST relacionados (separados por coma)', corto: 'Control NIST', requerido: true },
  { id: 'correccion', texto: 'Corrección o mejora', tipo: 'textarea', requerido: true },
  { id: 'estado', texto: 'Estado', opciones: () => ['Abierto', 'Corregido'], requerido: true }
];

const CAMPOS_RIESGO = [
  { id: 'id', texto: 'ID', requerido: true },
  { id: 'descripcion', texto: 'Riesgo residual', requerido: true },
  { id: 'nivel', texto: 'Nivel de impacto', opciones: () => NIVELES, requerido: true },
  { id: 'impacto', texto: 'Impacto en la continuidad del servicio', tipo: 'textarea', requerido: true },
  { id: 'requerimiento', texto: 'RF/RNF afectados (separados por coma)', corto: 'Requerimiento', requerido: true },
  { id: 'mejora', texto: 'Acción de mejora', tipo: 'textarea', requerido: true },
  { id: 'control', texto: 'Control NIST de la mejora', requerido: true },
  { id: 'area', texto: 'Área de Gobierno TI', opciones: () => AREAS_GOBIERNO, requerido: true },
  { id: 'evidenciaImpacto', texto: 'Evidencia del impacto (prueba o dato que lo respalda)', corto: 'Evidencia del impacto', tipo: 'textarea', requerido: true }
];

const PILARES = [['confidencialidad', 'Confidencialidad'], ['integridad', 'Integridad'], ['disponibilidad', 'Disponibilidad']];
const CAMPOS_CIA = PILARES.flatMap(([id, nombre]) => [
  { id, texto: nombre + ': análisis e impacto en la operación', tipo: 'textarea', requerido: true },
  { id: id + 'Controles', texto: nombre + ': controles que la protegen (separados por coma)', requerido: true, ancho: true }
]);
const CAMPOS_GOBIERNO = AREAS_GOBIERNO.map(a => ({ id: a, texto: 'Coherencia en ' + a.toLowerCase(), tipo: 'textarea', requerido: true }));

const CAMPOS_PROYECTO = [
  { id: 'nombre', texto: 'Nombre del proyecto', requerido: true, ancho: true },
  { id: 'numeroLista', texto: 'Número de lista', requerido: true },
  { id: 'estudiante', texto: 'Estudiante' },
  { id: 'urlSistema', texto: 'URL del sistema', tipo: 'url', ancho: true },
  { id: 'urlRepositorio', texto: 'URL del repositorio', tipo: 'url', ancho: true }
];

let datos;
const abiertas = new Set(); // pruebas desplegadas, para que no se cierren al guardar
let vistaActual = 'panel';
// Cada proyecto se guarda en el navegador con su propia clave. 'actual' es el del repositorio.
const PRINCIPAL = 'actual';
let claveActiva = PRINCIPAL;

// ---------- Persistencia (IndexedDB) ----------
function abrirBD() {
  return new Promise((ok, error) => {
    const pedido = indexedDB.open('ti3062-10', 1);
    pedido.onupgradeneeded = () => pedido.result.createObjectStore('proyecto');
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => error(pedido.error);
  });
}

async function leerGuardado(clave = claveActiva) {
  const bd = await abrirBD();
  return new Promise((ok, error) => {
    const pedido = bd.transaction('proyecto').objectStore('proyecto').get(clave);
    pedido.onsuccess = () => ok(pedido.result);
    pedido.onerror = () => error(pedido.error);
  });
}

async function escribir(clave, valor) {
  const bd = await abrirBD();
  return new Promise((ok, error) => {
    const tx = bd.transaction('proyecto', 'readwrite');
    tx.objectStore('proyecto').put(valor, clave);
    tx.oncomplete = () => ok();
    tx.onerror = () => error(tx.error);
  });
}

async function quitar(clave) {
  const bd = await abrirBD();
  return new Promise((ok, error) => {
    const tx = bd.transaction('proyecto', 'readwrite');
    tx.objectStore('proyecto').delete(clave);
    tx.oncomplete = () => ok();
    tx.onerror = () => error(tx.error);
  });
}

function guardar() {
  return escribir(claveActiva, datos);
}

async function listarProyectos() {
  const bd = await abrirBD();
  return new Promise((ok, error) => {
    const encontrados = [];
    const pedido = bd.transaction('proyecto').objectStore('proyecto').openCursor();
    pedido.onsuccess = () => {
      const cursor = pedido.result;
      if (!cursor) return ok(encontrados);
      if (cursor.key !== 'activo') encontrados.push({ clave: cursor.key, proyecto: cursor.value.proyecto || {} });
      cursor.continue();
    };
    pedido.onerror = () => error(pedido.error);
  });
}

// ---------- Varios proyectos ----------
function proyectoEnBlanco() {
  const nuevo = {
    proyecto: {
      nombre: 'Nuevo proyecto', numeroLista: datos.proyecto.numeroLista || '',
      estudiante: datos.proyecto.estudiante || '', urlSistema: '', urlRepositorio: ''
    }
  };
  for (const c of COLECCIONES) nuevo[c] = [];
  return nuevo;
}

async function abrirProyecto(clave, contenido) {
  datos = contenido;
  claveActiva = clave;
  abiertas.clear();
  await escribir('activo', clave);
}

// Muestra la espera y bloquea los botones para no cambiar dos veces a la vez.
function empezarCambio(mensaje) {
  avisar(mensaje, 'espera');
  document.querySelectorAll('main button, #proyectos').forEach(b => { b.disabled = true; });
}

function terminarCambio() {
  document.getElementById('proyectos').disabled = false;
  dibujar();
  window.scrollTo(0, 0);
}

async function nuevoProyecto() {
  empezarCambio('Creando el proyecto…');
  try {
    await guardar(); // el proyecto abierto queda guardado antes de cambiar
    await abrirProyecto('p-' + Date.now(), proyectoEnBlanco());
    await guardar();
    terminarCambio();
    avisar('Proyecto nuevo creado. Completa sus datos y guarda.', 'ok');
  } catch (e) {
    terminarCambio();
    avisar('No se pudo crear el proyecto en el navegador.');
  }
}

async function cambiarProyecto(clave) {
  empezarCambio('Abriendo el proyecto…');
  try {
    await guardar();
    await abrirProyecto(clave, validar(await leerGuardado(clave)));
    terminarCambio();
    avisar(`Abriste el proyecto "${datos.proyecto.nombre}".`, 'ok');
  } catch (e) {
    terminarCambio();
    avisar('No se pudo abrir el proyecto: ' + e.message);
  }
}

async function eliminarProyecto(clave, nombre) {
  if (!confirm(`¿Eliminar el proyecto "${nombre}" de este navegador? No se puede deshacer.`)) return;
  try {
    await quitar(clave);
    dibujar();
    avisar('Proyecto eliminado.', 'ok');
  } catch (e) {
    avisar('No se pudo eliminar el proyecto.');
  }
}

// Tarjeta de cada proyecto guardado.
async function llenarProyectos(contenedor) {
  const guardados = await listarProyectos().catch(() => []);
  const otros = guardados.filter(g => g.clave !== claveActiva);
  const todos = [...otros, { clave: claveActiva, proyecto: datos.proyecto }]
    .sort((a, b) => (a.clave === PRINCIPAL ? -1 : b.clave === PRINCIPAL ? 1 : a.clave.localeCompare(b.clave)));
  contenedor.replaceChildren();
  for (const { clave, proyecto } of todos) {
    const fila = crear('li', null, clave === claveActiva ? { class: 'abierto' } : {});
    const texto = crear('div');
    texto.append(crear('strong', proyecto.nombre || 'Sin nombre'),
      crear('small', `Número de lista: ${proyecto.numeroLista || '—'}. Estudiante: ${proyecto.estudiante || '—'}.`));
    const botones = crear('div', null, { class: 'opciones' });
    if (clave === claveActiva) botones.append(crear('span', 'Abierto', { class: 'estado ok' }));
    else {
      const abrir = crear('button', 'Abrir', { type: 'button' });
      abrir.onclick = () => cambiarProyecto(clave);
      botones.append(abrir);
      // El proyecto del repositorio no se puede eliminar desde aquí.
      if (clave !== PRINCIPAL) {
        const borrar = crear('button', 'Eliminar', { type: 'button', class: 'peligro' });
        borrar.onclick = () => eliminarProyecto(clave, proyecto.nombre);
        botones.append(borrar);
      }
    }
    fila.append(texto, botones);
    contenedor.append(fila);
  }
}

function validar(obj) {
  const esObjeto = x => x !== null && typeof x === 'object' && !Array.isArray(x);
  if (!esObjeto(obj) || !esObjeto(obj.proyecto)) throw new Error('falta la sección "proyecto"');
  for (const c of COLECCIONES) {
    if (!Array.isArray(obj[c]) || !obj[c].every(esObjeto)) throw new Error(`la sección "${c}" no es una lista válida`);
  }
  for (const r of [...obj.bitacora, ...obj.pruebas]) {
    if (r.evidencias !== undefined && !(Array.isArray(r.evidencias) && r.evidencias.every(esObjeto))) {
      throw new Error('las evidencias no son una lista válida');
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

// Aviso flotante. tipo: 'ok' (se cierra solo), 'error' (queda hasta cerrarlo) o 'espera'.
let relojAviso;
function avisar(mensaje, tipo = 'error') {
  const caja = document.getElementById('aviso');
  clearTimeout(relojAviso);
  caja.replaceChildren();
  if (!mensaje) return;
  const tarjeta = crear('div', null, { class: 'toast ' + tipo });
  tarjeta.append(crear('span', { ok: '✓', error: '!', espera: '' }[tipo], { class: 'icono', 'aria-hidden': 'true' }),
    crear('span', mensaje, { class: 'mensaje' }));
  if (tipo !== 'espera') {
    const cerrar = crear('button', '×', { type: 'button', class: 'cerrar', 'aria-label': 'Cerrar aviso' });
    cerrar.onclick = () => avisar('');
    tarjeta.append(cerrar);
  }
  caja.append(tarjeta);
  if (tipo === 'ok') relojAviso = setTimeout(() => avisar(''), 5000);
}

// Color de cada estado.
const TONOS = {
  'Completada': 'ok', 'Aprobada': 'ok', 'Implementado': 'ok', 'Corregido': 'ok',
  'En curso': 'curso', 'Abierto': 'curso', 'Impacto Medio': 'curso',
  'Fallida': 'mal', 'Impacto Alto': 'mal',
  'Heredado del proveedor': 'info'
};

function etiquetaEstado(texto) {
  return crear('span', texto, { class: 'estado ' + (TONOS[texto] || '') });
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
  else if (vistaActual === 'validacion') dibujarValidacion(main);
  else if (vistaActual === 'cierre') dibujarCierre(main);
  else if (vistaActual === 'documento') dibujarDocumento(main);
  else dibujarModulo(main, vistaActual);
}

function dibujarPanel(main) {
  const total = datos.tareas.length;
  const cuenta = (lista, estado) => lista.filter(x => x.estado === estado).length;
  const hechas = cuenta(datos.tareas, 'Completada');
  const avance = total ? Math.round(100 * hechas / total) : 0;

  const anillo = crear('div', null, { class: 'anillo' });
  anillo.style.setProperty('--p', avance);
  const centro = crear('div');
  centro.append(crear('strong', avance + ' %'), crear('span', 'Avance'));
  anillo.append(centro);

  const texto = crear('div', null, { class: 'resumen' });
  const estados = crear('ul');
  for (const e of ESTADOS) estados.append(crear('li', `Tareas: ${e} ${cuenta(datos.tareas, e)}`));
  texto.append(crear('h3', `${hechas} de ${total} tareas completadas`), estados);
  const actual = datos.tareas.find(t => t.estado === 'En curso');
  if (actual) texto.append(crear('p', `Ahora: ${actual.id}, ${actual.nombre}`));
  const principal = crear('section', null, { class: 'avance' });
  principal.append(anillo, texto);

  const fallidas = cuenta(datos.pruebas, 'Fallida');
  const grilla = crear('div', null, { class: 'tarjetas' });
  for (const [nombre, valor, tono] of [
    ['Controles implementados', cuenta(datos.controles, 'Implementado'), 'ok'],
    ['Pruebas aprobadas', cuenta(datos.pruebas, 'Aprobada'), 'ok'],
    ['Pruebas fallidas', fallidas, fallidas ? 'mal' : 'ok'],
    ['Riesgos residuales', datos.riesgos.length, 'curso']
  ]) {
    const t = crear('div', nombre, { class: 'tarjeta ' + tono });
    t.append(crear('strong', valor));
    grilla.append(t);
  }

  const hitos = crear('ul', null, { class: 'hitos' });
  for (const hito of datos.hitos) {
    const tareas = datos.tareas.filter(t => t.hito === hito.id);
    const listas = cuenta(tareas, 'Completada');
    const fila = crear('li');
    const nombre = crear('div');
    nombre.append(crear('span', hito.id, { class: 'codigo-id' }), hito.nombre, crear('small', 'Fecha: ' + hito.fecha));
    fila.append(nombre,
      crear('progress', null, { max: tareas.length || 1, value: listas, 'aria-label': 'Avance de ' + hito.id }),
      crear('span', `${listas} de ${tareas.length}`, { class: 'cuenta' }));
    hitos.append(fila);
  }
  main.append(crear('h2', 'Resumen'), principal, grilla, crear('h2', 'Hitos'), hitos);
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
      if (campo.ancho) etiqueta.className = 'ancho';
    }
    control.name = campo.id;
    control.required = Boolean(campo.requerido);
    if (campo.tipo === 'file') control.accept = 'image/png,image/jpeg';
    else control.value = valores[campo.id] || '';
    etiqueta.append(control);
    form.append(etiqueta);
  }
  const botones = crear('div', null, { class: 'botones' });
  botones.append(crear('button', 'Guardar', { type: 'submit', class: 'principal' }));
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
  avisar('Guardando…', 'espera');
  // Evita guardar dos veces mientras se escribe en el navegador.
  document.querySelectorAll('form button[type="submit"]').forEach(b => {
    b.disabled = true;
    b.textContent = 'Guardando…';
  });
  const altura = window.scrollY;
  let correcto = true;
  try {
    await guardar();
  } catch (e) {
    correcto = false;
  }
  dibujar();
  window.scrollTo(0, altura);
  if (correcto) avisar(mensaje, 'ok');
  else avisar('No se pudo guardar en el navegador. Exporta el JSON para no perder los cambios.');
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

// Devuelve quién está citando un ID, para no dejar referencias rotas.
function usos(nombre, id) {
  const cita = texto => lista(texto).includes(id);
  const enEvidencias = r => (r.evidencias || []).some(e => cita(e.referencia));
  const buscar = (coleccion, condicion, texto) => {
    const registro = coleccion.find(condicion);
    return registro ? texto + ' ' + registro.id : '';
  };
  if (nombre === 'tareas' || nombre === 'controles') {
    const registro = buscar(datos.bitacora, r => cita(r.referencia) || enEvidencias(r), 'la bitácora, registro')
      || buscar(datos.pruebas, enEvidencias, 'una captura de la prueba');
    if (registro) return registro;
  }
  if (nombre === 'controles') {
    return buscar(datos.pruebas, p => cita(p.control), 'la prueba')
      || buscar(datos.hallazgos, h => cita(h.control), 'el hallazgo')
      || buscar(datos.riesgos, r => cita(r.control), 'el riesgo')
      || (PILARES.some(([p]) => cita((datos.cia || {})[p + 'Controles'])) ? 'el análisis CIA' : '');
  }
  if (nombre === 'requerimientos') {
    return buscar(datos.controles, c => cita(c.requerimiento), 'el control')
      || buscar(datos.hallazgos, h => cita(h.requerimiento), 'el hallazgo')
      || buscar(datos.riesgos, r => cita(r.requerimiento), 'el riesgo');
  }
  if (nombre === 'pruebas') return buscar(datos.hallazgos, h => h.prueba === id, 'el hallazgo');
  if (nombre === 'hitos') return buscar(datos.tareas, t => t.hito === id, 'la tarea');
  if (nombre === 'tareas') return buscar(datos.tareas, t => dependencias(t).includes(id), 'la tarea');
  return '';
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
      const celda = crear('td', valor || '—', c.tipo === 'date' ? { class: 'fecha' } : {});
      if (c.id === 'estado' && valor) celda.replaceChildren(etiquetaEstado(valor));
      if (c.id === 'id') celda.replaceChildren(crear('span', valor, { class: 'codigo-id' }));
      fila.append(celda);
    }
    const acciones = crear('td');
    const editar = crear('button', 'Editar', { type: 'button' });
    editar.onclick = () => abrirFormulario(registro);
    const borrar = crear('button', 'Eliminar', { type: 'button', class: 'peligro' });
    borrar.onclick = () => {
      const enUso = usos(nombre, registro.id);
      if (enUso) return avisar(`No se puede eliminar ${registro.id}: lo usa ${enUso}.`);
      if (!confirm(`¿Eliminar ${registro.id}?`)) return;
      datos[nombre] = datos[nombre].filter(x => x !== registro);
      guardarYAvisar('Registro eliminado.');
    };
    const grupo = crear('div', null, { class: 'botones-fila' });
    grupo.append(editar, borrar);
    acciones.append(grupo);
    fila.append(acciones);
    tabla.append(fila);
  }

  const agregar = crear('button', 'Agregar', { type: 'button', class: 'principal' });
  agregar.onclick = () => abrirFormulario(null);
  const contenedor = crear('div', null, { class: 'tabla' });
  contenedor.append(tabla);
  main.append(encabezadoSeccion(titulo, agregar), contenedor);
}

function encabezadoSeccion(titulo, boton) {
  const cabecera = crear('div', null, { class: 'encabezado' });
  cabecera.append(crear('h2', titulo), boton);
  return cabecera;
}

function dibujarProyecto(main) {
  const nuevo = crear('button', 'Nuevo proyecto', { type: 'button', class: 'principal' });
  nuevo.onclick = nuevoProyecto;
  const proyectos = crear('ul', null, { class: 'proyectos' });
  llenarProyectos(proyectos);
  main.append(encabezadoSeccion('Mis proyectos', nuevo), proyectos,
    crear('h2', 'Datos del proyecto abierto'),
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
    const borrar = crear('button', 'Eliminar', { type: 'button', class: 'peligro' });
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

  const agregar = crear('button', 'Agregar alternativa', { type: 'button', class: 'principal' });
  agregar.onclick = () => abrirFormulario(null);
  const contenedor = crear('div', null, { class: 'tabla' });
  contenedor.append(tabla);

  const camposSeleccion = [
    { id: 'proveedor', texto: 'Proveedor seleccionado', opciones: () => datos.alternativas.map(a => a.proveedor), requerido: true },
    { id: 'justificacion', texto: 'Justificación frente a los RF/RNF', tipo: 'textarea', requerido: true },
    { id: 'gobiernoTI', texto: 'Relación con Gobierno TI', tipo: 'textarea', requerido: true }
  ];
  main.append(encabezadoSeccion('Análisis cloud y multicloud', agregar), contenedor,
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
  main.querySelector('form.emergente')?.remove();
  form.className = 'emergente';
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

function formularioEvidencia(registro, original, referencia) {
  return crearFormulario(CAMPOS_EVIDENCIA, original || { referencia }, async nuevo => {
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

function botonAdjuntar(main, ficha, registro, referencia) {
  const adjuntar = crear('button', 'Adjuntar captura', { type: 'button' });
  adjuntar.onclick = () => abrirEn(main, ficha, formularioEvidencia(registro, null, referencia));
  return adjuntar;
}

function crearGaleria(main, ficha, registro, referencia) {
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
    editar.onclick = () => abrirEn(main, ficha, formularioEvidencia(registro, evidencia, referencia));
    const quitar = crear('button', 'Eliminar', { type: 'button', class: 'peligro' });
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
  return galeria;
}

function dibujarBitacora(main) {
  const agregar = crear('button', 'Agregar registro', { type: 'button', class: 'principal' });
  agregar.onclick = () => abrirEn(main, aviso, formularioRegistro(null));
  const megas = new Blob([JSON.stringify(datos, null, 2)]).size / 1048576;
  const aviso = crear('p', 'Este archivo se publica en GitHub: no subas capturas con claves, contraseñas, ' +
    'tokens, secretos MFA, códigos QR ni códigos de emergencia. Revisa cada imagen antes de adjuntarla.', { class: 'cuidado' });
  const espacio = crear('p', `Tamaño del proyecto: ${megas.toFixed(1)} MB de ${MAXIMO_MB} MB.` +
    (megas > MAXIMO_MB * 0.8 ? ' ¡Queda poco espacio!' : ''));
  main.append(encabezadoSeccion('Bitácora de implementación', agregar), espacio, aviso);

  const ordenados = [...datos.bitacora].sort((a, b) =>
    String(a.fecha).localeCompare(String(b.fecha)) || String(a.id).localeCompare(String(b.id)));
  if (!ordenados.length) main.append(crear('p', 'Todavía no hay registros.'));

  for (const registro of ordenados) {
    const ficha = crear('article', null, { class: 'ficha' });
    const titulo = crear('h3');
    titulo.append(crear('span', registro.id, { class: 'codigo-id' }), registro.configuracion);
    ficha.append(titulo,
      crear('p', `${registro.fecha}, ${registro.categoria}. Responsable: ${registro.responsable || datos.proyecto.estudiante}.` +
        ` Relacionado: ${registro.referencia}.`, { class: 'detalle' }),
      crear('pre', registro.comando),
      crear('p', registro.justificacion, { class: 'texto' }));

    const referencia = lista(registro.referencia)[0];
    const galeria = crearGaleria(main, ficha, registro, referencia);
    const adjuntar = botonAdjuntar(main, ficha, registro, referencia);
    const editar = crear('button', 'Editar registro', { type: 'button' });
    editar.onclick = () => abrirEn(main, ficha, formularioRegistro(registro));
    const borrar = crear('button', 'Eliminar registro', { type: 'button', class: 'peligro' });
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

// ---------- Validación y cierre ----------
function noExisten(texto, coleccion) {
  return lista(texto).filter(x => !datos[coleccion].some(r => r.id === x));
}

function revisarFicha(nombre, nuevo, original) {
  if (datos[nombre].some(r => r !== original && r.id === nuevo.id)) return `El ID ${nuevo.id} ya existe.`;
  const enUso = original && original.id !== nuevo.id && usos(nombre, original.id);
  if (enUso) return `No se puede cambiar el ID: lo usa ${enUso}.`;
  const controles = noExisten(nuevo.control, 'controles');
  if (controles.length) return `Control no existe: ${controles.join(', ')}.`;
  const requerimientos = noExisten(nuevo.requerimiento, 'requerimientos');
  if (requerimientos.length) return `Requerimiento no existe: ${requerimientos.join(', ')}.`;
  if (nombre === 'pruebas' && nuevo.estado !== 'Pendiente' && !(nuevo.obtenido && nuevo.fecha)) {
    return 'Para marcarla como ejecutada escribe el resultado obtenido y la fecha.';
  }
  return '';
}

// Tarjetas con formulario para pruebas, hallazgos y riesgos.
function dibujarFichas(main, { nombre, titulo, campos, prefijo, encabezado, conCapturas }) {
  const seccion = crear('section');
  main.append(seccion);
  const siguiente = () => {
    const numeros = datos[nombre].map(r => Number(String(r.id).replace(/\D/g, '')) || 0);
    return prefijo + (Math.max(0, ...numeros) + 1);
  };
  const formulario = original => crearFormulario(campos, original || { id: siguiente() }, nuevo => {
    const error = revisarFicha(nombre, nuevo, original);
    if (error) return avisar(error);
    if (original) Object.assign(original, nuevo);
    else datos[nombre].push(conCapturas ? { ...nuevo, evidencias: [] } : nuevo);
    guardarYAvisar('Cambios guardados.');
  });
  const agregar = crear('button', 'Agregar', { type: 'button', class: 'principal' });
  const cabecera = encabezadoSeccion(titulo, agregar);
  agregar.onclick = () => abrirEn(main, cabecera, formulario(null));
  seccion.append(cabecera);
  if (!datos[nombre].length) seccion.append(crear('p', 'Todavía no hay registros.'));

  const ordenados = [...datos[nombre]].sort((a, b) =>
    String(a.id).localeCompare(String(b.id), 'es', { numeric: true }));
  for (const registro of ordenados) {
    const ficha = crear(conCapturas ? 'details' : 'article', null, { class: 'ficha' });
    if (conCapturas) {
      ficha.open = abiertas.has(registro.id);
      ficha.ontoggle = () => ficha.open ? abiertas.add(registro.id) : abiertas.delete(registro.id);
    }
    const [estado, texto] = encabezado(registro);
    const cabeza = crear(conCapturas ? 'summary' : 'h3');
    cabeza.append(crear('span', registro.id, { class: 'codigo-id' }), etiquetaEstado(estado), texto);
    ficha.append(cabeza);
    for (const c of campos) {
      if (c.id === 'id' || !registro[c.id] || (conCapturas && (c.id === 'objetivo' || c.id === 'estado'))) continue;
      const etiqueta = c.corto || c.texto;
      if (c.codigo) ficha.append(crear('pre', registro[c.id]));
      else {
        const parrafo = crear('p', null, { class: 'texto' });
        parrafo.append(crear('strong', etiqueta + ': '), registro[c.id]);
        ficha.append(parrafo);
      }
    }
    const botones = crear('div', null, { class: 'acciones' });
    if (conCapturas) {
      const referencia = lista(registro.control)[0];
      if (registro.estado !== 'Pendiente' && !(registro.evidencias || []).length) {
        ficha.append(crear('p', 'Falta adjuntar la captura de esta prueba.', { class: 'cuidado' }));
      }
      ficha.append(crearGaleria(main, ficha, registro, referencia));
      botones.append(botonAdjuntar(main, ficha, registro, referencia));
    }
    const editar = crear('button', 'Editar', { type: 'button' });
    editar.onclick = () => abrirEn(main, ficha, formulario(registro));
    const borrar = crear('button', 'Eliminar', { type: 'button', class: 'peligro' });
    borrar.onclick = () => {
      const quien = usos(nombre, registro.id);
      if (quien) return avisar(`No se puede eliminar ${registro.id}: lo usa ${quien}.`);
      if (!confirm(`¿Eliminar ${registro.id}?`)) return;
      datos[nombre] = datos[nombre].filter(r => r !== registro);
      guardarYAvisar('Registro eliminado.');
    };
    botones.append(editar, borrar);
    ficha.append(botones);
    seccion.append(ficha);
  }
}

// Cruza cada control con las pruebas que lo verifican.
function dibujarVerificacion(main) {
  const tabla = crear('table');
  const cabecera = crear('tr');
  for (const t of ['Control', 'Nombre', 'Estado del control', 'Pruebas y resultado']) cabecera.append(crear('th', t));
  tabla.append(cabecera);
  let sinPrueba = 0;
  for (const control of datos.controles) {
    const pruebas = datos.pruebas.filter(p => lista(p.control).includes(control.id));
    const heredado = control.estado === 'Heredado del proveedor';
    if (!pruebas.length && !heredado) sinPrueba++;
    const fila = crear('tr');
    for (const valor of [control.id, control.nombre, control.estado,
      pruebas.map(p => `${p.id}: ${p.estado}`).join(' · ') || (heredado ? 'Lo verifica el proveedor' : 'Sin prueba')]) {
      fila.append(crear('td', valor));
    }
    fila.children[2].replaceChildren(etiquetaEstado(control.estado));
    tabla.append(fila);
  }
  const contenedor = crear('div', null, { class: 'tabla' });
  contenedor.append(tabla);
  main.append(crear('h2', 'Verificación de controles'),
    crear('p', `Controles sin prueba asociada: ${sinPrueba}.`), contenedor);
}

function dibujarValidacion(main) {
  dibujarFichas(main, {
    nombre: 'pruebas', titulo: 'Pruebas', campos: CAMPOS_PRUEBA, prefijo: 'P', conCapturas: true,
    encabezado: p => [p.estado, p.objetivo]
  });
  dibujarFichas(main, {
    nombre: 'hallazgos', titulo: 'Hallazgos y contraste con NIST', campos: CAMPOS_HALLAZGO, prefijo: 'HZ',
    encabezado: h => [h.estado, h.clasificacion]
  });
  dibujarVerificacion(main);
}

function dibujarCierre(main) {
  main.append(crear('h2', 'Análisis CIA'),
    crearFormulario(CAMPOS_CIA, datos.cia || {}, nuevo => {
      const malos = PILARES.flatMap(([p]) => noExisten(nuevo[p + 'Controles'], 'controles'));
      if (malos.length) return avisar(`Control no existe: ${malos.join(', ')}.`);
      datos.cia = nuevo;
      guardarYAvisar('Análisis CIA guardado.');
    }));
  dibujarFichas(main, {
    nombre: 'riesgos', titulo: 'Riesgos residuales y acciones de mejora', campos: CAMPOS_RIESGO, prefijo: 'R',
    encabezado: r => ['Impacto ' + r.nivel, '']
  });
  main.append(crear('h2', 'Coherencia con Gobierno TI'),
    crearFormulario(CAMPOS_GOBIERNO, datos.gobierno || {}, nuevo => {
      datos.gobierno = nuevo;
      guardarYAvisar('Gobierno TI guardado.');
    }));
}

// ---------- Exportar / importar ----------
function exportar() {
  const blob = new Blob([JSON.stringify(datos, null, 2)], { type: 'application/json' });
  // El proyecto del repositorio se llama proyecto-NN.json; los demás usan su nombre.
  const sufijo = claveActiva === PRINCIPAL ? datos.proyecto.numeroLista
    : String(datos.proyecto.nombre).normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const enlace = crear('a', null, { href: URL.createObjectURL(blob), download: `proyecto-${sufijo || 'nuevo'}.json` });
  enlace.click();
  setTimeout(() => URL.revokeObjectURL(enlace.href), 1000);
}

async function importar(evento) {
  const archivo = evento.target.files[0];
  if (!archivo) return;
  try {
    const nuevo = validar(JSON.parse(await archivo.text()));
    if (confirm(`Se reemplazarán los datos del proyecto "${datos.proyecto.nombre}". ¿Continuar?`)) {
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
    claveActiva = (await leerGuardado('activo').catch(() => undefined)) || PRINCIPAL;
    datos = await leerGuardado().catch(() => undefined);
    if (!datos) {
      claveActiva = PRINCIPAL;
      datos = await leerGuardado().catch(() => undefined);
    }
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
    b.onclick = () => { vistaActual = b.dataset.vista; avisar(''); dibujar(); window.scrollTo(0, 0); };
  });
  document.getElementById('exportar').onclick = exportar;
  document.getElementById('proyectos').onclick = () => {
    vistaActual = 'proyecto';
    avisar('');
    dibujar();
    window.scrollTo(0, 0);
  };
  document.getElementById('importar').onchange = importar;
  dibujar();
}

iniciar();
