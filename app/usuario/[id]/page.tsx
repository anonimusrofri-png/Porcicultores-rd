'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { supabase } from '../../../lib/supabase'
import ui from '../../../components/ui.module.css'

export default function PerfilPublico() {
  const params = useParams()
  const id = params?.id as string

  const [perfil, setPerfil] = useState<any>(null)
  const [publicaciones, setPublicaciones] = useState<any[]>([])
  const [resenas, setResenas] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [usuarioActual, setUsuarioActual] = useState<any>(null)
  const [copiado, setCopiado] = useState(false)

  useEffect(() => {
    if (id) cargarDatos()
    else setCargando(false)
  }, [id])

  const cargarDatos = async () => {
    setCargando(true)
    try {
      const [
        { data: authData },
        { data: p },
        { data: pubs },
        { data: revs },
      ] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('perfiles').select('*').eq('id', id).maybeSingle(),
        supabase.from('publicaciones').select('*').eq('usuario_id', id).eq('estado', 'aprobada').eq('activo', true).order('created_at', { ascending: false }),
        supabase.from('resenas').select('*, perfiles(nombre, foto_perfil)').eq('para_usuario', id).order('created_at', { ascending: false }).limit(20),
      ])

      setUsuarioActual(authData?.user || null)
      setPerfil(p)
      setPublicaciones(pubs || [])
      setResenas(revs || [])
    } catch (error) {
      console.error('Error cargando perfil:', error)
    } finally {
      setCargando(false)
    }
  }

  const compartirPerfil = () => {
    if (navigator.share) {
      navigator.share({
        title: `Perfil de ${perfil?.nombre || 'Usuario'} | Porcicultores RD`,
        url: window.location.href,
      }).catch(() => {})
    } else {
      navigator.clipboard.writeText(window.location.href)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    }
  }

  const estrellas = (valor: number, tamano = 15) =>
    [1, 2, 3, 4, 5].map(n => (
      <span key={n} style={{ color: n <= Math.round(valor) ? '#F5B517' : '#D5DEE9', fontSize: tamano }}>★</span>
    ))

  if (cargando) {
    return (
      <main className={ui.page}>
        <div className={ui.container}><p className={ui.subtitle}>Cargando perfil...</p></div>
      </main>
    )
  }

  if (!perfil) {
    return (
      <main className={ui.page}>
        <div className={ui.container}>
          <div className={ui.empty}>
            <div className={ui.emptyTitle}>Usuario no encontrado</div>
            <div className={ui.emptyText}>El perfil que buscas no existe o fue eliminado.</div>
            <div style={{ marginTop: 16 }}><Link href="/buscar-usuarios" className={ui.btnNavy}>Buscar usuarios</Link></div>
          </div>
        </div>
      </main>
    )
  }

  const reputacion = resenas.length > 0
    ? Math.round((resenas.reduce((s, r) => s + (r.estrellas || 0), 0) / resenas.length) * 10) / 10
    : 0
  const whatsappLimpio = perfil.whatsapp ? String(perfil.whatsapp).replace(/\D/g, '') : ''
  const esMiPerfil = usuarioActual?.id === id
  const tipo = perfil.tipo_usuario || perfil.tipo || 'usuario'

  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <nav className={ui.crumbs} aria-label="Ruta">
          <Link href="/buscar-usuarios">Usuarios</Link>
          <span className={ui.crumbSep}>/</span>
          <span>{perfil.nombre}</span>
        </nav>

        <section className={ui.heroCard}>
          <div className={ui.heroAvatar}>
            {perfil.foto_perfil
              ? <img src={perfil.foto_perfil} alt={perfil.nombre || 'Usuario'} />
              : (perfil.nombre || '?').charAt(0).toUpperCase()}
          </div>
          <div className={ui.heroInfo}>
            <h1 className={ui.heroName}>{perfil.nombre || 'Usuario'}</h1>
            <p className={ui.heroMeta}>📍 {perfil.provincia || 'Sin provincia'}, RD</p>
            <div className={ui.heroPills}>
              <span className={ui.pillLight}>{tipo}</span>
              {perfil.verificado && <span className={ui.pillLight}>✓ Verificado</span>}
              {publicaciones.length > 0 && <span className={ui.pillLight}>{publicaciones.length} publicación{publicaciones.length !== 1 ? 'es' : ''}</span>}
            </div>
          </div>
          <div className={ui.heroScore}>
            {estrellas(reputacion, 18)}
            <span className={ui.heroScoreNote}>{reputacion > 0 ? `${reputacion}/5` : 'Nuevo'}</span>
          </div>
        </section>

        <div className={ui.grid2} style={{ alignItems: 'start' }}>
          <div>
            <div className={ui.infoCard} style={{ marginBottom: 18 }}>
              <h2 className={ui.infoTitle} style={{ fontSize: 17 }}>Información</h2>
              <div className={ui.rows}>
                <div className={ui.rowItem}>
                  <span className={ui.rowLabel}>Tipo de usuario</span>
                  <span className={ui.rowValue} style={{ textTransform: 'capitalize' }}>{tipo}</span>
                </div>
                <div className={ui.rowItem}>
                  <span className={ui.rowLabel}>Provincia</span>
                  <span className={ui.rowValue}>{perfil.provincia || 'No indicada'}</span>
                </div>
                <div className={ui.rowItem}>
                  <span className={ui.rowLabel}>Publicaciones</span>
                  <span className={ui.rowValue}>{publicaciones.length}</span>
                </div>
                <div className={ui.rowItem}>
                  <span className={ui.rowLabel}>Reseñas</span>
                  <span className={ui.rowValue}>{resenas.length}</span>
                </div>
              </div>
              {perfil.descripcion && <p className={ui.infoText} style={{ marginTop: 14, marginBottom: 0 }}>{perfil.descripcion}</p>}
            </div>

            {esMiPerfil ? (
              <Link href="/perfil" className={ui.btnNavy} style={{ width: '100%' }}>
                ⚙️ Editar mi perfil
              </Link>
            ) : usuarioActual && (
              <div className={ui.actionRow}>
                {whatsappLimpio && (
                  <a href={`https://wa.me/1${whatsappLimpio}`} target="_blank" rel="noopener noreferrer" className={ui.btnGreen}>
                    💬 WhatsApp
                  </a>
                )}
                <Link href={`/chat?usuario=${id}`} className={ui.btnNavy}>✉️ Mensaje</Link>
                <Link href={`/resena?para=${id}`} className={ui.btnGhost}>⭐ Dejar reseña</Link>
                <Link href={`/reportar?usuario=${id}`} className={ui.btnRed}>⚠️ Reportar</Link>
              </div>
            )}

            <div className={ui.supportBox}>
              <strong>Nota de seguridad:</strong> Porcicultores RD no se hace responsable de tratos realizados fuera de la plataforma. Verifica siempre la identidad antes de pagar.
            </div>
          </div>

          <div>
            <h2 className={ui.cardTitle} style={{ marginBottom: 10, fontSize: 17 }}>
              Publicaciones activas ({publicaciones.length})
            </h2>
            {publicaciones.length === 0 ? (
              <div className={ui.empty} style={{ padding: '32px 16px' }}>
                <div className={ui.emptyTitle}>Sin publicaciones activas</div>
                <div className={ui.emptyText}>Este usuario no tiene animales publicados ahora.</div>
              </div>
            ) : (
              <div className={ui.grid2}>
                {publicaciones.map(pub => (
                  <article key={pub.id} className={ui.mpCard}>
                    <div className={ui.mpImage}>
                      {pub.foto_url
                        ? <img src={pub.foto_url} alt={pub.tipo_animal || 'Publicación'} />
                        : <div className={ui.mpPlaceholder}>🐷</div>}
                      <span className={ui.mpBadge}>{pub.tipo_animal || 'Animal'}</span>
                    </div>
                    <div className={ui.mpBody}>
                      <p className={ui.mpPrice}>RD$ {Number(pub.precio || 0).toLocaleString('es-DO')}</p>
                      <div className={ui.mpLoc}>📍 {pub.provincia || 'Sin provincia'}</div>
                      {whatsappLimpio && usuarioActual && (
                        <div className={ui.mpActions}>
                          <a href={`https://wa.me/1${whatsappLimpio}`} target="_blank" rel="noopener noreferrer" className={ui.btnGreen}>
                            Contactar
                          </a>
                        </div>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}

            <h2 className={ui.cardTitle} style={{ margin: '24px 0 10px', fontSize: 17 }}>
              Reseñas ({resenas.length})
            </h2>
            {resenas.length === 0 ? (
              <div className={ui.empty} style={{ padding: '32px 16px' }}>
                <div className={ui.emptyTitle}>Todavía no hay reseñas</div>
                <div className={ui.emptyText}>Sé el primero en calificar a este usuario.</div>
              </div>
            ) : (
              resenas.map(r => (
                <div key={r.id} className={ui.reviewCard}>
                  <div className={ui.reviewHead}>
                    <span className={ui.reviewWho}>
                      <span className={ui.avatarMini}>
                        {r.perfiles?.foto_perfil
                          ? <img src={r.perfiles.foto_perfil} alt="" />
                          : (r.perfiles?.nombre || 'U').charAt(0).toUpperCase()}
                      </span>
                      {r.perfiles?.nombre || 'Usuario'}
                    </span>
                    <span className={ui.reviewDate}>
                      {new Date(r.created_at).toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </span>
                  </div>
                  <div style={{ marginBottom: r.comentario ? 6 : 0 }}>{estrellas(r.estrellas || 0, 14)}</div>
                  {r.comentario && <p className={ui.reviewText}>{r.comentario}</p>}
                </div>
              ))
            )}
          </div>
        </div>

        <div className={ui.docLinks}>
          <button type="button" className={ui.btnGhost} onClick={compartirPerfil}>
            {copiado ? '✓ Enlace copiado' : '🔗 Compartir perfil'}
          </button>
          <Link href="/buscar-usuarios" className={ui.btnGhost}>← Volver a usuarios</Link>
        </div>
      </div>
    </main>
  )
}
