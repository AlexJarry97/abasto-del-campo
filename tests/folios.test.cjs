'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Folios = require('../folio.js');

// Datos ficticios de la tienda. Cantidades en g o ml, importes en centavos.
const stock = 10000;
const grano = { max: 1000, cup: false, assisted: false };
const pedido = { id: 0, coffee: false, amount: 250, total: 900 };
const metodo = 'CoDi por NFC';

function tienda() {
  return { phase: 'select', id: 0, cap: 500, order: null, log: [] };
}

function pendiente() {
  const s = tienda();
  assert.equal(Folios.issue(s, pedido, metodo, stock), true);
  return s;
}

function listo() {
  const s = pendiente();
  assert.equal(Folios.accept(s, Folios.event(s.order)), 'ok');
  s.phase = 'ready'; // La interfaz termina la preparación en tienda.js.
  return s;
}

test('emite un solo folio pendiente y bloquea la entrega antes del aviso', () => {
  const s = pendiente();
  assert.equal(s.phase, 'waiting');
  assert.equal(Folios.open(s), true);
  assert.equal(Folios.collected(s), false);
  assert.deepEqual(Folios.event(s.order), {
    folio: 'V-001', total: 900, currency: 'MXN', method: metodo, confirmed: true
  });
  assert.equal(Folios.issue(s, pedido, metodo, stock), false);
  assert.equal(Folios.next(s), 'V-002');
  assert.equal(Folios.deliver(s, grano, stock), false);
  assert.deepEqual(s.log, []);
});

test('rechaza pedidos inválidos sin consumir el siguiente folio', () => {
  const s = tienda();
  for (const cambio of [
    { id: 1 }, { error: 'Revisar' }, { amount: 0 }, { amount: 1.5 },
    { total: 0 }, { total: 1.5 }, { amount: 501 }
  ]) {
    assert.equal(Folios.issue(s, { ...pedido, ...cambio }, metodo, stock), false);
    assert.deepEqual(s, tienda());
  }
  assert.equal(Folios.issue(s, pedido, metodo, 249), false);
  assert.deepEqual(s, tienda());
});

test('cancelar libera el pedido y un aviso tardío no confirma el siguiente', () => {
  const s = pendiente();
  const anterior = Folios.event(s.order);
  assert.equal(Folios.cancel(s), true);
  assert.equal(s.phase, 'select');
  assert.equal(s.order, null);
  assert.equal(Folios.issue(s, pedido, metodo, stock), true);
  assert.equal(s.order.folio, 'V-002');
  assert.equal(Folios.accept(s, anterior), 'foreign');
  assert.equal(s.order.confirmed, false);
  assert.deepEqual(s.log, []);
});

for (const [campo, cambio, resultado] of [
  ['folio', { folio: 'V-099' }, 'foreign'],
  ['importe', { total: 901 }, 'invalid'],
  ['moneda', { currency: 'USD' }, 'invalid'],
  ['método', { method: 'Efectivo' }, 'invalid'],
  ['confirmación', { confirmed: false }, 'invalid']
]) {
  test('el pedido sigue pendiente si el aviso falla al validar ' + campo, () => {
    const s = pendiente();
    const aviso = Folios.event(s.order);
    assert.equal(Folios.accept(s, { ...aviso, ...cambio }), resultado);
    assert.equal(s.phase, 'waiting');
    assert.equal(s.order.confirmed, false);
    assert.deepEqual(s.log, []);
    assert.equal(Folios.accept(s, aviso), 'ok');
  });
}

test('confirmar y repetir el aviso no crea salidas ni permite cancelar', () => {
  const s = pendiente();
  const aviso = Folios.event(s.order);
  assert.equal(Folios.accept(s, aviso), 'ok');
  assert.equal(Folios.accept(s, aviso), 'duplicate');
  assert.equal(s.phase, 'paid');
  assert.equal(Folios.collected(s), true);
  assert.equal(Folios.cancel(s), false);
  assert.equal(Folios.deliver(s, grano, stock), false);
  assert.deepEqual(s.log, []);
});

test('una entrega registra 250 g una sola vez incluso si se repite el aviso', () => {
  const s = listo();
  const aviso = Folios.event(s.order);
  s.phase = 'transfer';
  assert.equal(Folios.deliver(s, grano, stock), true);
  assert.equal(s.phase, 'done');
  assert.equal(Folios.open(s), false);
  assert.equal(Folios.collected(s), false);
  assert.equal(Folios.accept(s, aviso), 'duplicate');
  assert.equal(Folios.deliver(s, grano, 9750), false);
  assert.equal(s.log.length, 1);
  const [movimiento] = s.log;
  assert.equal(movimiento.type, 'out');
  assert.equal(movimiento.folio, aviso.folio);
  assert.equal(movimiento.before, 10000);
  assert.equal(movimiento.amount, 250);
  assert.equal(movimiento.after, 9750);
});

test('el historial protege el folio aunque se recupere una fase anterior', () => {
  const s = listo();
  const anterior = { ...s.order };
  assert.equal(Folios.deliver(s, grano, stock), true);
  s.phase = 'ready';
  s.order = anterior;
  assert.equal(Folios.deliver(s, grano, 9750), false);
  assert.equal(s.log.length, 1);
});

for (const [motivo, neto, capacidad, disponible, resultado] of [
  ['neto fraccionario', 250.5, 500, stock, 'integer'],
  ['faltante', 249, 500, stock, 'short'],
  ['capacidad del frasco', 501, 500, stock, 'cap'],
  ['límite del equipo', 1001, 1500, stock, 'max'],
  ['existencia insuficiente al entregar', 250, 500, 249, 'stock']
]) {
  test('bloquea la salida por ' + motivo, () => {
    const s = listo();
    s.order.net = neto;
    s.cap = capacidad;
    assert.equal(Folios.verdict(s, grano, disponible), resultado);
    assert.equal(Folios.deliver(s, grano, disponible), false);
    assert.equal(s.phase, 'ready');
    assert.deepEqual(s.log, []);
  });
}

test('el excedente de grano se descuenta del saldo sin aumentar el cobro', () => {
  const s = listo();
  s.order.net = 255;
  assert.equal(Folios.deliver(s, grano, stock), true);
  const [movimiento] = s.log;
  assert.equal(movimiento.ordered, 250);
  assert.equal(movimiento.amount, 255);
  assert.equal(movimiento.diff, 5);
  assert.equal(movimiento.after, 9745);
  assert.equal(movimiento.total, 900);
});

test('el mostrador asistido exige entregar exactamente la cantidad pedida', () => {
  const s = listo();
  const perfil = { ...grano, assisted: true };
  for (const neto of [249, 251]) {
    s.order.net = neto;
    assert.equal(Folios.verdict(s, perfil, stock), 'blocked');
    assert.equal(Folios.deliver(s, perfil, stock), false);
  }
  assert.deepEqual(s.log, []);
  s.order.net = 250;
  assert.equal(Folios.deliver(s, perfil, 250), true);
  assert.equal(s.log[0].after, 0);
});
