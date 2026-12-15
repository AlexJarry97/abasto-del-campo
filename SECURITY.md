# Seguridad de La Golondrina

[Arquitectura](docs/arquitectura.md) · [Datos y privacidad](docs/privacidad.md) · [Operación](docs/operacion.md)

## Informar de un problema

**No publiques datos personales, llaves, folios bancarios, comprobantes, QR, volcados ni instrucciones de explotación en un issue o pull request.** Si GitHub ofrece **Security → Report a vulnerability**, usa el [reporte privado](https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/privately-reporting-a-security-vulnerability). Si la opción no está disponible, solicita a quien mantiene el proyecto que habilite un canal privado sin describir el incidente en público. No envíes una transferencia para demostrar un problema.

Al 14 de diciembre de 2026 falta habilitar y probar un canal privado permanente. La ruta de seguridad es distinta del canal de derechos ARCO que requiere el futuro servicio.

## Límite de confianza

La rama principal contiene una demostración pública. Todo lo enviado al navegador, incluidos archivos sin enlace, debe considerarse visible. Los estados de la interfaz, los CSV, el almacenamiento de sesión y las capturas no autorizan pagos ni equipos. Este repositorio funciona sin secretos. No configurar credenciales bancarias ni de pey en la web, el empaquetado o sus tareas automáticas.

## Antes de compartir

1. Usar ejemplos sintéticos. Revisar rutas, autoría de commits, archivos, comentarios, imágenes, URL, PDF, subtítulos, audio y fotogramas. No incluir comprobantes originales ni material privado.
2. Seleccionar archivos concretos. Revisar `git diff --cached --stat` y el contenido localmente. No copiar la carpeta de trabajo completa. Las exclusiones de [.gitignore](.gitignore) solo protegen archivos todavía no rastreados.
3. Ejecutar las [pruebas](docs/pruebas.md) y [Gitleaks](https://github.com/gitleaks/gitleaks) con salida censurada. Comprobar que se recorrió todo el historial esperado y que no se registraron errores de Git.
4. Mantener revisión humana para binarios, protección de ramas y aprobaciones independientes. La automatización después de subir un cambio llega tarde para impedir por sí sola una primera exposición.

La única entrada de [.gitleaksignore](.gitleaksignore) identifica por commit, ruta, regla y línea una constante histórica de `sessionStorage` que Gitleaks interpretó como clave. No contiene una credencial. La excepción es para ese hallazgo concreto. No se excluyen el archivo, su historial posterior ni la regla general.

## Si algo privado llega a publicarse

1. Interrumpir la publicación afectada y avisar en privado. Registrar hora, alcance y responsable sin volver a copiar valores expuestos.
2. Revocar o rotar en el proveedor las credenciales comprometidas y examinar actividad autorizada. Eliminar una línea del último cambio no invalida una credencial.
3. Identificar dónde hay copias, incluidas ramas, historial, Pages, descargas, artefactos, cachés y bifurcaciones. Coordinar cualquier limpieza de historial con las personas responsables. Seguir la [guía de remediación de GitHub](https://docs.github.com/en/code-security/tutorials/remediate-leaked-secrets/remediating-a-leaked-secret).
4. Evaluar el riesgo para las personas y las [obligaciones de información](docs/privacidad.md). No esperar a que termine la limpieza si corresponde informar de inmediato.
5. Verificar de nuevo los archivos efectivamente publicados, documentar el cierre y añadir una prueba de regresión sin datos reales.
