import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CBadge,
  CButton,
  CCol,
  CCollapse,
  CContainer,
  CFooter,
  CHeader,
  CHeaderBrand,
  CImage,
  CNav,
  CNavItem,
  CNavLink,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilMenu, cilX } from '@coreui/icons'
import Auth_bg_carousel from '../../components/ui/auth_bg_carousel.js'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import './home_page.css'

const ENLACES_NAV = [
  { id: 'inicio', etiqueta: 'Inicio', activo: true },
  { id: 'cursos', etiqueta: 'Cursos / Talleres', activo: false },
  { id: 'areas', etiqueta: 'Áreas de Formación', activo: false },
  { id: 'quienes_somos', etiqueta: 'Quiénes Somos', activo: false },
  { id: 'contacto', etiqueta: 'Contacto', activo: false },
]

const AREAS_FORMACION = [
  'Robótica y Electrónica',
  'Programación e IA',
  'Alfabetización Tecnológica',
]

const ENLACES_FOOTER = [
  { id: 'footer_inicio', etiqueta: 'Inicio' },
  { id: 'footer_cursos', etiqueta: 'Cursos / Talleres' },
  { id: 'footer_contacto', etiqueta: 'Contacto' },
]

const Home_page = () => {
  const navigate = useNavigate()
  const [menu_abierto, set_menu_abierto] = useState(false)

  const ir_a_login = () => {
    set_menu_abierto(false)
    navigate('/login')
  }

  const ir_a_registro = () => {
    set_menu_abierto(false)
    navigate('/register')
  }

  const manejar_accion_inactiva = (e) => {
    e.preventDefault()
  }

  const alternar_menu = () => {
    set_menu_abierto((prev) => !prev)
  }

  return (
    <CContainer fluid className="home_page p-0">
      <CHeader className="home_header border-0">
        <CContainer fluid className="home_header_inner">
          <CHeaderBrand
            href="#"
            onClick={manejar_accion_inactiva}
            className="home_header_brand m-0 p-0"
            aria-label="FUNDACITE Táchira"
          >
            <CImage
              src={logo_fundacite}
              alt="Logo oficial FUNDACITE Táchira"
              className="home_header_logo"
            />
          </CHeaderBrand>

          <CNav component="nav" className="home_nav d-none d-lg-flex" aria-label="Navegación principal">
            {ENLACES_NAV.map((item) => (
              <CNavItem key={item.id}>
                <CNavLink
                  href="#"
                  onClick={manejar_accion_inactiva}
                  className={`home_nav_link ${
                    item.activo ? 'home_nav_link--activo' : ''
                  }`}
                  aria-current={item.activo ? 'page' : undefined}
                >
                  {item.etiqueta}
                </CNavLink>
              </CNavItem>
            ))}
          </CNav>

          <div className="home_header_acciones d-none d-lg-flex">
            <CButton
              type="button"
              color="light"
              variant="outline"
              className="home_btn home_btn--secundario home_btn--header"
              onClick={ir_a_login}
            >
              Iniciar sesión
            </CButton>
            <CButton
              type="button"
              className="home_btn home_btn--primario home_btn--header"
              onClick={ir_a_registro}
            >
              Registrarse
            </CButton>
          </div>

          <CButton
            type="button"
            color="light"
            variant="outline"
            className="home_menu_toggler d-lg-none"
            aria-label={menu_abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación'}
            aria-expanded={menu_abierto}
            onClick={alternar_menu}
          >
            <CIcon icon={menu_abierto ? cilX : cilMenu} size="lg" />
          </CButton>
        </CContainer>

        <CCollapse visible={menu_abierto} className="home_mobile_collapse d-lg-none w-100">
          <div className="home_mobile_menu">
            <CNav component="nav" className="home_mobile_nav flex-column" aria-label="Navegación móvil">
              {ENLACES_NAV.map((item) => (
                <CNavItem key={item.id}>
                  <CNavLink
                    href="#"
                    onClick={manejar_accion_inactiva}
                    className={`home_nav_link home_nav_link--mobile ${
                      item.activo ? 'home_nav_link--activo' : ''
                    }`}
                    aria-current={item.activo ? 'page' : undefined}
                  >
                    {item.etiqueta}
                  </CNavLink>
                </CNavItem>
              ))}
            </CNav>

            <div className="home_mobile_acciones">
              <CButton
                type="button"
                color="light"
                variant="outline"
                className="home_btn home_btn--secundario w-100"
                onClick={ir_a_login}
              >
                Iniciar sesión
              </CButton>
              <CButton
                type="button"
                className="home_btn home_btn--primario w-100"
                onClick={ir_a_registro}
              >
                Registrarse
              </CButton>
            </div>
          </div>
        </CCollapse>
      </CHeader>

      <main className="home_main">
        <section className="home_hero" aria-labelledby="home_hero_titulo">
          <Auth_bg_carousel />
          <span className="home_hero_velo" aria-hidden="true" />

          <CContainer className="home_hero_contenido">
            <div className="home_hero_marca">
              <CImage
                src={logo_fundacite}
                alt="FUNDACITE Táchira — Fundación para el Desarrollo de la Ciencia y la Tecnología"
                className="home_hero_logo"
              />
            </div>

            <CBadge className="home_hero_badge">
              Plataforma de Formación y Capacitación
            </CBadge>

            <h1 id="home_hero_titulo" className="home_hero_titulo">
              Impulsa tus conocimientos en
              <br className="d-none d-sm-inline" />{' '}
              ciencia, tecnología e innovación
            </h1>

            <p className="home_hero_descripcion">
              Inscríbete en los cursos y talleres presenciales y virtuales de Fundacite Táchira.
            </p>

            <div className="home_hero_acciones">
              <CButton
                type="button"
                className="home_btn home_btn--primario home_btn--hero"
                onClick={manejar_accion_inactiva}
              >
                Ver cursos y talleres
              </CButton>
              <CButton
                type="button"
                color="light"
                variant="outline"
                className="home_btn home_btn--secundario home_btn--hero"
                onClick={manejar_accion_inactiva}
              >
                Conocer más
              </CButton>
            </div>
          </CContainer>
        </section>
      </main>

      <CFooter className="home_footer border-0">
        <CContainer fluid className="home_footer_inner">
          <CRow className="home_footer_cols g-4 align-items-start">
            <CCol xs={12} md={4}>
              <h2 className="home_footer_titulo">FUNDACITE TÁCHIRA</h2>
              <p className="home_footer_texto">
                Plataforma de cursos y talleres de Fundacite Táchira.
              </p>
            </CCol>

            <CCol xs={12} sm={6} md={4} className="d-flex justify-content-md-center">
              <section className="home_footer_bloque">
                <h3 className="home_footer_subtitulo">ÁREAS DE FORMACIÓN</h3>
                <ul className="home_footer_lista">
                  {AREAS_FORMACION.map((area) => (
                    <li key={area}>
                      <a
                        href="#"
                        onClick={manejar_accion_inactiva}
                        className="home_footer_link"
                      >
                        {area}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </CCol>

            <CCol xs={12} sm={6} md={4} className="d-flex justify-content-md-end">
              <section className="home_footer_bloque">
                <h3 className="home_footer_subtitulo">ACCESOS</h3>
                <ul className="home_footer_enlaces">
                  {ENLACES_FOOTER.map((enlace) => (
                    <li key={enlace.id}>
                      <a
                        href="#"
                        onClick={manejar_accion_inactiva}
                        className="home_footer_link"
                      >
                        {enlace.etiqueta}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            </CCol>
          </CRow>
        </CContainer>
      </CFooter>
    </CContainer>
  )
}

export default Home_page
