'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

const estados: Record<string, { texto: string; bg: string; color: string; icono: string }> = {
  aprobada: { texto: 'Aprobada', bg: '#E8F5EE', color: '#1E6B45', icono: '✅' },
  aprobado: { texto: 'Aprobada', bg: '#E8F5EE', color: '#1E6B45', icono: '✅' },
  rechazada: { texto: 'Rechazada', bg: '#FDECEE', color: '#B02A3C', icono: '❌' },
  rechazado: { texto: 'Rechazada', bg: '#FDECEE', color: '#B02A3C', icono: '❌' },
  vendida: { texto: 'Vendida', bg: '#EFEAFB', color: '#6D28D9', icono: '🎉' },
}

export default function Notificaciones() {
  const [notifs, setNotifs] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => { cargarNotifs() }, [])

  const cargarNotifs = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setCargando(false)
      return
    }
    const { data } = await supabase
      .from('publicaciones')
      .select('*')
      .eq('usuario_id', user.id)
      .order('created_at', { ascending: false })
    setNotifs(data || [])
    setCargando(false)
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <nav className={ui.crumbs} aria-label="Ruta de navegación">
          <Link href="/">Inicio</Link>
          <span className={ui.crumbSep}>›</span>
          <Link href="/perfil">Mi Perfil</Link>
          <span className={ui.crumbSep}>›</span>
          <span>Notificaciones</span>
        </nav>

        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Notificaciones</h1>
            <p className={ui.subtitle}>Estado de tus publicaciones y solicitudes</p>
          </div>
        </div>

        {cargando ? (
          <div className={ui.empty}>Cargando...</div>
        ) : notifs.length === 0 ? (
          <div className={ui.infoCard} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }} aria-hidden="true">🔔</div>
            <p className={ui.emptyTitle}>No tienes notificaciones</p>
            <p className={ui.emptyText} style={{ marginBottom: '14px' }}>
              Cuando publiques un animal, aquí verás si fue aprobado o rechazado.
            </p>
            <Link href="/publicar" className={ui.btnGreen}>Crear publicación</Link>
          </div>
        ) : (
          <div className={ui.stackCards} style={{ maxWidth: '820px' }}>
            {notifs.map((n) => {
              const estado = estados[n.estado] || { texto: n.estado || 'Pendiente', bg: '#FDF6E3', color: '#8A6A16', icono: '⏳' }
              return (
                <article key={n.id} className={ui.adminCard} style={{ marginBottom: 0 }}>
                  <div style={{ display: 'flex', gap: '14px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '24px', flexShrink: 0 }} aria-hidden="true">{estado.icono}</span>
                    <div style={{ flex: 1, minWidth: '200px' }}>
                      <p className={ui.pubTitle} style={{ textTransform: 'capitalize' }}>
                        {n.tipo_animal} — RD$ {n.precio ? Number(n.precio).toLocaleString('es-DO') : '—'}
                      </p>
                      <p className={ui.pubMeta} style={{ marginTop: '2px' }}>
                        📍 {n.provincia || 'República Dominicana'}
                        {n.created_at ? ` · ${new Date(n.created_at).toLocaleDateString('es-DO')}` : ''}
                      </p>
                      {n.descripcion && (
                        <p className={ui.pubMeta} style={{ marginTop: '6px', lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                          {n.descripcion}
                        </p>
                      )}
                    </div>
                    <span
                      style={{
                        background: estado.bg,
                        color: estado.color,
                        padding: '4px 12px',
                        borderRadius: '999px',
                        fontSize: '11.5px',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {estado.texto}
                    </span>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
