import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CCard,
  CCardHeader,
  CContainer,
  CImage,
} from '@coreui/react'
import Main_layout from '../../components/layout/main_layout.js'
import Message_banner from '../../components/message_banner.js'
import Auth_bg_carousel from '../../components/ui/auth_bg_carousel.js'
import Login_form from './login.form.js'
import Register_form from './register.form.js'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import './login.page.css'

const Login_page = ({ modo_inicial = 'login' }) => {
  const [modo_activo, set_modo_activo] = useState(modo_inicial)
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
    <Main_layout sin_padding>
      <CContainer fluid className="auth_page">
        <Auth_bg_carousel />

        <Message_banner
          mensaje={notificacion?.mensaje}
          tipo={notificacion?.tipo}
          on_cerrar={cerrar_notificacion}
        />

        <CCard
          className={`auth_center_card border-0 ${
            modo_activo === 'register' ? 'auth_center_card--register' : ''
          }`}
        >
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
                <p className="auth_brand_subtitle">
                  Por favor, ingresa tus datos
                  <br />
                  Plataforma de Cursos y Talleres
                </p>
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
                <p className="auth_brand_subtitle">
                  Plataforma de Cursos y Talleres
                </p>
              </CCardHeader>
              <Register_form
                on_ir_a_login={ir_a_login}
                on_notificacion={set_notificacion}
              />
            </CCard>
          </CContainer>
        </CCard>
      </CContainer>
    </Main_layout>
  )
}

Login_page.propTypes = {
  modo_inicial: PropTypes.oneOf(['login', 'register']),
}

export default Login_page
