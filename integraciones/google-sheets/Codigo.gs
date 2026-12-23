// Nexo Salud: recibe cada lead de las landings, lo guarda en la hoja "Leads" y avisa al equipo por correo.
// Se pega en la Google Sheet: Extensiones > Apps Script. Ver la guía en este mismo folder (README.md).
//
// Las landings mandan el caso varias veces mientras la persona avanza (siempre con el mismo ID):
// la primera vez se crea la fila y las siguientes se completa esa misma fila. Así queda guardado
// el contacto aunque la persona no termine. El correo de aviso sale una sola vez, cuando termina.
// Landing simple: 1) a quién proteges, 2) nombre y WhatsApp, 3) situación y envío (abre WhatsApp).

const CORREO_AVISOS = 'admin.nexosalud@gmail.com';
const NOMBRE_HOJA = 'Leads';
const COLUMNAS = [
  'Fecha', 'Nombre', 'WhatsApp', 'Previsión', 'Sueldo líquido', 'Busca', 'Grupo', 'Personas', 'Edades', 'Planes vistos',
  'Paso alcanzado', 'Abrió WhatsApp', 'Landing', 'Fuente', 'Medio', 'Campaña', 'Contenido', 'Término',
  'Consentimiento', 'ID', 'Estado', 'Notas', 'Última actualización'
];
// Columnas que, una vez escritas, no se pisan con los envíos siguientes.
// El ID tampoco: si la persona vuelve otro día (otro ID), se sigue usando su fila original.
const NO_PISAR = ['Fecha', 'Notas', 'ID'];

const BUSCA = { precio: 'Pagar menos', cobertura: 'Mejor cobertura', equilibrio: 'Equilibrio' };
const GRUPOS = { yo: 'Solo yo', pareja: 'En pareja', hijos: 'Con mis hijos', mayores: 'Mayores de 60' };
const PARENTESCO = { titular: 'titular', conyuge: 'pareja', pareja: 'pareja sin AUC', hijo: 'hijo/a', medica: 'carga médica', padre: 'padre/madre', otro: 'otro familiar' };

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const lead = JSON.parse(e.postData.contents);
    const utm = Object.assign({}, lead.utm || {}, {
      utm_source: lead.utm_source || (lead.utm || {}).utm_source || '',
      utm_campaign: lead.utm_campaign || (lead.utm || {}).utm_campaign || ''
    });
    const fono = String(lead.whatsapp || '').replace(/\D/g, '');
    const tieneContacto = !!lead.nombre && fono.length >= 11;
    // Los envíos sin el campo "completo" (versiones anteriores, clic a WhatsApp) cuentan como terminados.
    const completo = lead.completo !== false;

    const edades = (lead.edades || [])
      .filter(p => p && p.edad !== null && p.edad !== undefined)
      .map(p => (PARENTESCO[p.rel] || p.rel) + ' ' + p.edad)
      .join(', ');
    const sueldo = lead.rango_sueldo || (lead.sueldo_liquido ? '$' + Number(lead.sueldo_liquido).toLocaleString('es-CL') : '');
    const planes = (lead.planes || [])
      .map(p => [p.isapre, p.plan, p.valor_uf ? p.valor_uf + ' UF' : ''].filter(Boolean).join(' '))
      .join(' | ');

    // "WhatsApp directo": tocó el botón de WhatsApp de la web y dejó solo su número.
    const directo = lead.origen === 'whatsapp_directo';
    let estado;
    if (!tieneContacto) estado = directo ? 'WhatsApp directo' : 'Clic WhatsApp';
    else if (completo) estado = 'Nuevo';
    else estado = 'Incompleto (paso ' + (lead.paso || 1) + ' de ' + (lead.pasos || 3) + ')';

    const datos = {
      'Fecha': new Date(),
      'Nombre': lead.nombre || '',
      'WhatsApp': fono ? '+' + fono : '',
      'Previsión': lead.prevision || '',
      'Sueldo líquido': sueldo,
      'Busca': BUSCA[lead.preferencia] || lead.preferencia || '',
      'Grupo': GRUPOS[lead.grupo] || lead.protege || lead.grupo || '',
      'Personas': (lead.edades || []).filter(p => p && p.edad !== null && p.edad !== undefined).length || '',
      'Edades': edades,
      'Planes vistos': planes,
      'Paso alcanzado': lead.paso ? lead.paso + ' de ' + (lead.pasos || 3) + (completo ? ' (enviado)' : '') : '',
      'Abrió WhatsApp': lead.whatsapp_abierto ? (directo ? 'Sí, directo' : 'Sí') : '',
      'Landing': lead.landing || '',
      'Fuente': utm.utm_source || '',
      'Medio': utm.utm_medium || '',
      'Campaña': utm.utm_campaign || '',
      'Contenido': utm.utm_content || '',
      'Término': utm.utm_term || '',
      'Consentimiento': lead.consentimiento ? 'Sí' : '',
      'ID': lead.id || '',
      'Estado': estado,
      'Notas': '',
      'Última actualización': new Date()
    };

    // El candado evita que dos envíos seguidos del mismo caso creen dos filas.
    lock.waitLock(20000);
    const antes = guardarFila(datos, completo);
    lock.releaseLock();

    // Correo solo la primera vez que el caso queda terminado.
    const yaAvisado = antes && !estadoPendiente(antes.estado);
    if (tieneContacto && completo && !yaAvisado) {
      try { avisarPorCorreo(lead, datos, fono); } catch (err) { console.error('Correo', err); }
    }
    return ContentService.createTextOutput('ok');
  } catch (err) {
    console.error(err);
    return ContentService.createTextOutput('error');
  } finally {
    try { lock.releaseLock(); } catch (err) {}
  }
}

