# Google Sheet de leads (CRM simple)

Las landings (`frontend/public/landing/simple/` y `frontend/public/landing/con-planes/cotiza.html`) envían cada caso a una aplicación web de Google Apps Script. Las landings piden nombre y WhatsApp como primer paso y desde ahí mandan el caso cada vez que la persona cambia algo, siempre con el mismo ID: el script crea la fila la primera vez y después completa esa misma fila. Así queda el contacto aunque la persona no termine. Cuando termina, la fila pasa a Estado "Nuevo" y el script le manda un **correo** a Andrea (una sola vez) con los datos del caso y un enlace para escribirle a la persona por WhatsApp con el saludo ya escrito. El aviso automático por WhatsApp queda para más adelante, con la API oficial de WhatsApp de Meta.

## Instalar (cuenta admin.nexosalud@gmail.com)

1. Crear la Google Sheet **Leads Nexo Salud**.
2. **Extensiones → Apps Script**, borrar lo que haya, pegar [`Codigo.gs`](Codigo.gs) y **Guardar**.
3. Elegir la función **probar** → **Ejecutar** → aceptar permisos (hoja y correo). Debe aparecer una fila en la hoja *Leads* y llegar un correo.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: *yo*. Acceso: *Cualquier usuario*. Copiar la URL que termina en `/exec`.
5. Poner esa URL en `LEAD_WEBHOOK` dentro de `frontend/public/landing/simple/index.html` y de `frontend/public/landing/con-planes/cotiza.html`.

Si cambias el código después, usa **Implementar → Administrar implementaciones → Editar → Versión nueva** para mantener la misma URL.

## Instalación actual

Hoja **Leads Nexo Salud** en admin.nexosalud@gmail.com, proyecto de Apps Script **Leads Nexo Salud**, publicado como aplicación web. La URL `/exec` ya está en las dos landings.

## Columnas

Fecha · Nombre · WhatsApp · Previsión · Sueldo líquido · Busca · Grupo · Edades · Planes vistos · Landing · Fuente · Medio · Campaña · Contenido · Término · Consentimiento · ID · Estado · Notas · Última actualización

Estados: Incompleto (paso X de Y), Nuevo, Respondió, Llamada, Cambio, Perdido. "Incompleto" es alguien que dejó su contacto pero no terminó: llámalo igual. Si cambias el Estado a mano, el script ya no lo toca, y nunca pisa la columna Notas. "Clic WhatsApp" marca a quien abrió el chat de Nexo desde la landing con planes sin dejar sus datos (no se manda correo). "Fuente", "Medio", "Campaña", "Contenido" y "Término" vienen de los `utm_*` del anuncio.

Si la hoja ya existía con menos columnas, el script agrega las que falten al final; no hay que tocarla a mano.

## Cómo envía la landing

`fetch(LEAD_WEBHOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead) })`. Con `no-cors` la página no puede leer la respuesta: para confirmar que funciona, revisa la hoja y el correo.
