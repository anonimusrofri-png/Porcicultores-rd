'use client'

import Link from 'next/link'
import ui from '../../components/ui.module.css'

export default function ApoyanosPage() {
  const numeroWhatsapp = '8098373120'
  const mensajeWhatsapp = encodeURIComponent('¡Hola! Quisiera los datos de la cuenta bancaria para realizar una donación a Porcicultores RD.')
  const enlacePaypal = 'https://www.paypal.com/ncp/payment/HKN7LQKA2G8BS'

  const metodos = [
    {
      icon: '💬',
      titulo: 'WhatsApp directo',
      valor: '809-837-3120',
      detalle: 'Escríbenos para pedir la cuenta bancaria o hablar de alianzas.',
    },
    {
      icon: '🏦',
      titulo: 'Cuenta bancaria',
      valor: 'Transferencia',
      detalle: 'Solicita el número de cuenta por WhatsApp.',
    },
    {
      icon: '💳',
      titulo: 'PayPal / Tarjeta',
      valor: 'Monto libre',
      detalle: 'Dona la cantidad que quieras de forma rápida y segura.',
    },
  ]

  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Apóyanos</h1>
            <p className={ui.subtitle}>Ayúdanos a mantener viva y gratuita la comunidad porcina de las 32 provincias.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/" className={ui.btnGhost}>← Inicio</Link>
          </div>
        </div>

        <div className={ui.notice} style={{ marginBottom: 18 }}>
          <span>⚠️</span>
          <span>
            <strong>Nota sobre las donaciones:</strong> el dinero es una contribución voluntaria y no se devuelve.
            Todo lo recaudado se usa para los servidores, el mantenimiento y las nuevas herramientas de la plataforma.
          </span>
        </div>

        <div className={ui.supportGrid}>
          {metodos.map(m => (
            <article key={m.titulo} className={ui.supportCard}>
              <span className={ui.supportIcon}>{m.icon}</span>
              <h2 className={ui.supportTitle}>{m.titulo}</h2>
              <p className={ui.supportValue}>{m.valor}</p>
              <p className={ui.supportText}>{m.detalle}</p>
            </article>
          ))}
        </div>

        <div className={ui.actionRow}>
          <a href={enlacePaypal} target="_blank" rel="noopener noreferrer" className={ui.btnNavy}>
            💳 Donar el monto que desees (PayPal / Tarjeta)
          </a>
          <a href={`https://wa.me/${numeroWhatsapp}?text=${mensajeWhatsapp}`} target="_blank" rel="noopener noreferrer" className={ui.btnGreen}>
            💬 Pedir cuenta bancaria por WhatsApp
          </a>
        </div>

        <div className={ui.docCard}>
          <h2 className={ui.docTitle}>¿En qué se usa tu aporte?</h2>
          <p className={ui.docText}>
            En el hospedaje de la plataforma, el dominio, el mantenimiento de la base de datos y el desarrollo de nuevas
            funciones como el monitor de precios por provincia, el directorio de servicios y las alertas para productores.
          </p>
        </div>

        <div className={ui.docLinks}>
          <Link href="/servicios" className={ui.btnGhost}>Ver servicios</Link>
          <Link href="/terminos" className={ui.btnGhost}>Términos de uso</Link>
          <Link href="/terminos/contacto" className={ui.btnGhost}>Contacto</Link>
        </div>
      </div>
    </main>
  )
}