// Una sola fila por persona: busca primero por ID (mismo registro en curso) y si no, por número de WhatsApp
// (la persona vuelve otro día o desde otro celular). Si la encuentra, la actualiza; si no, crea una nueva.
// Devuelve el estado que tenía antes (o null si es nueva).
function guardarFila(datos, completo) {
  const libro = SpreadsheetApp.getActiveSpreadsheet();
  const hoja = libro.getSheetByName(NOMBRE_HOJA) || libro.insertSheet(NOMBRE_HOJA);
  if (hoja.getLastRow() === 0) {
    hoja.appendRow(COLUMNAS);
    hoja.setFrozenRows(1);
  }
  const titulos = hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0].map(String);
  COLUMNAS.forEach(c => {
    if (titulos.indexOf(c) === -1) {
      titulos.push(c);
      hoja.getRange(1, titulos.length).setValue(c);
    }
  });
  // El apóstrofo inicial hace que Sheets guarde el WhatsApp como texto (si no, lo convierte en número y pierde el +).
  const valor = t => (t === 'WhatsApp' && datos[t] ? "'" + datos[t] : (t in datos ? datos[t] : ''));

  const fila = buscarFilaPorId(hoja, titulos, datos['ID']) || buscarFilaPorWhatsApp(hoja, titulos, datos['WhatsApp']);
  if (!fila) {
    // Valores por defecto solo al crear la fila, para que un envío posterior incompleto no los pise.
    if (!datos['Nombre']) datos['Nombre'] = datos['Estado'] === 'WhatsApp directo' ? '(llegó directo por WhatsApp)' : '(sin datos: solo abrió WhatsApp)';
    if (!datos['Fuente']) datos['Fuente'] = 'web';
    if (!datos['Consentimiento']) datos['Consentimiento'] = 'No';
    hoja.appendRow(titulos.map(valor));
    return null;
  }

  const rango = hoja.getRange(fila, 1, 1, titulos.length);
  const actuales = rango.getValues()[0];
  const estadoAntes = String(actuales[titulos.indexOf('Estado')] || '');
  // Si el equipo ya cambió el Estado a mano (Respondió, Llamada...), no se toca.
  // Un toque al botón de WhatsApp (sin nombre) tampoco cambia el Estado de una fila que ya existía.
  const soloWhatsApp = datos['Estado'] === 'WhatsApp directo' || datos['Estado'] === 'Clic WhatsApp';
  const estadoEditable = estadoPendiente(estadoAntes) && !(soloWhatsApp && estadoAntes !== '');
  const nuevos = titulos.map((t, i) => {
    if (NO_PISAR.indexOf(t) !== -1 && actuales[i] !== '') return actuales[i];
    if (t === 'Estado' && !estadoEditable) return actuales[i];
    // Si el caso ya estaba enviado, un nuevo intento a medias no hace retroceder el paso alcanzado.
    if (t === 'Paso alcanzado' && !estadoEditable && !completo && actuales[i] !== '') return actuales[i];
    const v = valor(t);
    if (v !== '' && v !== null && v !== undefined) return v;
    // Al reescribir el WhatsApp que ya estaba, se le vuelve a poner el apóstrofo para que no pierda el +.
    if (t === 'WhatsApp' && String(actuales[i]).charAt(0) === '+') return "'" + actuales[i];
    return actuales[i];
  });
  rango.setValues([nuevos]);
  return { estado: estadoAntes };
}

