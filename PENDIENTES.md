# Pendientes de Nexo Salud

Estado al 18 de diciembre de 2026. Punto de partida para seguir trabajando. Nexo Pro está en pausa; el foco es la v1 de campañas.

## Hecho

- `frontend/`: sitio Next.js y landings de campaña en `frontend/public/landing/` (`/landing/simple` y `/landing/con-planes`). Se despliega en Vercel con Root Directory `frontend`.
- Landing **simple**: formulario de 3 pasos; "Enviar mi caso →" guarda el lead y la persona se queda en la página. WhatsApp de Nexo configurado (`56984059026`). Política de privacidad con "Dónde guardamos tus datos" (Google Workspace) y enlace desde la casilla de consentimiento.
- Script de la Google Sheet listo en [`integraciones/google-sheets/`](integraciones/google-sheets) con la guía de instalación.

## 1. Para salir con campañas (landing simple)

- [ ] Crear la Google Sheet "Leads Nexo Salud" en admin.nexosalud@gmail.com e instalar el script ([guía](integraciones/google-sheets/README.md)).
- [ ] Poner la URL `/exec` en `LEAD_WEBHOOK` (`frontend/public/landing/simple/index.html`). Hoy está vacía: sin ella los leads solo quedan en el navegador de cada persona y Andrea no recibe nada.
- [ ] Prueba completa: enviar un caso y confirmar que aparece la fila y llega el correo.
- [ ] Sección "Quién te asesora": hoy se ve `[COMPLETAR: nombre de la asesora]` y `N° de registro: [COMPLETAR]`. Falta el apellido y N° de registro de Andrea, y una foto si quiere. El texto dice "Agente de ventas autorizada…"; cambiarlo a "Asesora autorizada por la Superintendencia de Salud" (no usar "agente de ventas").
- [ ] Instalar GA4 y el píxel de Meta (faltan los IDs). La landing ya envía los eventos `cotizador_inicio`, `cotizador_paso`, `lead_whatsapp` y `click_whatsapp_directo` si están instalados.
- [ ] Desplegar `frontend` en Vercel y apuntar el dominio www.nexosalud.cl.
- [ ] Definir la URL de los anuncios (por ejemplo `https://www.nexosalud.cl/landing/simple?utm_source=meta&utm_campaign=...`) o mover la landing simple a la portada.

## 2. Contenido legal

- [ ] Razón social, RUT y correo de contacto para la política de privacidad (hoy el contacto es WhatsApp e Instagram @nexo.salud).

## 3. Landing con planes (`con-planes/`)

- [ ] `WSP_NEXO` y `LEAD_WEBHOOK` siguen vacíos en `cotiza.html`.
- [ ] Usa 6 planes de muestra; necesita la base de planes real.
- [ ] Mismos pendientes de asesora y medición que la simple.

## 4. Backend (`backend/`, para después de la v1)

- [ ] Cargar la base de planes real (hoy `PLANES_MUESTRA` en `shared/src/constants.ts`).
- [ ] Usar la UF diaria que ya guarda `dailyUfSync` en `config/uf` (hoy fija en `UF_CLP`).
- [ ] Ajustar `POST /api/v1/leads` a los campos de la landing simple (nombre, previsión, rango de sueldo, preferencia) si los leads pasan de la Sheet al backend.
- [ ] `onLeadCreated` solo deja un registro: falta avisar (WhatsApp, correo o CRM).
- [ ] Panel para la asesora: `GET /leads` existe, pero no hay pantalla ni usuarios con rol `agent`.
