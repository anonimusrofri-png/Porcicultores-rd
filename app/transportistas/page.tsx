'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

export default function Transportistas() {
  const [transportistas, setTransportistas] = useState<any[]>([])
  const [provincia, setProvincia] = useState('Todas')
  const [cargando, setCargando] = useState(true)
  const [usuarioActual, setUsuarioActual] = useState<any>(null)

  useEffect(() => { cargarDatos() }, [])

  const cargarDatos = async () => {
    setCargando(true)
    const { data: { user } } = await supabase.auth.getUser()
    setUsuarioActual(user)
    const { data } = await supabase
      .from('perfiles')
      .select('*')
      .eq('tipo', 'transportista')
      .order('nombre')
    setTransportistas(data || [])
    setCargando(false)
  }

  const provincias = ['Todas', ...Array.from(new Set(transportistas.map(t => t.provincia).filter(Boolean))).sort() as string[]]
  const lista = transportistas.filter(t => provincia === 'Todas' || t.provincia === provincia)

  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Transportistas</h1>
            <p className={ui.subtitle}>Choferes y camiones disponibles para mover cerdos y ganado en todo el país.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/directorio" className={ui.btnGhost}>Ver directorio</Link>
          </div>
        </div>

        {!usuarioActual && !cargando && (
          <div className={ui.notice} style={{ marginBottom: 18 }}>
            Inicia sesión para ver los teléfonos de contacto de cada transportista.
          </div>
        )}

        {provincias.length > 1 && (
          <div className={ui.chips}>
            {provincias.map(p => (
              <button
                key={p}
                type="button"
                onClick={() => setProvincia(p)}
                className={`${ui.chip} ${provincia === p ? ui.chipActive : ''}`}
              >
                {p}
              </button>
            ))}
          </div>
        )}

        {cargando ? (
          <div className={ui.empty}>Cargando transportistas...</div>
        ) : lista.length === 0 ? (
          <div className={ui.empty}>
            <div className={ui.emptyTitle}>Todavía no hay transportistas</div>
            <div className={ui.emptyText}>
              Si ofreces fletes, regístrate como transportista y aparecerás en esta lista.
            </div>
            <div style={{ marginTop: 16 }}>
              <Link href="/registro" className={ui.btnGreen}>Registrarme</Link>
            </div>
          </div>
        ) : (
          <div className={ui.grid3}>
            {lista.map(t => {
              const whats = t.whatsapp ? String(t.whatsapp).replace(/\D/g, '') : ''
              const mensaje = encodeURIComponent('Hola, me interesa consultar disponibilidad para un flete/transporte.')
              return (
                <article key={t.id} className={ui.dirCard}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className={ui.chatAvatar}>
                      {t.foto_perfil ? <img src={t.foto_perfil} alt={t.nombre || 'Transportista'} /> : (t.nombre || '?').charAt(0).toUpperCase()}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <h2 className={ui.dirName}>{t.nombre || 'Transportista'}</h2>
                      <div className={ui.dirMeta}>📍 {t.provincia || 'Sin provincia'}</div>
                    </div>
                  </div>

                  <span className={ui.dirPill}>🚛 Transportista</span>

                  {t.descripcion && <p className={ui.dirDesc}>{t.descripcion}</p>}

                  <div className={ui.rows}>
                    {t.capacidad_camion && (
                      <div className={ui.rowItem}>
                        <span className={ui.rowLabel}>Capacidad</span>
                        <span className={ui.rowValue}>{t.capacidad_camion}</span>
                      </div>
                    )}
                    {t.rutas_cobertura && (
                      <div className={ui.rowItem}>
                        <span className={ui.rowLabel}>Cobertura</span>
                        <span className={ui.rowValue}>{t.rutas_cobertura}</span>
                      </div>
                    )}
                  </div>

                  <div className={ui.dirActions}>
                    <Link href={`/usuario/${t.id}`} className={ui.verBtn}>Ver perfil</Link>
                    {usuarioActual && whats && (
                      <a
                        href={`https://wa.me/1${whats}?text=${mensaje}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={ui.waBtn}
                        aria-label="Cotizar por WhatsApp"
                      >
                        💬
                      </a>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
