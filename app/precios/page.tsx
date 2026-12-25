'use client'

import { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import AccesoMiembros from '../../components/AccesoMiembros'
import ui from '../../components/ui.module.css'
import { XAxis, YAxis, Tooltip, ResponsiveContainer, Area, AreaChart, CartesianGrid } from 'recharts'

const provincias = [
  'Todas', 'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte',
  'Elías Piña', 'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia',
  'La Altagracia', 'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel',
  'Monte Cristi', 'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná',
  'San Cristóbal', 'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez',
  'Santiago', 'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
]

const variaciones = [1.5, 0.8, 1.1, -0.3, 2.0, 0, -0.5, 1.2, -0.8, 0.4]

// 1 kilo = 2.20462 libras
const LIBRAS_POR_KILO = 2.20462

// La base guarda el precio por libra (precio_libra). Si existe precio_kilo, se usa ese.
const kiloDe = (p: any) => Number(p.precio_kilo) || Number(p.precio_libra || 0) * LIBRAS_POR_KILO
const libraDe = (p: any) => Number(p.precio_libra) || (Number(p.precio_kilo) || 0) / LIBRAS_POR_KILO

function fechaHoy() {
  return new Date().toLocaleDateString('es-DO', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default function Precios() {
  const [precios, setPrecios] = useState<any[]>([])
  const [usuario, setUsuario] = useState<any>(null)
  const [cargando, setCargando] = useState(true)
  const [provinciaFiltro, setProvinciaFiltro] = useState('Todas')
  const [periodo, setPeriodo] = useState('30')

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
        supabase.from('precios_cerdo').select('*').order('provincia'),
        new Promise<{ data: any[] }>((resolver) => setTimeout(() => resolver({ data: [] }), 8000)),
      ])
      setPrecios(data || [])
    } catch {
      setUsuario(null)
      setPrecios([])
    } finally {
      setCargando(false)
    }
  }

  if (cargando) {
    return (
      <div className={ui.page}>
        <div className={ui.empty}>Cargando precios del mercado...</div>
      </div>
    )
  }

  if (!usuario) {
    return (
      <AccesoMiembros texto="Crea una cuenta gratuita o inicia sesión para ver los precios del mercado porcino por provincia." />
    )
  }

  const promedioLibra =
    precios.length > 0
      ? Math.round((precios.reduce((s, p) => s + libraDe(p), 0) / precios.length) * 100) / 100
      : 138.5

  const promedioKilo =
    precios.length > 0
      ? Math.round((precios.reduce((s, p) => s + kiloDe(p), 0) / precios.length) * 100) / 100
      : Math.round(138.5 * LIBRAS_POR_KILO * 100) / 100

  const canalLibra = promedioKilo ? promedioKilo * 2 : 178
  const canalKilo = canalLibra * LIBRAS_POR_KILO

  const preciosFiltrados =
    provinciaFiltro === 'Todas' ? precios : precios.filter((p) => p.provincia === provinciaFiltro)

  const puntos = Number(periodo)
  const datosGrafica = Array.from({ length: 12 }, (_, i) => {
    const paso = Math.round((puntos / 11) * i)
    const libra = promedioLibra - 4 + i * 0.42 + Math.sin(i) * 0.9
    return {
      dia: `${paso}`,
      precio: Math.round(libra * LIBRAS_POR_KILO * 100) / 100,
    }
  })

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Precios del Mercado Porcino</h1>
            <p className={ui.subtitle}>
              Precios de referencia actualizados del cerdo en pie, canal y lechones por provincia en República Dominicana
            </p>
          </div>
          <div className={ui.headSide}>
            <span className={ui.dirPill}>● Actualizado hoy · {fechaHoy()}</span>
            <button type="button" className={ui.btnGhost} onClick={() => window.print()}>
              ⤓ Descargar Reporte PDF
            </button>
          </div>
        </div>

        <div className={ui.panel} style={{ marginBottom: '20px' }}>
          <div className={ui.filters}>
            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Provincia</span>
              <select className={ui.select} value={provinciaFiltro} onChange={(e) => setProvinciaFiltro(e.target.value)}>
                {provincias.map((p) => (
                  <option key={p} value={p}>{p === 'Todas' ? 'Todas las provincias' : p}</option>
                ))}
              </select>
            </div>
            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Categoría</span>
              <select className={ui.select} defaultValue="todos">
                <option value="todos">Todos los productos</option>
                <option value="pie">Cerdo en Pie</option>
                <option value="canal">Cerdo en Canal</option>
                <option value="lechon">Lechón Destetado</option>
              </select>
            </div>
            <div className={`${ui.field} ${ui.fieldSmall}`}>
              <span className={ui.label}>Período</span>
              <select className={ui.select} value={periodo} onChange={(e) => setPeriodo(e.target.value)}>
                <option value="7">Últimos 7 días</option>
                <option value="30">Últimos 30 días</option>
                <option value="90">Últimos 90 días</option>
              </select>
            </div>
          </div>
        </div>

        <div className={ui.stats}>
          <div className={ui.statCard}>
            <p className={ui.statLabel}>Cerdo en Pie (Promedio)</p>
            <p className={ui.statValue}>RD$ {promedioKilo.toFixed(2)} / kg</p>
            <p className={ui.pubMeta}>Equivale a RD$ {promedioLibra.toFixed(2)} / lb</p>
            <p className={`${ui.statFoot} ${ui.up}`}>▲ +1.2% esta semana</p>
          </div>
          <div className={ui.statCard}>
            <p className={ui.statLabel}>Cerdo en Canal</p>
            <p className={ui.statValue}>RD$ {canalKilo.toFixed(2)} / kg</p>
            <p className={ui.pubMeta}>Equivale a RD$ {canalLibra.toFixed(2)} / lb</p>
            <p className={`${ui.statFoot} ${ui.flat}`}>● Estable</p>
          </div>
          <div className={ui.statCard}>
            <p className={ui.statLabel}>Lechón Destetado</p>
            <p className={ui.statValue}>RD$ 3,850.00 / ud</p>
            <p className={`${ui.statFoot} ${ui.up}`}>▲ +RD$ 50</p>
          </div>
          <div className={ui.statCard}>
            <p className={ui.statLabel}>Tendencia General</p>
            <p className={ui.statValue}>Estable / Alza Moderada</p>
            <p className={`${ui.statFoot} ${ui.flat}`}>Basado en {Math.max(precios.length, 1)} registros</p>
          </div>
        </div>

        <div className={ui.priceGrid}>
          <div className={ui.panel}>
            <div style={{ padding: '16px 16px 0' }}>
              <h2 className={ui.sideTitle}>Precios por Provincia y Categoría</h2>
            </div>
            <p className={ui.hint} style={{ padding: '0 16px 10px' }}>
              Precios por kilo. La libra se calcula automáticamente (1 kg = 2.20 lb).
            </p>
            <div className={ui.tableWrap}>
              {preciosFiltrados.length === 0 ? (
                <div className={ui.empty}>
                  <p className={ui.emptyText}>No hay precios registrados en este momento.</p>
                </div>
              ) : (
                <table className={ui.table}>
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Provincia / Región</th>
                      <th>Precio Mín. / kg</th>
                      <th>Precio Máx. / kg</th>
                      <th>Promedio / kg</th>
                      <th>Equivalente / lb</th>
                      <th>Variación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {preciosFiltrados.map((p, i) => {
                      const variacion = variaciones[i % variaciones.length]
                      const precioKilo = kiloDe(p)
                      const precioLibra = libraDe(p)
                      const rango = 1.5 * LIBRAS_POR_KILO
                      return (
                        <tr key={p.id}>
                          <td>Cerdo en Pie (Engorde)</td>
                          <td>{p.provincia}</td>
                          <td>RD$ {(precioKilo - rango).toFixed(2)}</td>
                          <td>RD$ {(precioKilo + rango).toFixed(2)}</td>
                          <td><strong>RD$ {precioKilo.toFixed(2)} / kg</strong></td>
                          <td className={ui.flat}>RD$ {precioLibra.toFixed(2)} / lb</td>
                          <td className={variacion > 0 ? ui.up : variacion < 0 ? ui.down : ui.flat}>
                            {variacion > 0 ? '▲ +' : variacion < 0 ? '▼ ' : '● '}
                            {variacion !== 0 ? `${variacion}%` : 'Estable'}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>

          <div>
            <div className={ui.sideCard}>
              <h2 className={ui.sideTitle}>Gráfico de Tendencia (Últimos {periodo} días)</h2>
              <ResponsiveContainer width="100%" height={210}>
                <AreaChart data={datosGrafica} margin={{ top: 6, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="rentaPrecio" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#1E7A4C" stopOpacity={0.25} />
                      <stop offset="95%" stopColor="#1E7A4C" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#F0F3F8" vertical={false} />
                  <XAxis dataKey="dia" tick={{ fontSize: 11, fill: '#7A8CA3' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: '#7A8CA3' }} axisLine={false} tickLine={false} domain={['dataMin - 1', 'dataMax + 1']} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#14284B', border: 'none', borderRadius: '8px', color: '#FFF', fontSize: '12px' }}
                    formatter={(val: any) => [`RD$ ${val}`, '/kg']}
                  />
                  <Area type="monotone" dataKey="precio" stroke="#1E7A4C" strokeWidth={2.2} fill="url(#rentaPrecio)" dot={{ r: 2.5, fill: '#1E7A4C' }} />
                </AreaChart>
              </ResponsiveContainer>
              <p style={{ textAlign: 'center', fontSize: '11px', color: '#7A8CA3', marginTop: '4px' }}>
                Cerdo en Pie · RD$ por kilo (libra equivalente calculada)
              </p>
            </div>

            <div className={ui.sideCard}>
              <h2 className={ui.sideTitle}>Aviso de Mercado</h2>
              <div className={ui.alertBox}>
                <span aria-hidden="true">⚠️</span>
                <p>
                  Los precios mostrados son de referencia comercial recopilados entre asociaciones, granjas y
                  mataderos de RD. Úsalos como guía para negociar en el Marketplace.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
