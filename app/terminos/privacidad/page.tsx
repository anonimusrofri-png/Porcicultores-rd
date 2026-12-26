'use client'

import Link from 'next/link'
import ui from '../../../components/ui.module.css'

const bloques = [
  {
    titulo: 'Datos que recopilamos',
    texto: 'Nombre, correo electrónico, teléfono, provincia y foto de perfil. Estos datos son necesarios para verificar a los miembros y para el correcto funcionamiento de la plataforma.',
  },
  {
    titulo: 'Uso de los datos',
    texto: 'Tus datos se usan solo para mostrarte en el directorio de usuarios, facilitar el contacto comercial con otros miembros y mejorar tu experiencia en la plataforma.',
  },
  {
    titulo: 'Protección de datos',
    texto: 'Usamos cifrado SSL para proteger tu información. No vendemos ni compartimos tus datos personales con terceros.',
  },
  {
    titulo: 'Tus derechos',
    texto: 'Puedes pedir la eliminación de tu cuenta y de tus datos personales en cualquier momento. Escríbenos desde la página de contacto o al correo de soporte.',
  },
  {
    titulo: 'Cookies y sesión',
    texto: 'Guardamos tu sesión para que no tengas que iniciar sesión en cada visita. Puedes cerrar la sesión desde tu perfil cuando quieras.',
  },
]

export default function PrivacidadPage() {
  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Política de privacidad</h1>
            <p className={ui.subtitle}>Cómo guardamos, usamos y protegemos tus datos.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/" className={ui.btnGhost}>← Inicio</Link>
          </div>
        </div>

        {bloques.map(b => (
          <section key={b.titulo} className={ui.docCard}>
            <h2 className={ui.docTitle}>{b.titulo}</h2>
            <p className={ui.docText}>{b.texto}</p>
          </section>
        ))}

        <div className={ui.docLinks}>
          <Link href="/terminos" className={ui.btnNavy}>Términos de uso</Link>
          <Link href="/terminos/contacto" className={ui.btnGhost}>Contacto</Link>
        </div>
      </div>
    </main>
  )
}
