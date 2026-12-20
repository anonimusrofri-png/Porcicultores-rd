'use client'

import { useState } from 'react'
import ui from '../../components/ui.module.css'
import { supabase } from '../../lib/supabase'

const servicios = [
  {
    icono: 'carrito',
    pill: 'Mercado',
    titulo: 'Servicios Comerciales y de Mercado',
    puntos: [
      'Publicación de lotes y lechones',
      'Conexión directa entre compradores y vendedores',
      'Destacados y promoción en el marketplace',
    ],
  },
  {
    icono: 'grafica',
    pill: 'Información',
    titulo: 'Información y Cotización',
    puntos: [
      'Monitor de precios por provincia',
      'Alertas y tendencias de la plaza nacional',
      'Reportes históricos de comercialización',
    ],
  },
  {
    icono: 'directorio',
    pill: 'Directorio',
    titulo: 'Directorio y Cadena Agropecuaria',
    puntos: [
      'Red de veterinarios y especialistas',
      'Proveedores de alimentos y bioseguridad',
      'Transporte porcino en las 32 provincias',
    ],
  },
  {
    icono: 'escudo',
    pill: 'Comunidad',
    titulo: 'Confianza, Comunidad y Soporte',
    puntos: [
      'Perfiles de productores verificados',
      'Chat interno y mensajería directa',
      'Búsqueda avanzada y reportes de seguridad',
    ],
  },
  {
    icono: 'gestion',
    pill: 'Gestión',
    titulo: 'Institucional y Administración',
    puntos: [
      'Gestión de identidad y acceso seguro',
      'Panel administrativo para productores',
      'Transparencia y datos del sector',
    ],
  },
  {
    icono: 'caja',
    pill: 'Soluciones B2B',
    titulo: 'Paquetes de Servicio B2B',
    puntos: [
      'Planes para Productores y Granjas',
      'Perfiles para Suplidores y Casas Comerciales',
      'Alianzas para Transportistas y Gremios',
    ],
  },
]

function IconoServicio({ tipo }: { tipo: string }) {
  const comun = {
    width: 22,
    height: 22,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (tipo === 'carrito') {
    return (
      <svg {...comun}>
        <circle cx="9" cy="20" r="1.4" />
        <circle cx="18" cy="20" r="1.4" />
        <path d="M2 3h3l2.4 11.2a2 2 0 0 0 2 1.6h8.3a2 2 0 0 0 2-1.6L21 7H6" />
      </svg>
    )
  }
  if (tipo === 'grafica') {
    return (
      <svg {...comun}>
        <path d="M4 19h16" />
        <path d="M6 15l4-4 3 2 5-6" />
        <path d="M14 7h4v4" />
      </svg>
    )
  }
  if (tipo === 'directorio') {
    return (
      <svg {...comun}>
        <rect x="3" y="3" width="7" height="7" rx="1.6" />
        <rect x="14" y="3" width="7" height="7" rx="1.6" />
        <rect x="3" y="14" width="7" height="7" rx="1.6" />
        <rect x="14" y="14" width="7" height="7" rx="1.6" />
      </svg>
    )
  }
  if (tipo === 'escudo') {
    return (
      <svg {...comun}>
        <path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    )
  }
  if (tipo === 'gestion') {
    return (
      <svg {...comun}>
        <rect x="4" y="4" width="16" height="16" rx="3" />
        <path d="M8 9h8M8 13h5" />
        <circle cx="16" cy="15" r="2" />
      </svg>
    )
  }
  return (
    <svg {...comun}>
      <path d="M3 8l9-5 9 5v9l-9 5-9-5V8z" />
      <path d="M3 8l9 5 9-5M12 13v9" />
    </svg>
  )
}

export default function Servicios() {
  const [sugerencia, setSugerencia] = useState('')
  const [enviada, setEnviada] = useState(false)

  const enviar = async (e: React.FormEvent) => {
    e.preventDefault()
    const texto = sugerencia.trim()
    if (!texto) return
    setSugerencia('')
    setEnviada(true)
    try {
      const { data } = await supabase.auth.getSession()
      await Promise.race([
        supabase.from('sugerencias').insert({
          titulo: 'Sugerencia de servicios',
          descripcion: texto,
          correo: data?.session?.user?.email ?? null,
        }),
        new Promise((resolver) => setTimeout(resolver, 6000)),
      ])
    } catch {
      // Si falla el envío, la página igual muestra el agradecimiento.
    }
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Servicios de la Plataforma</h1>
            <p className={ui.subtitle}>
              Todo lo que Porcicultores RD ofrece para conectar, informar y respaldar al sector porcino dominicano
            </p>
          </div>
        </div>

        <div className={ui.grid3}>
          {servicios.map((servicio) => (
            <article key={servicio.titulo} className={ui.servCard}>
              <div className={ui.servHead}>
                <span className={ui.servIcon} aria-hidden="true">
                  <IconoServicio tipo={servicio.icono} />
                </span>
                <span className={ui.servPill}>{servicio.pill}</span>
              </div>
              <h2 className={ui.servTitle}>{servicio.titulo}</h2>
              <ul className={ui.servList}>
                {servicio.puntos.map((punto) => (
                  <li key={punto}>{punto}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>

        <div className={ui.suggest}>
          <div className={ui.suggestText}>
            <span className={ui.servIcon} aria-hidden="true">
              <IconoServicio tipo="gestion" />
            </span>
            <div>
              <p className={ui.suggestTitle}>¿Qué otros servicios debemos ofrecer?</p>
              <p className={ui.suggestSub}>
                Cuéntanos qué herramientas o soluciones necesitas para tu granja o negocio
              </p>
            </div>
          </div>
          <form className={ui.suggestForm} onSubmit={enviar}>
            <input
              type="text"
              className={ui.input}
              placeholder="Escribe tu sugerencia aquí..."
              value={sugerencia}
              onChange={(e) => setSugerencia(e.target.value)}
              aria-label="Tu sugerencia"
            />
            <button type="submit" className={ui.btnGreen}>Enviar sugerencia</button>
          </form>
        </div>
        {enviada && (
          <p style={{ marginTop: '12px', fontSize: '13px', fontWeight: 600, color: '#1E7A4C' }}>
            ¡Gracias! Recibimos tu sugerencia.
          </p>
        )}
      </div>
    </div>
  )
}
