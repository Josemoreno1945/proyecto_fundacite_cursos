import { useNavigate } from 'react-router-dom'
import { CButton, CCard, CCardBody, CCol, CContainer, CRow } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowRight } from '@coreui/icons'
import Home_layout from './home_layout.js'

const PASOS = [
  {
    numero: '01',
    titulo: 'Regístrate',
    descripcion:
      'Crea tu cuenta como participante adulto, representante de menores o facilitador.',
  },
  {
    numero: '02',
    titulo: 'Inscríbete',
    descripcion:
      'Selecciona el curso/taller disponible en modalidad presencial o virtual.',
  },
  {
    numero: '03',
    titulo: 'Certifícate',
    descripcion:
      'Completa tus clases y recibe un certificado institucional con código verificable.',
  },
]

const Quienes_somos_page = () => {
  const navigate = useNavigate()

  return (
    <Home_layout>
      <section className="home_pagina" aria-labelledby="quienes_titulo">
        <CContainer className="home_pagina_inner">
          <header className="home_pagina_encabezado">
            <h1 id="quienes_titulo" className="home_pagina_titulo">
              Quiénes Somos
            </h1>
            <p className="home_pagina_subtitulo">
              Fundación para el Desarrollo de la Ciencia y la Tecnología del Estado Táchira.
            </p>
          </header>

          <CRow className="g-4 align-items-stretch">
            <CCol xs={12} lg={6}>
              <CCard className="home_card_simple h-100 border-0">
                <CCardBody className="home_card_simple_body">
                  <h2 className="home_card_simple_titulo">Nuestra misión</h2>
                  <p className="home_card_simple_texto mb-3">
                    FUNDACITE Táchira impulsa la apropiación social del conocimiento científico, la
                    formación tecnológica y la innovación en articulación con escuelas, liceos,
                    universidades y comunidades del estado.
                  </p>
                  <p className="home_card_simple_texto">
                    Esta plataforma organiza las inscripciones de niños, jóvenes y adultos en
                    cursos/talleres presenciales y virtuales, facilitando el seguimiento de
                    clases y la emisión de certificados verificables.
                  </p>
                </CCardBody>
              </CCard>
            </CCol>

            <CCol xs={12} lg={6}>
              <CCard className="home_card_simple h-100 border-0">
                <CCardBody className="home_card_simple_body">
                  <h2 className="home_card_simple_titulo">Cómo participar</h2>
                  <ol className="home_pasos_lista">
                    {PASOS.map((paso) => (
                      <li key={paso.numero} className="home_paso_item">
                        <span className="home_paso_numero" aria-hidden="true">
                          {paso.numero}
                        </span>
                        <CContainer fluid className="p-0">
                          <h3 className="home_paso_titulo">{paso.titulo}</h3>
                          <p className="home_card_simple_texto">{paso.descripcion}</p>
                        </CContainer>
                      </li>
                    ))}
                  </ol>
                </CCardBody>
              </CCard>
            </CCol>
          </CRow>

          <CContainer fluid className="home_pagina_accion p-0">
            <CButton
              type="button"
              className="home_btn home_btn--primario home_btn--hero"
              onClick={() => navigate('/cursos')}
            >
              <span>Ver cursos/talleres</span>
              <CIcon icon={cilArrowRight} size="sm" className="home_btn_icono" aria-hidden="true" />
            </CButton>
            <CButton
              type="button"
              color="light"
              variant="outline"
              className="home_btn home_btn--secundario home_btn--hero"
              onClick={() => navigate('/register')}
            >
              Crear cuenta
            </CButton>
          </CContainer>
        </CContainer>
      </section>
    </Home_layout>
  )
}

export default Quienes_somos_page
