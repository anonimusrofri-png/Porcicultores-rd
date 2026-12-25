'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import AccesoMiembros from '../../components/AccesoMiembros'
import ui from '../../components/ui.module.css'

const provincias = [
  'Todas', 'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte',
  'Elías Piña', 'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia',
  'La Altagracia', 'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel',
  'Monte Cristi', 'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná',
  'San Cristóbal', 'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez',
  'Santiago', 'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
]

const tiposAnimales = [
  { valor: 'Todos', etiqueta: 'Todos' },
  { valor: 'Lechon', etiqueta: 'Lechones' },
  { valor: 'Engorde', etiqueta: 'Cerdos de Engorde' },
  { valor: 'Cerda', etiqueta: 'Madres / Pie de Cría' },
  { valor: 'Varraco', etiqueta: 'Verracos' },
  { valor: 'Reproductor', etiqueta: 'Reproductores' },
]

function IconoBuscar() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="11" cy="11" r="7" />
      <path d="M20 20l-3.6-3.6" />
    </svg>
  )
}

function IconoPin() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.6" />
    </svg>
  )
}

function IconoWhatsApp() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8 8 0 1 1 12 20zm4.6-5.9c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-1.9-1.2 7.2 7.2 0 0 1-1.3-1.7c-.1-.2 0-.4.1-.5l.5-.6c.1-.2.1-.3 0-.5l-.7-1.7c-.2-.4-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.3-.3.3-.9.9-.9 2.1 0 1.3.9 2.5 1 2.6.1.2 1.7 2.7 4.2 3.7 2.1.8 2.5.7 3 .6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.5-.3z" />
    </svg>
  )
}

