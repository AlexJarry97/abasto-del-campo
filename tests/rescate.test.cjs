'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');
const { inicial, paso, reanudar } = require('../rescate.js');

const copia = s => JSON.parse(JSON.stringify(s));
const recorrer = (...acciones) => acciones.reduce(paso, inicial());
const rutas = {
  atasco: ['pagar', 'atasco', 'revisar', 'confirmar120', 'completar', 'cerrar'],
  apagon: ['pagar', 'apagon', 'revisar', 'confirmar250', 'cerrar']
};

function comprobar(s, fase, recibidos, pendiente, bloqueado) {
  assert.equal(s.fase, fase);
  assert.equal(s.recibidos, recibidos);
  assert.equal(s.pendiente, pendiente);
  assert.equal(s.bloqueado, bloqueado);
  assert.equal(s.stock, fase === 'cerrado' ? 9750 : 10000);
  assert.equal(s.salidas, fase === 'cerrado' ? 1 : 0);
  assert.equal(s.folio, fase === 'inicio' ? null : 'V-001');
  assert.equal(s.pagos, fase === 'inicio' ? 0 : 1);
}

test('atasco: el saldo de libro se conserva hasta conciliar los 120 + 130 g', () => {
  comprobar(inicial(), 'inicio', 0, 250, false);
  const pagado = recorrer('pagar');
  comprobar(pagado, 'pagado', 0, 250, false);
  const detenido = paso(pagado, 'atasco');
  comprobar(detenido, 'atasco', 120, 130, true);
  const revision = paso(detenido, 'revisar');
  comprobar(revision, 'revision', 120, 130, true);
  const parcial = paso(revision, 'confirmar120');
  comprobar(parcial, 'parcial', 120, 130, true);
  const completo = paso(parcial, 'completar');
  comprobar(completo, 'completo', 250, 0, true);
  assert.match(completo.bitacora.at(-1), /a mano los 130 g/);
  comprobar(paso(completo, 'cerrar'), 'cerrado', 250, 0, false);
});

test('apagón: cantidad desconocida hasta que el tendero verifica el frasco completo', () => {
  const detenido = recorrer('pagar', 'apagon');
  comprobar(detenido, 'apagon', null, null, true);
  const revision = paso(detenido, 'revisar');
  comprobar(revision, 'revision', null, null, true);
  const completo = paso(revision, 'confirmar250');
  comprobar(completo, 'completo', 250, 0, true);
  assert.deepEqual(paso(completo, 'completar'), completo);
  comprobar(paso(completo, 'cerrar'), 'cerrado', 250, 0, false);
});

for (const [incidencia, ruta] of Object.entries(rutas)) {
  test(incidencia + ': si falta la verificación, el pedido sigue bloqueado incluso al reanudar', () => {
    const revision = recorrer('pagar', incidencia, 'revisar');
    const pausa = reanudar(copia(paso(revision, 'sinConfirmar')));
    assert.equal(pausa.bitacora.length, revision.bitacora.length + 1);
    comprobar(pausa, 'revision', revision.recibidos, revision.pendiente, true);
    for (const accion of ['sinConfirmar', 'revisar', 'completar', 'cerrar', 'pagar', 'reiniciar']) {
      assert.deepEqual(paso(pausa, accion), pausa);
    }
    comprobar(ruta.slice(3).reduce(paso, pausa), 'cerrado', 250, 0, false);
  });

  test(incidencia + ': probar todas las acciones en cada fase y reanudar cada copia JSON', () => {
    const acciones = new Set([...rutas.atasco, ...rutas.apagon, 'sinConfirmar', 'reanudar',
      'reiniciar', 'cancelar', '__proto__', 'constructor', null, undefined, {}, ['cerrar']]);
    let s = inicial();
    for (const siguiente of [...ruta, 'fin']) {
      const previo = copia(s);
      Object.freeze(s.bitacora);
      Object.freeze(s);
      for (const accion of acciones) {
        if (s.fase === 'pagado' && (accion === 'atasco' || accion === 'apagon')) continue;
        if (accion === siguiente || (s.fase === 'revision' && accion === 'sinConfirmar')) continue;
        assert.deepEqual(paso(s, accion), previo, s.fase + ' / ' + String(accion));
      }
      const nuevo = paso(s, siguiente);
      assert.deepEqual(s, previo);
      assert.notEqual(nuevo, s);
      assert.notEqual(nuevo.bitacora, s.bitacora);
      assert.deepEqual(paso(nuevo, siguiente), nuevo);
      s = reanudar(copia(nuevo));
      assert.deepEqual(s, nuevo);
      if (s.incidencia) assert.equal(s.incidencia, incidencia);
    }
    comprobar(s, 'cerrado', 250, 0, false);
    assert.equal(s.bitacora.length, ruta.length);
  });
}

test('una copia incoherente jamás se convierte en un pedido nuevo ni habilita el cierre', () => {
  const s = recorrer('pagar', 'apagon', 'revisar');
  for (const datos of [
    null, {}, [], { ...s, fase: 'completo' }, { ...s, recibidos: 250, pendiente: 0 },
    { ...s, incidencia: 'atasco' }, { ...s, pagos: 2 }, { ...s, salidas: 1 },
    { ...s, bloqueado: false }, { ...s, stock: 9750 }, { ...s, folio: 'V-002' },
    { ...s, bitacora: s.bitacora.slice(1) }, { ...s, bitacora: [...s.bitacora, 'cerrar'] },
    { ...s, bitacora: [...s.bitacora, s.bitacora[0]] }
  ]) {
    assert.equal(reanudar(datos), null);
    assert.equal(paso(datos, 'cerrar'), null);
    assert.equal(paso(datos, 'pagar'), null);
  }
});

test('scripts clásicos: Folios recibe un solo aviso y registra una sola salida por ejercicio', () => {
  const contexto = vm.createContext({ window: {} });
  for (const archivo of ['folio.js', 'rescate.js']) {
    vm.runInContext(readFileSync(join(__dirname, '..', archivo), 'utf8'), contexto);
  }
  const api = contexto.window.Rescate;
  const folios = vm.runInContext('Folios', contexto);
  const llamadas = [];
  for (const metodo of ['issue', 'accept', 'deliver']) {
    const original = folios[metodo];
    folios[metodo] = (...args) => {
      llamadas.push(metodo);
      return original(...args);
    };
  }
  for (const ruta of Object.values(rutas)) {
    llamadas.length = 0;
    let s = api.inicial();
    for (const accion of ruta) {
      s = api.paso(s, accion);
      s = api.reanudar(copia(s));
      s = api.paso(s, accion);
    }
    comprobar(s, 'cerrado', 250, 0, false);
    assert.deepEqual(llamadas, ['issue', 'accept', 'deliver']);
  }
  const completo = recorrer(...rutas.apagon.slice(0, -1));
  folios.deliver = () => false;
  assert.deepEqual(copia(api.paso(completo, 'cerrar')), completo);
});