// Estados que el formulario todavía puede avanzar (y que aún no generaron correo de aviso).
function estadoPendiente(estado) {
  const e = String(estado || '');
  return e === '' || e.indexOf('Incompleto') === 0 || e === 'WhatsApp directo' || e === 'Clic WhatsApp';
}

function buscarFilaPorId(hoja, titulos, id) {
  const col = titulos.indexOf('ID') + 1;
  const ultima = hoja.getLastRow();
  if (!id || col === 0 || ultima < 2) return 0;
  const celda = hoja.getRange(2, col, ultima - 1, 1).createTextFinder(String(id)).matchEntireCell(true).findNext();
  return celda ? celda.getRow() : 0;
}

// Compara solo los últimos 9 dígitos, así +56 9 1234 5678, 56912345678 y 912345678 cuentan como el mismo número.
function buscarFilaPorWhatsApp(hoja, titulos, whatsapp) {
  const clave = soloNueveDigitos(whatsapp);
  const col = titulos.indexOf('WhatsApp') + 1;
  const ultima = hoja.getLastRow();
  if (!clave || col === 0 || ultima < 2) return 0;
  const valores = hoja.getRange(2, col, ultima - 1, 1).getValues();
  for (let i = 0; i < valores.length; i++) {
    if (soloNueveDigitos(valores[i][0]) === clave) return i + 2;
  }
  return 0;
}

function soloNueveDigitos(v) {
  const d = String(v || '').replace(/\D/g, '');
  return d.length >= 9 ? d.slice(-9) : '';
}

// Enlace para que el equipo le escriba a la persona con el saludo ya escrito (habla Nexo Salud, sin nombres).
function enlaceParaEscribirle(lead, fono) {
  const primerNombre = String(lead.nombre).trim().split(' ')[0];
  const saludo = 'Hola ' + primerNombre + ', te escribimos de Nexo Salud. Recibimos tu caso de la web y en breve te enviamos tus mejores opciones de Isapre.';
  return 'https://wa.me/' + fono + '?text=' + encodeURIComponent(saludo);
}

function avisarPorCorreo(lead, datos, fono) {
  const linkWsp = enlaceParaEscribirle(lead, fono);
  const fila = (k, v) => v ? k + ': ' + esc(v) + '<br>' : '';

  const html =
    '<p><b>Nuevo caso desde la web</b></p>' +
    '<p>' +
    fila('Nombre', datos['Nombre']) + fila('WhatsApp', datos['WhatsApp']) +
    fila('Hoy está en', datos['Previsión']) + fila('Sueldo líquido', datos['Sueldo líquido']) +
    fila('Busca', datos['Busca']) + fila('Grupo', datos['Grupo']) + fila('Edades', datos['Edades']) +
    fila('Planes vistos', datos['Planes vistos']) + fila('Landing', datos['Landing']) +
    fila('Vino de', [datos['Fuente'], datos['Medio'], datos['Campaña']].filter(Boolean).join(' · ')) +
    '</p>' +
    '<p><a href="' + linkWsp + '">Escribirle por WhatsApp ahora</a></p>' +
    '<p>Recuerda cambiar el Estado en la hoja: Nuevo, Respondió, Llamada, Cambio o Perdido.</p>';

  MailApp.sendEmail({
    to: CORREO_AVISOS,
    subject: 'Nuevo lead: ' + lead.nombre + ' (' + (lead.prevision || datos['Grupo'] || 'web') + ')',
    htmlBody: html
  });
}

function esc(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// Prueba manual: en Apps Script elige "probar" y aprieta Ejecutar. Simula una persona que deja su contacto,
// avanza un paso y termina: debe quedar UNA sola fila en estado "Nuevo" y llegar UN correo.
function probar() {
  const base = {
    id: 'prueba-' + Date.now(), landing: 'simple', nombre: 'Prueba Nexo', whatsapp: '+56912345678',
    consentimiento: true, pasos: 3, utm_source: 'prueba', utm_campaign: 'test', utm: { utm_medium: 'manual' }
  };
  const enviar = extra => doPost({ postData: { contents: JSON.stringify(Object.assign({}, base, extra)) } });
  const grupo = { grupo: 'pareja', edades: [{ rel: 'titular', edad: 32 }, { rel: 'conyuge', edad: 30 }] };
  const situacion = { prevision: 'Fonasa', rango_sueldo: '$1.000.000 a $1.500.000', preferencia: 'equilibrio' };
  enviar(Object.assign({ paso: 2, completo: false }, grupo));
  enviar(Object.assign({ paso: 3, completo: false }, grupo, situacion));
  enviar(Object.assign({ paso: 3, completo: true, whatsapp_abierto: true }, grupo, situacion));
}
