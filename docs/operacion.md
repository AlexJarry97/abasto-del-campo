[Inicio](../README.md) / Operación · [Seguridad](../SECURITY.md) · [Plan](plan.md)

# Publicar la demostración y preparar el piloto

## Estado del sitio

El 14 de diciembre de 2026, la fuente consultada de GitHub Pages era la raíz de la rama `main` de [AlexJarry97/abasto-del-campo](https://github.com/AlexJarry97/abasto-del-campo), con HTTPS obligatorio y sin compilación de la aplicación. Un cambio en esa rama puede volver a publicar el sitio completo. Conserva `.nojekyll` y las rutas públicas.

Esta configuración sirve para una demostración. [GitHub Pages limita el alojamiento comercial y las transacciones sensibles](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits#usage-limits). Para recibir pedidos, pagos o perfiles reales se necesita un entorno de operación apropiado. No basta con conectar la página a una llave de producción.

## Una actualización reversible

1. Comprobar rama, estado, commit de origen y autorización. Conservar el identificador de la última versión publicada y las huellas SHA-256 de los dos MP4. Revisar cambios en una rama aislada.
2. Hacer las [pruebas](pruebas.md) y revisar los cambios de interfaz y los datos que se publican. Tratar cada archivo rastreado como público, incluso si carece de enlace. No acompañar las notas de entrega con registros privados.
3. Exigir revisión independiente y resultados correctos antes de combinar. Verificar en GitHub que siguen activas la detección y protección de secretos. Configurar la revisión obligatoria de la rama y el canal de seguridad con el titular del repositorio.
4. Después de la autorización y publicación, confirmar el commit servido por Pages. Sin sesión, abrir [portada](https://alexjarry97.github.io/abasto-del-campo/), [tienda](https://alexjarry97.github.io/abasto-del-campo/tienda.html), [video desde la prueba](https://alexjarry97.github.io/abasto-del-campo/video.html#prueba), [original](https://alexjarry97.github.io/abasto-del-campo/prueba-completa.html#prueba), [ficha](https://alexjarry97.github.io/abasto-del-campo/evidencia.html), [PDF](https://alexjarry97.github.io/abasto-del-campo/presentacion.pdf) y la [guía de datos](https://alexjarry97.github.io/abasto-del-campo/privacidad.html). Revisar CSV, saltos de video y móvil.
5. Si falla la versión, detener nuevos cambios, identificar el commit causante y proponer una reversión mediante un nuevo commit revisado. Volver a cotejar cada recurso. Si hay exposición, activar primero el [procedimiento de seguridad](../SECURITY.md). Una reversión no retira el historial.

## Condiciones para un piloto operativo

Los siguientes son criterios propuestos. Requieren pruebas y responsables asignados antes de abrir el servicio.

| Responsable | Debe demostrar | Si no se cumple |
|---|---|---|
| Comercio y privacidad | Responsable y domicilio validados, aviso real, consentimiento o excepción, ARCO probado, contratos y matriz de conservación. | Mantener perfiles ficticios y no captar solicitudes reales. |
| Ingeniería | Ambientes separados, credenciales rotables en servidor, permisos por tienda, segundo factor para administración, sesiones protegidas, límites y pausa de nuevos cobros. | Mantener deshabilitada la emisión. |
| Pagos | Consulta autenticada, cotejo de importes, deduplicación, conciliación de pendientes y protocolo de devolución. | Retener la entrega incierta y evitar otro cobro. |
| Operación | Monitoreo sin datos sensibles, respaldos cifrados, restauración probada y objetivos de recuperación acordados. | No incorporar nuevas estaciones. |
| Hardware | Calibración, paro seguro, limpieza, capacidad, accesibilidad y revisión sanitaria y metrológica según producto y uso. | Mantener entrega virtual o prueba supervisada sin venta. |
| Seguridad | Revisión independiente, canal privado probado, respuesta a incidentes y controles de acceso y privacidad probados con datos ficticios. | Mantener el entorno de pruebas aislado. |

Medir discrepancias por pedido, pagos confirmados sin entrega, recepciones duplicadas y fallos de estación. Evitar registrar cuerpos de API, datos bancarios o domicilios. Los informes deben distinguir entre resultados de laboratorio y resultados de campo.
