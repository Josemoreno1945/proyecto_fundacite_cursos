import { useNavigate } from 'react-router-dom'
import { CBadge, CButton, CContainer, CImage } from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilArrowRight } from '@coreui/icons'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import Home_layout from './home_layout.js'

const Home_page = () => {
  const navigate = useNavigate()

  return (
    <Home_layout variante_fondo="hero">
      <section className="home_hero" aria-labelledby="home_hero_titulo">
        <CContainer className="home_hero_contenido">
          <CContainer fluid className="home_hero_marca p-0">
            <CImage
              src={logo_fundacite}
              alt="FUNDACITE Táchira — Fundación para el Desarrollo de la Ciencia y la Tecnología"
              className="home_hero_logo"
            />
          </CContainer>

          <CBadge className="home_hero_badge">
            Plataforma de Formación y Capacitación
          </CBadge>

          <h1 id="home_hero_titulo" className="home_hero_titulo">
            Impulsa tus conocimientos en
            <br className="d-none d-sm-inline" />{' '}
            ciencia, tecnología e innovación
          </h1>

          <p className="home_hero_descripcion">
            Inscríbete en los cursos/talleres presenciales y virtuales de FUNDACITE Táchira,
            dirigidos a niños, jóvenes y adultos.
          </p>

          <CContainer fluid className="home_hero_acciones p-0">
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
              onClick={() => navigate('/quienes-somos')}
            >
              Conocer más
            </CButton>
          </CContainer>
        </CContainer>
      </section>
    </Home_layout>
  )
}

export default Home_page
