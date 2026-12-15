[Inicio](../README.md) / Pruebas · [Flujo de CoDi](prueba-codi.md) · [Operación](operacion.md)

# Verificar la demo sin dinero ni llaves

Desde la raíz, con Python 3.10 o superior y Node.js 22 o superior, ejecuta los dos comandos siguientes. No instalan paquetes, no consultan al proveedor de pagos y no requieren cuentas.

```sh
python comprobar.py
node --test tests/folios.test.cjs tests/rescate.test.cjs
```

| Control | Alcance | Límite |
|---|---|---|
| [comprobar.py](../comprobar.py) | Comprueba recursos de siete páginas, enlaces internos, política de referencia, capítulos, huellas de ambos MP4, ejemplo de corte y estructura de los diagramas. Si hay Git, controla archivos rastreados de riesgo y excepciones. | No renderiza Mermaid, no acciona botones y no inspecciona el interior de todos los archivos binarios. |
| [Folios](../tests/folios.test.cjs) | 18 casos con objetos ficticios. Emisión, cancelación, avisos inválidos, repetidos o ajenos, entrega única, capacidad, disponibilidad, cantidad neta, cortesía y atención asistida. | No acredita concurrencia entre cajas ni conexión a pey. |
| [Automatización](../.github/workflows/verificar.yml) | En cambios de la rama principal y propuestas de cambio, comprueba archivos, JavaScript y patrones de secretos en el historial obtenido. | Requiere GitHub Actions habilitado. No bloquea una combinación si el repositorio no exige el control. |

Las [ocho pruebas de recuperación](../tests/rescate.test.cjs) cubren atascos, apagones e intentos repetidos con datos sintéticos. [La práctica](../pruebas.html#entrega) simula una pestaña y un pedido. No conecta una báscula física ni demuestra persistencia transaccional. El [registro](../pruebas.html#pago) resume la bitácora del equipo y el CSV de la sesión directa. No es un comprobante firmado por el proveedor. La [comparación](../pruebas.html#fila) distingue hipótesis de atención y mediciones de interfaz.

Las **17 pruebas** que cita la [ficha del jurado](../evidencia.html) pertenecen al verificador privado que usó respuestas ficticias. Es una batería distinta. No están incluidas en los 18 casos ni se pide a quien clona el repositorio que haga otro cobro.

## Probar las pantallas

Arranca `python -m http.server 8000 --bind 127.0.0.1` desde una copia limpia de los archivos públicos. No compartas el servidor de desarrollo. En el navegador abre [el mostrador](http://127.0.0.1:8000/).

| Paso | Resultado esperado |
|---|---|
| En portada, acercarse a Arduino y volver al centro | Cambia la guía. Si el navegador no admite WebGL, sigue disponible la vista ligera. |
| Simular y esperar | 250 g medidos y 10.00 kg en el inventario. |
| Verter y descargar | El CSV usa coma, identifica la simulación e informa una sola salida. |
| Reiniciar la demostración | 0 g medidos, 10.00 kg y enlace de corte oculto. |
| En la tienda, añadir avena de ejemplo, recargar y exportar | El producto reaparece si hay almacenamiento de sesión. El corte dinámico de Calc usa punto y coma. |
| Reiniciar la tienda y confirmar | Se retiran las operaciones y el catálogo añadido. El archivo ya descargado queda en el dispositivo. |
| Abrir video, ficha y guía de datos | Los enlaces internos funcionan. Si el servidor local no admite saltos del video, usar el [reproductor publicado](https://alexjarry97.github.io/abasto-del-campo/video.html). |

Ejemplo de la fila fija que genera la portada, sin información de una cuenta real.

```csv
Modo,Producto,Inicio_g,Entregado_g,Final_g,Salidas,Ingreso_MXN
Simulación,Frijol negro,10000,250,9750,1,0.00
```

## Control previo de secretos

Con [Gitleaks](https://github.com/gitleaks/gitleaks) 8.30.1, revisar lo preparado y el historial completo. Las comprobaciones de un clon superficial no cubren todos los cambios. Ejecutar el primer comando después de seleccionar archivos concretos.

```sh
gitleaks git --pre-commit --staged --redact=100 --no-banner .
git rev-parse --is-shallow-repository
git rev-list --all --count
gitleaks git --log-opts="--all" --redact=100 --no-banner .
```

Detener la publicación si hay alertas sin explicar, errores de lectura o menos commits de los previstos, incluso con código de salida cero. Revisar por separado material visual y metadatos. Ver [cómo actuar ante un incidente](../SECURITY.md).

Para revisar los diagramas usa la vista previa de Markdown de GitHub o un renderizador local compatible con [Mermaid en GitHub](https://docs.github.com/en/get-started/writing-on-github/working-with-advanced-formatting/creating-diagrams). No pegar material confidencial en editores públicos.
