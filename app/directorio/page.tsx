'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { esCorreoAdmin } from '../../lib/admins'
import ui from '../../components/ui.module.css'

const provincias = [
  'Todas', 'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte', 'Elías Piña',
  'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia', 'La Altagracia',
  'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel', 'Monte Cristi',
  'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná', 'San Cristóbal',
  'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez', 'Santiago',
  'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
]

const categorias = [
  { valor: 'Todas', etiqueta: 'Todos' },
  { valor: 'Veterinaria y Medicina', etiqueta: 'Veterinarias' },
  { valor: 'Alimentos y Nutrición', etiqueta: 'Alimentos e Insumos' },
  { valor: 'Transporte y Logística', etiqueta: 'Transporte' },
  { valor: 'Equipos e Insumos', etiqueta: 'Equipos y Tecnología' },
  { valor: 'Granja Porcina', etiqueta: 'Granjas Porcinas' },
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

export default function Directorio() {
  const [negocios, setNegocios] = useState<any[]>([])
  const [cargando, setCargando] = useState(true)
  const [busqueda, setBusqueda] = useState('')
  const [provinciaFiltro, setProvinciaFiltro] = useState('Todas')
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas')
  const [esAdmin, setEsAdmin] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    cargarDirectorio()
    supabase.auth
      .getSession()
      .then(({ data }) => setEsAdmin(esCorreoAdmin(data?.session?.user?.email)))
      .catch(() => setEsAdmin(false))
  }, [])

  const eliminarNegocio = async (id: string, nombre: string) => {
    if (!confirm(`¿Eliminar "${nombre}" del directorio?`)) return
    const { error } = await supabase.from('directorio').delete().eq('id', id)
    if (error) {
      setAviso('No se pudo eliminar. Revisa los permisos de la tabla directorio.')
      return
    }
    setNegocios((prev) => prev.filter((n) => n.id !== id))
  }

  const cargarDirectorio = async () => {
    setCargando(true)
    try {
      const { data, error } = await Promise.race([
        supabase.from('directorio').select('*').order('nombre', { ascending: true }),
        new Promise<{ data: null; error: { message: string } }>((resolver) =>
          setTimeout(() => resolver({ data: null, error: { message: 'Tiempo de espera agotado' } }), 6000)
        ),
      ])

      if (!error) setNegocios(data || [])
    } catch {
      setNegocios([])
    } finally {
      setCargando(false)
    }
  }

  const texto = busqueda.trim().toLowerCase()

  const negociosFiltrados = negocios.filter((n) => {
    const coincideBusqueda =
      !texto ||
      n.nombre?.toLowerCase().includes(texto) ||
      n.descripcion?.toLowerCase().includes(texto) ||
      n.provincia?.toLowerCase().includes(texto)
    const coincideProvincia = provinciaFiltro === 'Todas' || n.provincia === provinciaFiltro
    const coincideCategoria = categoriaFiltro === 'Todas' || n.categoria === categoriaFiltro

    return coincideBusqueda && coincideProvincia && coincideCategoria
  })

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Directorio del Sector Porcino</h1>
            <p className={ui.subtitle}>
              Encuentra veterinarias, proveedores de insumos, granjas y servicios en todo el país
            </p>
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
                placeholder="Buscar por nombre, servicio o provincia..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                aria-label="Buscar en el directorio"
              />
            </div>

            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Provincia</span>
              <select
                className={ui.select}
                value={provinciaFiltro}
                onChange={(e) => setProvinciaFiltro(e.target.value)}
              >
                {provincias.map((p) => (
                  <option key={p} value={p}>
                    {p === 'Todas' ? 'Todas las provincias' : p}
                  </option>
                ))}
              </select>
            </div>

            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Categoría</span>
              <select
                className={ui.select}
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
              >
                {categorias.map((c) => (
                  <option key={c.valor} value={c.valor}>
                    {c.etiqueta === 'Todos' ? 'Todas las categorías' : c.etiqueta}
                  </option>
                ))}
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
          {categorias.map((c) => (
            <button
              key={c.valor}
              type="button"
              className={`${ui.chip} ${categoriaFiltro === c.valor ? ui.chipActive : ''}`}
              onClick={() => setCategoriaFiltro(c.valor)}
            >
              {c.etiqueta}
            </button>
          ))}
        </div>

        {aviso && <div className={ui.supportBox} style={{ marginBottom: '16px' }}>{aviso}</div>}

        {cargando ? (
          <div className={ui.empty}>Cargando directorio...</div>
        ) : negociosFiltrados.length === 0 ? (
          <div className={ui.empty}>
            <p className={ui.emptyTitle}>No se encontraron negocios</p>
            <p className={ui.emptyText}>Prueba cambiando los filtros de búsqueda.</p>
          </div>
        ) : (
          <div className={ui.grid3}>
            {negociosFiltrados.map((item) => {
              const etiqueta = categorias.find((c) => c.valor === item.categoria)?.etiqueta || item.categoria

              return (
                <article key={item.id} className={ui.dirCard}>
                  {item.categoria && <span className={ui.dirPill}>{etiqueta}</span>}
                  <h2 className={ui.dirName}>{item.nombre}</h2>
                  <p className={ui.dirMeta}>
                    <IconoPin /> {item.provincia || 'República Dominicana'}
                  </p>
                  <p className={ui.dirStars}>
                    <span aria-hidden="true">★</span> <strong>4.9</strong> (24 reseñas)
                  </p>
                  {item.descripcion && <p className={ui.dirDesc}>{item.descripcion}</p>}

                  <div className={ui.dirActions}>
                    {item.whatsapp ? (
                      <a
                        href={`https://wa.me/${item.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={ui.waBtn}
                        aria-label={`WhatsApp de ${item.nombre}`}
                      >
                        <IconoWhatsApp />
                      </a>
                    ) : (
                      <span />
                    )}
                    <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                      {esAdmin && (
                        <button
                          type="button"
                          className={`${ui.actionMini} ${ui.actionDanger}`}
                          onClick={() => eliminarNegocio(item.id, item.nombre)}
                        >
                          Eliminar
                        </button>
                      )}
                      <Link href={`/usuario/${item.usuario_id || item.id}`} className={ui.verBtn}>
                        Ver perfil
                      </Link>
                    </div>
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
