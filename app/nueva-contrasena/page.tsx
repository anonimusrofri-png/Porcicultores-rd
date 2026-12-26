'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

export default function NuevaContrasena() {
  const [password, setPassword] = useState('')
  const [confirmar, setConfirmar] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const actualizar = async () => {
    if (!password || password !== confirmar) {
      setError('Las contraseñas no coinciden.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setError('')
    setCargando(true)

    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      setError('Error al actualizar la contraseña. Intenta de nuevo.')
    } else {
      setEnviado(true)
    }
    setCargando(false)
  }

  if (enviado) {
    return (
      <main className={ui.authPage}>
        <div className={ui.authCard}>
          <h1 className={ui.authTitle}>Contraseña actualizada</h1>
          <p className={ui.authSub}>Tu contraseña se actualizó correctamente.</p>
          <div className={ui.actionRow}>
            <Link href="/login" className={ui.btnGreen}>Iniciar sesión</Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={ui.authPage}>
      <div className={ui.authCard}>
        <h1 className={ui.authTitle}>Nueva contraseña</h1>
        <p className={ui.authSub}>Ingresa tu nueva contraseña de acceso.</p>

        <div className={ui.formField}>
          <label className={ui.formLabel} htmlFor="password">Nueva contraseña</label>
          <input
            id="password"
            className={ui.input}
            type="password"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <div className={ui.formField}>
          <label className={ui.formLabel} htmlFor="confirmar">Confirmar contraseña</label>
          <input
            id="confirmar"
            className={ui.input}
            type="password"
            placeholder="Repite la contraseña"
            value={confirmar}
            onChange={(e) => setConfirmar(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && actualizar()}
          />
          {confirmar && confirmar !== password && (
            <p className={ui.hint} style={{ color: '#B02A3C' }}>Las contraseñas no coinciden.</p>
          )}
        </div>

        {error && <div className={ui.errorBox} style={{ marginBottom: 12 }}>{error}</div>}

        <button
          type="button"
          className={ui.submitRed}
          onClick={actualizar}
          disabled={cargando || !password || password !== confirmar}
        >
          {cargando ? 'Actualizando...' : 'Actualizar contraseña'}
        </button>

        <p className={ui.authTerms}>
          <Link href="/login" className={ui.authLink}>← Volver al login</Link>
        </p>
      </div>
    </main>
  )
}
