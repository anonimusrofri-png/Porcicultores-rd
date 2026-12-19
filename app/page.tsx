'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../lib/supabase'
import { esCorreoAdmin } from '../lib/admins'
import styles from './home.module.css'

const enlacesNav = [
  { label: 'Inicio', href: '/', activo: true },
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'Directorio', href: '/directorio' },
  { label: 'Precios', href: '/precios' },
  { label: 'Servicios', href: '/directorio' },
  { label: 'Sobre Nosotros', href: '/quienes-somos' },
]

function IconoMenu() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  )
}

function IconoCerrar() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

function IconoIdioma() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h9M8.5 5v1.2c0 3.1-1.7 5.9-4.5 7.6" />
      <path d="M5.8 9.8c1.4 2.4 3.4 4.2 5.9 5.2" />
      <path d="M12.5 19.5l4.2-9.5 4.2 9.5" />
      <path d="M14 16.5h5.4" />
    </svg>
  )
}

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
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [esAdmin, setEsAdmin] = useState(false)
  const [etiquetaMarketplace, setEtiquetaMarketplace] = useState('1,200+ publicaciones')

  useEffect(() => {
    let activo = true

    const actualizarAdmin = (correo?: string | null) => {
      if (activo) setEsAdmin(esCorreoAdmin(correo))
    }

    const verificarSesion = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        actualizarAdmin(data.session?.user?.email)
      } catch {
        actualizarAdmin(null)
      }
    }
    verificarSesion()

    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, session) => {
      actualizarAdmin(session?.user?.email)
    })

    return () => {
      activo = false
      suscripcion.subscription.unsubscribe()
    }
  }, [])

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
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link
        href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
        rel="stylesheet"
      />

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link href="/" className={styles.brand} aria-label="Porcicultores RD - Inicio">
            <img src="/logo-web.svg" alt="" className={styles.brandMark} width={56} height={56} />
            <span className={styles.brandText}>
              <span className={styles.brandName}>
                PORCICULTORES <span className={styles.brandDot}>·</span>{' '}
                <span className={styles.brandRd}>RD</span>
              </span>
              <span className={styles.brandSub}>EL MERCADO DEL SECTOR PORCINO DOMINICANO</span>
            </span>
          </Link>

          <nav className={styles.nav} aria-label="Menú principal">
            {enlacesNav.map((enlace) => (
              <Link
                key={enlace.label}
                href={enlace.href}
                className={`${styles.navLink} ${enlace.activo ? styles.navLinkActive : ''}`}
                aria-current={enlace.activo ? 'page' : undefined}
              >
                {enlace.label}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            <Link href="/perfil" className={styles.profileLink}>
              Mi Perfil
            </Link>
            {esAdmin && (
              <Link href="/admin" className={styles.adminBtn}>
                Panel Admin
              </Link>
            )}
            <span className={styles.langIcon} aria-hidden="true">
              <IconoIdioma />
            </span>
          </div>

          <button
            type="button"
            className={styles.menuBtn}
            aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuAbierto}
            aria-controls="menu-movil"
            onClick={() => setMenuAbierto((abierto) => !abierto)}
          >
            {menuAbierto ? <IconoCerrar /> : <IconoMenu />}
          </button>
        </div>

        {menuAbierto && (
          <nav id="menu-movil" className={styles.mobileMenu} aria-label="Menú móvil">
            {enlacesNav.map((enlace) => (
              <Link
                key={enlace.label}
                href={enlace.href}
                className={`${styles.mobileNavLink} ${enlace.activo ? styles.mobileNavActive : ''}`}
                aria-current={enlace.activo ? 'page' : undefined}
                onClick={() => setMenuAbierto(false)}
              >
                {enlace.label}
              </Link>
            ))}
            <div className={styles.mobileDivider} />
            <Link href="/perfil" className={styles.mobileNavLink} onClick={() => setMenuAbierto(false)}>
              Mi Perfil
            </Link>
            {esAdmin && (
              <Link href="/admin" className={styles.mobileAdminBtn} onClick={() => setMenuAbierto(false)}>
                Panel Admin
              </Link>
            )}
          </nav>
        )}
      </header>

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
