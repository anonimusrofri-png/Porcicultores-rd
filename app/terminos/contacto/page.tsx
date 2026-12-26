'use client'

import Link from 'next/link'
import { CORREO_NOTIFICACIONES } from '../../../lib/admins'
import ui from '../../../components/ui.module.css'

export default function ContactoPage() {
  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Contáctanos</h1>
            <p className={ui.subtitle}>Te respondemos en menos de 24 horas en horario laboral.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/" className={ui.btnGhost}>← Inicio</Link>
          </div>
        </div>

        <div className={ui.grid2}>
          <section className={ui.docCard} style={{ marginBottom: 0 }}>
            <h2 className={ui.docTitle}>WhatsApp</h2>
            <p className={ui.docText} style={{ fontWeight: 600, color: '#14284B' }}>+1 (809) 837-3120</p>
            <p className={ui.docText} style={{ marginTop: 6 }}>Consulta rápida sobre cuentas, publicaciones o donaciones.</p>
            <div className={ui.docLinks}>
              <a href="https://wa.me/18098373120" target="_blank" rel="noopener noreferrer" className={ui.btnGreen}>
                Escribir por WhatsApp
              </a>
            </div>
          </section>

          <section className={ui.docCard} style={{ marginBottom: 0 }}>
            <h2 className={ui.docTitle}>Correo electrónico</h2>
            <p className={ui.docText} style={{ fontWeight: 600, color: '#14284B' }}>{CORREO_NOTIFICACIONES}</p>
            <p className={ui.docText} style={{ marginTop: 6 }}>Para soporte, alianzas, prensa y temas de administración.</p>
            <div className={ui.docLinks}>
              <a href={`mailto:${CORREO_NOTIFICACIONES}`} className={ui.btnNavy}>Enviar correo</a>
            </div>
          </section>
        </div>

        <section className={ui.docCard} style={{ marginTop: 18 }}>
          <h2 className={ui.docTitle}>Horario de atención</h2>
          <p className={ui.docText}>
            Lunes a viernes de 8:00 AM a 6:00 PM. Sábado de 8:00 AM a 12:00 PM.
          </p>
        </section>

        <section className={ui.docCard}>
          <h2 className={ui.docTitle}>¿Viste una estafa?</h2>
          <p className={ui.docText}>
            Usa el formulario de reportes. La administración revisa cada caso y puede suspender la cuenta.
          </p>
          <div className={ui.docLinks}>
            <Link href="/reportar" className={ui.btnRed}>Reportar ahora</Link>
          </div>
        </section>

        <div className={ui.docLinks}>
          <Link href="/terminos" className={ui.btnGhost}>Términos de uso</Link>
          <Link href="/terminos/privacidad" className={ui.btnGhost}>Política de privacidad</Link>
        </div>
      </div>
    </main>
  )
}
