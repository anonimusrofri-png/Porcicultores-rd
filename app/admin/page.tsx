'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { esCorreoAdmin } from '../../lib/admins'
import ui from '../../components/ui.module.css'

type Pestana = 'pendiente' | 'usuarios' | 'reportes' | 'apoyos' | 'precios'

export default function Admin() {
  const [esAdmin, setEsAdmin] = useState(false)
  const [correoAdmin, setCorreoAdmin] = useState('')
  const [cargandoAuth, setCargandoAuth] = useState(true)
  const [pendientes, setPendientes] = useState<any[]>([])
  const [usuariosCount, setUsuariosCount] = useState(0)
  const [reportesCount, setReportesCount] = useState(0)
  const [cargando, setCargando] = useState(true)
  const [procesandoId, setProcesandoId] = useState<string | null>(null)
  const [filtroTab, setFiltroTab] = useState<Pestana>('pendiente')

  useEffect(() => {
    verificarAdministrador()
  }, [])

  useEffect(() => {
    if (esAdmin) cargarDatos()
  }, [esAdmin, filtroTab])

  const verificarAdministrador = async () => {
    const { data: { session } } = await supabase.auth.getSession()

    if (esCorreoAdmin(session?.user?.email)) {
      setEsAdmin(true)
      setCorreoAdmin(session?.user?.email || '')
    } else {
      setEsAdmin(false)
    }
    setCargandoAuth(false)
  }

  const cargarDatos = async () => {
    setCargando(true)
    if (filtroTab === 'pendiente') {
      const { data, error } = await supabase
        .from('publicaciones')
        .select('*, perfiles:usuario_id(nombre, telefono, email)')
        .eq('estado', 'pendiente')
        .order('created_at', { ascending: false })

      if (!error) setPendientes(data || [])
    }

    const { count: cUsuarios } = await supabase.from('perfiles').select('*', { count: 'exact', head: true })
    if (cUsuarios !== null) setUsuariosCount(cUsuarios)

    const { count: cReportes } = await supabase.from('publicaciones').select('*', { count: 'exact', head: true }).eq('estado', 'rechazado')
    if (cReportes !== null) setReportesCount(cReportes)

    setCargando(false)
  }

  const handleAprobar = async (id: string) => {
    setProcesandoId(id)
    const { error } = await supabase.from('publicaciones').update({ activo: true, estado: 'aprobado' }).eq('id', id)
    if (!error) setPendientes(prev => prev.filter(p => p.id !== id))
    else alert('Error al aprobar la publicación')
    setProcesandoId(null)
  }

  const handleRechazar = async (id: string) => {
    setProcesandoId(id)
    const { error } = await supabase.from('publicaciones').update({ activo: false, estado: 'rechazado' }).eq('id', id)
    if (!error) setPendientes(prev => prev.filter(p => p.id !== id))
    else alert('Error al rechazar la publicación')
    setProcesandoId(null)
  }

  const handleEliminar = async (id: string) => {
    if (!confirm('¿Estás seguro de eliminar permanentemente esta publicación?')) return
    setProcesandoId(id)
    const { error } = await supabase.from('publicaciones').delete().eq('id', id)
    if (!error) setPendientes(prev => prev.filter(p => p.id !== id))
    else alert('Error al eliminar la publicación')
    setProcesandoId(null)
  }

  const pestanas: { key: Pestana; label: string }[] = [
    { key: 'pendiente', label: `Pendientes (${pendientes.length})` },
    { key: 'usuarios', label: `Usuarios (${usuariosCount})` },
    { key: 'reportes', label: `Rechazadas (${reportesCount})` },
    { key: 'apoyos', label: 'Apoyos' },
    { key: 'precios', label: 'Precios' },
  ]

  if (cargandoAuth) {
    return (
      <main className={ui.page}>
        <div className={ui.container}><p className={ui.subtitle}>Verificando credenciales...</p></div>
      </main>
    )
  }

  if (!esAdmin) {
    return (
      <main className={ui.authPage}>
        <div className={ui.authCard}>
          <h1 className={ui.authTitle}>Acceso denegado</h1>
          <p className={ui.authSub}>
            Esta sección es solo para la administración general. Inicia sesión con la cuenta autorizada.
          </p>
          <div className={ui.actionRow}>
            <Link href="/login" className={ui.btnNavy}>Iniciar sesión</Link>
            <Link href="/" className={ui.btnGhost}>Volver al inicio</Link>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Panel de administración</h1>
            <p className={ui.subtitle}>Administrador: {correoAdmin}</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/admin/tabs" className={ui.btnNavy}>Panel completo</Link>
            <Link href="/" className={ui.btnGhost}>← Inicio</Link>
          </div>
        </div>

        <div className={ui.stats}>
          <div className={ui.statCard}>
            <div className={ui.statLabel}>Pendientes</div>
            <div className={ui.statValue}>{pendientes.length}</div>
            <div className={`${ui.statFoot} ${ui.flat}`}>Por revisar</div>
          </div>
          <div className={ui.statCard}>
            <div className={ui.statLabel}>Usuarios</div>
            <div className={ui.statValue}>{usuariosCount}</div>
            <div className={`${ui.statFoot} ${ui.flat}`}>Perfiles registrados</div>
          </div>
          <div className={ui.statCard}>
            <div className={ui.statLabel}>Rechazadas</div>
            <div className={ui.statValue}>{reportesCount}</div>
            <div className={`${ui.statFoot} ${ui.down}`}>Publicaciones</div>
          </div>
          <div className={ui.statCard}>
            <div className={ui.statLabel}>Suspendidos</div>
            <div className={ui.statValue}>0</div>
            <div className={`${ui.statFoot} ${ui.flat}`}>Cuentas</div>
          </div>
        </div>

        <div className={ui.chips} style={{ marginBottom: 18 }}>
          {pestanas.map(t => (
            <button
              key={t.key}
              type="button"
              onClick={() => setFiltroTab(t.key)}
              className={`${ui.chip} ${filtroTab === t.key ? ui.chipActive : ''}`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {cargando ? (
          <div className={`${ui.panel} ${ui.empty}`}>Cargando datos del panel...</div>
        ) : filtroTab !== 'pendiente' ? (
          <div className={`${ui.panel} ${ui.empty}`}>
            <div className={ui.emptyTitle}>
              {filtroTab === 'usuarios' ? 'Gestión de usuarios y directorio'
                : filtroTab === 'reportes' ? 'Publicaciones rechazadas'
                : filtroTab === 'apoyos' ? 'Aportes y donaciones'
                : 'Monitor de precios'}
            </div>
            <div className={ui.emptyText} style={{ marginBottom: 16 }}>
              Esta vista está en el panel completo.
            </div>
            <Link href="/admin/tabs" className={ui.btnNavy}>Abrir panel completo</Link>
          </div>
        ) : pendientes.length === 0 ? (
          <div className={`${ui.panel} ${ui.empty}`}>
            <div className={ui.emptyTitle}>No hay publicaciones pendientes</div>
            <div className={ui.emptyText}>Todo está revisado por ahora.</div>
          </div>
        ) : (
          <div className={ui.stackCards}>
            {pendientes.map(item => (
              <article key={item.id} className={ui.adminCard} style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ width: 130, height: 100, borderRadius: 10, overflow: 'hidden', background: '#EDF1F6', flexShrink: 0 }}>
                    {item.foto_url
                      ? <img src={item.foto_url} alt={item.tipo_animal || 'Publicación'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      : <div className={ui.mpPlaceholder}>🐷</div>}
                  </div>

                  <div style={{ flex: '1 1 240px', minWidth: 0 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      <span className={`${ui.pillRole} ${ui.pillRoleAmber}`}>Pendiente</span>
                      <span className={`${ui.pillRole} ${ui.pillRoleBlue}`}>{item.tipo_animal || 'Animal'}</span>
                    </div>
                    <div style={{ fontSize: 19, fontWeight: 800, color: '#14284B' }}>
                      RD$ {item.precio ? Number(item.precio).toLocaleString('es-DO') : '0'}
                    </div>
                    <div className={ui.reportMeta}>
                      Provincia: <strong>{item.provincia || 'No indicada'}</strong>
                      {item.peso ? ` — Peso: ${item.peso} lbs` : ''}
                    </div>
                    <div className={ui.reportMeta}>
                      Vendedor: <strong>{item.perfiles?.email || item.perfiles?.nombre || 'Desconocido'}</strong>
                    </div>
                    {item.descripcion && <p className={ui.reportText} style={{ marginTop: 8 }}>{item.descripcion}</p>}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8, minWidth: 130 }}>
                    <button type="button" className={`${ui.actionMini} ${ui.actionGreen}`} onClick={() => handleAprobar(item.id)} disabled={procesandoId === item.id}>
                      {procesandoId === item.id ? '...' : 'Aprobar'}
                    </button>
                    <button type="button" className={ui.actionMini} onClick={() => handleRechazar(item.id)} disabled={procesandoId === item.id}>
                      {procesandoId === item.id ? '...' : 'Rechazar'}
                    </button>
                    <button type="button" className={`${ui.actionMini} ${ui.actionDanger}`} onClick={() => handleEliminar(item.id)} disabled={procesandoId === item.id}>
                      {procesandoId === item.id ? '...' : 'Eliminar'}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