export default function Marketplace() {
  const [publicaciones, setPublicaciones] = useState<any[]>([])
  const [usuario, setUsuario] = useState<any>(null)
  const [provincia, setProvincia] = useState('Todas')
  const [tipo, setTipo] = useState('Todos')
  const [busqueda, setBusqueda] = useState('')
  const [orden, setOrden] = useState('recientes')
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    setCargando(true)
    try {
      const { data: { user } } = await Promise.race([
        supabase.auth.getUser(),
        new Promise<{ data: { user: null } }>((resolver) =>
          setTimeout(() => resolver({ data: { user: null } }), 4000)
        ),
      ])
      setUsuario(user)
      if (!user) return

      const { data } = await Promise.race([
        supabase
          .from('publicaciones')
          .select('*, perfiles(id, nombre, provincia, whatsapp, telefono, foto_perfil)')
          .eq('activo', true)
          .eq('estado', 'aprobada')
          .order('created_at', { ascending: false }),
        new Promise<{ data: any[] }>((resolver) => setTimeout(() => resolver({ data: [] }), 8000)),
      ])

      setPublicaciones(data || [])
    } catch {
      setUsuario(null)
      setPublicaciones([])
    } finally {
      setCargando(false)
    }
  }

  const texto = busqueda.trim().toLowerCase()

  const filtradas = publicaciones
    .filter((p) => {
      const coincideTexto =
        !texto ||
        p.descripcion?.toLowerCase().includes(texto) ||
        p.tipo_animal?.toLowerCase().includes(texto) ||
        p.perfiles?.nombre?.toLowerCase().includes(texto)
      const coincideProvincia =
        provincia === 'Todas' || p.provincia === provincia || p.perfiles?.provincia === provincia
      const coincideTipo =
        tipo === 'Todos' || p.tipo_animal?.toLowerCase() === tipo.toLowerCase()

      return coincideTexto && coincideProvincia && coincideTipo
    })
    .sort((a, b) => {
      if (orden === 'precio-asc') return (a.precio || 0) - (b.precio || 0)
      if (orden === 'precio-desc') return (b.precio || 0) - (a.precio || 0)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    })

  if (cargando) {
    return (
      <div className={ui.page}>
        <div className={ui.empty}>Cargando publicaciones...</div>
      </div>
    )
  }

  if (!usuario) {
    return (
      <AccesoMiembros texto="Crea una cuenta gratuita o inicia sesión para ver el marketplace, contactar vendedores y publicar tus animales." />
    )
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Marketplace Porcino</h1>
            <p className={ui.subtitle}>
              Compra y venta de cerdos, lechones, pie de cría y productos porcinos en República Dominicana
            </p>
          </div>
          <div className={ui.headSide}>
            <Link href="/publicar" className={ui.btnGreen}>
              + Agregar publicación
            </Link>
          </div>
        </div>

        <div className={ui.panel}>
          <div className={ui.filters}>
            <div className={ui.searchWrap}>
              <span className={ui.searchIcon}>
                <IconoBuscar />
              </span>
              <input
                type="text"
                className={ui.input}
                placeholder="Buscar cerdos, lechones, alimentos, equipos..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                aria-label="Buscar en el marketplace"
              />
            </div>

            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Categoría</span>
              <select className={ui.select} value={tipo} onChange={(e) => setTipo(e.target.value)}>
                {tiposAnimales.map((t) => (
                  <option key={t.valor} value={t.valor}>{t.etiqueta}</option>
                ))}
              </select>
            </div>

            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Provincia</span>
              <select className={ui.select} value={provincia} onChange={(e) => setProvincia(e.target.value)}>
                {provincias.map((p) => (
                  <option key={p} value={p}>{p === 'Todas' ? 'Todas' : p}</option>
                ))}
              </select>
            </div>

            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Ordenar por</span>
              <select className={ui.select} value={orden} onChange={(e) => setOrden(e.target.value)}>
                <option value="recientes">Más recientes</option>
                <option value="precio-asc">Precio: menor a mayor</option>
                <option value="precio-desc">Precio: mayor a menor</option>
              </select>
            </div>

            <div className={ui.field}>
              <span className={ui.label}>&nbsp;</span>
              <button type="button" className={ui.btnGreen}>
                <IconoBuscar /> Buscar
              </button>
            </div>
          </div>
        </div>

        <div className={ui.chips}>
          {tiposAnimales.map((t) => (
            <button
              key={t.valor}
              type="button"
              className={`${ui.chip} ${tipo === t.valor ? ui.chipActive : ''}`}
              onClick={() => setTipo(t.valor)}
            >
              {t.etiqueta}
            </button>
          ))}
        </div>

        {filtradas.length === 0 ? (
          <div className={ui.empty}>
            <p className={ui.emptyTitle}>No hay publicaciones disponibles</p>
            <p className={ui.emptyText}>
              Prueba cambiando los filtros o{' '}
              <Link href="/publicar" className={ui.pubLink}>publica tu primer anuncio</Link>.
            </p>
          </div>
        ) : (
          <div className={ui.grid4}>
            {filtradas.map((pub) => (
              <article key={pub.id} className={ui.mpCard}>
                <div className={ui.mpImage}>
                  {pub.foto_url ? (
                    <img src={pub.foto_url} alt={pub.descripcion || 'Publicación'} />
                  ) : (
                    <div className={ui.mpPlaceholder} aria-hidden="true">🐷</div>
                  )}
                  <span className={ui.mpBadge}>
                    Venta · {tiposAnimales.find((t) => t.valor.toLowerCase() === (pub.tipo_animal || '').toLowerCase())?.etiqueta || pub.tipo_animal}
                  </span>
                </div>

                <div className={ui.mpBody}>
                  <p className={ui.mpLoc}>
                    <IconoPin /> {pub.provincia || pub.perfiles?.provincia || 'República Dominicana'}
                  </p>
                  <h2 className={ui.mpTitle}>{pub.descripcion || 'Publicación porcina'}</h2>
                  <p className={ui.mpPrice}>
                    RD$ {pub.precio ? Number(pub.precio).toLocaleString('es-DO') : '—'}
                    {pub.peso ? <span className={ui.pubMeta}> / {pub.peso} lb</span> : null}
                  </p>
                  <p className={ui.mpSeller}>
                    {pub.perfiles?.nombre || 'Productor'}
                    <span className={ui.verified} aria-label="Verificado">✓ Verificado</span>
                  </p>

                  <div className={ui.mpActions}>
                    <a
                      href={pub.perfiles?.whatsapp ? `https://wa.me/${pub.perfiles.whatsapp.replace(/\D/g, '')}` : '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={ui.waBtn}
                      aria-label="Contactar por WhatsApp"
                    >
                      <IconoWhatsApp />
                    </a>
                    <Link href={`/chat?usuario=${pub.perfiles?.id || ''}`} className={ui.mpDetails}>
                      Ver detalles
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
