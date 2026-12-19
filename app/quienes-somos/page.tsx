import ui from '../../components/ui.module.css'

const realidades = [
  { titulo: 'Precios impuestos', texto: 'Falta de control sobre el valor de venta.' },
  { titulo: 'Costos en alza', texto: 'Incrementos en alimentos e insumos.' },
  { titulo: 'Transporte caro', texto: 'Fletes costosos y logística compleja.' },
  { titulo: 'Falta de apoyo', texto: 'Escasa asistencia técnica y financiamiento.' },
  { titulo: 'Riesgos sanitarios', texto: 'Amenazas de enfermedades y bioseguridad.' },
  { titulo: 'Poca transparencia', texto: 'Desinformación sobre precios reales de plaza.' },
]

function IconoRealidad() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  )
}

export default function QuienesSomos() {
  return (
    <div className={ui.page}>
      <div className={ui.container}>
        <div className={ui.pageHead}>
          <div>
            <h1 className={ui.title}>Quiénes Somos — Porcicultores RD</h1>
            <p className={ui.subtitle}>
              El campo unido tiene más fuerza. Porcicultores RD existe para que la voz de quienes producen no se
              quede fuera de la mesa.
            </p>
          </div>
        </div>

        <div className={ui.grid2}>
          <section className={ui.infoCard}>
            <h2 className={ui.infoTitle}>¿De dónde nació?</h2>
            <p className={ui.infoText}>
              Porcicultores RD nació de la iniciativa de una joven dominicana que vivió la porcicultura desde
              adentro. Al ver de cerca el esfuerzo diario en las granjas, entendió que el sector necesitaba
              estructura, precios justos y apoyo real.
            </p>
            <p className={ui.infoText}>
              Esta plataforma fue creada para conectar directamente a los productores con el mercado, eliminar la
              intermediación informal y brindar herramientas digitales accesibles para cada criador en República
              Dominicana.
            </p>
            <p className={ui.quote}>“Por y para quienes trabajan la tierra y crían con dignidad”</p>
          </section>

          <section className={ui.infoCard}>
            <h2 className={ui.infoTitle}>Otras realidades que vive el productor</h2>
            <div className={ui.realGrid}>
              {realidades.map((realidad) => (
                <div key={realidad.titulo} className={ui.realItem}>
                  <span className={ui.realIcon}>
                    <IconoRealidad />
                  </span>
                  <div>
                    <p className={ui.realTitle}>{realidad.titulo}</p>
                    <p className={ui.realText}>{realidad.texto}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <div className={ui.grid3} style={{ marginTop: '20px' }}>
          <section className={ui.mvCard}>
            <div className={ui.mvHead}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M8 14l2.5-4 2 3 3.5-5" />
              </svg>
              <h2 className={ui.mvTitle}>Misión</h2>
            </div>
            <p className={ui.mvText}>
              Empoderar a los productores porcinos dominicanos brindándoles herramientas comerciales
              transparentes, acceso a precios de referencia y conexiones directas que dignifiquen su trabajo.
            </p>
          </section>

          <section className={`${ui.mvCard} ${ui.mvCardBlue}`}>
            <div className={ui.mvHead}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
                <circle cx="12" cy="12" r="2.6" />
              </svg>
              <h2 className={ui.mvTitle}>Visión</h2>
            </div>
            <p className={ui.mvText}>
              Ser la plataforma tecnológica líder del sector porcino en las 32 provincias de la República
              Dominicana, impulsando un mercado transparente, moderno y colaborativo.
            </p>
          </section>

          <section className={`${ui.mvCard} ${ui.mvCardNavy}`}>
            <div className={ui.mvHead}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 2" />
              </svg>
              <h2 className={ui.mvTitle}>Valores</h2>
            </div>
            <ul className={ui.mvList}>
              <li>Respeto al productor</li>
              <li>Transparencia en precios</li>
              <li>Comercio más directo</li>
              <li>Comunidad y confianza</li>
            </ul>
          </section>
        </div>

        <div className={ui.navyBand}>
          <p className={ui.navyBandTitle}>“El campo unido tiene más fuerza”</p>
          <p className={ui.navyBandText}>Porcicultores RD · Conectando la porcicultura dominicana.</p>
        </div>
      </div>
    </div>
  )
}
