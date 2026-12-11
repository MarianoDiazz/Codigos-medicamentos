(function () {
  'use strict';

  const { CODIGOS_PROPIOS, CODIGOS_EXTRA, MEDICAMENTOS } = window.DATA;
  const { buscar, normalizar, limpiarConsulta } = window.SEARCH;
  const CLAVE = 'medicamentosPropios';
  const CLAVE_IA = 'claveAcceso';
  const $ = (s) => document.querySelector(s);

  const consulta = $('#consulta');
  const resultados = $('#resultados');
  const aviso = $('#aviso');

  // Crea elementos usando siempre texto plano (nunca HTML)
  function el(tag, attrs = {}, ...hijos) {
    const nodo = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'onclick') nodo.addEventListener('click', v);
      else nodo.setAttribute(k, v);
    }
    nodo.append(...hijos.filter(Boolean));
    return nodo;
  }

  function leerPropios() {
    try {
      const lista = JSON.parse(localStorage.getItem(CLAVE));
      return Array.isArray(lista) ? lista : [];
    } catch {
      return [];
    }
  }

  function guardarPropios(lista) {
    try {
      localStorage.setItem(CLAVE, JSON.stringify(lista));
      return true;
    } catch {
      mostrarAviso('No se pudo guardar en este navegador');
      return false;
    }
  }

  const descripcion = (c, med) => CODIGOS_PROPIOS[c] || CODIGOS_EXTRA[c] || med?.descripciones?.[c] || '';

  let temporizador;
  function mostrarAviso(texto) {
    aviso.textContent = texto;
    aviso.hidden = false;
    clearTimeout(temporizador);
    temporizador = setTimeout(() => { aviso.hidden = true; }, 2000);
  }

  async function copiar(codigo) {
    try {
      await navigator.clipboard.writeText(codigo);
      mostrarAviso(`Código ${codigo} copiado`);
    } catch {
      mostrarAviso(`No se pudo copiar. El código es ${codigo}`);
    }
  }

  function botonCodigo(codigo, clase, med) {
    const fuera = !(codigo in CODIGOS_PROPIOS);
    return el('button', { type: 'button', class: `codigo ${clase}`, onclick: () => copiar(codigo) },
      el('strong', {}, codigo),
      el('span', {}, descripcion(codigo, med)),
      fuera ? el('em', {}, 'Fuera de tu lista') : null);
  }

  function tarjeta({ med, coincide }) {
    const [principal, ...otros] = med.codigos;
    const marca = coincide !== med.nombre ? ` (${coincide})` : '';
    return el('article', {},
      el('h2', {}, med.nombre + marca),
      med.uso ? el('p', { class: 'uso' }, med.uso) : null,
      el('h3', {}, 'Recomendado'),
      botonCodigo(principal, 'principal', med),
      otros.length ? el('h3', {}, 'Alternativas según el diagnóstico') : null,
      ...otros.map((c) => botonCodigo(c, 'alternativa', med)),
      med.nota ? el('p', { class: 'nota' }, med.nota) : null,
      med.fuentes?.length ? el('p', { class: 'fuentes' }, 'Fuentes: ',
        ...med.fuentes.flatMap((u, i) => [i ? ', ' : '', enlace(u, new URL(u).hostname)])) : null,
      med.propio ? el('button', { type: 'button', class: 'borrar', onclick: () => borrar(med.nombre) }, 'Quitar este medicamento') : null);
  }

  const enlace = (href, texto) => el('a', { href, target: '_blank', rel: 'noopener noreferrer' }, texto);

  function borrar(nombre) {
    if (!confirm(`¿Quitar "${nombre}"?`)) return;
    if (guardarPropios(leerPropios().filter((m) => m.nombre !== nombre))) render();
  }

  function render() {
    const texto = consulta.value.trim();
    resultados.replaceChildren();
    if (limpiarConsulta(texto).length < 2) return;

    const encontrados = buscar(texto, [...leerPropios(), ...MEDICAMENTOS]);
    const dudoso = encontrados.length && encontrados[0].puntaje < 60;
    const botonIA = el('button', { type: 'button', class: 'ia', onclick: () => buscarConIA(texto) },
      `Buscar "${texto}" con IA`);

    if (encontrados.length && !dudoso) {
      resultados.append(...encontrados.map(tarjeta), botonIA);
      return;
    }

    const url = `https://www.google.com/search?q=${encodeURIComponent(`${texto} medicamento para qué sirve`)}`;
    resultados.append(
      el('p', {}, `"${texto}" no está en la base. Apretá Enter para buscarlo con IA.`),
      botonIA,
      el('p', {}, enlace(url, 'Buscar en Google')));
    if (dudoso) {
      resultados.append(el('p', { class: 'nota' }, 'Nombres parecidos en la base (revisá que sea el mismo):'),
        ...encontrados.map(tarjeta));
    }
    $('#form-agregar').elements.nombre.value = texto;
  }

  let buscando = false;
  async function buscarConIA(texto) {
    if (buscando) return;
    let clave = '';
    try { clave = localStorage.getItem(CLAVE_IA) || ''; } catch { /* sin almacenamiento */ }
    if (!clave) clave = (prompt('Clave de acceso para buscar con IA:') || '').trim();
    if (!clave) return;

    buscando = true;
    const estado = el('p', { class: 'nota', id: 'estado-ia' }, `Buscando "${texto}" con IA, puede tardar unos segundos...`);
    resultados.prepend(estado);
    try {
      const r = await fetch('/api/sugerir', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-clave': encodeURIComponent(clave) },
        body: JSON.stringify({ nombre: texto }),
      });
      const cuerpo = await r.json().catch(() => ({}));
      if (r.status === 401) {
        try { localStorage.removeItem(CLAVE_IA); } catch { /* sin almacenamiento */ }
        throw new Error('Clave incorrecta. Volvé a buscar para escribirla otra vez.');
      }
      if (!r.ok) throw new Error(cuerpo.error || 'No se pudo buscar con IA.');
      try { localStorage.setItem(CLAVE_IA, clave); } catch { /* sin almacenamiento */ }
      // Si mientras tanto se escribió otra cosa, no pisar la pantalla
      if (consulta.value.trim() !== texto) return;
      if (!cuerpo.medicamento) {
        estado.textContent = `La IA no pudo confirmar qué es "${texto}". Revisá cómo está escrito.`;
        return;
      }
      mostrarIA(texto, cuerpo.medicamento);
    } catch (error) {
      estado.textContent = error.message;
    } finally {
      buscando = false;
    }
  }

  // El resultado se guarda solo si la persona lo confirma
  function mostrarIA(texto, med) {
    const guardar = el('button', { type: 'button', class: 'ia', onclick: () => {
      const propio = { ...med, marcas: [texto], propio: true };
      const lista = leerPropios().filter((m) => normalizar(m.nombre) !== normalizar(med.nombre));
      if (!guardarPropios([...lista, propio])) return;
      render();
      mostrarAviso('Guardado en este navegador');
    } }, 'Es correcto, guardarlo');
    resultados.replaceChildren(
      el('p', { class: 'nota' }, 'Sugerencia generada con IA: verificá antes de cargarla.'),
      tarjeta({ med, coincide: med.nombre }),
      guardar);
  }

  consulta.addEventListener('input', render);
  consulta.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    const texto = consulta.value.trim();
    if (limpiarConsulta(texto).length < 2) return;
    const encontrados = buscar(texto, [...leerPropios(), ...MEDICAMENTOS]);
    if (encontrados.length && encontrados[0].puntaje >= 60) resultados.querySelector('.principal')?.click();
    else buscarConIA(texto);
  });

  // Alta de medicamentos propios
  const form = $('#form-agregar');
  form.elements.codigo.append(el('option', { value: '' }, 'Elegí un código'));
  for (const [codigo, desc] of Object.entries({ ...CODIGOS_PROPIOS, ...CODIGOS_EXTRA }).sort()) {
    form.elements.codigo.append(el('option', { value: codigo }, `${codigo} - ${desc}`));
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const nombre = form.elements.nombre.value.trim();
    if (!limpiarConsulta(nombre)) return mostrarAviso('Escribí el nombre del medicamento');
    const lista = leerPropios().filter((m) => normalizar(m.nombre) !== normalizar(nombre));
    lista.push({
      nombre,
      marcas: [],
      uso: form.elements.uso.value.trim(),
      codigos: [form.elements.codigo.value],
      nota: 'Agregado por vos.',
      propio: true,
    });
    if (!guardarPropios(lista)) return;
    form.reset();
    $('#agregar').open = false;
    consulta.value = nombre;
    render();
    mostrarAviso('Medicamento guardado');
  });

  // Lista de códigos
  function renderCodigos() {
    const filtro = normalizar($('#filtro').value);
    const items = Object.entries(CODIGOS_PROPIOS)
      .filter(([c, d]) => normalizar(`${c} ${d}`).includes(filtro))
      .map(([c]) => el('li', {}, botonCodigo(c, 'alternativa')));
    $('#lista-codigos').replaceChildren(...(items.length ? items : [el('li', {}, 'No hay códigos con ese texto.')]));
  }
  $('#filtro').addEventListener('input', renderCodigos);
  renderCodigos();

  for (const boton of document.querySelectorAll('nav button')) {
    boton.addEventListener('click', () => {
      for (const otro of document.querySelectorAll('nav button')) {
        otro.setAttribute('aria-pressed', String(otro === boton));
        $(`#vista-${otro.dataset.vista}`).hidden = otro !== boton;
      }
    });
  }
})();
