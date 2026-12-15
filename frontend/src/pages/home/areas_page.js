import { CCard, CCardBody, CCol, CContainer, CRow } from '@coreui/react'
import Home_layout from './home_layout.js'

const AREAS_FORMACION = [
  {
    id: 'robotica_electronica',
    titulo: 'Robótica y Electrónica',
    descripcion:
      'Circuitos, automatización y robótica educativa orientados a despertar vocaciones científicas.',
  },
  {
    id: 'programacion_ia',
    titulo: 'Programación e Inteligencia Artificial',
    descripcion:
      'Desarrollo de software, lógica computacional y aplicación responsable de tecnologías de IA.',
  },
  {
    id: 'alfabetizacion',
    titulo: 'Alfabetización Tecnológica',
    descripcion:
      'Competencias digitales esenciales, ofimática e inclusión tecnológica para la comunidad.',
  },
  {
    id: 'telecomunicaciones',
    titulo: 'Telecomunicaciones',
    descripcion:
      'Bases de redes, conectividad y soporte técnico para entornos educativos y comunitarios.',
  },
  {
    id: 'ciencias_basicas',
    titulo: 'Matemáticas, Física y Ciencias Naturales',
    descripcion:
      'Divulgación y talleres prácticos para fortalecer la enseñanza de las ciencias básicas.',
  },
  {
    id: 'agroecologia_multimedia',
    titulo: 'Agroecología y Diseño Multimedia',
    descripcion:
      'Innovación sustentable en el ámbito productivo y creación de contenidos digitales visuales.',
  },
]

const Areas_page = () => {
  return (
    <Home_layout>
      <section className="home_pagina" aria-labelledby="areas_titulo">
        <CContainer className="home_pagina_inner">
          <header className="home_pagina_encabezado">
            <h1 id="areas_titulo" className="home_pagina_titulo">
              Áreas de Formación
            </h1>
            <p className="home_pagina_subtitulo">
              Líneas temáticas en ciencia, tecnología e innovación promovidas por FUNDACITE Táchira.
            </p>
          </header>

          <CRow className="g-4">
            {AREAS_FORMACION.map((area) => (
              <CCol key={area.id} xs={12} md={6} lg={4}>
                <CCard className="home_card_simple h-100 border-0">
                  <CCardBody className="home_card_simple_body">
                    <h2 className="home_card_simple_titulo">{area.titulo}</h2>
                    <p className="home_card_simple_texto">{area.descripcion}</p>
                  </CCardBody>
                </CCard>
              </CCol>
            ))}
          </CRow>
        </CContainer>
      </section>
    </Home_layout>
  )
}

export default Areas_page
