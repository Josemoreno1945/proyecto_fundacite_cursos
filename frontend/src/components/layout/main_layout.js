import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import {
  CButton,
  CCol,
  CContainer,
  CFooter,
  CHeader,
  CHeaderBrand,
  CImage,
  CRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilHome } from '@coreui/icons'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import '../css/main_layout.css'

const Main_layout = ({ children, sin_padding = false }) => {
  const navigate = useNavigate()

  return (
    <CContainer fluid className="main_layout p-0">
      <CHeader position="sticky" className="main_layout_header border-0">
        <CContainer fluid className="main_layout_header_inner">
          <CButton
            type="button"
            color="light"
            variant="outline"
            className="main_layout_btn_inicio"
            onClick={() => navigate('/inicio')}
          >
            <CIcon icon={cilHome} size="sm" className="me-2" />
            Inicio
          </CButton>

          <CHeaderBrand className="main_layout_logo_wrap m-0 p-0">
            <CImage
              src={logo_fundacite}
              alt="Logo FUNDACITE"
              className="main_layout_logo_img"
            />
          </CHeaderBrand>
        </CContainer>
      </CHeader>

      <main
        className={`main_layout_contenido ${
          sin_padding ? 'main_layout_contenido--sin_padding' : ''
        }`}
      >
        {children}
      </main>

      <CFooter className="main_layout_footer border-0">
        <CContainer fluid className="main_layout_footer_inner">
          <CRow className="main_layout_footer_cols g-3 align-items-start">
            <CCol xs={12} md={4}>
              <h3 className="main_layout_footer_titulo">FUNDACITE</h3>
              <p className="main_layout_footer_texto">
                Plataforma de cursos/talleres de Fundacite Tachira.
              </p>
            </CCol>

            <CCol xs={12} sm={6} md={4} className="d-flex justify-content-md-center">
              <section className="main_layout_footer_bloque">
                <h4 className="main_layout_footer_subtitulo">Áreas de formación</h4>
                <ul className="main_layout_footer_lista">
                  <li>Robótica y Electrónica</li>
                  <li>Programación e Inteligencia Artificial</li>
                  <li>Alfabetización Tecnológica</li>
                  <li>Telecomunicaciones y Agroecología</li>
                </ul>
              </section>
            </CCol>

            <CCol xs={12} sm={6} md={4} className="d-flex justify-content-md-end">
              <section className="main_layout_footer_bloque">
                <h4 className="main_layout_footer_subtitulo">Accesos</h4>
                <ul className="main_layout_footer_enlaces">
                  <li>
                    <CButton
                      type="button"
                      color="link"
                      className="main_layout_footer_link"
                      onClick={() => navigate('/inicio')}
                    >
                      Inicio
                    </CButton>
                  </li>
                  <li>
                    <CButton
                      type="button"
                      color="link"
                      className="main_layout_footer_link"
                      onClick={() => navigate('/cursos')}
                    >
                      Cursos/talleres
                    </CButton>
                  </li>
                </ul>
              </section>
            </CCol>
          </CRow>

          <CRow className="main_layout_footer_base g-2 align-items-center">
            <CCol xs={12} sm="auto">
              <span>© 2026 FUNDACITE</span>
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

Main_layout.propTypes = {
  children: PropTypes.node.isRequired,
  sin_padding: PropTypes.bool,
}

export default Main_layout
