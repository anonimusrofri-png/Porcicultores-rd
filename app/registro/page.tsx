'use client'

import { useState } from 'react'
import Link from 'next/link'
import Logo from '../../components/Logo'
import ui from '../../components/ui.module.css'

export default function RegistroPage() {
  const [nombre, setNombre] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [telefono, setTelefono] = useState('')
  const [provincia, setProvincia] = useState('')
  const [tipoUsuario, setTipoUsuario] = useState('Comprador')
  const [verPassword, setVerPassword] = useState(false)

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem('token_porcicultores', 'activo_usuario')
    window.location.href = '/'
  }

  const provinciasRD = [
    'Azua', 'Bahoruco', 'Barahona', 'Dajabón', 'Distrito Nacional', 'Duarte', 'Elías Piña',
    'El Seibo', 'Espaillat', 'Hato Mayor', 'Hermanas Mirabal', 'Independencia', 'La Altagracia',
    'La Romana', 'La Vega', 'María Trinidad Sánchez', 'Monseñor Nouel', 'Monte Cristi',
    'Monte Plata', 'Pedernales', 'Peravia', 'Puerto Plata', 'Samaná', 'San Cristóbal',
    'San José de Ocoa', 'San Juan', 'San Pedro de Macorís', 'Sánchez Ramírez', 'Santiago',
    'Santiago Rodríguez', 'Santo Domingo', 'Valverde',
  ]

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
            <label className={ui.photoBtn}>
              📎 Subir foto
              <input type="file" accept="image/*" required style={{ display: 'none' }} />
            </label>
            <p className={ui.photoHint}>Formatos aceptados: JPG, PNG (máx. 5MB)</p>
          </div>

          <div className={ui.formField}>
            <label className={ui.formLabel} htmlFor="tipo">Tipo de Usuario <span className={ui.required}>*</span></label>
            <select
              id="tipo"
              className={ui.select}
              value={tipoUsuario}
              onChange={(e) => setTipoUsuario(e.target.value)}
            >
              <option value="Comprador">Comprador - Busco cerdos e insumos</option>
              <option value="Vendedor">Vendedor - Vendo animales porcinos</option>
              <option value="Consumidor">Consumidor - Productos procesados</option>
              <option value="Transportista">Transportista - Traslado de animales</option>
              <option value="Servicios">Servicios - Veterinario / Agroveterinaria</option>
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

          <button type="submit" className={ui.submitRed}>Registrarse</button>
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
