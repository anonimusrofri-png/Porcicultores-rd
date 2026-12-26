'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

export default function DejarResena() {
  const [estrellas, setEstrellas] = useState(5)
  const [comentario, setComentario] = useState('')
  const [cargando, setCargando] = useState(false)
  const [enviado, setEnviado] = useState(false)
  const [error, setError] = useState('')

  const destinatario = () => {
    if (typeof window === 'undefined') return ''
    return new URLSearchParams(window.location.search).get('para') || ''
  }

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    const para = destinatario()
    if (!para) {
      setError('Falta el usuario al que quieres calificar. Abre la reseña desde su perfil.')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('Debes iniciar sesión para dejar una reseña.')
      return
    }

    setError('')
    setCargando(true)

    const { error: errorInsert } = await supabase.from('resenas').insert([
      { para_usuario: para, estrellas, comentario: comentario.trim() },
    ])

    if (errorInsert) {
      setError('No se pudo guardar la reseña. Intenta de nuevo.')
    } else {
      setEnviado(true)
    }
    setCargando(false)
  }

  const etiquetas = ['', 'Muy mala', 'Mala', 'Regular', 'Buena', 'Excelente']

  if (enviado) {
    return (
      <main className={ui.authPage}>
        <div className={ui.authCard}>
          <h1 className={ui.authTitle}>¡Gracias!</h1>
          <p className={ui.authSub}>Tu reseña se guardó y ya es visible en el perfil.</p>
          <div className={ui.actionRow}>
            <Link href="/buscar-usuarios" className={ui.btnNavy}>Ver usuarios</Link>
            <Link href="/perfil" className={ui.btnGhost}>Mi perfil</Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={ui.authPage}>
      <div className={ui.authCard}>
        <h1 className={ui.authTitle}>Dejar reseña</h1>
        <p className={ui.authSub}>Califica tu experiencia con este usuario de la comunidad.</p>

        <form onSubmit={enviar}>
          <div className={ui.formField}>
            <span className={ui.formLabel}>Calificación</span>
            <div className={ui.starPick}>
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  className={`${ui.starBtn} ${n <= estrellas ? ui.starBtnActive : ''}`}
                  aria-label={`${n} estrellas`}
                  onClick={() => setEstrellas(n)}
                >
                  ★
                </button>
              ))}
            </div>
            <p className={ui.hint}>{etiquetas[estrellas]} ({estrellas}/5)</p>
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="comentario">Comentario</label>
            <textarea
              id="comentario"
              className={ui.input}
              rows={5}
              placeholder="Cuenta cómo fue el trato, la entrega o la calidad del animal."
              value={comentario}
              onChange={(e) => setComentario(e.target.value)}
            />
            <p className={ui.hint}>Sé claro y respetuoso. Las reseñas falsas se eliminan.</p>
          </div>

          {error && <div className={ui.errorBox} style={{ marginBottom: 12 }}>{error}</div>}

          <button type="submit" className={ui.btnGreen} style={{ width: '100%' }} disabled={cargando}>
            {cargando ? 'Enviando...' : 'Publicar reseña'}
          </button>
        </form>

        <div className={ui.docLinks} style={{ justifyContent: 'center' }}>
          <Link href="/buscar-usuarios" className={ui.authLink}>← Volver a usuarios</Link>
        </div>
      </div>
    </main>
  )
}
