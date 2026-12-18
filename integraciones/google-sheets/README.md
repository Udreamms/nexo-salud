# Google Sheet de leads (CRM simple)

La landing simple (`frontend/public/landing/simple/`) envía cada caso a una aplicación web de Google Apps Script. El script guarda el lead como fila nueva en la hoja **Leads** (Estado = "Nuevo") y le manda un correo a Andrea con un botón para escribirle por WhatsApp.

## Instalar (cuenta admin.nexosalud@gmail.com)

1. Crear la Google Sheet **Leads Nexo Salud**.
2. **Extensiones → Apps Script**, borrar lo que haya, pegar [`Codigo.gs`](Codigo.gs) y **Guardar**.
3. Elegir la función **probar** → **Ejecutar** → aceptar permisos. Debe aparecer una fila en la hoja *Leads* y llegar un correo.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: *yo*. Acceso: *Cualquier usuario*. Copiar la URL que termina en `/exec`.
5. Poner esa URL en `LEAD_WEBHOOK` dentro de `frontend/public/landing/simple/index.html`.

Si cambias el código después, usa **Implementar → Administrar implementaciones → Editar → Versión nueva** para mantener la misma URL.

## Columnas

Fecha · Nombre · WhatsApp · Previsión · Sueldo líquido · Busca · Grupo · Edades · Fuente · Campaña · Estado · Notas

Estados: Nuevo, Respondió, Llamada, Cambio, Perdido. "Fuente" y "Campaña" vienen de `utm_source` y `utm_campaign` del anuncio.

## Cómo envía la landing

`fetch(LEAD_WEBHOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead) })`. Con `no-cors` la página no puede leer la respuesta: para confirmar que funciona, revisa la hoja y el correo.
