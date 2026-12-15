'use strict';

// Un único pedido ficticio de frijol. Solo datos JSON en memoria, sin red ni actuadores.
(function (folios) {
  const pedido = { id: 0, coffee: false, amount: 250, total: 900 }; // g y centavos
  const stockInicial = 10000;
  const folio = folios.next({ issued: 0 });
  const metodo = 'CoDi por NFC';
  const notas = {
    pagar: 'Pago virtual confirmado para ' + folio + ' · 250 g de frijol.',
    atasco: 'Atasco con 120 g en el frasco. Se detuvo el surtido.',
    apagon: 'Apagón. Se desconoce cuánto llegó al frasco. No se reinicia el surtido.',
    revisar: 'El tendero retoma el mismo folio y revisa el peso neto.',
    sinConfirmar: 'El peso sigue sin verificarse. El pedido queda bloqueado.',
    confirmar120: 'El tendero verifica 120 g netos. Faltan 130 g.',
    confirmar250: 'El tendero verifica 250 g netos. No se agrega producto.',
    completar: 'El tendero agrega a mano los 130 g faltantes y verifica 250 g.',
    cerrar: 'Folio conciliado. Una salida de 250 g y un saldo de 9 750 g.'
  };
  const acciones = new Map(Object.entries(notas).map(([accion, nota]) => [nota, accion]));

  function inicial() {
    return {
      fase: 'inicio', folio: null, pagos: 0, salidas: 0, stock: stockInicial,
      recibidos: 0, pendiente: pedido.amount, incidencia: null, bloqueado: false, bitacora: []
    };
  }

  // Solo describe cambios de la vista. Releer la bitácora nunca emite pagos ni salidas.
  function cambio(s, accion) {
    switch (s.fase) {
      case 'inicio':
        if (accion === 'pagar') return { fase: 'pagado', folio, pagos: 1 };
        break;
      case 'pagado':
        if (accion === 'atasco' || accion === 'apagon') {
          return { fase: accion, incidencia: accion, bloqueado: true,
            recibidos: accion === 'atasco' ? 120 : null };
        }
        break;
      case 'atasco':
      case 'apagon':
        if (accion === 'revisar') return { fase: 'revision' };
        break;
      case 'revision':
        if (accion === 'sinConfirmar' && !s.bitacora.includes(notas.sinConfirmar)) return {};
        if (s.incidencia === 'atasco' && accion === 'confirmar120') return { fase: 'parcial' };
        if (s.incidencia === 'apagon' && accion === 'confirmar250') {
          return { fase: 'completo', recibidos: pedido.amount };
        }
        break;
      case 'parcial':
        if (accion === 'completar') return { fase: 'completo', recibidos: s.recibidos + s.pendiente };
        break;
      case 'completo':
        if (accion === 'cerrar') {
          return { fase: 'cerrado', stock: s.stock - s.recibidos, salidas: 1, bloqueado: false };
        }
    }
    return null;
  }

  function avanzar(s, accion) {
    const cambios = cambio(s, accion);
    if (!cambios) return null;
    const nuevo = { ...s, ...cambios, bitacora: [...s.bitacora, notas[accion]] };
    nuevo.pendiente = nuevo.recibidos === null ? null : pedido.amount - nuevo.recibidos;
    return nuevo;
  }

  // Comprueba coherencia de la copia local. No autentica ni detecta copias antiguas.
  function reanudar(datos) {
    if (!Array.isArray(datos?.bitacora)) return null;
    let s = inicial();
    for (const nota of datos.bitacora) {
      s = avanzar(s, acciones.get(nota));
      if (!s) return null;
    }
    for (const campo of Object.keys(s)) {
      if (campo !== 'bitacora' && datos[campo] !== s[campo]) return null;
    }
    return s;
  }

  function paso(datos, accion) {
    const s = reanudar(datos);
    if (!s) return null;
    const nuevo = avanzar(s, accion);
    if (!nuevo) return s;
    const caja = { phase: 'select', id: pedido.id, cap: 500, log: [] };
    if (accion === 'pagar') {
      if (!folios.issue(caja, pedido, metodo, s.stock) || caja.order.folio !== nuevo.folio ||
          folios.accept(caja, folios.event(caja.order)) !== 'ok') return s;
    } else if (accion === 'cerrar') {
      // La intervención ya terminó. Registrar el neto verificado no vuelve a surtir.
      caja.phase = 'ready';
      caja.order = { ...pedido, method: metodo, currency: 'MXN', folio: s.folio,
        confirmed: s.pagos === 1, ordered: pedido.amount, net: s.recibidos };
      if (!folios.deliver(caja, { assisted: true, max: 1000 }, s.stock)) return s;
      const [salida] = caja.log;
      if (caja.log.length !== 1 || salida.folio !== s.folio || salida.amount !== pedido.amount ||
          salida.after !== nuevo.stock) return s;
    }
    return nuevo;
  }

  const api = { inicial, paso, reanudar };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else window.Rescate = api;
})(typeof module !== 'undefined' && module.exports ? require('./folio.js') : Folios);
