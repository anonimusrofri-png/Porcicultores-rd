'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

const provincias = [
  'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte', 'Elías Piña',
  'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia', 'La Altagracia',
  'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel', 'Monte Cristi',
  'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná', 'San Cristóbal',
  'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez', 'Santiago',
  'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
]

const tiposAnimales = [
  { valor: 'cerdo', label: 'Cerdo', desc: 'Cerdo en general', icono: '🐖' },
  { valor: 'lechon', label: 'Lechón', desc: 'Menos de 3 meses', icono: '🐷' },
  { valor: 'cerda', label: 'Cerda', desc: 'Hembra adulta', icono: '🐖' },
  { valor: 'verraco', label: 'Verraco / Barraco', desc: 'Macho reproductor', icono: '🐗' },
  { valor: 'reproductor', label: 'Reproductor', desc: 'Para cría / Genética', icono: '🧬' },
  { valor: 'engorde', label: 'Engorde', desc: 'Listo para mercado', icono: '🥩' },
]

export default function Publicar() {
  const [tipoAnimal, setTipoAnimal] = useState('cerdo')
  const [precio, setPrecio] = useState('')
  const [peso, setPeso] = useState('')
  const [cantidad, setCantidad] = useState('')
  const [provincia, setProvincia] = useState('')
  const [descripcion, setDescripcion] = useState('')
  const [imagen, setImagen] = useState<File | null>(null)
  const [previstaImagen, setPrevistaImagen] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [enviado, setEnviado] = useState(false)

  const seleccionarImagen = (file?: File | null) => {
    if (!file) return
    setImagen(file)
    setPrevistaImagen(URL.createObjectURL(file))
  }

  const handleImagen = (e: React.ChangeEvent<HTMLInputElement>) => {
    seleccionarImagen(e.target.files?.[0])
  }

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    seleccionarImagen(e.dataTransfer.files?.[0])
  }

  const handlePublicar = async () => {
    if (!precio || !provincia || !descripcion || !cantidad) {
      setError('Por favor completa todos los campos obligatorios (*)')
      return
    }
    if (!imagen) {
      setError('Debes agregar una foto del animal')
      return
    }

    setCargando(true)
    setError('')

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      setError('Debes iniciar sesión para publicar')
      setCargando(false)
      return
    }

    const ext = imagen.name.split('.').pop()
    const fileName = `${user.id}_${Date.now()}.${ext}`
    const { data: uploadData, error: uploadError } = await supabase.storage.from('publicaciones').upload(fileName, imagen)

    let fotoUrl = null
    if (!uploadError && uploadData) {
      const { data: urlData } = supabase.storage.from('publicaciones').getPublicUrl(fileName)
      fotoUrl = urlData.publicUrl
    }

    const { error: insertError } = await supabase.from('publicaciones').insert({
      usuario_id: user.id,
      tipo_animal: tipoAnimal,
      precio: parseFloat(precio),
      peso: peso ? parseFloat(peso) : null,
      provincia,
      descripcion: `Cantidad: ${cantidad}. ${descripcion}`,
      foto_url: fotoUrl,
      activo: false,
      estado: 'pendiente',
    })

    if (insertError) {
      setError('Error al publicar. Intenta de nuevo.')
    } else {
      setEnviado(true)
    }
    setCargando(false)
  }

  if (enviado) {
    return (
      <div className={ui.page}>
        <div className={ui.container} style={{ maxWidth: '560px' }}>
          <div className={ui.infoCard} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '44px', marginBottom: '8px' }}>✅</div>
            <h1 className={ui.infoTitle}>Publicación enviada</h1>
            <p className={ui.infoText}>
              Tu publicación fue enviada exitosamente para revisión. El equipo administrador la revisará en 24 a 48 horas.
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginTop: '16px' }}>
              <Link href="/perfil" className={ui.btnGreen} style={{ width: '100%' }}>
                Ver mis publicaciones
              </Link>
              <Link href="/marketplace" className={ui.btnGhost} style={{ width: '100%' }}>
                Volver al Marketplace
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <nav className={ui.crumbs} aria-label="Ruta de navegación">
          <Link href="/">Inicio</Link>
          <span className={ui.crumbSep}>›</span>
          <Link href="/marketplace">Marketplace</Link>
          <span className={ui.crumbSep}>›</span>
          <span>Nueva Publicación</span>
        </nav>

        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Nueva Publicación</h1>
            <p className={ui.subtitle}>Publica tus animales en el marketplace</p>
          </div>
          <div className={ui.headSide} style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
            <Link href="/marketplace" className={ui.btnGhost}>← Volver al Marketplace</Link>
            <Link href="/" className={ui.btnGhost}>← Inicio</Link>
          </div>
        </div>

        <div className={ui.notice} style={{ marginBottom: '18px' }}>
          <span aria-hidden="true">⏳</span>
          <span>Las publicaciones son revisadas por el administrador antes de ser visibles (24 a 48 horas).</span>
        </div>

        <div className={ui.pubGrid}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
            <section className={ui.formCard}>
              <h2 className={ui.formTitle}>Foto del animal <span className={ui.required}>*</span></h2>
              <div
                className={`${ui.uploadBox} ${previstaImagen ? ui.uploadBoxFilled : ''}`}
                onClick={() => document.getElementById('inputImagen')?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={handleDrop}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') document.getElementById('inputImagen')?.click() }}
              >
                {previstaImagen ? (
                  <img src={previstaImagen} alt="Vista previa" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div>
                    <div style={{ fontSize: '32px', textAlign: 'center', marginBottom: '4px' }} aria-hidden="true">🖼️</div>
                    <div className={ui.uploadTitle}>Toca o arrastra para agregar la foto</div>
                    <div className={ui.uploadSub}>Sube una imagen de los cerdos en buena iluminación (JPG o PNG hasta 5MB)</div>
                  </div>
                )}
              </div>
              {previstaImagen && (
                <p style={{ fontSize: '12px', color: '#1E7A4C', fontWeight: 600, marginTop: '8px', marginBottom: 0 }}>
                  ✓ Foto seleccionada
                </p>
              )}
              <input id="inputImagen" type="file" accept="image/*" onChange={handleImagen} style={{ display: 'none' }} />
            </section>

            <section className={ui.formCard}>
              <h2 className={ui.formTitle}>Tipo de animal <span className={ui.required}>*</span></h2>
              <div className={ui.typeGrid}>
                {tiposAnimales.map((t) => (
                  <button
                    key={t.valor}
                    type="button"
                    className={`${ui.typeItem} ${tipoAnimal === t.valor ? ui.typeItemActive : ''}`}
                    onClick={() => setTipoAnimal(t.valor)}
                    aria-pressed={tipoAnimal === t.valor}
                  >
                    {tipoAnimal === t.valor && <span className={ui.typeCheck} aria-hidden="true">✓</span>}
                    <div className={ui.pickTitle}>{t.icono} {t.label}</div>
                    <div className={ui.pickDesc}>{t.desc}</div>
                  </button>
                ))}
              </div>
            </section>
          </div>

          <section className={ui.formCard}>
            <h2 className={ui.formTitle}>Detalles de la publicación</h2>

            <div className={ui.row2} style={{ marginBottom: '14px' }}>
              <div>
                <label className={ui.formLabel} htmlFor="precio">Precio RD$ <span className={ui.required}>*</span></label>
                <input
                  id="precio"
                  type="number"
                  className={ui.input}
                  placeholder="Ej: 15,000"
                  value={precio}
                  onChange={(e) => setPrecio(e.target.value)}
                />
              </div>
              <div>
                <label className={ui.formLabel} htmlFor="peso">Peso en lbs <span style={{ color: '#7A8CA3', fontWeight: 400 }}>(Opcional)</span></label>
                <input
                  id="peso"
                  type="number"
                  className={ui.input}
                  placeholder="Ej: 150"
                  value={peso}
                  onChange={(e) => setPeso(e.target.value)}
                />
              </div>
            </div>

            <div className={ui.formField}>
              <label className={ui.formLabel} htmlFor="cantidad">Cantidad / Unidades <span className={ui.required}>*</span></label>
              <input
                id="cantidad"
                type="number"
                className={ui.input}
                placeholder="Ej: 1 (o lote de 25)"
                value={cantidad}
                onChange={(e) => setCantidad(e.target.value)}
              />
            </div>

            <div className={ui.formField}>
              <label className={ui.formLabel} htmlFor="provincia">Provincia <span className={ui.required}>*</span></label>
              <select
                id="provincia"
                className={ui.select}
                value={provincia}
                onChange={(e) => setProvincia(e.target.value)}
              >
                <option value="">Selecciona una provincia</option>
                {provincias.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>

            <div className={ui.formField}>
              <label className={ui.formLabel} htmlFor="descripcion">Descripción <span className={ui.required}>*</span></label>
              <textarea
                id="descripcion"
                className={ui.input}
                placeholder="Describe el animal: alimentación, vacunas, características, genética, etc..."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                rows={4}
                style={{ resize: 'vertical', lineHeight: 1.5 }}
              />
            </div>

            {error && <div className={ui.errorBox} style={{ marginBottom: '14px' }}>{error}</div>}

            <button type="button" className={ui.publishBtn} onClick={handlePublicar} disabled={cargando}>
              {cargando ? 'Enviando...' : '✈ Enviar para Revisión'}
            </button>

            <div className={ui.supportBox} style={{ marginTop: '14px', textAlign: 'center' }}>
              ⚠️ Al publicar aceptas que Porcicultores RD no se hace responsable de las transacciones ni acuerdos realizados entre usuarios.
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
