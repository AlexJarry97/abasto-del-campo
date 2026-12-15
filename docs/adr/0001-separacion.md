[Inicio](../../README.md) / Decisiones / 0001

# Separar el simulador, los cobros y la red de abasto

**Estado** · Decisión aplicada al alcance público. El diseño para varias tiendas es una propuesta.

**Fecha** · 14 de diciembre de 2026.

## Problema

Cualquier persona debe poder probar el mostrador sin dinero. El comercio necesita verificar su propio cobro y el productor necesita negociar una entrega sin revelar su domicilio al público. Los tres usos tienen requisitos de confianza distintos.

## Decisión

1. Mantener la demo pública estática. Sus botones, precios y avisos solo modifican el navegador.
2. Limitar el acceso a pey y al registro financiero a un servicio privado. Compartir evidencia revisada. Cada credencial pertenece al entorno y comercio autorizados.
3. Mantener abasto como circuito independiente. El contrato de intercambio futuro es un lote aceptado por el comercio, con unidad y cantidad recibida. Un pedido negociado por sí solo no incrementa existencias.
4. Registrar una venta al confirmar entrega. Una reserva puede reducir lo disponible antes de entregar sin reducir el saldo físico registrado.

## Consecuencias

La demo sigue disponible aun si el proveedor bancario falla. El código público no permite reproducir un pago real y el video no acredita una báscula calibrada. Una tienda real requerirá un registro duradero independiente de la pestaña.

Descartamos poner una llave en JavaScript, usar el navegador para decidir si hubo pago y compartir una sola base editable entre proveedores y clientes. Empezar con un servicio modular evita operar varios servicios distribuidos antes de disponer de mediciones.

**Revisar cuando** haya un segundo dispensador, un segundo titular de cobros, un piloto con usuarios o una conexión entre abasto y mostrador. Registrar la siguiente decisión con las alternativas, su impacto en privacidad y cómo revertirla.
