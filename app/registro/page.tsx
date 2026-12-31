'use client'

import { useState } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import { esCorreoAdmin } from '../../lib/admins'
import Logo from '../../components/Logo'
import ui from '../../components/ui.module.css'

const MAX_BYTES = 5 * 1024 * 1024

async function comprimirImagen(file: File): Promise<Blob> {
  const objectUrl = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('No se pudo leer la imagen. Usa una foto JPG o PNG.'))
      image.src = objectUrl
    })

    const MAX_LADO = 1200
    const escala = Math.min(1, MAX_LADO / Math.max(img.width, img.height))
    const ancho = Math.max(1, Math.round(img.width * escala))
    const alto = Math.max(1, Math.round(img.height * escala))

    const canvas = document.createElement('canvas')
    canvas.width = ancho
    canvas.height = alto
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('El navegador no pudo procesar la imagen.')

    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, ancho, alto)
    ctx.drawImage(img, 0, 0, ancho, alto)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85)
    )
    if (!blob) throw new Error('No se pudo preparar la foto.')
    return blob
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

export default function RegistroPage() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [telefono, setTelefono] = useState('')
  const [provincia, setProvincia] = useState('')
  const [tipoUsuario, setTipoUsuario] = useState('comprador')
  const [verPassword, setVerPassword] = useState(false)
  const [fotoPerfil, setFotoPerfil] = useState<File | null>(null)
  const [previstaFoto, setPrevistaFoto] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)

  const provinciasRD = [
    'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte', 'Elías Piña',
    'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia', 'La Altagracia',
    'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel', 'Monte Cristi',
    'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná', 'San Cristóbal',
    'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez', 'Santiago',
    'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
  ]

  const handleFoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      setError('La foto debe ser una imagen JPG o PNG.')
      return
    }
    if (previstaFoto) URL.revokeObjectURL(previstaFoto)
    setError('')
    setFotoPerfil(file)
    setPrevistaFoto(URL.createObjectURL(file))
  }

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!nombre.trim() || !email.trim() || !password || !telefono.trim() || !provincia) {
      setError('Completa todos los campos obligatorios.')
      return
    }
    if (!fotoPerfil) {
      setError('La foto de perfil es obligatoria.')
      return
    }
    if (password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.')
      return
    }

    setCargando(true)

    try {
      // La foto se reduce y se convierte a JPG para que pese menos de 5MB.
      let fotoBlob: Blob
      try {
        fotoBlob = await comprimirImagen(fotoPerfil)
      } catch (err: any) {
        setError(err?.message || 'No se pudo procesar la foto. Prueba con otra imagen.')
        setCargando(false)
        return
      }

      if (fotoBlob.size > MAX_BYTES) {
        setError('La foto sigue pesando más de 5MB. Usa una imagen más pequeña.')
        setCargando(false)
        return
      }

      const { data, error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
      })

      if (authError) {
        const msg = authError.message.toLowerCase()
        if (msg.includes('already') || msg.includes('registered') || msg.includes('exists')) {
          setError('Este correo ya tiene una cuenta. Inicia sesión.')
        } else {
          setError('No se pudo crear la cuenta: ' + authError.message)
        }
        setCargando(false)
        return
      }

      if (!data.user) {
        setError('No se pudo crear la cuenta. Intenta de nuevo.')
        setCargando(false)
        return
      }

      let fotoUrl: string | null = null
      let uploadErrorMsg = ''
      const fileName = `perfil_${data.user.id}_${Date.now()}.jpg`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('publicaciones')
        .upload(fileName, fotoBlob, { contentType: 'image/jpeg', upsert: true })

      if (uploadError) {
        uploadErrorMsg = uploadError.message
      } else if (uploadData) {
        const { data: urlData } = supabase.storage.from('publicaciones').getPublicUrl(fileName)
        fotoUrl = urlData.publicUrl
      }

      const { error: perfilError } = await supabase.from('perfiles').upsert({
        id: data.user.id,
        nombre: nombre.trim(),
        tipo: tipoUsuario,
        provincia,
        telefono: telefono.trim(),
        whatsapp: telefono.trim(),
        foto_perfil: fotoUrl,
      })

      if (perfilError) {
        setError('Error al crear el perfil: ' + perfilError.message)
        setCargando(false)
        return
      }

      if (uploadErrorMsg) {
        setError('Tu cuenta se creó, pero la foto no se pudo subir: ' + uploadErrorMsg)
        setCargando(false)
        return
      }

      localStorage.setItem('token_porcicultores', 'activo_usuario')
      window.location.href = esCorreoAdmin(data.user.email) ? '/admin/tabs' : '/'
    } catch {
      setError('No se pudo completar el registro. Intenta de nuevo.')
      setCargando(false)
    }
  }

  return (
    <div className={ui.authPage}>
      <div className={ui.authCard}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '18px' }}>
          <Logo href={null} tamano="pequeno" />
        </div>

        <h1 className={ui.authTitle}>Crear Cuenta</h1>
        <p className={ui.authSub}>Únete al sector porcino dominicano</p>

        <form onSubmit={handleRegister}>
          <div className={ui.photoBox}>
            <p className={ui.photoTitle}>👤 Foto de perfil <span className={ui.required}>*</span></p>
            <p className={ui.photoSub}>Obligatoria para la verificación de usuario</p>

            {previstaFoto && (
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '10px' }}>
                <img
                  src={previstaFoto}
                  alt="Vista previa de la foto de perfil"
                  style={{
                    width: '88px',
                    height: '88px',
                    borderRadius: '50%',
                    objectFit: 'cover',
                    border: '2px solid #1E7A4C',
                  }}
                />
              </div>
            )}

            <label className={ui.photoBtn}>
              {fotoPerfil ? '📎 Cambiar foto' : '📎 Subir foto'}
              <input
                type="file"
                accept="image/*"
                onChange={handleFoto}
                style={{ display: 'none' }}
              />
            </label>
            <p className={ui.photoHint}>
              {fotoPerfil
                ? 'Foto seleccionada. La ajustamos automáticamente para que pese menos de 5MB.'
                : 'Formatos aceptados: JPG, PNG (máx. 5MB). Si pesa más, la reducimos automáticamente.'}
            </p>
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="tipo">Tipo de Usuario <span className={ui.required}>*</span></label>
            <select
              id="tipo"
              className={ui.select}
              value={tipoUsuario}
              onChange={(e) => setTipoUsuario(e.target.value)}
            >
              <option value="comprador">Comprador - Busco cerdos e insumos</option>
              <option value="vendedor">Vendedor - Vendo animales porcinos</option>
              <option value="consumidor">Consumidor - Productos procesados</option>
              <option value="transportista">Transportista - Traslado de animales</option>
              <option value="servicios">Servicios - Veterinario / Agroveterinaria</option>
            </select>
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="nombre">Nombre completo <span className={ui.required}>*</span></label>
            <input
              id="nombre"
              type="text"
              className={ui.input}
              required
              placeholder="Ej. Juan Pérez"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
            />
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="email">Correo electrónico <span className={ui.required}>*</span></label>
            <input
              id="email"
              type="email"
              className={ui.input}
              required
              placeholder="correo@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="password">Contraseña <span className={ui.required}>*</span></label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={verPassword ? 'text' : 'password'}
                className={ui.input}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ paddingRight: '44px' }}
              />
              <button
                type="button"
                onClick={() => setVerPassword((v) => !v)}
                aria-label={verPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                style={{
                  position: 'absolute',
                  right: '10px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  color: '#7A8CA3',
                  display: 'flex',
                  padding: '4px',
                }}
              >
                {verPassword ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="telefono">Teléfono / WhatsApp <span className={ui.required}>*</span></label>
            <input
              id="telefono"
              type="tel"
              className={ui.input}
              required
              placeholder="809-000-0000"
              value={telefono}
              onChange={(e) => setTelefono(e.target.value)}
            />
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="provincia">Provincia <span className={ui.required}>*</span></label>
            <select
              id="provincia"
              className={ui.select}
              required
              value={provincia}
              onChange={(e) => setProvincia(e.target.value)}
            >
              <option value="">Selecciona tu provincia</option>
              {provinciasRD.map((prov) => (
                <option key={prov} value={prov}>{prov}</option>
              ))}
            </select>
          </div>

          {error && <div className={ui.errorBox} style={{ marginBottom: '14px' }}>{error}</div>}

          <button type="submit" className={ui.submitRed} disabled={cargando}>
            {cargando ? 'Creando cuenta...' : 'Registrarse'}
          </button>
        </form>

        <p className={ui.authTerms}>
          Al registrarte aceptas nuestros{' '}
          <Link href="/terminos" className={ui.authLink}>términos de uso</Link> y políticas de la plataforma.
        </p>

        <p className={ui.authTerms}>
          ¿Ya tienes una cuenta? <Link href="/login" className={ui.authLink}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}
