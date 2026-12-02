import { useState } from 'react'
import PropTypes from 'prop-types'
import { CCard, CCardHeader, CContainer, CImage } from '@coreui/react'
import Login_form from './login.form.js'
import Register_form from './register.form.js'
import Message_banner from '../../components/message_banner.js'
import './login.page.css'
import logo_fundacite from '../../assets/img/auth/fundaciteLogo.jpg'

const Login_page = ({ modo_inicial = 'login' }) => {
  const [modo_activo, set_modo_activo] = useState(modo_inicial) // 'login' | 'register'
  const [notificacion, set_notificacion] = useState(null)

  const ir_a_registro = () => set_modo_activo('register')
  const ir_a_login = () => set_modo_activo('login')
  const cerrar_notificacion = () => set_notificacion(null)

  return (
    <CContainer fluid className="auth_page">
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={cerrar_notificacion}
      />

      <CContainer
        className={`auth_page_slider p-0 ${
          modo_activo === 'register'
            ? 'auth_page_slider--register'
            : 'auth_page_slider--login'
        }`}
      >
        {/* Login */}
        <CCard className="auth_page_panel auth_page_panel--login border-0">
          <CCardHeader className="auth_page_logo border-0 bg-transparent text-center">
            <CImage
              src={logo_fundacite}
              alt="Logo Fundacite"
              className="auth_page_logo_img"
            />
          </CCardHeader>
          <Login_form
            on_ir_a_registro={ir_a_registro}
            on_notificacion={set_notificacion}
          />
        </CCard>

        {/* Registro */}
        <CCard className="auth_page_panel auth_page_panel--register border-0">
          <CCardHeader className="auth_page_logo border-0 bg-transparent text-center">
            <CImage
              src={logo_fundacite}
              alt="Logo Fundacite"
              className="auth_page_logo_img"
            />
          </CCardHeader>
          <Register_form on_ir_a_login={ir_a_login} />
        </CCard>
      </CContainer>
    </CContainer>
  )
}

Login_page.propTypes = {
  modo_inicial: PropTypes.oneOf(['login', 'register']),
}

export default Login_page
