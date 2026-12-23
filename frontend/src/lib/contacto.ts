/** WhatsApp de Nexo, solo dígitos con el código de país (el mismo de las landings). */
export const WHATSAPP_NEXO = "56984059026";

export const MENSAJE_WHATSAPP = "Hola, vengo de la web de Nexo Salud y tengo una duda.";

export function enlaceWhatsapp(mensaje: string = MENSAJE_WHATSAPP): string {
  return `https://wa.me/${WHATSAPP_NEXO}?text=${encodeURIComponent(mensaje)}`;
}
