# Nexo Salud

Plataforma para comparar y cotizar planes de Isapre. Monorepo TypeScript con npm workspaces: una API central que usan la web, la app Android y la app iOS.

```
 frontend (Next.js) ──┐
 android (Expo) ──────┼──▶ backend (API /api/v1) ──▶ Firestore
 ios (Expo) ──────────┘            ▲
                                   └── functions (Cloud Functions, triggers y tareas)
```

Lo que falta para la v1 está en [Pendientes](#pendientes), al final de este archivo.

## Estructura

| Carpeta | Responsabilidad | Se despliega en |
| --- | --- | --- |
| [`frontend/`](frontend) | Todo lo web: sitio Next.js 15 + React 19 organizado por *features*, y las landings de campaña en `public/landing/` (`/landing/simple` y `/landing/con-planes`). | Vercel (proyecto 1, Root Directory `frontend`) |
| [`backend/`](backend) | API Express versionada (`/api/v1`): helmet, CORS con lista blanca, rate limit, validación Zod, auth con Firebase ID tokens. | Vercel (proyecto 2) |
| [`android/`](android) | App Android (React Native + Expo, TypeScript). | Google Play |
| [`ios/`](ios) | App iOS (React Native + Expo, TypeScript). | App Store |
| [`api-client/`](api-client) | Cliente tipado de la API, compartido por web y apps. | (librería) |
| [`shared/`](shared) | Tipos y reglas de negocio puras (7%, factores de edad, ranking). | (librería) |
| [`functions/`](functions) | Cloud Functions de Firebase. | Firebase |
| [`firebase/`](firebase) | Reglas de Firestore/Storage, índices y emuladores. | Firebase |
| [`integraciones/`](integraciones) | Script de Google Apps Script que guarda los leads de la landing en una Google Sheet y avisa a la asesora. | Google Sheets |
| [`docs/`](docs) | Arquitectura, seguridad y despliegue. | |
| [`legacy/`](legacy) | Maquetas HTML originales (solo referencia). | |

## Requisitos

Node.js 20 o superior.

## Primeros pasos

```bash
npm install
npm run dev            # frontend en http://localhost:3000
PORT=3010 npm run dev  # frontend en otro puerto, si el 3000 está ocupado
npm run dev:backend    # API en http://localhost:4000
npm run dev:android    # app Android con Expo (requiere Android Studio o un dispositivo)
npm run dev:ios        # app iOS con Expo (requiere macOS con Xcode o Expo Go)
```

Copia cada `.env.example` a `.env.local` (web) o `.env` (backend, android, ios).

## Verificación

```bash
npm run check          # typecheck + pruebas + build de todo
```

| Script | Qué hace |
| --- | --- |
| `npm run typecheck` | Verifica tipos en todos los paquetes (incluidas las apps móviles). |
| `npm test` | Pruebas de `shared`, `api-client` y de la API (seguridad, validación, CORS, rate limit, auth). |
| `npm run build` | Compila librerías, web, backend y functions. |
| `npm run emulators` | Emuladores de Firebase (Firestore 8080, Functions 5001, UI 4001). |

## Más información

- [Arquitectura y seguridad](docs/ARCHITECTURE.md)
- [Despliegue (Vercel, Firebase y tiendas)](docs/DEPLOYMENT.md)

## Pendientes

Estado al 18 de diciembre de 2026. Nexo Pro está en pausa; el foco es la v1 de campañas.

### Hecho

- `frontend/`: sitio Next.js y landings de campaña en `frontend/public/landing/` (`/landing/simple` y `/landing/con-planes`). Se despliega en Vercel con Root Directory `frontend`.
- Landing **simple**: formulario de 3 pasos; "Enviar mi caso →" guarda el lead y la persona se queda en la página. Política de privacidad con "Dónde guardamos tus datos" (Google Workspace) y enlace desde la casilla de consentimiento.
- WhatsApp de Nexo (`56984059026`) configurado en la landing simple, la landing con planes y el botón flotante del sitio (`frontend/src/lib/contacto.ts`).
- Página `/privacidad` en el sitio, con el mismo texto que la política de la landing simple. La enlazan el pie del sitio y la landing con planes.
- Texto de la asesora: "Asesora autorizada por la Superintendencia de Salud" (ya no dice "agente de ventas").
- Google Sheet **Leads Nexo Salud** (cuenta admin.nexosalud@gmail.com) con el script de [`integraciones/google-sheets/`](integraciones/google-sheets) instalado y publicado. Las dos landings tienen su URL en `LEAD_WEBHOOK`. Las dos landings piden nombre y WhatsApp como primer paso (obligatorio). Desde ahí cada dato se guarda solo en la misma fila, aunque la persona no termine (Estado "Incompleto (paso X de Y)"); al terminar pasa a "Nuevo" y sale el correo de aviso. Probado el 18-12-2026 en local en las dos landings, con abandono y con caso terminado.

### 1. Para salir con campañas (landing simple)

- [ ] Aviso automático por WhatsApp: conectar la API oficial de WhatsApp de Meta (cuenta propia). Hoy cada caso llega a la hoja y por correo.
- [ ] Liberar espacio en el Drive de admin.nexosalud@gmail.com: aparece como lleno, y si Gmail se llena dejan de llegar los avisos.
- [ ] Borrar las filas de prueba de la hoja "Leads" antes de lanzar.
- [ ] Sección "Quién te asesora" (hoy oculta en las dos landings): ya dice "Andrea" y "Asesora autorizada por la Superintendencia de Salud", sin `[COMPLETAR]`. Para mostrarla, quitar `display: none` en `<section id="asesora">`; si se quiere, agregar foto y N° de registro de la Superintendencia.
- [ ] Instalar GA4 y el píxel de Meta (faltan los IDs). La landing ya envía los eventos `cotizador_inicio`, `cotizador_paso`, `lead_whatsapp` y `click_whatsapp_directo` si están instalados.
- [ ] Desplegar `frontend` en Vercel y apuntar el dominio www.nexosalud.cl.
- [ ] Definir la URL de los anuncios (por ejemplo `https://www.nexosalud.cl/landing/simple?utm_source=meta&utm_campaign=...`) o mover la landing simple a la portada.

### 2. Contenido

- [ ] Razón social, RUT y correo de contacto para la política de privacidad (hoy el contacto es WhatsApp e Instagram @nexo.salud). Actualizar los dos textos: `/privacidad` y la landing simple.
- [ ] Testimonios de la portada y de la landing con planes: hoy dicen `[COMPLETAR: testimonio…]`.

### 3. Landing con planes (`con-planes/`)

- [ ] Usa 6 planes de muestra; necesita la base de planes real.
- [ ] Mismos pendientes de asesora y medición que la simple.

### 4. Backend (`backend/`, para después de la v1)

- [ ] Cargar la base de planes real (hoy `PLANES_MUESTRA` en `shared/src/constants.ts`).
- [ ] Usar la UF diaria que ya guarda `dailyUfSync` en `config/uf` (hoy fija en `UF_CLP`).
- [ ] Ajustar `POST /api/v1/leads` a los campos de la landing simple (nombre, previsión, rango de sueldo, preferencia) si los leads pasan de la Sheet al backend.
- [ ] `onLeadCreated` solo deja un registro: falta avisar (WhatsApp, correo o CRM).
- [ ] Panel para la asesora: `GET /leads` existe, pero no hay pantalla ni usuarios con rol `agent`.
