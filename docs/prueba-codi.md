[Inicio](../README.md) / Integración · [Ficha de evidencia](https://alexjarry97.github.io/abasto-del-campo/evidencia.html) · [Pruebas locales](pruebas.md)

# Qué habilitó el pago de un centavo

En la sesión del 14 de diciembre de 2026 se generó una solicitud CoDi mediante la API de pey en producción. El pagador autorizó en su banco. La consulta del comercio y la entrega virtual se registraron en un entorno privado. Aquí se publica el resultado y el contrato lógico de esa prueba.

```mermaid
sequenceDiagram
    participant C as Cliente
    participant M as Mostrador
    participant P as pey
    participant G as Equipo virtual
    participant I as Inventario
    M->>P: Solicitud de 0.01 MXN
    P-->>M: Identificador y QR
    M-->>C: QR en privado
    C->>C: Autorizar en banco
    loop Pago pendiente
        M->>P: Consultar QR
        P-->>M: Estado
    end
    M->>P: Cotejar detalle
    alt Pago único válido
        M->>G: Preparar 250 g
        G-->>M: Jarra lista
        M->>P: Verificar de nuevo
        alt Mismo pago
            M->>G: Verter al frasco
            G-->>M: Entrega terminada
            M->>I: Registrar una salida de 250 g
            I-->>M: Quedan 9750 g
        else Hay incertidumbre
            M->>M: Parar y conciliar
        end
    else Falta confirmación
        M->>M: Mantener bloqueo
    end
```

El diagrama resume el flujo observado. Los tiempos dependen de la autorización y del proveedor. La simulación pública usa avisos de ejemplo creados en el navegador. Ni NFC ni la notificación de café intervinieron en esta prueba.

## Contrato que verificó el mostrador

| Comprobación | Condición para continuar |
|---|---|
| Operaciones del QR | Debe poder identificarse una sola operación pagada y comprobarse el detalle. Una respuesta pendiente no habilita la jarra. |
| Correspondencia | Coinciden identificador, QR, pedido, propósito, fecha admisible, método CoDi, tipo de cobro, estado, moneda MXN e importe de un centavo. |
| Segunda consulta | Después del peso debe corresponder a la misma transacción antes de verter. Consultar otra vez es distinto de solicitar otro cobro. |
| Registro | El libro local de prueba limita la salida al pedido verificado. Repetir la comprobación no debe producir otra salida. |

El circuito privado usó consultas a la API y un libro SQLite de prueba. No se afirma que haya un webhook desplegado, una venta comercial o tolerancia a fallos de hardware. Los formatos de un futuro servicio deben contrastarse con la [documentación de pey](https://docs.pey.mx/) y validarse con datos sintéticos antes de habilitar credenciales.

## Leer los dos cortes

| [Original](https://alexjarry97.github.io/abasto-del-campo/prueba-completa.html#prueba) | [Comercial](https://alexjarry97.github.io/abasto-del-campo/video.html#prueba) | Evento | Saldo virtual |
|---|---|---|---:|
| 00:49.96 | 00:49.96 | Solicitud del QR | 10,000 g |
| 01:21.52 | 01:05.52 | Confirmación | 10,000 g |
| 01:29.20 | 01:13.20 | Jarra con 250 g | 10,000 g |
| 01:32.28 | 01:16.28 | Revalidación y vertido | 10,000 g |
| 01:35.84 | 01:19.84 | Salida registrada | 9,750 g |

La [grabación original](../Abasto-del-Campo.mp4) conserva la espera. El [comercial](../La-Golondrina.mp4) omite 16 segundos y lo señala en pantalla. Ambas ediciones muestran la misma prueba. La animación ilustra una entrega física todavía por validar. El centavo no paga una porción comercial. No se necesita repetir una transferencia para evaluar el código público.
