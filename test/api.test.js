const test = require('node:test');
const assert = require('node:assert');
const { crearHandler } = require('../api/sugerir.js');

async function llamar(handler, { clave = 'secreta', nombre = 'Femorel', method = 'POST' } = {}) {
  const res = {
    setHeader() {},
    status(s) { this.estado = s; return this; },
    json(c) { this.cuerpo = c; return this; },
  };
  await handler({ method, headers: { 'x-clave': clave }, body: { nombre } }, res);
  return res;
}

// Cliente falso: devuelve las respuestas en orden y registra los pedidos
function falso(respuestas) {
  const pedidos = [];
  const create = async (p) => { pedidos.push(structuredClone(p)); return respuestas.shift(); };
  return { pedidos, crear: () => ({ beta: { messages: { create } } }) };
}

const llamada = (input) => ({
  stop_reason: 'tool_use',
  usage: { server_tool_use: { web_search_requests: 1 } },
  content: [{ type: 'tool_use', name: 'registrar_sugerencia', input }],
});

const datos = {
  encontrado: true,
  nombre: 'Femorel',
  principio_activo: 'Ácido ibandrónico',
  uso: 'Osteoporosis',
  codigos: [{ codigo: 'M81.0', descripcion: 'x' }, { codigo: 'no es', descripcion: 'x' }],
  nota: '',
  fuentes: ['https://ejemplo.test/a', 'javascript:alert(1)'],
};

test.beforeEach(() => {
  process.env.ANTHROPIC_API_KEY = 'falsa';
  process.env.CLAVE_ACCESO = 'secreta';
  delete process.env.CLAUDE_MODEL;
});

test('sin configurar, sin clave o con datos inválidos no llama a la IA', async () => {
  const f = falso([]);
  const h = crearHandler(f.crear);
  assert.strictEqual((await llamar(h, { clave: 'otra' })).estado, 401);
  assert.strictEqual((await llamar(h, { nombre: 'a' })).estado, 400);
  assert.strictEqual((await llamar(h, { method: 'GET' })).estado, 405);
  delete process.env.CLAVE_ACCESO;
  assert.strictEqual((await llamar(h)).estado, 503);
  assert.strictEqual(f.pedidos.length, 0);
});

test('devuelve el medicamento con códigos y fuentes válidos', async () => {
  const f = falso([llamada(datos)]);
  const { estado, cuerpo } = await llamar(crearHandler(f.crear));
  assert.strictEqual(estado, 200);
  assert.deepStrictEqual(cuerpo.medicamento.codigos, ['M810']);
  assert.deepStrictEqual(cuerpo.medicamento.fuentes, ['https://ejemplo.test/a']);
  assert.strictEqual(f.pedidos[0].model, 'claude-opus-5-5');
});

test('continúa una respuesta pausada', async () => {
  const pausa = { stop_reason: 'pause_turn', usage: {}, content: [{ type: 'text', text: '...' }] };
  const f = falso([pausa, llamada(datos)]);
  assert.strictEqual((await llamar(crearHandler(f.crear))).estado, 200);
  assert.strictEqual(f.pedidos[1].messages.length, 2);
});

test('si no lo confirma devuelve null; si la IA rechaza, error', async () => {
  const f = falso([llamada({ ...datos, encontrado: false }), { stop_reason: 'refusal', usage: {}, content: [] }]);
  const h = crearHandler(f.crear);
  assert.strictEqual((await llamar(h)).cuerpo.medicamento, null);
  assert.strictEqual((await llamar(h)).estado, 502);
});
