// Correos con acceso al Panel Admin.
// Agrega aqui los correos de administradores, o usa la variable de entorno
// NEXT_PUBLIC_ADMIN_EMAILS con correos separados por coma.
const CORREOS_ADMIN = ['anonimusrofri@gmail.com']

// Correo que recibe los avisos de la plataforma (reportes, sugerencias, contacto).
// No da acceso al Panel Admin.
export const CORREO_NOTIFICACIONES = 'nexobrandsp@gmail.com'

const correosEntorno = (process.env.NEXT_PUBLIC_ADMIN_EMAILS ?? '')
  .split(',')
  .map((correo) => correo.trim().toLowerCase())
  .filter(Boolean)

export const ADMIN_EMAILS = Array.from(
  new Set([
    ...CORREOS_ADMIN.map((correo) => correo.trim().toLowerCase()),
    ...correosEntorno,
  ])
)

export function esCorreoAdmin(correo?: string | null): boolean {
  if (!correo) return false
  return ADMIN_EMAILS.includes(correo.trim().toLowerCase())
}
