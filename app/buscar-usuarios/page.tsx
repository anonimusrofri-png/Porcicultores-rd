'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

const provincias = ['Todas','Azua','Bahoruco','Barahona','Dajabón','Distrito Nacional','Duarte','Elías Piña','El Seibo','Espaillat','Hato Mayor','Hermanas Mirabal','Independencia','La Altagracia','La Romana','La Vega','María Trinidad Sánchez','Monseñor Nouel','Monte Cristi','Monte Plata','Pedernales','Peravia','Puerto Plata','Samaná','San Cristóbal','San José de Ocoa','San Juan','San Pedro de Macorís','Sánchez Ramírez','Santiago','Santiago Rodríguez','Santo Domingo','Valverde']

const tipos = ['Todos','comprador','vendedor','consumidor','transportista']

const iconoTipo = (t?: string) =>
  (({ comprador: '🛒', vendedor: '🐷', consumidor: '🍽️', transportista: '🚛' } as Record<string, string>)[t || ''] || '👤')

const tipoDe = (u: any) => u?.tipo_usuario || u?.tipo || 'usuario'

export default function BuscarUsuarios() {
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [provincia, setProvincia] = useState('Todas')
  const [tipo, setTipo] = useState('Todos')
  const [cargando, setCargando] = useState(true)
  const [usuarioActual, setUsuarioActual] = useState<any>(null)

  useEffect(() => { cargarDatos() }, [provincia, tipo])

  const cargarDatos = async () => {
    setCargando(true)
    const { data: { user } } = await supabase.auth.getUser()
    setUsuarioActual(user)
    if (!user) { setCargando(false); return }
    let query = supabase.from('perfiles').select('*').neq('tipo', 'admin')
    if (provincia !== 'Todas') query = query.eq('provincia', provincia)
    if (tipo !== 'Todos') query = query.eq('tipo', tipo)
    const { data } = await query.order('nombre')
    setUsuarios(data || [])
    setCargando(false)
  }

  const usuariosFiltrados = usuarios.filter(u =>
    busqueda === '' || u.nombre?.toLowerCase().includes(busqueda.toLowerCase())
  )

  if (!usuarioActual && !cargando) {
    return (
      <main className={ui.authPage}>
        <div className={ui.authCard}>
          <h1 className={ui.authTitle}>Acceso para miembros</h1>
          <p className={ui.authSub}>Inicia sesión para buscar usuarios de la comunidad.</p>
          <div className={ui.actionRow}>
            <Link href="/login" className={ui.btnGreen}>Iniciar sesión</Link>
            <Link href="/registro" className={ui.btnGhost}>Crear cuenta</Link>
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
            <h1 className={ui.title}>Buscar usuarios</h1>
            <p className={ui.subtitle}>Encuentra vendedores, compradores y transportistas en las 32 provincias.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/directorio" className={ui.btnGhost}>Ver directorio</Link>
          </div>
        </div>

        <div className={`${ui.panel} ${ui.filters}`}>
          <div className={ui.searchWrap}>
            <span className={ui.searchIcon}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                <circle cx="11" cy="11" r="7" />
                <path d="M20 20l-3.5-3.5" />
              </svg>
            </span>
            <input
              className={ui.input}
              placeholder="Buscar por nombre..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </div>
          <div className={`${ui.field} ${ui.fieldSmall}`}>
            <label className={ui.label} htmlFor="provincia">Provincia</label>
            <select id="provincia" className={ui.select} value={provincia} onChange={(e) => setProvincia(e.target.value)}>
              {provincias.map(p => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
        </div>

        <div className={ui.chips}>
          {tipos.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setTipo(t)}
              className={`${ui.chip} ${tipo === t ? ui.chipActive : ''}`}
            >
              {t === 'Todos' ? 'Todos' : `${iconoTipo(t)} ${t.charAt(0).toUpperCase() + t.slice(1)}`}
            </button>
          ))}
        </div>

        {cargando ? (
          <div className={ui.empty}>Buscando usuarios...</div>
        ) : usuariosFiltrados.length === 0 ? (
          <div className={ui.empty}>
            <div className={ui.emptyTitle}>No se encontraron usuarios</div>
            <div className={ui.emptyText}>Prueba con otra provincia, otro tipo o borra la búsqueda.</div>
          </div>
        ) : (
          <>
            <div className={ui.grid3}>
              {usuariosFiltrados.map(u => {
                const whats = u.whatsapp ? String(u.whatsapp).replace(/\D/g, '') : ''
                return (
                  <article key={u.id} className={ui.dirCard}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className={ui.chatAvatar}>
                        {u.foto_perfil ? <img src={u.foto_perfil} alt={u.nombre || 'Usuario'} /> : (u.nombre || '?').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <h2 className={ui.dirName}>{u.nombre || 'Usuario'}</h2>
                        <div className={ui.dirMeta}>📍 {u.provincia || 'Sin provincia'}</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      <span className={ui.dirPill}>{iconoTipo(tipoDe(u))} {tipoDe(u)}</span>
                      {u.verificado && <span className={ui.pillAmber}>✓ Verificado</span>}
                    </div>

                    <div className={ui.dirStars}>
                      <span style={{ color: '#F5B517', letterSpacing: 1 }}>
                        {[1, 2, 3, 4, 5].map(n => (n <= Math.round(u.estrellas || 0) ? '★' : '☆')).join('')}
                      </span>
                      <strong>{u.estrellas || 0}</strong>
                    </div>

                    <div className={ui.dirActions}>
                      <Link href={`/usuario/${u.id}`} className={ui.verBtn}>Ver perfil</Link>
                      {whats && (
                        <a
                          href={`https://wa.me/1${whats}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={ui.waBtn}
                          aria-label="Escribir por WhatsApp"
                        >
                          💬
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>

            <p className={ui.subtitle} style={{ marginTop: 22, textAlign: 'center' }}>
              {usuariosFiltrados.length} usuario{usuariosFiltrados.length !== 1 ? 's' : ''} encontrado{usuariosFiltrados.length !== 1 ? 's' : ''}
            </p>
          </>
        )}
      </div>
    </main>
  )
}
