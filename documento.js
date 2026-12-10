'use strict';

// Arma el documento técnico únicamente con los datos registrados en el sistema.
// El PDF lo genera el navegador desde esta vista (botón "Generar PDF").

const SECCIONES_DOCUMENTO = ['Planificación', 'Problemática y requerimientos', 'Análisis cloud y multicloud',
  'Controles NIST SP 800-53 Rev. 5', 'Implementación', 'Validación', 'Evaluación final'];

const CATEGORIAS_IMPLEMENTACION = CATEGORIAS.filter(c => c !== 'Análisis y planificación');

function fechaCorta(iso) {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return partes ? `${partes[3]}-${partes[2]}-${partes[1]}` : iso || '';
}

// Solo se crean enlaces para direcciones web.
function enlaceWeb(url) {
  return /^https?:\/\//.test(url || '') ? crear('a', url, { href: url }) : url || '—';
}

function tabla(titulos, filas, clase) {
  if (!filas.length) return crear('p', 'Sin registros.');
  const elemento = crear('table', null, clase ? { class: clase } : {});
  const cabecera = crear('thead');
  const filaTitulos = crear('tr');
  titulos.forEach(t => filaTitulos.append(crear('th', t)));
  cabecera.append(filaTitulos);
  const cuerpo = crear('tbody');
  for (const celdas of filas) {
    const fila = crear('tr');
    for (const [i, valor] of celdas.entries()) {
      const celda = crear('td', null, i === 0 && titulos[0] === 'ID' ? { class: 'codigo' } : {});
      celda.append(valor instanceof Node ? valor : String(valor || '—'));
      fila.append(celda);
    }
    cuerpo.append(fila);
  }
  elemento.append(cabecera, cuerpo);
  return elemento;
}

function viñetas(elementos) {
  if (!elementos || !elementos.length) return crear('p', 'Sin registros.');
  const ul = crear('ul');
  elementos.forEach(x => ul.append(crear('li', x)));
  return ul;
}

function dato(etiqueta, valor) {
  const parrafo = crear('p', null, { class: 'texto' });
  parrafo.append(crear('strong', etiqueta + ': '), valor instanceof Node ? valor : String(valor || '—'));
  return parrafo;
}

function figuras(destino, registro, contador) {
  for (const evidencia of registro.evidencias || []) {
    const figura = crear('figure');
    if (esImagen(evidencia.imagen)) figura.append(crear('img', null, { src: evidencia.imagen, alt: evidencia.titulo }));
    const pie = crear('figcaption');
    pie.append(crear('strong', `Evidencia ${++contador.n}: ${evidencia.titulo}`),
      crear('p', evidencia.descripcion), crear('small', 'Referencia: ' + evidencia.referencia));
    figura.append(pie);
    destino.append(figura);
  }
}

function registrosBitacora(destino, categoria, contador) {
  const registros = datos.bitacora.filter(r => r.categoria === categoria)
    .sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
  if (!registros.length) destino.append(crear('p', 'Sin registros.'));
  for (const r of registros) {
    destino.append(crear('h4', `${r.id} · ${fechaCorta(r.fecha)} · ${r.configuracion}`),
      dato('Responsable', r.responsable || datos.proyecto.estudiante), dato('Tarea o control', r.referencia),
      crear('pre', r.comando), dato('Justificación', r.justificacion));
    figuras(destino, r, contador);
  }
}

function cronograma() {
  const tareas = datos.tareas.filter(t => t.inicio && t.termino);
  if (!tareas.length) return crear('p', 'Sin registros.');
  const dia = iso => Date.parse(iso + 'T00:00:00Z') / 86400000;
  const desde = Math.min(...tareas.map(t => dia(t.inicio)));
  const total = Math.max(...tareas.map(t => dia(t.termino))) - desde + 1;
  const etiqueta = n => fechaCorta(new Date(n * 86400000).toISOString().slice(0, 10)).slice(0, 5);

  const grafico = crear('div', null, { class: 'cronograma' });
  const escala = crear('div', null, { class: 'fila' });
  const dias = crear('div', null, { class: 'pista escala' });
  const salto = Math.ceil(total / 12);
  for (let i = 0; i < total; i += salto) {
    const marca = crear('span', etiqueta(desde + i));
    marca.style.left = (100 * i / total) + '%';
    dias.append(marca);
  }
  escala.append(crear('span', 'Tarea'), dias);
  grafico.append(escala);
  for (const t of tareas) {
    const fila = crear('div', null, { class: 'fila' });
    const pista = crear('div', null, { class: 'pista' });
    const barra = crear('div', null, { class: 'barra ' + (t.estado === 'Completada' ? 'hecha' : t.estado === 'En curso' ? 'curso' : '') });
    barra.style.left = (100 * (dia(t.inicio) - desde) / total) + '%';
    barra.style.width = (100 * (dia(t.termino) - dia(t.inicio) + 1) / total) + '%';
    pista.append(barra);
    fila.append(crear('span', `${t.id} (${t.estado})`), pista);
    grafico.append(fila);
  }
  return grafico;
}

