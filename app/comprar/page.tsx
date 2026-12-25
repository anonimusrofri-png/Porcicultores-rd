'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

const provincias = [
  'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte', 'Elías Piña',
  'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia', 'La Altagracia',
  'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel', 'Monte Cristi',
  'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná', 'San Cristóbal',
  'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez', 'Santiago',
  'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
]

const tiposAnimales = [
  { valor: 'cerdo', label: 'Cerdo' },
  { valor: 'lechon', label: 'Lechón' },
  { valor: 'cerda', label: 'Cerda' },
  { valor: 'verraco', label: 'Barraco' },
  { valor: 'reproductor', label: 'Reproductor' },
  { valor: 'engorde', label: 'Engorde' },
]

export default function Comprar() {
  const [tipo, setTipo] = useState('cerdo')
  const [cantidad, setCantidad] = useState('')
  const [provincia, setProvincia] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [enviado, setEnviado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [error, setError] = useState('')

  const enviar = async () => {
    if (!provincia || !descripcion) return
    setCargando(true)
    setError('')
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      window.location.href = '/login'
      return
    }
    const { error: insertError } = await supabase.from('reportes').insert({
      motivo: 'Solicitud de compra: ' + tipo,
      descripcion: `Tipo: ${tipo} | Cantidad: ${cantidad} | Provincia: ${provincia} | Desc: ${descripcion}`,
      reportado_por: user.id,
    })
    if (insertError) {
      setError('No se pudo enviar la solicitud. Intenta de nuevo.')
      setCargando(false)
      return
    }
    setEnviado(true)
    setCargando(false)
  }

  if (enviado) {
    return (
      <div className={ui.page}>
        <div className={ui.container} style={{ maxWidth: '560px' }}>
          <div className={ui.infoCard} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '44px', marginBottom: '8px' }} aria-hidden="true">✅</div>
            <h1 className={ui.infoTitle}>Solicitud enviada</h1>
            <p className={ui.infoText}>
              Los vendedores disponibles te contactarán pronto por WhatsApp o mensajes.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
              <Link href="/marketplace" className={ui.btnGreen} style={{ width: '100%' }}>Ver Marketplace</Link>
              <Link href="/" className={ui.btnGhost} style={{ width: '100%' }}>Inicio</Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <nav className={ui.crumbs} aria-label="Ruta de navegación">
          <Link href="/">Inicio</Link>
          <span className={ui.crumbSep}>›</span>
          <Link href="/marketplace">Marketplace</Link>
          <span className={ui.crumbSep}>›</span>
          <span>Necesito comprar</span>
        </nav>

        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Necesito Comprar</h1>
            <p className={ui.subtitle}>Publica lo que necesitas y los vendedores te contactarán</p>
          </div>
        </div>

        <div className={ui.formNarrow}>
          <div className={ui.notice} style={{ marginBottom: '18px' }}>
            <span aria-hidden="true">💡</span>
            <span>Describe lo que necesitas y los vendedores disponibles te contactarán directamente.</span>
          </div>

          <section className={ui.formCard}>
            <h2 className={ui.formTitle}>Tipo de animal que necesito</h2>
            <div className={ui.pickGrid} style={{ marginBottom: '16px' }}>
              {tiposAnimales.map((t) => (
                <button
                  key={t.valor}
                  type="button"
                  className={`${ui.pickItem} ${tipo === t.valor ? ui.pickItemActive : ''}`}
                  onClick={() => setTipo(t.valor)}
                  aria-pressed={tipo === t.valor}
                >
                  <div className={ui.pickTitle} style={{ textAlign: 'center' }}>{t.label}</div>
                </button>
              ))}
            </div>

            <div className={ui.row2} style={{ marginBottom: '14px' }}>
              <div>
                <label className={ui.formLabel} htmlFor="cantidad">Cantidad aproximada</label>
                <input
                  id="cantidad"
                  type="number"
                  className={ui.input}
                  placeholder="Ej: 10"
                  value={cantidad}
                  onChange={(e) => setCantidad(e.target.value)}
                />
              </div>
              <div>
                <label className={ui.formLabel} htmlFor="provincia">Provincia <span className={ui.required}>*</span></label>
                <select
                  id="provincia"
                  className={ui.select}
                  value={provincia}
                  onChange={(e) => setProvincia(e.target.value)}
                >
                  <option value="">Selecciona...</option>
                  {provincias.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
            </div>

            <div className={ui.formField}>
              <label className={ui.formLabel} htmlFor="descripcion">Descripción de lo que necesitas <span className={ui.required}>*</span></label>
              <textarea
                id="descripcion"
                className={ui.input}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Describe el peso, características, presupuesto, etc..."
                rows={4}
                style={{ resize: 'vertical', lineHeight: 1.5 }}
              />
            </div>

            {error && <div className={ui.errorBox} style={{ marginBottom: '14px' }}>{error}</div>}

            <button
              type="button"
              className={ui.submitRed}
              onClick={enviar}
              disabled={cargando || !provincia || !descripcion}
              style={cargando || !provincia || !descripcion ? { background: '#94A3B8', boxShadow: 'none' } : undefined}
            >
              {cargando ? 'Enviando...' : 'Publicar Solicitud'}
            </button>
          </section>
        </div>
      </div>
    </div>
  )
}
