'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../lib/supabase'

export default function Home() {
  const [estaLogueado, setEstaLogueado] = useState(false)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const verificarSesion = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      const tokenLocal = localStorage.getItem('token_porcicultores')
      if (session || tokenLocal) {
        setEstaLogueado(true)
      } else {
        setEstaLogueado(false)
      }
      setCargando(false)
    }
    verificarSesion()
  }, [])

  if (cargando) {
    return (
      <div style={{ textAlign: 'center', padding: '50px', color: '#64748B', fontFamily: 'sans-serif' }}>
        Cargando plataforma...
      </div>
    )
  }

  return (
    <div style={{ width: '100%', minHeight: '100vh', backgroundColor: '#F8FAFC', fontFamily: "system-ui, -apple-system, sans-serif", display: 'flex', flexDirection: 'column' }}>
      {/* Barra superior azul oscuro */}
      <header style={{ backgroundColor: '#0B2545', color: '#FFFFFF', padding: '12px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Link href="/" style={{ display: 'flex', alignItems: 'center', gap: '10px', textDecoration: 'none' }}>
          <img
            src="/logo.png"
            alt="Porcicultores RD"
            style={{ width: '44px', height: '44px', borderRadius: '8px', backgroundColor: '#FFFFFF', objectFit: 'contain' }}
          />
        </Link>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          {estaLogueado ? (
            <>
              <Link href="/perfil" style={{ color: '#FFFFFF', textDecoration: 'none', fontSize: '14px', fontWeight: '600' }}>
                Mi Perfil
              </Link>
              <Link href="/admin" style={{ backgroundColor: '#C81D25', color: '#FFFFFF', padding: '8px 16px', borderRadius: '20px', textDecoration: 'none', fontSize: '13px', fontWeight: '700' }}>
                Panel Admin
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" style={{ color: '#FFFFFF', textDecoration: 'none', fontSize: '14px', fontWeight: '600' }}>
                Iniciar Sesión
              </Link>
              <Link href="/registro" style={{ backgroundColor: '#C81D25', color: '#FFFFFF', padding: '8px 16px', borderRadius: '20px', textDecoration: 'none', fontSize: '13px', fontWeight: '700' }}>
                Crear Cuenta
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Banner principal azul */}
      <section style={{ backgroundColor: '#0B5ED7', color: '#FFFFFF', padding: '64px 24px', textAlign: 'center' }}>
        <h1 style={{ fontSize: '36px', fontWeight: '800', margin: '0 0 12px 0', lineHeight: '1.2' }}>
          El mercado del sector<br />porcino dominicano
        </h1>
        <p style={{ fontSize: '16px', color: '#E0ECFF', margin: '0 auto 28px auto', maxWidth: '520px', lineHeight: '1.5' }}>
          Conectamos compradores, vendedores y servicios del sector porcino en RD
        </p>

        <div style={{ display: 'flex', gap: '14px', justifyContent: 'center', flexWrap: 'wrap' }}>
          <Link
            href="/marketplace"
            style={{ backgroundColor: '#C81D25', color: '#FFFFFF', padding: '12px 26px', borderRadius: '8px', textDecoration: 'none', fontSize: '15px', fontWeight: '700' }}
          >
            Ver Marketplace
          </Link>
          {!estaLogueado && (
            <Link
              href="/registro"
              style={{ backgroundColor: 'rgba(255,255,255,0.18)', color: '#FFFFFF', padding: '12px 26px', borderRadius: '8px', textDecoration: 'none', fontSize: '15px', fontWeight: '700', border: '1px solid rgba(255,255,255,0.5)' }}
            >
              Crear Cuenta
            </Link>
          )}
        </div>
      </section>

      {/* Sección "Que puedes hacer aquí" */}
      <main style={{ flex: 1, padding: '48px 24px', maxWidth: '960px', width: '100%', margin: '0 auto' }}>
        <h2 style={{ textAlign: 'center', color: '#0B2545', fontSize: '22px', fontWeight: '800', margin: '0 0 28px 0' }}>
          Que puedes hacer aqui
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
          <Link
            href="/marketplace"
            style={{ backgroundColor: '#EBF3FF', borderRadius: '14px', padding: '24px 20px', textAlign: 'center', textDecoration: 'none', border: '1px solid #D6E4FF' }}
          >
            <h3 style={{ color: '#0B2545', fontSize: '16px', fontWeight: '700', margin: '0 0 6px 0' }}>
              Marketplace
            </h3>
            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
              Compra y vende cerdos
            </p>
          </Link>

          <Link
            href="/directorio"
            style={{ backgroundColor: '#EAF7EA', borderRadius: '14px', padding: '24px 20px', textAlign: 'center', textDecoration: 'none', border: '1px solid #D3EDD3' }}
          >
            <h3 style={{ color: '#0B2545', fontSize: '16px', fontWeight: '700', margin: '0 0 6px 0' }}>
              Directorio
            </h3>
            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
              Veterinarias y servicios
            </p>
          </Link>

          <Link
            href="/precios"
            style={{ backgroundColor: '#FFF6DC', borderRadius: '14px', padding: '24px 20px', textAlign: 'center', textDecoration: 'none', border: '1px solid #FBE9B7' }}
          >
            <h3 style={{ color: '#0B2545', fontSize: '16px', fontWeight: '700', margin: '0 0 6px 0' }}>
              Precios
            </h3>
            <p style={{ color: '#475569', fontSize: '13px', margin: 0 }}>
              Precios por provincia
            </p>
          </Link>
        </div>
      </main>
    </div>
  )
}