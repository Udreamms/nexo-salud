# Google Sheet de leads (CRM simple)

Las landings (`frontend/public/landing/simple/` y `frontend/public/landing/con-planes/cotiza.html`) envían cada caso a una aplicación web de Google Apps Script. La landing simple pide primero a quién quieres proteger, luego nombre y WhatsApp, y al final la situación; desde el contacto manda el caso cada vez que la persona cambia algo, siempre con el mismo ID: el script crea la fila la primera vez y después completa esa misma fila. Así queda el contacto aunque la persona no termine. **Una sola fila por persona:** si alguien vuelve otro día o desde otro celular con el mismo WhatsApp (con o sin +56 o espacios), se actualiza su fila de siempre en vez de crear otra; no se tocan el Estado que puso el equipo, las Notas, la Fecha ni el ID original, y no se manda un segundo correo. **Botón de WhatsApp:** el botón verde de la landing (y "Escríbenos por WhatsApp" en Preguntas) primero pide el número y luego abre WhatsApp; esa persona queda en la hoja con Estado "WhatsApp directo" y Abrió WhatsApp = "Sí, directo". Si después llena el formulario, se completa esa misma fila. En el formulario, nombre y apellido y WhatsApp son obligatorios. Cuando termina, la fila pasa a Estado "Nuevo" y el script manda un **correo** de aviso a admin.nexosalud@gmail.com (una sola vez) con los datos del caso y un enlace para escribirle a la persona por WhatsApp con el saludo ya escrito. El aviso automático por WhatsApp queda para más adelante, con la API oficial de WhatsApp de Meta.

## Instalar (cuenta admin.nexosalud@gmail.com)

1. Crear la Google Sheet **Leads Nexo Salud**.
2. **Extensiones → Apps Script**, borrar lo que haya, pegar [`Codigo.gs`](Codigo.gs) y **Guardar**.
3. Elegir la función **probar** → **Ejecutar** → aceptar permisos (hoja y correo). Debe aparecer una fila en la hoja *Leads* y llegar un correo.
4. **Implementar → Nueva implementación → Aplicación web**. Ejecutar como: *yo*. Acceso: *Cualquier usuario*. Copiar la URL que termina en `/exec`.
5. Poner esa URL en `LEAD_WEBHOOK` dentro de `frontend/public/landing/simple/index.html` y de `frontend/public/landing/con-planes/cotiza.html`.

Si cambias el código después, usa **Implementar → Administrar implementaciones → Editar → Versión nueva** para mantener la misma URL.

## Actualizar el script (misma URL /exec)

1. Abrir la hoja **Leads Nexo Salud** → **Extensiones → Apps Script**.
2. Borrar todo el código y pegar el nuevo [`Codigo.gs`](Codigo.gs) → **Guardar**.
3. **Implementar → Administrar implementaciones** → lápiz (Editar) → Versión: **Nueva versión** → **Implementar**. La URL `/exec` no cambia.
4. Las filas, el Estado y las Notas que ya existen no se tocan. Las columnas nuevas (Personas, Paso alcanzado, Abrió WhatsApp) se agregan solas al final de la hoja con el primer envío.

## Instalación actual

Hoja **Leads Nexo Salud** en admin.nexosalud@gmail.com, proyecto de Apps Script **Leads Nexo Salud**, publicado como aplicación web. La URL `/exec` ya está en las dos landings.

## Columnas

Fecha · Nombre · WhatsApp · Previsión · Sueldo líquido · Busca · Grupo · Personas · Edades · Planes vistos · Paso alcanzado · Abrió WhatsApp · Landing · Fuente · Medio · Campaña · Contenido · Término · Consentimiento · ID · Estado · Notas · Última actualización

Estados: Incompleto (paso X de Y), Nuevo, Respondió, Llamada, Cambio, Perdido. "Incompleto" es alguien que dejó su contacto pero no terminó: llámalo igual. Si cambias el Estado a mano, el script ya no lo toca, y nunca pisa la columna Notas. "Clic WhatsApp" marca a quien abrió el chat de Nexo desde la landing con planes sin dejar sus datos (no se manda correo). "Fuente", "Medio", "Campaña", "Contenido" y "Término" vienen de los `utm_*` del anuncio.

Si la hoja ya existía con menos columnas, el script agrega las que falten al final; no hay que tocarla a mano.

## Cómo envía la landing

`fetch(LEAD_WEBHOOK, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(lead) })`. Con `no-cors` la página no puede leer la respuesta: para confirmar que funciona, revisa la hoja y el correo.
