[Inicio](../README.md) / Arquitectura · [Prueba de pago](prueba-codi.md) · [Plan](plan.md)

# Qué corre en cada lugar

Hay dos experiencias públicas independientes y una grabación. Puedes probar ambas experiencias sin conexión bancaria. **El saldo de una pestaña no es el saldo de un comercio.**

```mermaid
flowchart TB
    subgraph web["GitHub Pages · Sitio estático"]
        home["index.html"]
        shop["tienda.html"]
        video["video.html y evidencia.html"]
    end
    subgraph local["Navegador"]
        home --> simple["mesa.js"]
        simple --> view["Modelo 3D o vista ligera"]
        view --> fixed["Corte fijo"]
        shop --> app["tienda.js"]
        app --> engine["folio.js y surtido.js"]
        app --> study["Rutas y costos"]
        engine --> tab["Estado de la pestaña"]
        tab --> ledger["Corte dinámico"]
        video --> film["Grabación y ficha"]
        fixed --> file["CSV local"]
        ledger --> file
    end
```

No existe un camino desde el botón de la demo hasta el banco. La aplicación que hizo la prueba real generó material revisado para publicar. [Aquí se describe ese circuito](prueba-codi.md).

## Dónde cambiar cada comportamiento

| Componente | Responsabilidad y límites |
|---|---|
| [Portada](../index.html) y [mesa.js](../mesa.js) | `btn.onclick` alterna pedido, entrega y reinicio. `ocupada` bloquea pulsaciones durante la transición. `actualizar` mueve el modelo. El corte es una fila de ejemplo fija en memoria. |
| [modelo.js](../modelo.js), [placa.js](../placa.js) y [maquina.js](../maquina.js) | Representan el equipo. La portada usa `ligera` si WebGL falla. Las animaciones no miden masa ni envían órdenes USB. |
| [tienda.html](../tienda.html) y [tienda.js](../tienda.js) | `quote` calcula una propuesta, `balance` deriva el saldo de entradas y salidas, `actDeal` gestiona el trato, `download` genera el corte local. |
| [surtido.js](../surtido.js) | Catálogo, unidades, perfiles de uso y validación de artículos de ejemplo. Separar alimentos, alérgenos, alimento animal y limpieza requiere equipos y controles propios. |
| [folio.js](../folio.js) | `issue` prepara el pedido, `accept` coteja el aviso simulado, `verdict` valida cantidades y `deliver` registra la salida. Es el módulo que ejercitan las [pruebas](../tests/folios.test.cjs). |
| [rutas.js](../rutas.js) y [costos.js](../costos.js) | Red, búsqueda y reparto económico de ejemplo. Sin rastreo de camiones ni cotizaciones vinculantes. |

## Estados de la tienda interactiva

```mermaid
stateDiagram-v2
    [*] --> select
    select --> setup: Configurar si corresponde
    setup --> select: Volver o terminar ajustes
    select --> waiting: issue
    waiting --> select: cancel
    waiting --> waiting: Aviso ajeno o inválido
    waiting --> paid: accept válido
    paid --> ready: Porción preparada
    ready --> ready: Peso o capacidad por revisar
    ready --> transfer: Verter si corresponde
    transfer --> done: deliver
    ready --> done: Entrega directa
    done --> select: Otro pedido
```

Los identificadores son los de la interfaz. Al recuperar una operación marcada `paid` o `transfer`, la tienda simulada vuelve a `ready`. Reanudar un dibujo no demuestra que una compuerta física esté cerrada. Ante una entrega física incierta habría que parar y conciliar antes de cualquier segundo intento.

## Cómo se cuenta

- La tienda parte de una existencia por producto. **Saldo = inicial + recibido − entregado.** Los cálculos conservan gramos o mililitros según el producto. El cobro se expresa internamente en centavos.
- Una confirmación pendiente de entrega se informa por separado. La salida usa la cantidad neta entregada, que puede incluir una diferencia de cortesía. Un faltante del proveedor se aclara sin sumar mercancía no recibida.
- Los folios de esta demo pertenecen a una sola visita. `sessionStorage` se puede borrar o modificar. Ni el identificador local ni el CSV sirven para autorizar pagos reales.

El [plan de crecimiento](plan.md) explica cómo separar una reserva de la salida y probar dos máquinas sin vender dos veces el mismo cuarto.
