import { useState } from 'react'
import PropTypes from 'prop-types'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CButton,
  CCol,
  CCollapse,
  CContainer,
  CFooter,
  CHeader,
  CHeaderBrand,
  CHeaderNav,
  CImage,
  CLink,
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
  { ruta: '/inicio', etiqueta: 'Inicio' },
  { ruta: '/cursos', etiqueta: 'Cursos/Talleres' },
  { ruta: '/areas', etiqueta: 'Áreas de Formación' },
  { ruta: '/quienes-somos', etiqueta: 'Quiénes Somos' },
  { ruta: '/contacto', etiqueta: 'Contacto' },
]

const AREAS_FOOTER = [
  'Robótica y Electrónica',
  'Programación e Inteligencia Artificial',
  'Alfabetización Tecnológica',
  'Telecomunicaciones y Agroecología',
]

const ENLACES_FOOTER = [
  { ruta: '/inicio', etiqueta: 'Inicio' },
  { ruta: '/cursos', etiqueta: 'Cursos/Talleres' },
  { ruta: '/quienes-somos', etiqueta: 'Quiénes Somos' },
  { ruta: '/contacto', etiqueta: 'Contacto' },
]

const Home_layout = ({ children, variante_fondo = 'suave' }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [menu_abierto, set_menu_abierto] = useState(false)

  const ir_a_ruta = (ruta, e) => {
    if (e) e.preventDefault()
    set_menu_abierto(false)
    navigate(ruta)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const alternar_menu = () => {
    set_menu_abierto((prev) => !prev)
  }

  return (
    <CContainer fluid className="home_page p-0">
      <CHeader position="sticky" className="home_header border-0">
        <CContainer fluid className="home_header_inner">
          <CHeaderBrand
            href="#/inicio"
            onClick={(e) => ir_a_ruta('/inicio', e)}
            className="home_header_brand m-0 p-0"
            aria-label="FUNDACITE Táchira — Inicio"
          >
            <CImage
              src={logo_fundacite}
              alt="Logo oficial FUNDACITE Táchira"
              className="home_header_logo"
            />
          </CHeaderBrand>

          <CNav className="home_nav d-none d-lg-flex" aria-label="Navegación principal">
            {ENLACES_NAV.map((item) => {
              const es_activo = location.pathname === item.ruta
              return (
                <CNavItem key={item.ruta}>
                  <CNavLink
                    href={`#${item.ruta}`}
                    onClick={(e) => ir_a_ruta(item.ruta, e)}
                    className={`home_nav_link ${
                      es_activo ? 'home_nav_link--activo' : ''
                    }`}
                    aria-current={es_activo ? 'page' : undefined}
                  >
                    {item.etiqueta}
                  </CNavLink>
                </CNavItem>
              )
            })}
          </CNav>

          <CHeaderNav className="home_header_acciones d-none d-lg-flex">
            <CButton
              type="button"
              color="light"
              variant="outline"
              className="home_btn home_btn--secundario home_btn--header"
              onClick={() => ir_a_ruta('/login')}
            >
              Iniciar sesión
            </CButton>
            <CButton
              type="button"
              className="home_btn home_btn--primario home_btn--header"
              onClick={() => ir_a_ruta('/register')}
            >
              Registrarse
            </CButton>
          </CHeaderNav>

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
          <CContainer fluid className="home_mobile_menu p-0">
            <CNav className="home_mobile_nav flex-column" aria-label="Navegación móvil">
              {ENLACES_NAV.map((item) => {
                const es_activo = location.pathname === item.ruta
                return (
                  <CNavItem key={item.ruta}>
                    <CNavLink
                      href={`#${item.ruta}`}
                      onClick={(e) => ir_a_ruta(item.ruta, e)}
                      className={`home_nav_link home_nav_link--mobile ${
                        es_activo ? 'home_nav_link--activo' : ''
                      }`}
                      aria-current={es_activo ? 'page' : undefined}
                    >
                      {item.etiqueta}
                    </CNavLink>
                  </CNavItem>
                )
              })}
            </CNav>

            <CContainer fluid className="home_mobile_acciones p-0">
              <CButton
                type="button"
                color="light"
                variant="outline"
                className="home_btn home_btn--secundario w-100"
                onClick={() => ir_a_ruta('/login')}
              >
                Iniciar sesión
              </CButton>
              <CButton
                type="button"
                className="home_btn home_btn--primario w-100"
                onClick={() => ir_a_ruta('/register')}
              >
                Registrarse
              </CButton>
            </CContainer>
          </CContainer>
        </CCollapse>
      </CHeader>

      <main className="home_main">
        <Auth_bg_carousel className="home_bg_carousel" />
        <span className={`home_bg_velo home_bg_velo--${variante_fondo}`} aria-hidden="true" />
        {children}
      </main>

      <CFooter className="home_footer border-0">
        <CContainer fluid className="home_footer_inner">
          <CRow className="home_footer_cols g-4 align-items-start">
            <CCol xs={12} md={4}>
              <h2 className="home_footer_titulo">FUNDACITE TÁCHIRA</h2>
              <p className="home_footer_texto">
                Fundación para el Desarrollo de la Ciencia y la Tecnología del Estado Táchira.
                Plataforma de cursos/talleres.
              </p>
            </CCol>

            <CCol xs={12} sm={6} md={4} className="d-flex justify-content-md-center">
              <section className="home_footer_bloque">
                <h3 className="home_footer_subtitulo">ÁREAS DE FORMACIÓN</h3>
                <ul className="home_footer_lista">
                  {AREAS_FOOTER.map((area) => (
                    <li key={area}>
                      <CLink
                        href="#/areas"
                        onClick={(e) => ir_a_ruta('/areas', e)}
                        className="home_footer_link"
                      >
                        {area}
                      </CLink>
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
                    <li key={enlace.ruta}>
                      <CLink
                        href={`#${enlace.ruta}`}
                        onClick={(e) => ir_a_ruta(enlace.ruta, e)}
                        className="home_footer_link"
                      >
                        {enlace.etiqueta}
                      </CLink>
                    </li>
                  ))}
                </ul>
              </section>
            </CCol>
          </CRow>

          <CRow className="home_footer_base g-2 align-items-center">
            <CCol xs={12} sm="auto">
              <span>© 2026 FUNDACITE Táchira</span>
            </CCol>
            <CCol xs={12} sm="auto" className="ms-sm-auto">
              <span>Modalidad presencial y virtual</span>
            </CCol>
          </CRow>
        </CContainer>
      </CFooter>
    </CContainer>
  )
}

Home_layout.propTypes = {
  children: PropTypes.node.isRequired,
  variante_fondo: PropTypes.oneOf(['hero', 'suave']),
}

export default Home_layout
