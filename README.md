![Tolva de frijol con jarra sobre una báscula](docs/portada.svg)

# Abasto del Campo · La Golondrina

**Un cuarto de frijol, sin hacer otra fila.**

[Probar el mostrador](https://alexjarry97.github.io/abasto-del-campo/) · [Ver el cobro real](https://alexjarry97.github.io/abasto-del-campo/video.html#prueba) · [Revisar la evidencia](https://alexjarry97.github.io/abasto-del-campo/evidencia.html) · [Presentación](presentacion.pdf)

Doña Lucha pide 250 g de frijol. Mientras se llena la jarra, Toño puede atender a otra persona. **¿Cuándo pasan de 40 a 39 los cuartos que le quedan a la tienda?** Cuando el frijol llega al frasco. Si llega dos veces el mismo aviso de pago, la tienda debe registrar una sola salida.

Este repositorio contiene el **simulador web** del Hackatón México 2026 y la grabación de una prueba de integración en León, Guanajuato. Se puede explorar sin cuenta, teléfono ni dinero.

| 1 · Pedido | 2 · Pesaje | 3 · Entrega |
|:---:|:---:|:---:|
| ![Tolva de mesa con una jarra vacía](mesa.webp) | ![Porción en la jarra de la tienda](jarra.webp) | ![Frasco con la porción entregada](frasco.webp) |
| 10 kg en tienda | 250 g en jarra · Aún 10 kg | 9.75 kg · Una salida |

## Qué se probó

El 14 de diciembre de 2026 se solicitó y verificó **$0.01 MXN real** por CoDi vía pey en un entorno separado. La prueba habilitó una entrega virtual. El centavo probó la conexión. El ingreso por venta de producto fue **$0.00 MXN**.

El [comercial](https://alexjarry97.github.io/abasto-del-campo/video.html) muestra la prueba desde [00:52](https://alexjarry97.github.io/abasto-del-campo/video.html#prueba) y abrevia 16 segundos de espera. Los enlaces de esta tabla abren la **grabación original** con la espera completa. La solicitud aparece en 00:49.96 y la salida se registra en 01:35.84.

| En la grabación original | Qué observar |
|---|---|
| [00:47 · Pedido](https://alexjarry97.github.io/abasto-del-campo/prueba-completa.html#prueba) | Se genera la solicitud. El QR y la autorización bancaria quedan en privado. |
| [01:21 · Confirmación](https://alexjarry97.github.io/abasto-del-campo/prueba-completa.html#confirmacion) | El verificador reconoce el pago. La jarra virtual se llena. |
| [01:32 · Entrega](https://alexjarry97.github.io/abasto-del-campo/prueba-completa.html#inventario) | Se comprueba el mismo pago antes de servir. El corte pasa de 10,000 a 9,750 g. |

La web simula los cobros. El verificador real, sus credenciales y el registro privado quedan fuera de este repositorio. **El equipo físico está por construir.** Faltan mediciones en comercios para cuantificar la espera, la precisión y el beneficio para las familias productoras.

## Del simulador a la mesa de pruebas

Para construir el primer equipo, empieza por la [guía del dispensador](docs/dispensador.md). Separa la orden de pesaje de la entrega al cliente. Incluye el recorrido de los granos, las señales entre componentes y una hoja de pruebas para cuando tengamos el equipo.

## Entra por el código

```mermaid
flowchart TB
    A["Pedido de 250 g"] --> B["Pago simulado y pesaje"]
    B --> D{"¿Se entregó el frijol?"}
    D -->|Todavía no| E["10 kg · 40 cuartos"]
    D -->|Sí| F["9.75 kg · 39 cuartos"]
    F --> G["Corte CSV · Una salida"]
```

| Quiero… | Empezar aquí |
|---|---|
| Seguir el flujo sin ver el video | [Arquitectura y estados](docs/arquitectura.md) · [Código de folios](folio.js) |
| Entender el centavo y el inventario | [Secuencia de la prueba](docs/prueba-codi.md) · [Reglas y pruebas](docs/pruebas.md) |
| Saber qué se guarda y cómo se borra | [Datos de la demo](https://alexjarry97.github.io/abasto-del-campo/privacidad.html) · [Matriz de privacidad](docs/privacidad.md) |
| Revisar seguridad o contribuir | [Seguridad](SECURITY.md) · [Guía de cambios](CONTRIBUTING.md) |
| Preparar otra tienda o el dispensador | [Decisión de arquitectura](docs/adr/0001-separacion.md) · [Plan de crecimiento](docs/plan.md) · [Publicación](docs/operacion.md) |

## Ejecutar en tu equipo

Requiere Python 3.10 o posterior para servir y verificar los archivos. Para las pruebas de folios usa Node.js 22 o posterior. La interfaz ya trae sus recursos y [Three.js](vendor/LICENSE). No requiere instalar paquetes ni configurar claves.

```sh
git clone --branch continuidad https://github.com/AlexJarry97/abasto-del-campo.git
cd abasto-del-campo
python comprobar.py
node --test tests/folios.test.cjs tests/rescate.test.cjs
python -m http.server 8000 --bind 127.0.0.1
```

Abre [127.0.0.1:8000](http://127.0.0.1:8000/). En Windows puedes sustituir `python` por `py` y en otros sistemas por `python3`. Detén el servidor con **Ctrl+C**.

1. Pulsa **Simular pago CoDi**. La jarra debe marcar 250 g y la tienda, 10.00 kg.
2. Pulsa **Pasar a mi frasco**. Comprueba que quedan 9.75 kg.
3. Descarga el CSV y ábrelo en LibreOffice Calc. Debe mostrar una salida y cero ingresos comerciales.

## De la tienda al campo

[La tienda](https://alexjarry97.github.io/abasto-del-campo/tienda.html#dispensadores) permite ensayar otros productos a granel y el [café para recoger desde el auto](https://alexjarry97.github.io/abasto-del-campo/tienda.html?vista=cafe#dispensadores). En paralelo, la [red de abasto](https://alexjarry97.github.io/abasto-del-campo/tienda.html#mapa) explora cómo conectar a productores, fleteros, molinos, mercados y comercios. Cambia un precio o el flete en [el ejercicio de costos](https://alexjarry97.github.io/abasto-del-campo/tienda.html#costos) y observa quién recibe cuánto.

Son ejemplos para conversar sobre una compra más justa. Los perfiles, recorridos, importes y acuerdos son simulados. La integración comercial de pey para abasto, NFC, notificaciones y el equipo para cada producto requieren validación propia.

Proyecto independiente. Las marcas identifican tecnologías de la prueba. La licencia de Three.js corresponde a esa biblioteca.

## Trabajar en esta rama

[Arquitectura](docs/arquitectura.md) · [Próximos pasos](docs/plan.md) · [Versión del hackatón](https://github.com/AlexJarry97/abasto-del-campo/tree/f5ef930db58c3af51a02e919e0ad54d24540d4a4)

La documentación y el trabajo posterior viven en `continuidad`. Para aportar una mejora, crea una rama desde aquí y dirige la propuesta de cambio a `continuidad`. Incluye un ejemplo reproducible con datos ficticios, el resultado esperado y cómo comprobarlo sin hacer un pago.
