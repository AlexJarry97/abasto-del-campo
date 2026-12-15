[Inicio](../README.md) / Crecimiento · [Decisión 0001](adr/0001-separacion.md) · [Privacidad](privacidad.md)

# Del mostrador de prueba a varias tiendas

**Diseño propuesto.** Lo que existe hoy está en [arquitectura](arquitectura.md). No hace falta conectar la red de abasto para probar un dispensador.

```mermaid
flowchart TB
    subgraph comercio["Comercio autorizado"]
        box["Pantalla del tendero"] --> svc["Pedidos y reservas"]
        svc --> bank["Adaptador de pagos"]
        bank -->|Consulta| pey["pey"]
        svc --> job["Orden única"]
        job --> unit["Estación identificada"]
        unit -->|Peso y acuse| verify["Conciliación"]
        verify --> ledger["Inventario por lote"]
        ledger --> cut["Corte para Calc"]
    end
    subgraph supply["Abasto independiente"]
        farm["Productor"] --> deal["Acuerdo comercial"]
        carrier["Fletero"] --> deal
        deal --> receipt["Recepción pesada"]
    end
    receipt -.->|Con autorización| ledger
```

## Orden de trabajo y criterios de salida

| Etapa | Qué construir | Cómo decidir si avanzar |
|---|---|---|
| 1 · Banco de pruebas | Una tolva de frijol, jarra de tara conocida, báscula, compuerta y parada manual. Primero usar pedidos sintéticos. | Medir dispersión, atascos y material residual. Ensayar retiro de jarra, corte eléctrico y frasco de 200 g ante pedido de 250 g. Si la capacidad es insuficiente, retener el producto y pedir asistencia. |
| 2 · Servicio privado de una tienda | Base transaccional, identificadores estables, permisos de caja y conciliación. Separar pruebas de producción. | Un aviso duplicado mantiene una salida. Un fallo después de verter no vuelve a activar el equipo. Restaurar una copia y cuadrar el corte. |
| 3 · Dos estaciones | Reserva atómica por tienda, producto y lote. Aislar operadores y dispositivos. | Con 250 g disponibles, dos pedidos simultáneos de 250 g obtienen una sola reserva. La otra estación debe esperar o rechazar el pedido antes del cobro. |
| 4 · Abasto voluntario | Perfiles de alcance limitado, pedidos, transformadores, flete y recepción parcial. Validar por separado cualquier pago de abasto. | Si se piden 12 kg y llegan 11, registrar 11 y dejar 1 por aclarar. El mapa público no revela la parcela, el teléfono ni el viaje en tiempo real. |
| 5 · Nuevos giros | Ensayar café, otros granos y perfiles de dosificación por producto. | Medir tiempos y seguridad de cada perfil. Validar higiene, alérgenos, separación de productos y requisitos de metrología antes de vender. |

## El contrato que evita cobrar dos veces

- **Identidad.** Usar identificadores estables de comercio, estación, producto, lote, pedido y operación. Autorizar cada consulta según el comercio, incluso si se conoce el identificador.
- **Unidades.** Enteros en gramos, mililitros y centavos. Versionar la tarifa acordada. Sin suma de unidades incompatibles.
- **Disponibilidad.** Saldo físico registrado menos reservas activas. Consumir reserva y registrar salida en una sola transacción tras la entrega. Cancelar una reserva impagada solo tras descartar pagos pendientes.
- **Recuperación.** Guardar primero la intención y una clave única. Reintentar consultas, nunca un vertido incierto. Ante pérdida del acuse se bloquea el pedido y un operador concilia peso, caja y evidencia. Corregir con movimiento compensatorio trazable.
- **Abasto.** Antes de generar una entrada, deduplicar la recepción y validar la unidad y el peso neto. La empresa que vende debe tener identificado al titular que recibe su propio pago.

## Qué medir en un piloto

Comparar atención manual, una estación y dos en franjas equivalentes. Contar pedidos, espera mediana y percentil 95, segundos activos del tendero, derrames, diferencias de inventario, pagos pendientes y costo de mantenimiento. Para la familia productora, comparar ingreso neto por kilo después de flete y transformación, y días hasta cobrar. Medir con agregados sin nombres. Una mejora en el modelo sigue siendo una hipótesis hasta comprobarla en campo.

Antes de incorporar datos reales, completar la [revisión de salida](operacion.md).
