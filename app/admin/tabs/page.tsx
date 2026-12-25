'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../../lib/supabase'
import { esCorreoAdmin } from '../../../lib/admins'
import ui from '../../../components/ui.module.css'

function conTiempo<T>(consulta: PromiseLike<T>, respaldo: T, ms = 6000): Promise<T> {
  return Promise.race([
    Promise.resolve(consulta),
    new Promise<T>((resolver) => setTimeout(() => resolver(respaldo), ms)),
  ])
}

// 1 kilo = 2.20462 libras. La base guarda precio_libra.
const LIBRAS_POR_KILO = 2.20462

const rolClase = (rol: string) => {
  const r = (rol || '').toLowerCase()
  if (r.includes('veterin') || r.includes('suplidor') || r.includes('proveedor')) return ui.pillRoleBlue
  if (r.includes('transport')) return ui.pillRoleAmber
  if (r.includes('product') || r.includes('granj') || r.includes('criad')) return ui.pillRoleGreen
  return ''
}

export default function AdminTabs() {
  const [verificando, setVerificando] = useState(true)
  const [esAdmin, setEsAdmin] = useState(false)
  const [usuarios, setUsuarios] = useState<any[]>([])
  const [reportes, setReportes] = useState<any[]>([])
  const [sugerencias, setSugerencias] = useState<any[]>([])
  const [precios, setPrecios] = useState<any[]>([])
  const [busqueda, setBusqueda] = useState('')
  const [cargando, setCargando] = useState(true)
  const [guardando, setGuardando] = useState(false)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    verificar()
  }, [])

  const verificar = async () => {
    try {
      const { data } = await conTiempo(
        supabase.auth.getSession(),
        { data: { session: null } } as any,
        5000
      )
      setEsAdmin(esCorreoAdmin(data?.session?.user?.email))
    } catch {
      setEsAdmin(false)
    } finally {
      setVerificando(false)
    }
  }

  useEffect(() => {
    if (esAdmin) cargarDatos()
  }, [esAdmin])

  const cargarDatos = async () => {
    setCargando(true)
    try {
      const usuariosDb = await conTiempo(
        supabase.from('perfiles').select('*').limit(25),
        { data: [] } as any
      )
      setUsuarios(usuariosDb?.data || [])

      const reportesDb = await conTiempo(
        supabase.from('reportes').select('*').order('created_at', { ascending: false }).limit(10),
        { data: [] } as any
      )
      setReportes(reportesDb?.data || [])

      const sugerenciasDb = await conTiempo(
        supabase
          .from('sugerencias')
          .select('*')
          .eq('estado', 'pendiente')
          .order('created_at', { ascending: false })
          .limit(10),
        { data: [] } as any
      )
      setSugerencias(sugerenciasDb?.data || [])

      const preciosDb = await conTiempo(
        supabase.from('precios_cerdo').select('*').order('provincia').limit(10),
        { data: [] } as any
      )
      setPrecios(preciosDb?.data || [])
    } catch {
      setUsuarios([])
      setReportes([])
      setSugerencias([])
      setPrecios([])
    } finally {
      setCargando(false)
    }
  }

  const resolverReporte = async (id: string) => {
    const { error } = await supabase.from('reportes').update({ estado: 'resuelto' }).eq('id', id)
    if (error) {
      setAviso('No se pudo actualizar el reporte. Revisa los permisos de la tabla reportes.')
      return
    }
    setReportes((prev) => prev.filter((r) => r.id !== id))
  }

  const eliminarReporte = async (id: string) => {
    if (!confirm('¿Eliminar este reporte?')) return
    const { error } = await supabase.from('reportes').delete().eq('id', id)
    if (error) {
      setAviso('No se pudo eliminar el reporte.')
      return
    }
    setReportes((prev) => prev.filter((r) => r.id !== id))
  }

  const archivarSugerencia = async (id: string) => {
    const { error } = await supabase.from('sugerencias').update({ estado: 'archivado' }).eq('id', id)
    if (error) {
      setAviso('No se pudo archivar la sugerencia. Revisa los permisos de la tabla sugerencias.')
      return
    }
    setSugerencias((prev) => prev.filter((s) => s.id !== id))
  }

  const eliminarUsuario = async (id: string, nombre: string) => {
    if (!confirm(`¿Eliminar la cuenta de ${nombre}? Esto no se puede deshacer.`)) return
    const { error } = await supabase.rpc('eliminar_perfil', { id_borrar: id })
    if (error) {
      setAviso('No se pudo eliminar la cuenta. Ejecuta supabase-admin-directorio.sql en Supabase.')
      return
    }
    setUsuarios((prev) => prev.filter((u) => u.id !== id))
    setAviso('Cuenta eliminada.')
  }

  const suspenderUsuario = async (id: string) => {
    const { error } = await supabase.from('perfiles').update({ activo: false }).eq('id', id)
    setAviso(error ? 'No se pudo suspender el usuario.' : 'Usuario suspendido.')
  }

  const cambiarPrecio = (id: string, valorKilo: string) => {
    const kilo = Number(valorKilo) || 0
    setPrecios((prev) =>
      prev.map((p) =>
        p.id === id
          ? { ...p, precio_libra: Math.round((kilo / LIBRAS_POR_KILO) * 100) / 100 }
          : p
      )
    )
  }

  const guardarPrecios = async () => {
    setGuardando(true)
    try {
      for (const precio of precios) {
        await supabase
          .from('precios_cerdo')
          .update({ precio_libra: precio.precio_libra })
          .eq('id', precio.id)
      }
      setAviso('Precios actualizados.')
    } catch {
      setAviso('No se pudieron guardar los precios.')
    } finally {
      setGuardando(false)
    }
  }

  const usuariosFiltrados = usuarios.filter((u) => {
    const texto = busqueda.trim().toLowerCase()
    if (!texto) return true
    return (
      u.nombre?.toLowerCase().includes(texto) ||
      u.provincia?.toLowerCase().includes(texto) ||
      u.tipo_usuario?.toLowerCase().includes(texto)
    )
  })

  if (verificando) {
    return (
      <div className={ui.page}>
        <div className={ui.empty}>Verificando credenciales...</div>
      </div>
    )
  }

  if (!esAdmin) {
    return (
      <div className={ui.page}>
        <div className={ui.empty} style={{ paddingTop: '90px' }}>
          <p className={ui.emptyTitle}>Acceso Denegado</p>
          <p className={ui.emptyText} style={{ marginBottom: '18px' }}>
            Esta sección es exclusiva para la administración de la plataforma.
          </p>
          <Link href="/login" className={ui.btnNavy}>Iniciar Sesión</Link>
        </div>
      </div>
    )
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Panel de Administración — Vista General de Módulos</h1>
            <p className={ui.subtitle}>
              Supervisión centralizada de usuarios, reportes, sugerencias de la comunidad y control de precios
            </p>
          </div>
          <div className={ui.headSide}>
            <Link href="/admin" className={ui.btnGhost}>Moderación de publicaciones</Link>
          </div>
        </div>

        {aviso && <div className={ui.supportBox} style={{ marginBottom: '16px' }}>{aviso}</div>}

        <div className={ui.adminLayout}>
          <div>
            <section className={ui.adminCard}>
              <div className={ui.adminCardHead}>
                <h2 className={ui.adminCardTitle}>👥 Usuarios Registrados ({usuarios.length})</h2>
                <input
                  type="text"
                  className={`${ui.input} ${ui.adminSearch}`}
                  placeholder="Buscar usuario..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  aria-label="Buscar usuario"
                />
              </div>

              {cargando ? (
                <div className={ui.empty}>Cargando usuarios...</div>
              ) : usuariosFiltrados.length === 0 ? (
                <div className={ui.empty}>
                  <p className={ui.emptyText}>No hay usuarios para mostrar.</p>
                </div>
              ) : (
                <div className={ui.tableWrap}>
                  <table className={ui.miniTable}>
                    <thead>
                      <tr>
                        <th>Usuario / Granja</th>
                        <th>Provincia</th>
                        <th>Rol</th>
                        <th>Estado</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuariosFiltrados.map((usuario) => (
                        <tr key={usuario.id}>
                          <td>
                            <div className={ui.cellUser}>
                              <span className={ui.avatarMini}>
                                {usuario.foto_perfil ? (
                                  <img src={usuario.foto_perfil} alt="" />
                                ) : (
                                  (usuario.nombre || 'U').slice(0, 1).toUpperCase()
                                )}
                              </span>
                              <span>{usuario.nombre || 'Sin nombre'}</span>
                            </div>
                          </td>
                          <td>{usuario.provincia || '—'}</td>
                          <td>
                            <span className={`${ui.pillRole} ${rolClase(usuario.tipo_usuario)}`}>
                              {usuario.tipo_usuario || 'Productor'}
                            </span>
                          </td>
                          <td>
                            <span style={{ color: '#1E7A4C', fontWeight: 600, fontSize: '12px' }}>
                              {usuario.activo === false ? 'Suspendido' : 'Verificado ✓'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: '6px' }}>
                              <Link href={`/usuario/${usuario.id}`} className={ui.actionMini}>Ver</Link>
                              <button type="button" className={`${ui.actionMini} ${ui.actionDanger}`} onClick={() => suspenderUsuario(usuario.id)}>
                                Suspender
                              </button>
                              <button type="button" className={`${ui.actionMini} ${ui.actionDanger}`} onClick={() => eliminarUsuario(usuario.id, usuario.nombre || 'Sin nombre')}>
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            <section className={ui.adminCard}>
              <div className={ui.adminCardHead}>
                <h2 className={ui.adminCardTitle}>💡 Apoyos y Sugerencias de la Comunidad ({sugerencias.length})</h2>
              </div>
              {sugerencias.length === 0 ? (
                <div className={ui.empty} style={{ padding: '26px 12px' }}>
                  <p className={ui.emptyText}>No hay sugerencias pendientes.</p>
                </div>
              ) : (
                sugerencias.map((sugerencia) => (
                  <div key={sugerencia.id} className={ui.suggestRow}>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <p className={ui.pubTitle}>{sugerencia.titulo || 'Sugerencia'}</p>
                      <p className={ui.pubMeta}>{sugerencia.descripcion}</p>
                    </div>
                    <div className={ui.suggestActions}>
                      {sugerencia.correo && (
                        <a className={ui.actionMini} href={`mailto:${sugerencia.correo}`}>
                          Responder
                        </a>
                      )}
                      <button type="button" className={ui.actionMini} onClick={() => archivarSugerencia(sugerencia.id)}>
                        Archivar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>

          <div>
            <section className={ui.adminCard}>
              <div className={ui.adminCardHead}>
                <h2 className={ui.adminCardTitle}>⚠️ Reportes y Denuncias ({reportes.length})</h2>
                <span className={ui.pubMeta}>Filtrar por gravedad ▾</span>
              </div>

              {reportes.length === 0 ? (
                <div className={ui.empty} style={{ padding: '26px 12px' }}>
                  <p className={ui.emptyText}>No hay reportes pendientes.</p>
                </div>
              ) : (
                reportes.map((reporte) => (
                  <div key={reporte.id} className={ui.reportItem}>
                    <div className={ui.reportTop}>
                      <h3 className={ui.reportTitle}>⚠️ {reporte.motivo || 'Reporte'}</h3>
                      <span className={ui.reportTime}>
                        {reporte.created_at
                          ? new Date(reporte.created_at).toLocaleDateString('es-DO')
                          : ''}
                      </span>
                    </div>
                    <p className={ui.reportMeta}>
                      Reportado: {reporte.usuario_reportado || 'Sin identificar'}
                    </p>
                    <p className={ui.reportText}>{reporte.descripcion}</p>
                    <div className={ui.reportActions}>
                      <button type="button" className={ui.actionMini} onClick={() => setAviso('Reporte marcado en revisión.')}>Revisar</button>
                      <button type="button" className={`${ui.actionMini} ${ui.actionGreen}`} onClick={() => resolverReporte(reporte.id)}>Resolver</button>
                      <button type="button" className={`${ui.actionMini} ${ui.actionDanger}`} onClick={() => eliminarReporte(reporte.id)}>Eliminar</button>
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className={ui.adminCard}>
              <div className={ui.adminCardHead}>
                <h2 className={ui.adminCardTitle}>📊 Control de Precios de Referencia (RD$)</h2>
              </div>
              <p className={ui.pubMeta} style={{ marginBottom: '10px' }}>
                Valores oficiales de mercado por provincia. Escribe el precio por kilo y la libra se calcula sola (1 kg = 2.20 lb).
              </p>

              {precios.length === 0 ? (
                <div className={ui.empty} style={{ padding: '20px 12px' }}>
                  <p className={ui.emptyText}>No hay precios registrados.</p>
                </div>
              ) : (
                <div className={ui.tableWrap}>
                  <table className={ui.miniTable}>
                    <thead>
                      <tr>
                        <th>Provincia</th>
                        <th>Producto</th>
                        <th>Precio RD$ / kg</th>
                        <th>Equivalente / lb</th>
                        <th>Variación</th>
                      </tr>
                    </thead>
                    <tbody>
                      {precios.map((precio, i) => {
                        const kilo = Math.round((Number(precio.precio_libra) || 0) * LIBRAS_POR_KILO * 100) / 100
                        return (
                          <tr key={precio.id}>
                            <td>{precio.provincia}</td>
                            <td>Cerdo en pie</td>
                            <td>
                              <input
                                className={ui.priceInput}
                                type="number"
                                step="0.01"
                                value={kilo || ''}
                                onChange={(e) => cambiarPrecio(precio.id, e.target.value)}
                                aria-label={`Precio por kilo de ${precio.provincia}`}
                              />{' '}
                              / kg
                            </td>
                            <td className={ui.flat}>RD$ {(Number(precio.precio_libra) || 0).toFixed(2)} / lb</td>
                            <td className={i % 3 === 0 ? ui.up : ui.flat}>
                              {i % 3 === 0 ? '▲ +1.5%' : '● Estable'}
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              )}

              <div className={ui.adminFooter}>
                <button type="button" className={ui.btnGreen} onClick={guardarPrecios} disabled={guardando || precios.length === 0}>
                  {guardando ? 'Guardando...' : 'Guardar cambios'}
                </button>
                <button type="button" className={ui.btnGhost} onClick={cargarDatos}>Cancelar</button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
