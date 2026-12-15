# Contribuir sin mezclar la demo y la operación

Empieza con el [recorrido local](README.md) y consulta el [mapa de módulos](docs/arquitectura.md). Una descripción pequeña y una prueba reproducible valen más que una captura de un banco.

1. Identifica el recorrido afectado, el estado inicial y el resultado esperado. Trabaja en una rama y usa datos inventados.
2. Mantén unidades enteras. Si cambias una transición, prueba la ruta normal, el rechazo y un segundo intento. Si añades un campo, documenta dónde se guarda, quién lo ve y cómo se elimina.
3. Actualiza el diagrama Mermaid junto con el código. Si cambia el límite entre cliente, comercio y proveedor, añade una decisión en [docs/adr](docs/adr/0001-separacion.md) con contexto, alternativas y reversión.
4. Ejecuta [los controles](docs/pruebas.md). Revisa en móvil, teclado, movimiento reducido y vista ligera. Los recursos del simulador deben funcionar sin servicios externos.
5. Selecciona solo las rutas previstas. Revisa [seguridad](SECURITY.md) antes del primer envío. Para material nuevo verifica autorización de uso, identidad de autores, metadatos, pantallas y audio.

## En la propuesta de cambio

- Qué mejora para la persona que compra, vende, produce o transporta.
- Qué comportamiento queda probado y cuál sigue siendo una hipótesis.
- Datos que entran o salen, cambios de permisos y plazo de conservación.
- Pruebas ejecutadas y resultado con datos ficticios.
- Cómo volver a la última versión revisada sin perder inventario ni duplicar operaciones.

No cambies el video o sus capítulos sin cotejar también la presentación y la ficha del jurado. No uses una cuenta de cobro real para las pruebas del repositorio.
