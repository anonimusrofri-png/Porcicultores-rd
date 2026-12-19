'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import styles from './home.module.css'

function IconoBolsa() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 7h12l1.2 12.2a1 1 0 0 1-1 1.1H5.8a1 1 0 0 1-1-1.1L6 7z" />
      <path d="M9 10V6.5a3 3 0 0 1 6 0V10" />
    </svg>
  )
}

function IconoEstetoscopio() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 3v5a4 4 0 0 0 8 0V3" />
      <path d="M9 12v3a5 5 0 0 0 10 0v-2" />
      <circle cx="19" cy="11" r="2" />
      <path d="M4 3h2M12 3h2" />
    </svg>
  )
}

function IconoGrafica() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 19h16" />
      <path d="M6 16l4-4 3 2 5-7" />
      <path d="M14 7h4v4" />
    </svg>
  )
}

export default function Home() {
  const [etiquetaMarketplace, setEtiquetaMarketplace] = useState('1,200+ publicaciones')

  useEffect(() => {
    let activo = true
    const contarPublicaciones = async () => {
      try {
        const { count, error } = await supabase
          .from('publicaciones')
          .select('id', { count: 'exact', head: true })
        if (activo && !error && typeof count === 'number') {
          if (count >= 1200) {
            setEtiquetaMarketplace('1,200+ publicaciones')
          } else if (count === 1) {
            setEtiquetaMarketplace('1 publicación')
          } else {
            setEtiquetaMarketplace(`${count.toLocaleString('es-DO')} publicaciones`)
          }
        }
      } catch {
        // Sin conexión a la base de datos: se mantiene la etiqueta de la portada.
      }
    }
    contarPublicaciones()
    return () => {
      activo = false
    }
  }, [])

  return (
    <div className={styles.page}>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <h1 className={styles.heroTitle}>
            <span>El mercado del sector</span>
            <span>porcino dominicano</span>
          </h1>
          <p className={styles.heroSubtitle}>
            Conectamos compradores, vendedores y servicios del sector porcino en RD
          </p>
          <Link href="/marketplace" className={styles.heroBtn}>
            Ver Marketplace <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>

      <main className={styles.section}>
        <h2 className={styles.sectionTitle}>Qué puedes hacer aquí</h2>

        <div className={styles.cards}>
          <Link href="/marketplace" className={`${styles.card} ${styles.cardBlue}`}>
            <div className={`${styles.iconBox} ${styles.iconBlue}`} aria-hidden="true">
              <IconoBolsa />
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Marketplace</h3>
              <p className={styles.cardDesc}>Compra y vende cerdos</p>
              <span className={`${styles.cardBadge} ${styles.badgeBlue}`}>{etiquetaMarketplace}</span>
            </div>
          </Link>

          <Link href="/directorio" className={`${styles.card} ${styles.cardGreen}`}>
            <div className={`${styles.iconBox} ${styles.iconGreen}`} aria-hidden="true">
              <IconoEstetoscopio />
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Directorio</h3>
              <p className={styles.cardDesc}>Veterinarias y servicios</p>
              <span className={`${styles.cardBadge} ${styles.badgeGreen}`}>Todo el país</span>
            </div>
          </Link>

          <Link href="/precios" className={`${styles.card} ${styles.cardAmber}`}>
            <div className={`${styles.iconBox} ${styles.iconAmber}`} aria-hidden="true">
              <IconoGrafica />
            </div>
            <div className={styles.cardContent}>
              <h3 className={styles.cardTitle}>Precios</h3>
              <p className={styles.cardDesc}>Precios por provincia</p>
              <span className={`${styles.cardBadge} ${styles.badgeAmber}`}>Actualizado hoy</span>
            </div>
          </Link>
        </div>
      </main>

      <footer className={styles.footer}>
        PORCICULTORES RD · EL MERCADO DEL SECTOR PORCINO DOMINICANO
      </footer>
    </div>
  )
}
