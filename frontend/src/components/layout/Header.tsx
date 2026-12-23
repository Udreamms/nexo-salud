import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link href="/inicio" className={styles.brand}>
          <span className={styles.mark}>N</span>
          <span className={styles.name}>nexo</span>
          <span className={styles.sub}>salud</span>
        </Link>
        <nav aria-label="Principal" className={styles.nav}>
          <Link href="/inicio#como">Cómo funciona</Link>
          <Link href="/inicio#preguntas">Preguntas</Link>
        </nav>
        {/* La portada "/" es la landing estática de campañas: se navega con un enlace normal. */}
        <a href="/#cotizar" className={styles.cta}>
          Cotiza tu Isapre <Icon name="arrow" size={18} />
        </a>
      </div>
    </header>
  );
}
