import Link from 'next/link'
import styles from './Logo.module.css'

type Props = {
  href?: string | null
  tamano?: 'normal' | 'pequeno'
}

export default function Logo({ href = '/', tamano = 'normal' }: Props) {
  const contenido = (
    <span className={`${styles.logo} ${tamano === 'pequeno' ? styles.pequeno : ''}`}>
      <img src="/logo-emblem.svg" alt="" className={styles.emblem} width={58} height={58} />
      <span className={styles.text}>
        <span className={styles.name}>
          PORCICULTORES <span className={styles.dot}>·</span> <span className={styles.rd}>RD</span>
        </span>
        <span className={styles.tagline}>EL MERCADO DEL SECTOR PORCINO DOMINICANO</span>
        <span className={styles.sectors}>COMPRA · VENTA · PRECIOS · SERVICIOS</span>
      </span>
    </span>
  )

  if (!href) return contenido

  return (
    <Link href={href} aria-label="Porcicultores RD - Inicio" className={styles.link}>
      {contenido}
    </Link>
  )
}
