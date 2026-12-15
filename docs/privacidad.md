[Inicio](../README.md) / Privacidad · [Guía para visitantes](../privacidad.html) · [Seguridad](../SECURITY.md)

# Mapa de datos y obligaciones de un piloto

**Revisión técnica del 14 de diciembre de 2026.** Esta matriz distingue el comportamiento de la demostración y los requisitos pendientes para una operación privada en México. El aviso integral del futuro servicio necesita responsable, domicilio, finalidades, proveedores y canales reales. La guía de la demo no sustituye ese aviso ni acredita cumplimiento.

## Datos que intervienen hoy

| Flujo y finalidad | Datos y lugar | Permanencia y control |
|---|---|---|
| Mostrar el sitio | GitHub Pages registra direcciones IP por seguridad. No se observó analítica propia en el recorrido revisado. | El proveedor administra sus registros. Consultar [GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages#data-collection) y su [política](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement). |
| Probar el frijol | Estado fijo del pedido en memoria y CSV de ejemplo. | Se reinicia al recargar. El archivo descargado queda en el dispositivo. |
| Ensayar compras y ventas | En la pestaña, `adc.golondrina.folio.v4` guarda escenario, catálogo añadido, precios, folios ficticios, movimientos, tratos y fletes. | [sessionStorage](https://developer.mozilla.org/en-US/docs/Web/API/Window/sessionStorage) puede sobrevivir a una recarga o restauración. Reiniciar demo sustituye el estado por valores iniciales. |
| Buscar rutas y cambiar costos | Texto de búsqueda y parámetros del ejercicio en la interfaz local. | El mapa permite borrar la búsqueda. Al seguir enlaces externos se aplican las políticas del destino. |
| Descargar el corte | El CSV de la tienda puede incluir el texto introducido como nombre de producto. | El visitante controla sus copias. Usar datos sintéticos y revisar el archivo antes de compartirlo. |
| Mostrar evidencia | Material audiovisual ya revisado, ficha y cifras de prueba. El identificador parcial visible permite relacionar fotogramas. | El material es público y puede copiarse. Revisar fotogramas, metadatos, transcripción y derechos antes de reutilizar. Los datos bancarios y el registro original se mantienen separados. |

## Diseño para personas productoras, fleteras y comercios

- **Público** · Alias de organización, producto, unidad y zona amplia. Si una zona y un cultivo identifican a una sola familia, ampliar la zona u ocultarla. No publicar domicilio, nombre de contacto, ubicación de parcela, matrícula, horarios, coordenadas ni ruta en tiempo real.
- **Durante un acuerdo** · Compartir con las partes autorizadas solo el punto de entrega necesario y el contacto temporal. Caducar el acceso al cerrar la entrega. Separar evidencia de verificación de la ficha comercial. Registrar quién consultó la información y con qué finalidad.
- **Identidad y pago** · Evitar conservar copias de identificaciones o cuentas cuando baste el resultado de verificación. Restringir identificadores de pago y conciliación. Un identificador seudónimo sigue requiriendo protección cuando pueda vincularse a una persona.
- **Acceso equitativo** · Evitar recopilar origen étnico o pertenencia indígena como requisito para vender. Permitir atención asistida, avisos comprensibles y alternativas para quien no tenga conectividad. Separar calidad del lote de reputación de la persona.

## México · Verificaciones antes de tratar datos personales reales

La referencia para particulares es la [LFPDPPP vigente](https://www.diputados.gob.mx/LeyesBiblio/pdf/LFPDPPP.pdf), publicada el 20 de marzo de 2025 y con última reforma indicada del 14 de noviembre de 2025. Revisar nuevamente al lanzar y determinar el régimen aplicable a cada participante, incluido cualquier organismo público.

| Tema | Trabajo pendiente | Evidencia exigida al equipo |
|---|---|---|
| Finalidad, proporcionalidad y consentimiento · arts. 5–13 | Identificar responsable por tratamiento y base aplicable. Distinguir servicio de promoción. Revisar consentimiento expreso para información financiera o patrimonial y expreso por escrito para datos sensibles, salvo excepción aplicable. Evitar campos innecesarios. | Inventario con finalidad, justificación, roles, versión del aviso y prueba de consentimiento o excepción. |
| Información · arts. 14–17 | Preparar aviso integral con identidad y domicilio del responsable, datos y sensibles, finalidades, mecanismos para limitar uso o divulgación, derechos ARCO y comunicación de cambios. Para captura electrónica, ofrecer el simplificado con las fracciones I a IV del artículo 15 y acceso al integral. Prever datos indirectos. | Probar la pantalla previa a la captura y una vía accesible en el mostrador. Registrar versión y fecha. |
| Seguridad y confidencialidad · arts. 18–20 | Medidas físicas, administrativas y técnicas según riesgo, formación, acceso por función y revisiones. Si una vulneración afecta significativamente derechos patrimoniales o morales, informar de inmediato a las personas titulares afectadas. | Simulacro de incidente, lista de responsables, canal privado de contacto, registro de hechos y medidas. |
| Acceso, rectificación, cancelación y oposición · arts. 21–34 | Designar persona o departamento. Habilitar canal privado, acreditar identidad de forma proporcional y atender revocación y limitación de uso. Resolver en hasta 20 días hábiles y, si procede, hacer efectiva la respuesta en los 15 hábiles siguientes. Cada plazo admite una ampliación justificada por una vez y por igual periodo. | Ejercicio con solicitud ficticia desde recepción hasta respuesta, ejecución, bloqueo o supresión y revisión de copias. |
| Encargados y transferencias · arts. 35–36 | Distinguir proveedores que actúan por encargo de terceros responsables, identificar países, subencargos, contratos, finalidades y consentimiento o excepción de cada transferencia. | Mapa de destinatarios y contratos revisados, incluyendo pagos, mensajería, nube y transporte. |

Para el diseño contractual revisar también el [Reglamento](https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LFPDPPP.pdf) en lo compatible con la ley vigente. Determinar los plazos concretos por categoría junto con asesoría legal y fiscal. Definir desde qué evento se cuentan, bloqueo, eliminación, tratamiento en respaldos y responsable de probar el borrado. No fijar una retención única para pedidos, fiscalidad y rutas.

## Referencias internacionales

| Referencia | Aplicación práctica propuesta |
|---|---|
| [ISO/IEC 27001](https://www.iso.org/standard/27001) y [ISO/IEC 27701](https://www.iso.org/standard/27701) | Inventario de activos, propietarios de riesgos, controles, revisión periódica y evidencias de gestión de privacidad. |
| [OWASP ASVS](https://asvs.owasp.org/downloads/) | Definir antes del piloto un perfil verificable de autenticación, autorización por comercio, protección de datos, validación, registro y configuración. |
| [RGPD, arts. 3, 25 y 32](https://eur-lex.europa.eu/eli/reg/2016/679/oj/spa) | Evaluar alcance territorial si hay establecimiento en la Unión, oferta dirigida a personas allí o seguimiento de su comportamiento. Adoptar minimización y protección por defecto como prácticas de diseño. |

Estas referencias no atribuyen una certificación ISO ni establecen automáticamente la aplicación del RGPD a una tienda de León. Antes del piloto deben revisarse el servicio concreto y sus obligaciones adicionales con profesionales competentes.
