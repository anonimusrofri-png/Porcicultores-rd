'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { CORREO_NOTIFICACIONES } from '../../lib/admins'
import ui from '../../components/ui.module.css'

const tipos = [
  'Posible Estafa / Fraude comercial',
  'Publicación falsa o inexistente',
  'Suplantación de identidad',
  'Producto o animales no entregados',
  'Otro tipo de irregularidad',
]

const motivos = [
  'Intento de estafa o fraude',
  'Precio falso o engañoso',
  'Suplantación de identidad a granja inexistente',
  'Producto o animales robados / ilegales',
  'Comportamiento abusivo o acoso comercial',
  'Otro motivo',
]

export default function Reportar() {
  const [tipo, setTipo] = useState(tipos[0])
  const [usuarioReportado, setUsuarioReportado] = useState('')
  const [enlace, setEnlace] = useState('')
  const [motivo, setMotivo] = useState(motivos[0])
  const [descripcion, setDescripcion] = useState('')
  const [confirmado, setConfirmado] = useState(false)
  const [cargando, setCargando] = useState(false)
  const [mensaje, setMensaje] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!confirmado) return
    setCargando(true)
    setMensaje('')

    const { error } = await supabase.from('reportes').insert([
      {
        usuario_reportado: usuarioReportado,
        motivo,
        descripcion: `[${tipo}]${enlace ? ` Enlace/ID: ${enlace}.` : ''} ${descripcion}`,
      },
    ])

    if (error) {
      setMensaje(`No se pudo enviar el reporte: ${error.message}`)
    } else {
      setMensaje('Reporte enviado. El equipo de administración lo revisará en menos de 2 horas.')
      setUsuarioReportado('')
      setEnlace('')
      setDescripcion('')
      setConfirmado(false)
    }
    setCargando(false)
  }

  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <nav className={ui.crumbs} aria-label="Ruta de navegación">
          <Link href="/">Inicio</Link>
          <span className={ui.crumbSep}>›</span>
          <Link href="/marketplace">Marketplace</Link>
          <span className={ui.crumbSep}>›</span>
          <span>Reportar publicación o usuario</span>
        </nav>

        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Reportar Irregularidad o Estafa</h1>
            <p className={ui.subtitle}>
              Ayúdanos a mantener Porcicultores RD seguro y confiable. Si detectas fraude, precios engañosos,
              suplantación o conductas indebidas, repórtalo aquí. Revisamos cada caso con urgencia.
            </p>
          </div>
        </div>

        <div className={ui.reportLayout}>
          <section className={ui.formCard}>
            <h2 className={ui.formTitle}>Formulario de Reporte</h2>

            {mensaje && (
              <div className={ui.supportBox} style={{ marginBottom: '16px' }}>{mensaje}</div>
            )}

            <form onSubmit={handleSubmit}>
              <div className={ui.formField}>
                <label className={ui.formLabel} htmlFor="tipo">Tipo de irregularidad</label>
                <select id="tipo" className={ui.select} value={tipo} onChange={(e) => setTipo(e.target.value)}>
                  {tipos.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
                <p className={ui.hint}>(Precios falsos, dinero por adelantado sin entrega, lote inexistente, suplantación, etc.)</p>
              </div>

              <div className={ui.formField}>
                <label className={ui.formLabel} htmlFor="usuario">Nombre de usuario / Vendedor reportado</label>
                <input
                  id="usuario"
                  type="text"
                  className={ui.input}
                  required
                  placeholder="Ej. @granja_perez, Granja Hermanos Pérez o Francisco Peralta"
                  value={usuarioReportado}
                  onChange={(e) => setUsuarioReportado(e.target.value)}
                />
                <p className={ui.hint}>Indica el nombre de la cuenta, apodo o nombre del vendedor si lo conoces.</p>
              </div>

              <div className={ui.formField}>
                <label className={ui.formLabel} htmlFor="enlace">Enlace o ID de la publicación / usuario</label>
                <input
                  id="enlace"
                  type="text"
                  className={ui.input}
                  placeholder="porcicultores.com/marketplace/lote-342 (Lote de 25 lechones - La Vega)"
                  value={enlace}
                  onChange={(e) => setEnlace(e.target.value)}
                />
                <p className={ui.hint}>Indica el enlace, nombre del usuario o título de la publicación afectada.</p>
              </div>

              <div className={ui.formField}>
                <span className={ui.formLabel}>Motivo detallado del reporte</span>
                <div className={ui.radioGrid}>
                  {motivos.map((m) => (
                    <label key={m} className={ui.radioItem}>
                      <input
                        type="radio"
                        name="motivo"
                        value={m}
                        checked={motivo === m}
                        onChange={() => setMotivo(m)}
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </div>

              <div className={ui.formField}>
                <label className={ui.formLabel} htmlFor="descripcion">Descripción detallada de la irregularidad</label>
                <textarea
                  id="descripcion"
                  className={ui.input}
                  required
                  rows={5}
                  style={{ resize: 'vertical', lineHeight: 1.6 }}
                  placeholder="Describe qué pasó, cuándo, cómo te contactaron y qué te pidieron..."
                  value={descripcion}
                  onChange={(e) => setDescripcion(e.target.value)}
                />
              </div>

              <div className={ui.formField}>
                <span className={ui.formLabel}>Evidencia / Capturas de pantalla (Opcional)</span>
                <label className={ui.evidence}>
                  <span aria-hidden="true">📎</span>
                  <span style={{ flex: 1, fontSize: '12.5px', color: '#7A8CA3' }}>
                    Adjunta capturas del chat, comprobantes o fotos de la publicación
                  </span>
                  <span className={ui.photoBtn}>Subir archivo</span>
                  <input type="file" accept="image/*,.pdf" multiple style={{ display: 'none' }} />
                </label>
                <p className={ui.hint}>Formatos: JPG, PNG o PDF. Máximo 5 MB por archivo.</p>
              </div>

              <label className={ui.checkRow}>
                <input
                  type="checkbox"
                  checked={confirmado}
                  onChange={(e) => setConfirmado(e.target.checked)}
                  required
                />
                Confirmo que la información provista es verídica y entiendo que reportar con falsedad puede
                sancionar mi cuenta.
              </label>

              <button type="submit" className={ui.btnRed} disabled={cargando}>
                {cargando ? 'Enviando...' : 'Enviar Reporte de Irregularidad'}
              </button>
            </form>
          </section>

          <aside>
            <div className={ui.securityCard}>
              <h2 className={ui.securityTitle}>
                <span aria-hidden="true">⚠️</span> Protocolo de Seguridad por Fraude
              </h2>
              <ul className={ui.securityList}>
                <li>NUNCA envíes dinero por adelantado, transferencias ni depósitos sin antes verificar los animales en persona en la granja.</li>
                <li>Visita siempre la granja o exige verificación formal de sanidad.</li>
                <li>Desconfía de precios excesivamente bajos o de ofertas "urgentes" que no permiten inspección.</li>
                <li>Porcicultores RD NO intermedia transacciones ni recibe pagos.</li>
              </ul>
            </div>

            <div className={ui.afterCard}>
              <h2 className={ui.sideTitle}>¿Qué pasa después de enviar el reporte?</h2>
              <div className={ui.afterItem}>
                <p className={ui.afterTitle}>Revisión inmediata</p>
                <p className={ui.afterText}>El equipo de administración revisa el caso en menos de 2 horas.</p>
              </div>
              <div className={ui.afterItem}>
                <p className={ui.afterTitle}>Suspensión preventiva</p>
                <p className={ui.afterText}>Si hay indicios claros de fraude, la cuenta y publicación se congelan.</p>
              </div>
              <div className={ui.afterItem}>
                <p className={ui.afterTitle}>Notificación</p>
                <p className={ui.afterText}>Te mantendremos informado sobre la resolución del reporte.</p>
              </div>
              <div className={ui.supportBox}>
                <strong>Soporte y denuncias urgentes:</strong><br />
                {CORREO_NOTIFICACIONES} | WhatsApp: +1 (829) 555-SAFE
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
