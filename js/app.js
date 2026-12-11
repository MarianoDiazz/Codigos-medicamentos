(function () {
  'use strict';

  const { CODIGOS_PROPIOS, CODIGOS_EXTRA, MEDICAMENTOS } = window.DATA;
  const { buscar, normalizar, limpiarConsulta, combinar } = window.SEARCH;
  const BASE = combinar(MEDICAMENTOS, window.PAMI.medicamentos);
  const CLAVE = 'medicamentosPropios';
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

  const descripcion = (c) => CODIGOS_PROPIOS[c] || CODIGOS_EXTRA[c] || '';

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

  function botonCodigo(codigo, clase) {
    const fuera = !(codigo in CODIGOS_PROPIOS);
    return el('button', { type: 'button', class: `codigo ${clase}`, onclick: () => copiar(codigo) },
      el('strong', {}, codigo),
      el('span', {}, descripcion(codigo)),
      fuera ? el('em', {}, 'Fuera de tu lista') : null);
  }

  function tarjeta({ med, coincide }) {
    const [principal, ...otros] = med.codigos;
    const marca = coincide !== med.nombre ? ` (${coincide})` : '';
    return el('article', {},
      el('h2', {}, med.nombre + marca),
      med.uso ? el('p', { class: 'uso' }, med.uso) : null,
      principal ? el('h3', {}, 'Recomendado') : el('p', { class: 'nota' }, 'Sin código sugerido: confirmá el diagnóstico.'),
      principal ? botonCodigo(principal, 'principal') : null,
      otros.length ? el('h3', {}, 'Alternativas según el diagnóstico') : null,
      ...otros.map((c) => botonCodigo(c, 'alternativa')),
      med.nota ? el('p', { class: 'nota' }, med.nota) : null,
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

    const encontrados = buscar(texto, [...leerPropios(), ...BASE]);
    const dudoso = encontrados.length && encontrados[0].puntaje < 60;
    if (encontrados.length && !dudoso) {
      resultados.append(...encontrados.map(tarjeta));
      return;
    }

    const url = `https://www.google.com/search?q=${encodeURIComponent(`${texto} medicamento para qué sirve`)}`;
    resultados.append(
      el('p', {}, `"${texto}" no está en la base.`),
      el('p', {}, enlace(url, 'Buscar en Google'), ' y después agregalo abajo, así la próxima vez aparece.'));
    if (dudoso) {
      resultados.append(el('p', { class: 'nota' }, 'Nombres parecidos en la base (revisá que sea el mismo):'),
        ...encontrados.map(tarjeta));
    }
    $('#form-agregar').elements.nombre.value = texto;
  }

  consulta.addEventListener('input', render);
  consulta.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter') return;
    // Con coincidencias dudosas hay que elegir a mano
    const encontrados = buscar(consulta.value.trim(), [...leerPropios(), ...BASE]);
    if (encontrados.length && encontrados[0].puntaje >= 60) resultados.querySelector('.principal')?.click();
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
