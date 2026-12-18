// Nexo Salud: recibe cada lead de la landing, lo guarda en la hoja "Leads" y avisa a Andrea por correo.
// Se pega en la Google Sheet: Extensiones > Apps Script. Ver la guía en este mismo folder (README.md).

const CORREO_AVISOS = 'admin.nexosalud@gmail.com';
const NOMBRE_HOJA = 'Leads';
const COLUMNAS = ['Fecha', 'Nombre', 'WhatsApp', 'Previsión', 'Sueldo líquido', 'Busca', 'Grupo', 'Edades', 'Fuente', 'Campaña', 'Estado', 'Notas'];

function doPost(e) {
  try {
    const lead = JSON.parse(e.postData.contents);
    const fono = String(lead.whatsapp || '').replace(/\D/g, '');
    if (!lead.nombre || fono.length < 11) return ContentService.createTextOutput('ignorado');

    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = libro.getSheetByName(NOMBRE_HOJA) || libro.insertSheet(NOMBRE_HOJA);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(COLUMNAS);
      hoja.setFrozenRows(1);
    }

    const edades = (lead.edades || []).map(p => (p.rel === 'titular' ? 'titular' : p.rel) + ' ' + p.edad).join(', ');
    hoja.appendRow([
      new Date(), lead.nombre, '+' + fono, lead.prevision || '', lead.rango_sueldo || '', lead.preferencia || '',
      lead.grupo || '', edades, lead.utm_source || 'web', lead.utm_campaign || '', 'Nuevo', ''
    ]);

    const primerNombre = String(lead.nombre).trim().split(' ')[0];
    const saludo = 'Hola ' + primerNombre + ', soy Andrea de Nexo Salud. Recibí tu caso de la web y en breve te envío tus mejores opciones de Isapre.';
    const linkWsp = 'https://wa.me/' + fono + '?text=' + encodeURIComponent(saludo);

    const html =
      '<p><b>Nuevo caso desde la web</b></p>' +
      '<p>Nombre: ' + lead.nombre + '<br>WhatsApp: +' + fono +
      '<br>Hoy está en: ' + (lead.prevision || '-') + '<br>Sueldo líquido: ' + (lead.rango_sueldo || '-') +
      '<br>Busca: ' + (lead.preferencia || '-') + '<br>Grupo: ' + (lead.grupo || '-') + ' (' + edades + ')' +
      '<br>Vino de: ' + (lead.utm_source || 'web') + ' ' + (lead.utm_campaign || '') + '</p>' +
      '<p><a href="' + linkWsp + '">Escribirle por WhatsApp ahora</a></p>' +
      '<p>Recuerda cambiar el Estado en la hoja: Nuevo, Respondió, Llamada, Cambio o Perdido.</p>';

    MailApp.sendEmail({ to: CORREO_AVISOS, subject: 'Nuevo lead: ' + lead.nombre + ' (' + (lead.prevision || 'sin previsión') + ')', htmlBody: html });
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('error');
  }
}

// Prueba manual: en Apps Script elige "probar" y aprieta Ejecutar. Debe aparecer una fila y llegar un correo.
function probar() {
  doPost({ postData: { contents: JSON.stringify({
    nombre: 'Prueba Nexo', whatsapp: '+56912345678', prevision: 'Fonasa', rango_sueldo: '$1.000.000 a $1.500.000',
    preferencia: 'equilibrio', grupo: 'yo', edades: [{ rel: 'titular', edad: 32 }], utm_source: 'prueba', utm_campaign: ''
  }) } });
}
