'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { supabase } from '../../lib/supabase'
import ui from '../../components/ui.module.css'

const horaCorta = (fecha: string) =>
  new Date(fecha).toLocaleTimeString('es-DO', { hour: '2-digit', minute: '2-digit' })

export default function Chat() {
  const [user, setUser] = useState<any>(null)
  const [conversaciones, setConversaciones] = useState<any[]>([])
  const [chatActivo, setChatActivo] = useState<any>(null)
  const [mensajes, setMensajes] = useState<any[]>([])
  const [nuevoMensaje, setNuevoMensaje] = useState('')
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    inicializarChat()
  }, [])

  useEffect(() => {
    if (chatActivo && user) {
      cargarMensajes(chatActivo.id)
      const canal = supabase
        .channel(`chat_${chatActivo.id}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'mensajes' }, (payload) => {
          if (
            (payload.new.emisor_id === user?.id && payload.new.receptor_id === chatActivo.id) ||
            (payload.new.emisor_id === chatActivo.id && payload.new.receptor_id === user?.id)
          ) {
            setMensajes((prev) => [...prev, payload.new])
          }
        })
        .subscribe()

      return () => {
        supabase.removeChannel(canal)
      }
    }
  }, [chatActivo, user])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes])

  const inicializarChat = async () => {
    setCargando(true)
    const { data: { user: usuarioAuth } } = await supabase.auth.getUser()
    if (!usuarioAuth) {
      window.location.href = '/login'
      return
    }
    setUser(usuarioAuth)

    const { data: msgs } = await supabase
      .from('mensajes')
      .select('*, emisor:perfiles!emisor_id(id, nombre, foto_perfil), receptor:perfiles!receptor_id(id, nombre, foto_perfil)')
      .or(`emisor_id.eq.${usuarioAuth.id},receptor_id.eq.${usuarioAuth.id}`)
      .order('created_at', { ascending: false })

    const contactosMap = new Map()
    msgs?.forEach((m: any) => {
      const otro = m.emisor_id === usuarioAuth.id ? m.receptor : m.emisor
      if (otro && !contactosMap.has(otro.id)) {
        contactosMap.set(otro.id, {
          ...otro,
          ultimoMensaje: m.contenido,
          fecha: m.created_at,
        })
      }
    })

    const listaContactos = Array.from(contactosMap.values())
    setConversaciones(listaContactos)
    setCargando(false)

    // Abrir directo la conversación cuando se llega desde un perfil: /chat?usuario=ID
    const contactoParam = new URLSearchParams(window.location.search).get('usuario')
    if (contactoParam && contactoParam !== usuarioAuth.id) {
      const existente = listaContactos.find((c: any) => c.id === contactoParam)
      if (existente) {
        setChatActivo(existente)
      } else {
        const { data: perfilNuevo } = await supabase
          .from('perfiles')
          .select('id, nombre, foto_perfil')
          .eq('id', contactoParam)
          .maybeSingle()
        if (perfilNuevo) setChatActivo(perfilNuevo)
      }
    }
  }

  const cargarMensajes = async (contactoId: string) => {
    if (!user) return
    const { data } = await supabase
      .from('mensajes')
      .select('*')
      .or(`and(emisor_id.eq.${user.id},receptor_id.eq.${contactoId}),and(emisor_id.eq.${contactoId},receptor_id.eq.${user.id})`)
      .order('created_at', { ascending: true })

    setMensajes(data || [])
  }

  const enviarMensaje = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nuevoMensaje.trim() || !chatActivo || enviando || !user) return

    setEnviando(true)
    const texto = nuevoMensaje
    setNuevoMensaje('')

    const { error } = await supabase.from('mensajes').insert({
      emisor_id: user.id,
      receptor_id: chatActivo.id,
      contenido: texto,
    })

    if (error) {
      alert('Error al enviar el mensaje')
    } else {
      setMensajes((prev) => [
        ...prev,
        { id: Date.now(), emisor_id: user.id, receptor_id: chatActivo.id, contenido: texto, created_at: new Date().toISOString() },
      ])
    }
    setEnviando(false)
  }

  const iniciales = (nombre?: string) => (nombre || '?').slice(0, 2).toUpperCase()

  if (cargando) {
    return (
      <main className={ui.page}>
        <div className={ui.container}>
          <p className={ui.subtitle}>Cargando conversaciones...</p>
        </div>
      </main>
    )
  }

  return (
    <main className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Mensajes</h1>
            <p className={ui.subtitle}>Habla directo con vendedores, compradores y transportistas.</p>
          </div>
          <div className={ui.headSide}>
            <Link href="/perfil" className={ui.btnGhost}>Mi perfil</Link>
          </div>
        </div>

        <div className={ui.chatShell}>
          <aside className={`${ui.chatSide} ${chatActivo ? ui.chatSideHiddenMobile : ''}`}>
            {conversaciones.length === 0 ? (
              <div className={ui.chatEmpty}>
                <strong>No tienes conversaciones</strong>
                <span>Escribe a un vendedor desde el marketplace o desde su perfil.</span>
                <Link href="/marketplace" className={ui.btnGreen}>Ir al marketplace</Link>
              </div>
            ) : (
              conversaciones.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => setChatActivo(conv)}
                  className={`${ui.chatItem} ${chatActivo?.id === conv.id ? ui.chatItemActive : ''}`}
                >
                  <span className={ui.chatAvatar}>
                    {conv.foto_perfil
                      ? <img src={conv.foto_perfil} alt={conv.nombre || 'Contacto'} />
                      : iniciales(conv.nombre)}
                  </span>
                  <span className={ui.chatItemText}>
                    <span className={ui.chatItemName}>{conv.nombre || 'Usuario'}</span>
                    <span className={ui.chatItemLast}>{conv.ultimoMensaje}</span>
                  </span>
                </button>
              ))
            )}
          </aside>

          <section className={`${ui.chatMain} ${chatActivo ? '' : ui.chatMainHiddenMobile}`}>
            {!chatActivo ? (
              <div className={ui.chatEmpty}>
                <strong>Selecciona una conversación</strong>
                <span>Tus mensajes aparecerán aquí.</span>
              </div>
            ) : (
              <>
                <div className={ui.chatHead}>
                  <button
                    type="button"
                    className={ui.chatBack}
                    aria-label="Volver a la lista"
                    onClick={() => setChatActivo(null)}
                  >
                    ←
                  </button>
                  <span className={ui.chatAvatar}>
                    {chatActivo.foto_perfil
                      ? <img src={chatActivo.foto_perfil} alt={chatActivo.nombre || 'Contacto'} />
                      : iniciales(chatActivo.nombre)}
                  </span>
                  <div className={ui.chatItemText}>
                    <p className={ui.chatItemName}>{chatActivo.nombre || 'Usuario'}</p>
                    <Link href={`/usuario/${chatActivo.id}`} className={ui.chatItemLast}>
                      Ver perfil
                    </Link>
                  </div>
                </div>

                <div className={ui.chatBody}>
                  {mensajes.map((m) => {
                    const esMio = m.emisor_id === user?.id
                    return (
                      <div key={m.id} className={`${ui.bubble} ${esMio ? ui.bubbleMe : ui.bubbleOther}`}>
                        {m.contenido}
                        <span className={ui.bubbleTime}>{horaCorta(m.created_at)}</span>
                      </div>
                    )
                  })}
                  <div ref={messagesEndRef} />
                </div>

                <form onSubmit={enviarMensaje} className={ui.chatForm}>
                  <input
                    className={ui.input}
                    type="text"
                    placeholder="Escribe un mensaje..."
                    value={nuevoMensaje}
                    onChange={(e) => setNuevoMensaje(e.target.value)}
                  />
                  <button
                    type="submit"
                    className={ui.chatSend}
                    disabled={enviando || !nuevoMensaje.trim()}
                    aria-label="Enviar mensaje"
                  >
                    ➤
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  )
}
