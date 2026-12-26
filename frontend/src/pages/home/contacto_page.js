import { useNavigate } from 'react-router-dom'
import { CButton, CCard, CCardBody, CCol, CContainer, CRow } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowRight } from '@coreui/icons'
import Home_layout from './home_layout.js'

const DATOS_CONTACTO = [
  {
    id: 'sede',
    titulo: 'Ubicación',
    detalle: 'San Cristóbal, Estado Táchira, Venezuela',
    nota: 'Actividades en sede institucional y planteles educativos aliados.',
  },
  {
    id: 'horario',
    titulo: 'Horario de atención',
    detalle: 'Lunes a viernes, 8:00 a. m. – 4:00 p. m.',
    nota: 'Atención presencial para orientación y convenios institucionales.',
  },
  {
    id: 'canales',
    titulo: 'Notificaciones de plataforma',
    detalle: 'Correo electrónico y WhatsApp',
    nota: 'Al registrarte recibirás confirmaciones y avisos de tus talleres.',
  },
]

const Contacto_page = () => {
  const navigate = useNavigate()

  return (
    <Home_layout>
      <section className="home_pagina" aria-labelledby="contacto_titulo">
        <CContainer className="home_pagina_inner">
          <header className="home_pagina_encabezado">
            <h1 id="contacto_titulo" className="home_pagina_titulo">
              Contacto
            </h1>
            <p className="home_pagina_subtitulo">
              Información institucional y canales de atención de FUNDACITE Táchira.
            </p>
          </header>

          <CRow className="g-4 justify-content-center">
            {DATOS_CONTACTO.map((item) => (
              <CCol key={item.id} xs={12} md={6} lg={4}>
                <CCard className="home_card_simple h-100 border-0">
                  <CCardBody className="home_card_simple_body">
                    <h2 className="home_card_simple_titulo">{item.titulo}</h2>
                    <p className="home_contacto_principal">{item.detalle}</p>
                    <p className="home_card_simple_texto">{item.nota}</p>
                  </CCardBody>
                </CCard>
              </CCol>
            ))}
          </CRow>

          <CContainer fluid className="home_pagina_accion p-0">
            <CButton
              type="button"
              className="home_btn home_btn--primario home_btn--hero"
              onClick={() => navigate('/register')}
            >
              <span>Registrarse</span>
              <CIcon icon={cilArrowRight} size="sm" className="home_btn_icono" aria-hidden="true" />
            </CButton>
            <CButton
              type="button"
              color="light"
              variant="outline"
              className="home_btn home_btn--secundario home_btn--hero"
              onClick={() => navigate('/login')}
            >
              Iniciar sesión
            </CButton>
          </CContainer>
        </CContainer>
      </section>
    </Home_layout>
  )
}

export default Contacto_page
