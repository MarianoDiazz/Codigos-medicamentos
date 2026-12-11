const test = require('node:test');
const assert = require('node:assert');
const { CODIGOS_PROPIOS, CODIGOS_EXTRA, MEDICAMENTOS } = require('../js/data.js');
const { buscar, normalizar, combinar } = require('../js/search.js');
const PAMI = require('../js/pami.js');

const BASE = combinar(MEDICAMENTOS, PAMI.medicamentos);

const primero = (q) => buscar(q, MEDICAMENTOS)[0]?.med.nombre;

test('están los 37 códigos de la lista', () => {
  assert.strictEqual(Object.keys(CODIGOS_PROPIOS).length, 37);
});

test('cada medicamento usa códigos que existen', () => {
  for (const med of MEDICAMENTOS) {
    for (const c of med.codigos) {
      assert.ok(CODIGOS_PROPIOS[c] || CODIGOS_EXTRA[c], `${med.nombre}: ${c}`);
    }
  }
});

test('no hay nombres ni marcas repetidos', () => {
  const vistos = new Set();
  for (const med of MEDICAMENTOS) {
    for (const n of [med.nombre, ...med.marcas]) {
      assert.ok(!vistos.has(normalizar(n)), `repetido: ${n}`);
      vistos.add(normalizar(n));
    }
  }
});

test('cada nombre y marca encuentra su medicamento', () => {
  for (const med of MEDICAMENTOS) {
    for (const n of [med.nombre, ...med.marcas]) assert.strictEqual(primero(n), med.nombre, n);
  }
});

test('ignora acentos, dosis y errores de tipeo', () => {
  assert.strictEqual(primero('LOSARTAN 50 mg x 30 comp'), 'Losartán');
  assert.strictEqual(primero('omeprasol'), 'Omeprazol');
  assert.strictEqual(primero('tafirol 1g'), 'Paracetamol');
  assert.strictEqual(primero('amoxicilina clavulanico'), 'Amoxicilina + ácido clavulánico');
  assert.strictEqual(primero('levotirox'), 'Levotiroxina');
});

test('texto desconocido o vacío no devuelve nada', () => {
  assert.deepStrictEqual(buscar('zzzzzz', MEDICAMENTOS), []);
  assert.deepStrictEqual(buscar('50 mg', MEDICAMENTOS), []);
});

test('el listado de PAMI está completo y sus códigos existen', () => {
  assert.ok(PAMI.medicamentos.length > 900);
  for (const med of BASE) {
    for (const c of med.codigos) assert.ok(CODIGOS_PROPIOS[c] || CODIGOS_EXTRA[c], `${med.nombre}: ${c}`);
  }
});

test('cada marca de PAMI aparece al buscarla', () => {
  const marcas = [...new Set(PAMI.medicamentos.flatMap((m) => m[1]))];
  const faltan = marcas.filter((marca) => !buscar(marca, BASE, 30)
    .some((r) => r.med.marcas.some((x) => normalizar(x) === normalizar(marca))));
  assert.deepStrictEqual(faltan, []);
});

test('marcas pedidas por el usuario', () => {
  const codigo = (q) => buscar(q, BASE)[0].med.codigos[0];
  assert.strictEqual(codigo('biletan'), 'G629');
  assert.strictEqual(codigo('femorel'), 'M810');
  assert.strictEqual(codigo('aspirina prevent'), 'I251');
});
