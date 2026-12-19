'use client'

import Link from 'next/link'
import styles from './AccesoMiembros.module.css'

type Props = {
  texto?: string
}

export default function AccesoMiembros({
  texto = 'Crea una cuenta gratuita o inicia sesión para ver el marketplace, directorio, precios y reportes del mercado porcino.',
}: Props) {
  return (
    <div className={styles.wrap}>
      <div className={styles.card}>
        <div className={styles.badge} aria-hidden="true">
          <svg width="40" height="46" viewBox="0 0 40 46" fill="none">
            <defs>
              <linearGradient id="oroEscudo" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F5D98A" />
                <stop offset="55%" stopColor="#E0AE3C" />
                <stop offset="100%" stopColor="#C68A1E" />
              </linearGradient>
            </defs>
            <path d="M20 1l17 6v15c0 11-7 19-17 23C10 41 3 33 3 22V7l17-6z" fill="url(#oroEscudo)" />
            <rect x="12" y="21" width="16" height="13" rx="3" fill="#1B2F4E" />
            <path d="M15 21v-3a5 5 0 0 1 10 0v3" stroke="#1B2F4E" strokeWidth="2.6" fill="none" />
            <circle cx="20" cy="27" r="1.8" fill="#F5D98A" />
          </svg>
        </div>
        <h2 className={styles.title}>Acceso Exclusivo para Miembros</h2>
        <p className={styles.text}>{texto}</p>
        <div className={styles.actions}>
          <Link href="/registro" className={styles.primary}>
            Crear Cuenta
          </Link>
          <Link href="/login" className={styles.secondary}>
            Iniciar Sesión
          </Link>
        </div>
      </div>
    </div>
  )
}
