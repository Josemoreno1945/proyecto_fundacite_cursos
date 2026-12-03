import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CCard,
  CCardHeader,
  CCol,
  CContainer,
  CImage,
  CRow,
} from '@coreui/react'
import Main_layout from '../../components/layout/main_layout.js'
import Message_banner from '../../components/message_banner.js'
import Login_form from './login.form.js'
import Register_form from './register.form.js'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import auth_panel_bg from '../../assets/img/auth/auth_panel_bg.jpg'
import './login.page.css'

const Login_page = ({ modo_inicial = 'login' }) => {
  const [modo_activo, set_modo_activo] = useState(modo_inicial)
  const [paso_registro, set_paso_registro] = useState(1)
  const [notificacion, set_notificacion] = useState(null)

  const ir_a_registro = () => {
    set_notificacion(null)
    set_modo_activo('register')
  }

  const ir_a_login = (limpiar_alerta = false) => {
    if (limpiar_alerta) {
      set_notificacion(null)
    }
    set_modo_activo('login')
  }

  const cerrar_notificacion = () => set_notificacion(null)

  return (
    <Main_layout>
      <CContainer fluid className="auth_page p-0">
        <Message_banner
          mensaje={notificacion?.mensaje}
          tipo={notificacion?.tipo}
          on_cerrar={cerrar_notificacion}
        />

        <CCard className="auth_split_card border-0">
          <CRow className="g-0 auth_split_row flex-grow-1">
            <CCol lg={6} className="auth_split_left">
              <CContainer
                fluid
                className={`auth_page_slider p-0 ${
                  modo_activo === 'register'
                    ? 'auth_page_slider--register'
                    : 'auth_page_slider--login'
                }`}
              >
                <CCard className="auth_page_panel auth_page_panel--login border-0 rounded-0">
                  <CCardHeader className="auth_brand_header border-0 bg-transparent">
                    <CImage
                      src={logo_fundacite}
                      alt="Logo FUNDACITE"
                      className="auth_brand_logo"
                    />
                  </CCardHeader>
                  <Login_form
                    on_ir_a_registro={ir_a_registro}
                    on_notificacion={set_notificacion}
                  />
                </CCard>

                <CCard className="auth_page_panel auth_page_panel--register border-0 rounded-0">
                  <CCardHeader className="auth_brand_header border-0 bg-transparent">
                    <CImage
                      src={logo_fundacite}
                      alt="Logo FUNDACITE"
                      className="auth_brand_logo"
                    />
                  </CCardHeader>
                  <Register_form
                    on_ir_a_login={ir_a_login}
                    on_notificacion={set_notificacion}
                    on_cambio_paso={set_paso_registro}
                  />
                </CCard>
              </CContainer>
            </CCol>

            <CCol lg={6} className="auth_split_right d-none d-lg-block" aria-hidden="true">
              <CImage
                src={auth_panel_bg}
                alt=""
                className="auth_split_img"
              />
              <div className="auth_split_overlay">
                <div className="auth_split_dots">
                  {modo_activo === 'login' ? (
                    <>
                      <span className="auth_split_dot auth_split_dot--activo" />
                      <span className="auth_split_dot" />
                    </>
                  ) : (
                    [1, 2, 3, 4].map((paso) => (
                      <span
                        key={paso}
                        className={`auth_split_dot ${
                          paso_registro === paso ? 'auth_split_dot--activo' : ''
                        }`}
                      />
                    ))
                  )}
                </div>
              </div>
            </CCol>
          </CRow>
        </CCard>
      </CContainer>
    </Main_layout>
  )
}

Login_page.propTypes = {
  modo_inicial: PropTypes.oneOf(['login', 'register']),
}

export default Login_page
