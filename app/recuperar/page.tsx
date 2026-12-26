'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

export default function Recuperar() {
  const [email, setEmail] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const handleRecuperar = async () => {
    if (!email) {
      setError('Ingresa tu correo electrónico.')
      return
    }
    setError('')
    setCargando(true)

    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/nueva-contrasena`,
    })

    if (error) {
      setError('Error al enviar el correo. Verifica los datos.')
    } else {
      setEnviado(true)
    }
    setCargando(false)
  }

  if (enviado) {
    return (
      <main className={ui.authPage}>
        <div className={ui.authCard}>
          <h1 className={ui.authTitle}>Revisa tu correo</h1>
          <p className={ui.authSub}>
            Enviamos un enlace de recuperación a <strong>{email}</strong>.
          </p>
          <div className={ui.actionRow}>
            <Link href="/login" className={ui.btnNavy}>Volver al inicio de sesión</Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={ui.authPage}>
      <div className={ui.authCard}>
        <h1 className={ui.authTitle}>Recuperar contraseña</h1>
        <p className={ui.authSub}>Te enviaremos las instrucciones a tu correo.</p>

        <div className={ui.formField}>
          <label className={ui.formLabel} htmlFor="email">Correo electrónico</label>
          <input
            id="email"
            className={ui.input}
            type="email"
            placeholder="ejemplo@correo.do"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleRecuperar()}
          />
        </div>

        {error && <div className={ui.errorBox} style={{ marginBottom: 12 }}>{error}</div>}

        <button type="button" className={ui.submitRed} onClick={handleRecuperar} disabled={cargando}>
          {cargando ? 'Enviando enlace...' : 'Enviar enlace de recuperación'}
        </button>

        <p className={ui.authTerms}>
          <Link href="/login" className={ui.authLink}>← Volver al inicio de sesión</Link>
        </p>
      </div>
    </main>
  )
}
