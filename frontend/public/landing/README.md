# Landings de campaña (v1)

Dos versiones HTML autocontenidas de la landing de Nexo Salud para campañas de Meta y Google. Ambas usan el mismo diseño del sitio original (`legacy/web-nexo/` en la raíz del repo).

| Carpeta | Qué hace | Qué necesita para salir |
| --- | --- | --- |
| [`simple/`](simple) | Una sola página. Formulario de 3 pasos (situación actual, grupo familiar, contacto) que guarda el lead y abre WhatsApp con el caso escrito. No calcula planes. | Número de WhatsApp (`WSP_NEXO`), destino del lead (`LEAD_WEBHOOK` o backend), IDs de GA4 / Pixel de Meta. |
| [`con-planes/`](con-planes) | Portada con calculadora + `cotiza.html` con los 3 mejores planes y botón directo a WhatsApp. Barra de avance informativa (Tus datos → Tus planes → Habla con tu asesora). | Lo mismo que `simple/`, más la base de planes real (hoy son 6 planes de muestra). |

Ambas leen los UTM de la URL y los adjuntan al lead y al mensaje de WhatsApp (`Ref:`). Los eventos `cotizador_inicio`, `cotizador_paso` y `lead_whatsapp` se envían a `dataLayer`, `gtag` y `fbq` si están instalados.

Pendientes de contenido: nombre y N° de registro de la asesora, razón social / RUT / correo para la política de privacidad.
