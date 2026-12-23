import type { Metadata } from "next";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { enlaceWhatsapp } from "@/lib/contacto";
import styles from "./privacidad.module.css";

export const metadata: Metadata = { title: "Política de privacidad · Nexo Salud" };

// Mismo texto que la política de la landing simple (public/landing/simple/index.html).
// Si cambias uno, cambia el otro.
export default function PrivacidadPage() {
  const whatsapp = (
    <a href={enlaceWhatsapp()} target="_blank" rel="noopener noreferrer">
      WhatsApp
    </a>
  );

  return (
    <>
      <Header />
      <main className={styles.main}>
        <h1>Política de privacidad</h1>
        <p>
          Última actualización: diciembre de 2026. Responsable del tratamiento: Nexo Salud. Puedes
          contactarnos por {whatsapp} o por Instagram @nexo.salud.
        </p>

        <h2>Qué datos pedimos</h2>
        <p>
          Tu nombre y tu número de WhatsApp; tu Isapre o Fonasa actual; un rango de tu sueldo; qué te
          importa más en un plan; y las edades de las personas que quieres proteger. No te pedimos RUT
          ni información sobre tu salud. También registramos datos de navegación y de la campaña por
          la que llegaste (por ejemplo, el anuncio), mediante herramientas de medición como las de
          Meta y Google.
        </p>

        <h2>Para qué los usamos</h2>
        <p>
          Para contactarte por WhatsApp, preparar tu comparación de planes, resolver tus dudas y, si
          tú lo decides, ayudarte con la cotización oficial. Los datos de navegación los usamos para
          medir y mejorar nuestras campañas.
        </p>

        <h2>Con quién los compartimos</h2>
        <p>
          Con la asesora autorizada por la Superintendencia de Salud que atiende tu caso. Solo los
          compartimos con una Isapre si tú decides avanzar con una cotización oficial y lo autorizas.
          No vendemos tus datos.
        </p>

        <h2>Dónde guardamos tus datos</h2>
        <p>
          Guardamos tus datos en Google Workspace (Google Sheets y Gmail), un servicio que usamos para
          ordenar las cotizaciones y avisar a tu asesora. Sus servidores pueden estar fuera de Chile.
          Google solo los guarda por encargo nuestro y no los usa para otros fines. Solo Nexo Salud y
          tu asesora tienen acceso.
        </p>

        <h2>Base y plazo</h2>
        <p>
          Tratamos tus datos con tu consentimiento, que entregas al marcar la casilla del formulario,
          y puedes retirarlo cuando quieras. Los guardamos mientras sean necesarios para asesorarte y,
          como máximo, 24 meses.
        </p>

        <h2>Tus derechos</h2>
        <p>
          Puedes pedir acceder a tus datos, corregirlos, eliminarlos u oponerte a su uso, conforme a
          la legislación chilena de protección de datos personales. Escríbenos por {whatsapp} o por
          Instagram @nexo.salud y te respondemos.
        </p>
      </main>
      <Footer />
    </>
  );
}