function armarDocumento() {
  const p = datos.proyecto;
  const contador = { n: 0 };
  const hoja = crear('div', null, { class: 'documento' });

  // 0. Portada
  const portada = crear('div', null, { class: 'portada' });
  portada.append(crear('h1', p.nombre), dato('Estudiante', p.estudiante), dato('Número de lista', p.numeroLista),
    dato('Fecha de generación', fechaCorta(hoy())), dato('URL del sistema', enlaceWeb(p.urlSistema)),
    dato('URL del repositorio', enlaceWeb(p.urlRepositorio)));
  const indice = crear('ol');
  SECCIONES_DOCUMENTO.forEach(t => indice.append(crear('li', t)));
  portada.append(crear('h3', 'Índice'), indice);
  hoja.append(portada);

  const secciones = SECCIONES_DOCUMENTO.map((titulo, i) => {
    const s = crear('section');
    s.append(crear('h2', `${i + 1}. ${titulo}`));
    hoja.append(s);
    return s;
  });
  const [plan, problema, cloud, nist, implementacion, validacion, cierre] = secciones;

  // 1. Planificación
  const hechas = datos.tareas.filter(t => t.estado === 'Completada').length;
  plan.append(dato('Avance del proyecto', `${datos.tareas.length ? Math.round(100 * hechas / datos.tareas.length) : 0} % (${hechas} de ${datos.tareas.length} tareas)`),
    crear('h3', 'Hitos'),
    tabla(['ID', 'Hito', 'Fecha', 'Tareas completadas'], datos.hitos.map(h => {
      const suyas = datos.tareas.filter(t => t.hito === h.id);
      return [h.id, h.nombre, fechaCorta(h.fecha), `${suyas.filter(t => t.estado === 'Completada').length} de ${suyas.length}`];
    })));
  for (const rol of ROLES) {
    plan.append(crear('h3', 'Tareas del rol ' + rol.toLowerCase()),
      tabla(['ID', 'Tarea', 'Hito', 'Responsable', 'Inicio', 'Término', 'Depende de', 'Estado'],
        datos.tareas.filter(t => t.rol === rol).map(t => [t.id, t.nombre, t.hito, t.responsable || p.estudiante,
          fechaCorta(t.inicio), fechaCorta(t.termino), t.dependencia, t.estado]), 'chica'));
  }
  plan.append(crear('h3', 'Cronograma'), cronograma());

  // 2. Problemática y requerimientos
  const prob = datos.problematica || {};
  problema.append(crear('h3', 'Contexto'), crear('p', prob.contexto || 'Sin registros.', { class: 'texto' }));
  for (const [titulo, campo] of [['Actores', 'actores'], ['Procesos afectados', 'procesosAfectados'],
    ['Necesidades críticas', 'necesidadesCriticas'], ['Características clave', 'caracteristicasClave']]) {
    problema.append(crear('h3', titulo), viñetas(prob[campo]));
  }
  problema.append(crear('h3', 'Requerimientos funcionales y no funcionales'),
    tabla(['ID', 'Tipo', 'Descripción', 'Controles que lo cubren'], datos.requerimientos.map(q => [q.id, q.tipo, q.descripcion,
      datos.controles.filter(c => lista(c.requerimiento).includes(q.id)).map(c => c.id).join(', ')])),
    crear('h3', 'Dependencias'), viñetas(prob.dependencias), crear('h3', 'Limitaciones'), viñetas(prob.limitaciones));

  // 3. Cloud
  const seleccion = datos.seleccion || {};
  cloud.append(crear('h3', 'Tabla comparativa'),
    tabla(['Criterio', ...datos.alternativas.map(a => a.proveedor)],
      CAMPOS_ALTERNATIVA.filter(c => c.id !== 'proveedor').map(c => [crear('strong', c.texto),
        ...datos.alternativas.map(a => c.id === 'fuente' ? enlaceWeb(a[c.id]) : a[c.id])]), 'chica'),
    crear('h3', 'Selección'), dato('Proveedor seleccionado', seleccion.proveedor),
    dato('Justificación frente a los RF/RNF', seleccion.justificacion),
    dato('Relación con Gobierno TI', seleccion.gobiernoTI),
    crear('h3', 'Evidencias del análisis'));
  registrosBitacora(cloud, 'Análisis y planificación', contador);

  // 4. NIST
  nist.append(crear('h3', 'Componentes con control de acceso'),
    tabla(['ID', 'Componente', 'Tipo', 'Control de acceso', 'Rol protector'],
      (datos.componentes || []).map(c => [c.id, c.nombre, c.tipo, c.acceso, c.rolProtector]), 'chica'),
    crear('h3', 'Controles seleccionados y justificación'),
    tabla(['Control', 'Riesgo mitigado', 'Punto de aplicación', 'Requerimiento', 'Impacto', 'Estado'],
      datos.controles.map(c => [`${c.id} ${c.nombre}`, c.riesgo, c.punto, c.requerimiento, c.impacto, c.estado]), 'chica'),
    crear('h3', 'Integración por capas'),
    tabla(['Capa', 'Rol técnico', 'Controles'], CAPAS.map(capa => [capa, (datos.capas || {})[capa],
      datos.controles.filter(c => c.capa === capa).map(c => c.id).join(', ')])));

  // 5. Implementación
  for (const categoria of CATEGORIAS_IMPLEMENTACION) {
    implementacion.append(crear('h3', categoria));
    registrosBitacora(implementacion, categoria, contador);
  }

  // 6. Validación
  const cuenta = estado => datos.pruebas.filter(x => x.estado === estado).length;
  validacion.append(dato('Resumen', ESTADOS_PRUEBA.map(e => `${e}: ${cuenta(e)}`).join(' · ')), crear('h3', 'Pruebas'));
  const pruebas = [...datos.pruebas].sort((a, b) => String(a.id).localeCompare(String(b.id), 'es', { numeric: true }));
  if (!pruebas.length) validacion.append(crear('p', 'Sin registros.'));
  for (const x of pruebas) {
    validacion.append(crear('h4', `${x.id} · ${x.objetivo}`), dato('Estado', x.estado), dato('Control NIST', x.control),
      crear('pre', x.comando), dato('Resultado esperado', x.esperado), dato('Resultado obtenido', x.obtenido),
      dato('Interpretación', x.interpretacion), dato('Fecha de ejecución', fechaCorta(x.fecha)));
    figuras(validacion, x, contador);
  }
  validacion.append(crear('h3', 'Verificación de controles'),
    tabla(['Control', 'Nombre', 'Estado del control', 'Pruebas y resultado'], datos.controles.map(c => {
      const suyas = pruebas.filter(x => lista(x.control).includes(c.id));
      return [c.id, c.nombre, c.estado, suyas.map(x => `${x.id}: ${x.estado}`).join(' · ')
        || (c.estado === 'Heredado del proveedor' ? 'Lo verifica el proveedor' : 'Sin prueba')];
    }), 'chica'),
    crear('h3', 'Hallazgos y contraste con NIST'));
  if (!datos.hallazgos.length) validacion.append(crear('p', 'Sin registros.'));
  for (const h of datos.hallazgos) {
    const requisitos = lista(h.requerimiento).map(id => `${id}: ${datos.requerimientos.find(q => q.id === id)?.descripcion || ''}`);
    const controles = lista(h.control).map(id => `${id} ${datos.controles.find(c => c.id === id)?.nombre || ''}`);
    validacion.append(crear('h4', `${h.id} · ${h.clasificacion} · ${h.estado}`), dato('Prueba', h.prueba),
      dato('Descripción', h.descripcion), dato('Riesgo e impacto', h.impacto),
      dato('Requerimientos', requisitos.join('; ')), dato('Controles NIST', controles.join('; ')),
      dato('Corrección o mejora', h.correccion));
  }

  // 7. Evaluación final
  const cia = datos.cia || {};
  const gobierno = datos.gobierno || {};
  cierre.append(crear('h3', 'Análisis CIA'),
    tabla(['Dimensión', 'Análisis e impacto', 'Controles que la protegen'],
      PILARES.map(([id, nombre]) => [nombre, cia[id], cia[id + 'Controles']])),
    crear('h3', 'Riesgos residuales'),
    tabla(['ID', 'Riesgo', 'Nivel', 'Impacto en la continuidad', 'Requerimiento'],
      datos.riesgos.map(r => [r.id, r.descripcion, r.nivel, r.impacto, r.requerimiento])),
    crear('h3', 'Coherencia con Gobierno TI'),
    tabla(['Área', 'Coherencia'], AREAS_GOBIERNO.map(a => [a, gobierno[a]])),
    crear('h3', 'Acciones de mejora'),
    tabla(['Riesgo', 'Acción', 'Control NIST', 'Área de Gobierno TI', 'Evidencia del impacto'],
      datos.riesgos.map(r => [r.id, r.mejora, r.control, r.area, r.evidenciaImpacto])));
  return hoja;
}

async function generarPDF(boton) {
  // Se vuelve a armar para que use los datos y la fecha de este momento.
  const hoja = armarDocumento();
  document.querySelector('.documento').replaceWith(hoja);
  boton.disabled = true;
  await Promise.all([...hoja.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
  boton.disabled = false;
  const anterior = document.title;
  // El navegador propone este título como nombre del archivo.
  document.title = `Informe TI3062-${datos.proyecto.numeroLista} ${datos.proyecto.estudiante}`;
  addEventListener('afterprint', () => { document.title = anterior; }, { once: true });
  print();
}

function dibujarDocumento(main) {
  const boton = crear('button', 'Generar PDF', { type: 'button', id: 'generar' });
  boton.onclick = () => generarPDF(boton);
  const barra = crear('div', null, { class: 'no-imprimir' });
  barra.append(boton, crear('p', 'En la ventana de impresión elige "Guardar como PDF". Abajo ves la vista previa.'));
  main.append(barra, armarDocumento());
}
