'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { esCorreoAdmin } from '../../lib/admins'
import Logo from '../../components/Logo'
import ui from '../../components/ui.module.css'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [verPassword, setVerPassword] = useState(false)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [revisando, setRevisando] = useState(true)
  const [sesion, setSesion] = useState<string | null>(null)

  useEffect(() => {
    const revisar = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        if (data.session?.user?.email) {
          setSesion(data.session.user.email)
        } else if (localStorage.getItem('token_porcicultores')) {
          setSesion('')
        } else {
          setSesion(null)
        }
      } catch {
        setSesion(null)
      }
      setRevisando(false)
    }
    revisar()
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setCargando(true)
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (authError) {
        setError('Correo o contraseña incorrectos. Verifica tus datos.')
        setCargando(false)
        return
      }
      localStorage.setItem('token_porcicultores', 'activo_usuario')
      window.location.href = esCorreoAdmin(data.user?.email) ? '/admin/tabs' : '/perfil'
    } catch {
      setError('No se pudo iniciar sesión. Intenta de nuevo.')
      setCargando(false)
    }
  }

  const cerrarSesion = async () => {
    localStorage.removeItem('token_porcicultores')
    await supabase.auth.signOut()
    setSesion(null)
  }

  if (revisando) {
    return (
      <div className={ui.page}>
        <div className={ui.empty}>Cargando...</div>
      </div>
    )
  }

  return (
    <div className={ui.authPage}>
      <div className={ui.authCard}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
          <Logo href={null} tamano="pequeno" />
        </div>

        <h1 className={ui.authTitle}>Iniciar Sesión</h1>
        <p className={ui.authSub}>Entra a tu cuenta de Porcicultores RD</p>

        {sesion !== null ? (
          <>
            <div className={ui.okBox} style={{ marginBottom: '16px', textAlign: 'center' }}>
              Ya tienes una sesión iniciada.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <Link href="/perfil" className={ui.submitRed} style={{ textAlign: 'center' }}>
                Ir a Mi Perfil
              </Link>
              {esCorreoAdmin(sesion) && (
                <Link href="/admin/tabs" className={ui.btnNavy} style={{ width: '100%' }}>
                  Abrir Panel Admin
                </Link>
              )}
              <button type="button" onClick={cerrarSesion} className={ui.btnGhost} style={{ width: '100%' }}>
                Cerrar Sesión
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleLogin}>
            <div className={ui.formField}>
              <label className={ui.formLabel} htmlFor="email">Correo electrónico <span className={ui.required}>*</span></label>
              <input
                id="email"
                type="email"
                className={ui.input}
                required
                autoComplete="email"
                placeholder="correo@ejemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className={ui.formField}>
              <label className={ui.formLabel} htmlFor="password">Contraseña <span className={ui.required}>*</span></label>
              <div style={{ position: 'relative' }}>
                <input
                  id="password"
                  type={verPassword ? 'text' : 'password'}
                  className={ui.input}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  style={{ paddingRight: '44px' }}
                />
                <button
                  type="button"
                  onClick={() => setVerPassword((v) => !v)}
                  aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                  style={{
                    position: 'absolute',
                    right: '10px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    background: 'none',
                    border: 'none',
                    color: '#7A8CA3',
                    display: 'flex',
                    padding: '4px',
                  }}
                >
                  {verPassword ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            {error && <div className={ui.errorBox} style={{ marginBottom: '14px' }}>{error}</div>}

            <button type="submit" className={ui.submitRed} disabled={cargando}>
              {cargando ? 'Entrando...' : 'Iniciar Sesión'}
            </button>
          </form>
        )}

        <p className={ui.authTerms}>
          <Link href="/recuperar" className={ui.authLink}>¿Olvidaste tu contraseña?</Link>
        </p>
        <p className={ui.authTerms}>
          ¿No tienes cuenta? <Link href="/registro" className={ui.authLink}>Crear cuenta</Link>
        </p>
      </div>
    </div>
  )
}
