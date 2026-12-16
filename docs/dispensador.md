[Inicio](../README.md) / Dispensador · [Simulador](arquitectura.md) · [Plan de crecimiento](plan.md)

# Una tolva, una jarra, una entrega

**Diseño propuesto para el primer prototipo físico.** La página muestra una estación virtual. El video permite comprobar la integración de pago con una entrega virtual. Las piezas, el firmware y las mediciones de esta guía todavía requieren un banco de pruebas.

El primer ensayo cabe en un mostrador. Se pide un cuarto de frijol, se pesa en una jarra de la tienda y se transfiere al frasco del cliente. ¿Por qué dos recipientes? La jarra permite trabajar con una tara conocida. Si el frasco es pequeño, el producto puede esperar en ella mientras llega ayuda.

| Pedido en pantalla | Porción apartada | Entrega registrada |
|:---:|:---:|:---:|
| ![Propuesta de estación de mesa](../mesa.webp) | ![Jarra intermedia](../jarra.webp) | ![Frasco del cliente](../frasco.webp) |
| 10,000 g iniciales | 250 g en jarra | 9,750 g disponibles en el ejemplo |

## Por dónde viaja el frijol

Las líneas continuas muestran el producto. Las punteadas representan señales de control, medición o intervención. El peso se mide debajo de la jarra. El soporte de la tolva se apoya aparte para que su propia carga quede fuera de la medición.

```mermaid
flowchart TB
    subgraph producto["Recorrido del frijol"]
        H["Tolva de un solo producto"] --> G["Compuerta deslizante"]
        G --> J["Jarra con tara conocida"]
        J -->|Transferencia supervisada| F["Frasco del cliente"]
    end
    subgraph control["Banco propuesto"]
        L["Laptop · registro por folio"] -.->|USB serie| A["Arduino"]
        A -.->|Posición| M["Servomotor"]
        C["Celda de carga"] -.-> X["Amplificador de señal"]
        X -.->|Lectura| A
        A -.->|Peso y estado| L
    end
    M -.-> G
    J -.->|Carga sobre la plataforma| C
    P["Cierre manual independiente"] -.-> G
```

| Conjunto | Pregunta para el primer ensayo | Qué medir o registrar |
|---|---|---|
| Tolva y salida | ¿Se forma un puente de granos? | Flujo con distintos niveles de llenado y número de atascos. |
| Compuerta y servo | ¿Cuánto cae después del cierre? | Lectura al ordenar el cierre y peso final estable. |
| Plataforma y sensor | ¿La vibración del soporte altera la lectura? | Cero antes y después de cada ciclo y peso de referencia. |
| Jarra y frasco | ¿Se puede transferir toda la porción? | Presencia, capacidad comprobada y resultado de la entrega. |
| Controlador y laptop | ¿Qué pasa si se pierde el acuse? | Último estado persistido y actuación observada por folio. |

El corte anticipado se calibra con datos. Si al cerrar siguen cayendo granos, el residuo de un ensayo se calcula como **peso estable menos peso al ordenar el cierre**. Para la siguiente serie se propone cerrar cerca de 250 g menos el residuo estimado. Hay que volver a medir al cambiar de lote. Faltan pruebas para fijar una tolerancia.

## Cuándo se puede mover la compuerta

Usar folios sintéticos y un verificador de prueba. Separar el permiso de pesar del permiso de entregar ayuda a detectar cobros duplicados, retiros de jarra y entregas inciertas.

```mermaid
sequenceDiagram
    actor T as Tendero
    participant L as Laptop
    participant V as Verificador simulado
    participant U as Estación
    T->>L: Solicitar 250 g con folio nuevo
    L->>V: Comprobar folio e importe
    V-->>L: Resultado
    alt Falta confirmación o ya se atendió el folio
        L-->>T: Mostrar estado y mantener cerrada la salida
    else Confirmado y pendiente de pesaje
        L->>U: Comprobar jarra y tara
        U-->>L: Estado del equipo
        alt Equipo listo
            L->>L: Registrar inicio para el folio
            L->>U: Dosificar una sola vez
            U-->>L: Cierre y peso estable
            L->>V: Revalidar el mismo folio
            alt Peso aceptable, frasco suficiente y pago vigente
                L-->>T: Autorizar transferencia
                T->>L: Confirmar entrega al frasco
                L->>L: Registrar una salida y cerrar folio
            else Hay alguna discrepancia
                L-->>T: Retener y revisar la porción
            end
        else Jarra ausente o lectura inestable
            L-->>T: Corregir antes de pesar
        end
    end
```

Si se pierde la comunicación después de mover la compuerta, marcar la orden para **revisión manual**. Antes de reintentar, comprobar dónde quedó el producto y conciliar el folio. En un equipo físico, distinguir existencias en tolva, porciones reservadas, mermas y entregas. En el simulador la salida contable ocurre al transferir al frasco.

## Hoja de pruebas propuesta

| Escenario | Resultado esperado |
|---|---|
| Solicitud pendiente o repetida | Ninguna apertura adicional. |
| Jarra retirada durante la caída | Interrumpir la salida, retener el folio y evaluar la porción. |
| Frasco de 200 g para un pedido de 250 g | Mantener en jarra hasta disponer de otro recipiente. |
| Falla de energía o de USB | Verificar el cierre, impedir el rearranque automático y conciliar el último estado. |
| Confirmación repetida tras entregar | Una salida en el corte para el mismo folio. |

```csv
folio_sintetico,lote,nivel_inicial,tara_g,objetivo_g,cierre_g,estable_g,entregado_g,duracion_s,incidencia,resultado
```

Empezar con el mecanismo vacío y comprobar el cierre manual. Después, ensayar con material de prueba y una báscula independiente. Conservar también los ciclos fallidos. Antes de ampliar la estación conviene revisar la distribución del error de peso, la frecuencia de atascos y el tiempo por porción. La [matriz de pruebas del software](pruebas.md) cubre el comportamiento virtual.
