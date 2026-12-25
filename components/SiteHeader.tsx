'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { supabase } from '../lib/supabase'
import { esCorreoAdmin } from '../lib/admins'
import Logo from './Logo'
import styles from './SiteHeader.module.css'

const enlaces = [
  { label: 'Inicio', href: '/' },
  { label: 'Marketplace', href: '/marketplace' },
  { label: 'Directorio', href: '/directorio' },
  { label: 'Precios', href: '/precios' },
  { label: 'Reportar', href: '/reportar' },
  { label: 'Servicios', href: '/servicios' },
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

export function IconoIdioma({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4 5h9M8.5 5v1.2c0 3.1-1.7 5.9-4.5 7.6" />
      <path d="M5.8 9.8c1.4 2.4 3.4 4.2 5.9 5.2" />
      <path d="M12.5 19.5l4.2-9.5 4.2 9.5" />
      <path d="M14 16.5h5.4" />
    </svg>
  )
}

export default function SiteHeader() {
  const ruta = usePathname() || '/'
  const [menuAbierto, setMenuAbierto] = useState(false)
  const [esAdmin, setEsAdmin] = useState(false)

  const esActiva = (href: string) => (href === '/' ? ruta === '/' : ruta === href || ruta.startsWith(`${href}/`))

  useEffect(() => {
    let activo = true

    const actualizar = (correo?: string | null) => {
      if (activo) setEsAdmin(esCorreoAdmin(correo))
    }

    const verificar = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        actualizar(data.session?.user?.email)
      } catch {
        actualizar(null)
      }
    }
    verificar()

    const { data: suscripcion } = supabase.auth.onAuthStateChange((_evento, session) => {
      actualizar(session?.user?.email)
    })

    return () => {
      activo = false
      suscripcion.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    setMenuAbierto(false)
  }, [ruta])

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Logo />

        <nav className={styles.nav} aria-label="Menú principal">
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={`${styles.navLink} ${esActiva(enlace.href) ? styles.navActive : ''}`}
              aria-current={esActiva(enlace.href) ? 'page' : undefined}
            >
              {enlace.label}
            </Link>
          ))}
        </nav>

        <div className={styles.actions}>
          <Link
            href="/perfil"
            className={`${styles.profile} ${esActiva('/perfil') ? styles.profileActive : ''}`}
          >
            Mi Perfil
          </Link>
          {esAdmin && (
            <Link href="/admin/tabs" className={styles.adminBtn}>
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
          {enlaces.map((enlace) => (
            <Link
              key={enlace.href}
              href={enlace.href}
              className={`${styles.mobileLink} ${esActiva(enlace.href) ? styles.mobileActive : ''}`}
              aria-current={esActiva(enlace.href) ? 'page' : undefined}
            >
              {enlace.label}
            </Link>
          ))}
          <div className={styles.mobileDivider} />
          <Link href="/perfil" className={styles.mobileLink}>
            Mi Perfil
          </Link>
          {esAdmin && (
            <Link href="/admin/tabs" className={styles.mobileAdmin}>
              Panel Admin
            </Link>
          )}
        </nav>
      )}
    </header>
  )
}
