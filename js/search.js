// Búsqueda tolerante a acentos, dosis y errores de tipeo.
(function (root) {
  'use strict';

  function normalizar(texto) {
    return String(texto)
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  // Quita dosis y presentación: "Losartán 50 mg x 30 comp" -> "losartan"
  const RUIDO = /^(\d+(mg|mcg|ug|g|gr|ml|ui)?|mg|mcg|ug|gr|ml|ui|x|comp|comprimidos?|caps?|capsulas?|gotas|jarabe|amp|ampollas?)$/;
  function limpiarConsulta(texto) {
    return normalizar(texto)
      .split(' ')
      .filter((p) => p && !RUIDO.test(p))
      .join(' ');
  }

  function distancia(a, b) {
    let previa = Array.from({ length: b.length + 1 }, (_, j) => j);
    for (let i = 1; i <= a.length; i++) {
      const fila = [i];
      for (let j = 1; j <= b.length; j++) {
        fila[j] = Math.min(
          previa[j] + 1,
          fila[j - 1] + 1,
          previa[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
        );
      }
      previa = fila;
    }
    return previa[b.length];
  }

  function puntuar(consulta, nombre) {
    if (consulta === nombre) return 100;
    // La consulta contiene el nombre completo ("losartan potasico")
    if (` ${consulta} `.includes(` ${nombre} `)) return 85 + Math.min(nombre.length, 40) / 10;
    // Todas las palabras del nombre están en la consulta, en cualquier orden
    const palabras = consulta.split(' ');
    const partes = nombre.split(' ');
    // "ácido" suele omitirse: "amoxicilina clavulanico"
    const claves = partes.filter((p) => p !== 'acido');
    if (claves.length > 1 && claves.every((p) => palabras.includes(p))) return 88 + claves.length;
    if (partes.length > 1 && partes.every((p) => palabras.includes(p))) return 88 + partes.length;
    if (nombre.startsWith(consulta)) return 80;
    if (consulta.length >= 3 && ` ${nombre}`.includes(` ${consulta}`)) return 70;
    if (consulta.length >= 4 && nombre.includes(consulta)) return 60;
    // Errores de tipeo
    if (consulta.length >= 4) {
      const margen = consulta.length >= 7 ? 2 : 1;
      for (const candidato of [nombre, ...partes]) {
        if (Math.abs(candidato.length - consulta.length) > margen) continue;
        const d = distancia(consulta, candidato);
        if (d <= margen) return 50 - d * 5;
      }
    }
    return 0;
  }

  // Nombres de PAMI que corresponden a un medicamento de la base propia
  const ALIAS = {
    'candesartan cilexetil': 'Candesartán',
    'clonixinato lisina': 'Clonixinato de lisina',
    gabapentin: 'Gabapentina',
    trazodone: 'Trazodona',
    memantine: 'Memantina',
    donepezilo: 'Donepecilo',
    atorvastatin: 'Atorvastatina',
    simvastatin: 'Simvastatina',
    'acido acetilsalicilico': 'Aspirina (dosis baja)',
    'sulfametoxazol trimetoprima': 'Trimetoprima + sulfametoxazol',
    'potasio citrato': 'Citrato de potasio',
    'ipratropio bromuro': 'Ipratropio',
    'tiotropio bromuro': 'Tiotropio',
    budesonide: 'Budesonida',
    'fluticasona salmeterol': 'Salmeterol + fluticasona',
    'vitamina b complejo': 'Complejo B',
    'sodio divalproato': 'Ácido valproico',
    'pridinol mesilato': 'Pridinol',
    'ergotamina cafeina otros': 'Ergotamina + cafeína',
  };

  // Une la base propia (revisada a mano) con el listado de PAMI
  function combinar(propios, pami) {
    const base = propios.map((m) => ({ ...m, marcas: [...m.marcas] }));
    const porNombre = new Map(base.map((m) => [normalizar(m.nombre), m]));
    const usadas = new Set(base.flatMap((m) => m.marcas.map(normalizar)));
    for (const [nombre, marcas, uso, codigos] of pami) {
      const clave = normalizar(nombre);
      const existente = porNombre.get(normalizar(ALIAS[clave] || nombre));
      const nuevas = marcas.filter((m) => !usadas.has(normalizar(m)));
      if (existente) existente.marcas.push(...nuevas);
      else base.push({ nombre, marcas: nuevas, uso, codigos: codigos ? codigos.split(' ') : [], nota: '' });
    }
    return base;
  }

  const cache = new Map();
  function preparar(nombre) {
    let limpio = cache.get(nombre);
    if (limpio === undefined) {
      limpio = limpiarConsulta(nombre) || normalizar(nombre);
      cache.set(nombre, limpio);
    }
    return limpio;
  }

  function buscar(texto, medicamentos, limite = 6) {
    const consulta = limpiarConsulta(texto);
    if (consulta.length < 2) return [];
    const resultados = [];
    for (const med of medicamentos) {
      let puntaje = 0;
      let coincide = med.nombre;
      for (const nombre of [med.nombre, ...med.marcas]) {
        const p = puntuar(consulta, preparar(nombre));
        if (p > puntaje) {
          puntaje = p;
          coincide = nombre;
        }
      }
      if (puntaje > 0) resultados.push({ med, puntaje, coincide });
    }
    // A igual puntaje, primero las drogas solas y de nombre más corto
    const partes = (r) => r.med.nombre.split('+').length;
    resultados.sort((a, b) => b.puntaje - a.puntaje || partes(a) - partes(b)
      || a.med.nombre.length - b.med.nombre.length || a.med.nombre.localeCompare(b.med.nombre, 'es'));
    // Si hay una coincidencia clara, no mostrar las dudosas
    const mejor = resultados.length ? resultados[0].puntaje : 0;
    return resultados.filter((r) => mejor < 60 || r.puntaje >= 60).slice(0, limite);
  }

  const api = { normalizar, limpiarConsulta, buscar, combinar };
  if (typeof module !== 'undefined') module.exports = api;
  else root.SEARCH = api;
})(this);
