'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

export default function Perfil() {
  const [user, setUser] = useState<any>(null)
  const [perfil, setPerfil] = useState<any>(null)
  const [misPublicaciones, setMisPublicaciones] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [eliminandoId, setEliminandoId] = useState<string | null>(null)

  useEffect(() => {
    cargarDatosPerfil()
  }, [])

  const cargarDatosPerfil = async () => {
    setCargando(true)
    const { data: { user: usuarioAuth } } = await supabase.auth.getUser()

    if (!usuarioAuth) {
      window.location.href = '/login'
      return
    }

    setUser(usuarioAuth)

    const { data: perfilData } = await supabase
      .from('perfiles')
      .select('*')
      .eq('id', usuarioAuth.id)
      .single()

    setPerfil(perfilData)

    const { data: pubData } = await supabase
      .from('publicaciones')
      .select('*')
      .eq('usuario_id', usuarioAuth.id)
      .order('created_at', { ascending: false })

    setMisPublicaciones(pubData || [])
    setCargando(false)
  }

  const handleEliminar = async (id: string) => {
    if (!confirm('¿Estás seguro de que deseas eliminar esta publicación?')) return

    setEliminandoId(id)
    const { error } = await supabase.from('publicaciones').delete().eq('id', id)

    if (!error) {
      setMisPublicaciones((prev) => prev.filter((p) => p.id !== id))
    } else {
      alert('Error al eliminar la publicación')
    }
    setEliminandoId(null)
  }

  const handleCerrarSesion = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  if (cargando) {
    return (
      <div className={ui.page}>
        <div className={ui.empty}>Cargando perfil...</div>
      </div>
    )
  }

  const activas = misPublicaciones.filter((p) => p.activo).length
  const inicial = perfil?.nombre ? perfil.nombre.slice(0, 2).toUpperCase() : '👤'

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Mi Perfil · Porcicultor Verificado</h1>
            <p className={ui.subtitle}>
              Gestiona tu información, granja, publicaciones en el marketplace y calificaciones
            </p>
          </div>
        </div>

        <div className={ui.profileGrid}>
          <aside className={ui.profileSide}>
            <div className={ui.profileCover}>
              {perfil?.foto_perfil && <img src={perfil.foto_perfil} alt="" />}
            </div>

            <div className={ui.profileAvatar}>
              {perfil?.foto_perfil ? <img src={perfil.foto_perfil} alt={perfil?.nombre || 'Perfil'} /> : inicial}
            </div>

            <h2 className={ui.profileName}>{perfil?.nombre || 'Usuario'}</h2>
            <p className={ui.profileSub}>
              {perfil?.granja || 'Productor'} · {perfil?.provincia || 'República Dominicana'}
            </p>
            <p className={ui.profileStars}>★ 4.9 (18 calificaciones)</p>

            <div className={ui.profileBadges}>
              <span className={ui.badgeSoft}>Productor Verificado ✓</span>
              <span className={ui.badgeSoft}>Miembro desde {new Date().getFullYear() - 1}</span>
            </div>

            <div className={ui.profileStats}>
              <div className={ui.profileStat}>
                <p className={ui.profileStatValue}>{misPublicaciones.length}</p>
                <p className={ui.profileStatLabel}>Publicaciones</p>
              </div>
              <div className={ui.profileStat}>
                <p className={ui.profileStatValue}>{activas}</p>
                <p className={ui.profileStatLabel}>Activas</p>
              </div>
              <div className={ui.profileStat}>
                <p className={ui.profileStatValue}>Excelente</p>
                <p className={ui.profileStatLabel}>Reputación</p>
              </div>
            </div>

            <nav className={ui.profileMenu}>
              <a href="#datos" className={`${ui.profileMenuLink} ${ui.profileMenuActive}`}>👤 Mi Información</a>
              <a href="#publicaciones" className={ui.profileMenuLink}>📄 Mis Publicaciones</a>
              <Link href="/chat" className={ui.profileMenuLink}>💬 Mis Mensajes</Link>
              <a href="#datos" className={ui.profileMenuLink}>🏠 Datos de mi Granja</a>
              <a href="#opiniones" className={ui.profileMenuLink}>☆ Calificaciones y Reseñas</a>
              <button type="button" className={ui.logoutBtn} onClick={handleCerrarSesion}>
                Cerrar Sesión
              </button>
            </nav>
          </aside>

          <div>
            <section id="datos" className={ui.infoCard} style={{ marginBottom: '18px' }}>
              <div className={ui.profileNameRow}>
                <h2 className={ui.cardTitle}>Datos Personales y de Granja</h2>
                <button
                  type="button"
                  className={ui.btnGhost}
                  onClick={() => alert('La edición de datos estará disponible pronto.')}
                >
                  Editar
                </button>
              </div>

              <div className={ui.datosGrid}>
                <div>
                  <p className={ui.datoLabel}>Nombre Completo</p>
                  <p className={ui.datoValue}>{perfil?.nombre || 'Sin registrar'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Nombre de la Granja</p>
                  <p className={ui.datoValue}>{perfil?.granja || 'Sin registrar'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Teléfono / WhatsApp</p>
                  <p className={ui.datoValue}>{perfil?.telefono || 'Sin registrar'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Correo Electrónico</p>
                  <p className={ui.datoValue}>{user?.email || 'Sin registrar'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Provincia</p>
                  <p className={ui.datoValue}>{perfil?.provincia || 'Sin registrar'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Municipio / Sector</p>
                  <p className={ui.datoValue}>{perfil?.municipio || 'Sin registrar'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Tipo de Productor</p>
                  <p className={ui.datoValue}>{perfil?.tipo_usuario || 'Productor'}</p>
                </div>
                <div>
                  <p className={ui.datoLabel}>Capacidad estimada</p>
                  <p className={ui.datoValue}>{perfil?.capacidad || 'Sin registrar'}</p>
                </div>
              </div>
            </section>

            <section id="publicaciones" className={ui.infoCard} style={{ marginBottom: '18px' }}>
              <div className={ui.profileNameRow}>
                <h2 className={ui.cardTitle}>Mis Publicaciones en Marketplace ({activas} activas)</h2>
                <Link href="/publicar" className={ui.btnGreen}>+ Publicar nuevo lote</Link>
              </div>

              {misPublicaciones.length === 0 ? (
                <div className={ui.empty} style={{ padding: '32px 16px' }}>
                  <p className={ui.emptyTitle}>Aún no has publicado ningún anuncio</p>
                  <p className={ui.emptyText}>
                    <Link href="/publicar" className={ui.pubLink}>Publica tu primer lote</Link>
                  </p>
                </div>
              ) : (
                misPublicaciones.map((pub) => {
                  const estaPendiente = !pub.activo && pub.estado === 'pendiente'

                  return (
                    <div key={pub.id} className={ui.pubRow}>
                      <div className={ui.pubThumb}>
                        {pub.foto_url ? <img src={pub.foto_url} alt={pub.tipo_animal} /> : <span>🐷</span>}
                      </div>

                      <div className={ui.pubInfo}>
                        <p className={ui.pubTitle}>{pub.descripcion || pub.tipo_animal || 'Publicación'}</p>
                        <p className={ui.pubMeta}>
                          {pub.provincia || 'República Dominicana'}
                          {pub.peso ? ` · ${pub.peso} lb` : ''}
                        </p>
                        <div className={ui.pubLinks}>
                          {pub.activo ? (
                            <span className={ui.badgeSoft}>Activo</span>
                          ) : estaPendiente ? (
                            <span className={ui.badgeSoft} style={{ background: '#FDF6E3', color: '#8A6A16' }}>En revisión</span>
                          ) : (
                            <span className={ui.badgeSoft} style={{ background: '#FBE9EC', color: '#B02A3C' }}>Inactivo</span>
                          )}
                          <Link href={`/chat`} className={ui.pubLink}>Ver</Link>
                          <button
                            type="button"
                            onClick={() => handleEliminar(pub.id)}
                            disabled={eliminandoId === pub.id}
                            style={{ background: 'none', border: 'none', color: '#C0392B', fontSize: '12px', fontWeight: 600, padding: 0 }}
                          >
                            {eliminandoId === pub.id ? '...' : 'Eliminar'}
                          </button>
                        </div>
                      </div>

                      <p className={ui.pubPrice}>
                        RD$ {pub.precio ? Number(pub.precio).toLocaleString('es-DO') : '—'}
                      </p>
                    </div>
                  )
                })
              )}
            </section>

            <section id="opiniones" className={ui.infoCard}>
              <h2 className={ui.cardTitle} style={{ marginBottom: '12px' }}>
                Últimas opiniones de compradores
              </h2>
              <div className={ui.pubRow}>
                <div style={{ flex: 1 }}>
                  <p className={ui.pubMeta}>★ 5.0 · Excelente lote de lechones, sanos y bien alimentados.</p>
                  <p className={ui.pubMeta}>— Comprador verificado, Santiago</p>
                </div>
              </div>
              <div className={ui.pubRow}>
                <div style={{ flex: 1 }}>
                  <p className={ui.pubMeta}>★ 4.8 · Cerdos de muy buena genética. Cumplió lo acordado.</p>
                  <p className={ui.pubMeta}>— Agropecuaria, Moca</p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
