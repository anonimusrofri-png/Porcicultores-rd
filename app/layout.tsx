import type { Metadata } from 'next'
import SiteHeader from '../components/SiteHeader'
import './globals.css'

export const metadata: Metadata = {
  title: 'Porcicultores RD - Marketplace y Directorio Porcino',
  description: 'Plataforma para la compra, venta y directorio de negocios de la porcicultura en República Dominicana.',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <head>
        <link rel="icon" href="/logo-emblem.svg" type="image/svg+xml" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <SiteHeader />
        {children}
      </body>
    </html>
  )
}
