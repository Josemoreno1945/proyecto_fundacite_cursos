import { useNavigate } from 'react-router-dom'
import { CButton, CCard, CCardBody, CCol, CContainer, CRow } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowRight } from '@coreui/icons'
import Home_layout from './home_layout.js'

const CURSOS_TALLERES = [
  {
    id: 'robotica_educativa',
    titulo: 'Robótica Educativa',
    descripcion:
      'Taller práctico de introducción a la robótica, sensores y armado de prototipos orientados al pensamiento lógico.',
  },
  {
    id: 'intro_programacion',
    titulo: 'Introducción a la Programación',
    descripcion:
      'Curso básico sobre lógica algorítmica, fundamentos de código y resolución de problemas desde cero.',
  },
  {
    id: 'inteligencia_artificial',
    titulo: 'Inteligencia Artificial Aplicada',
    descripcion:
      'Capacitación sobre conceptos clave y uso práctico de herramientas de IA para el estudio y el trabajo.',
  },
  {
    id: 'electronica_basica',
    titulo: 'Electrónica Básica',
    descripcion:
      'Fundamentos de circuitos eléctricos, componentes electrónicos y montaje de prácticas en placa de pruebas.',
  },
  {
    id: 'alfabetizacion_tecnologica',
    titulo: 'Alfabetización Tecnológica',
    descripcion:
      'Manejo esencial de computadoras, herramientas ofimáticas y uso seguro de internet para la vida cotidiana.',
  },
  {
    id: 'agroecologia',
    titulo: 'Agroecología y Ciencias Aplicadas',
    descripcion:
      'Formación en prácticas agrícolas sustentables, cuidado de suelos y aprovechamiento científico del entorno.',
  },
]

const Cursos_page = () => {
  const navigate = useNavigate()

  return (
    <Home_layout>
      <section className="home_pagina" aria-labelledby="cursos_titulo">
        <CContainer className="home_pagina_inner">
          <header className="home_pagina_encabezado">
            <h1 id="cursos_titulo" className="home_pagina_titulo">
              Cursos/Talleres
            </h1>
            <p className="home_pagina_subtitulo">
              Conoce los cursos/talleres formativos disponibles en FUNDACITE Táchira.
            </p>
          </header>

          <CRow className="g-4">
            {CURSOS_TALLERES.map((curso_taller) => (
              <CCol key={curso_taller.id} xs={12} md={6} lg={4}>
                <CCard className="home_card_simple h-100 border-0">
                  <CCardBody className="home_card_simple_body">
                    <h2 className="home_card_simple_titulo">{curso_taller.titulo}</h2>
                    <p className="home_card_simple_texto">{curso_taller.descripcion}</p>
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
              <span>Registrarse para participar</span>
              <CIcon icon={cilArrowRight} size="sm" className="home_btn_icono" aria-hidden="true" />
            </CButton>
          </CContainer>
        </CContainer>
      </section>
    </Home_layout>
  )
}

export default Cursos_page
