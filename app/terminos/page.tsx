'use client'

import Link from 'next/link'
import ui from '../../components/ui.module.css'

const secciones = [
  {
    titulo: '1. Uso de la plataforma',
    texto: 'Porcicultores RD es una plataforma de contacto entre compradores, vendedores y proveedores de servicios del sector porcino dominicano. No participamos directamente en las negociaciones ni garantizamos las transacciones.',
  },
  {
    titulo: '2. Moneda oficial (DOP) y reporte de infracciones',
    rojo: true,
    texto: 'Todas las publicaciones y negociaciones se hacen en pesos dominicanos (DOP). Queda prohibido publicar precios en dólares u otra divisa. Si ves a un usuario ofreciendo precios en dólares, repórtalo de inmediato a la administración para revisar la cuenta.',
  },
  {
    titulo: '3. Responsabilidad y seguridad',
    texto: 'Porcicultores RD no se hace responsable de estafas, fraudes o negocios mal realizados entre usuarios. Recomendamos verificar la identidad del usuario y la calidad del animal o producto antes de pagar.',
  },
  {
    titulo: '4. Publicaciones',
    texto: 'Toda publicación debe ser verídica y corresponder a animales reales disponibles para la venta. Las publicaciones falsas o engañosas se eliminan y el usuario puede ser suspendido.',
  },
  {
    titulo: '5. Modificaciones',
    texto: 'Porcicultores RD puede modificar estos términos en cualquier momento. El uso continuado de la plataforma implica la aceptación de los nuevos términos.',
  },
]

export default function TerminosPage() {
  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Términos de uso</h1>
            <p className={ui.subtitle}>Reglas básicas para usar la plataforma y hacer negocios seguros.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/" className={ui.btnGhost}>← Inicio</Link>
          </div>
        </div>

        {secciones.map(s => (
          <section key={s.titulo} className={ui.docCard}>
            <h2 className={`${ui.docTitle} ${s.rojo ? ui.docTitleRed : ''}`}>{s.titulo}</h2>
            <p className={ui.docText}>{s.texto}</p>
          </section>
        ))}

        <div className={ui.docLinks}>
          <Link href="/terminos/privacidad" className={ui.btnNavy}>Política de privacidad</Link>
          <Link href="/terminos/contacto" className={ui.btnGhost}>Contacto</Link>
          <Link href="/reportar" className={ui.btnRed}>Reportar una estafa</Link>
        </div>
      </div>
    </main>
  )
}
