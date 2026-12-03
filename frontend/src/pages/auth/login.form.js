import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CButton,
  CCardBody,
  CCardFooter,
  CCol,
  CForm,
  CRow,
  CSpinner,
} from '@coreui/react'
import { cilCreditCard } from '@coreui/icons'
import Auth_field from '../../components/ui/auth_field.js'
import api from '../../services/api.js'

const Login_form = ({ on_ir_a_registro, on_notificacion }) => {

  
  const [cargando, set_cargando] = useState(false)
  const [form_data, set_form_data] = useState({
    cedula: '',
    contrasena: '',
  })

  const handle_input_change = (e) => {
    const { name, value } = e.target
    set_form_data((prev_state) => ({
      ...prev_state,
      [name]: value,
    }))
  }

  const post_login = async (e) => {
    e.preventDefault()
    on_notificacion(null)
    set_cargando(true)

    try {
      const response = await api.post('/login', {
        cedula: form_data.cedula.trim(),
        contrasena: form_data.contrasena,
      })

      localStorage.setItem('token', response.data.token)
      localStorage.setItem('usuario', JSON.stringify(response.data.usuario))

      on_notificacion({
        tipo: 'exito',
        mensaje: response.data.message || 'Inicio de sesión exitoso',
      })
    } catch (err) {
      if (err.response?.data?.errors?.length > 0) {
        const mensajes = err.response.data.errors.map((issue) => issue.message)
        on_notificacion({
          tipo: 'error',
          mensaje: mensajes.length === 1 ? mensajes[0] : mensajes,
        })
      } else if (err.response?.data?.error) {
        on_notificacion({
          tipo: 'error',
          mensaje: err.response.data.error,
        })
      } else {
        on_notificacion({
          tipo: 'error',
          mensaje: err.response ? 'Error al iniciar sesión' : 'No se pudo conectar con el servidor',
        })
      }
    } finally {
      set_cargando(false)
    }
  }








  return (
    <CForm className="auth_form auth_form--login" onSubmit={post_login} noValidate>
      <CCardBody className="auth_form_main">
        <h2 className="auth_heading">Iniciar sesión</h2>

        <CRow className="g-3">
          <CCol xs={12}>
            <Auth_field
              id="login_cedula"
              name="cedula"
              label="Cédula"
              type="text"
              placeholder="Ej: V-12345678"
              value={form_data.cedula}
              on_change={handle_input_change}
              icono={cilCreditCard}
            />
          </CCol>

          <CCol xs={12}>
            <Auth_field
              id="login_contrasena"
              name="contrasena"
              label="Contraseña"
              type="password"
              placeholder="••••••••"
              auto_complete="current-password"
              value={form_data.contrasena}
              on_change={handle_input_change}
              permitir_ver_clave
            />
            <div className="auth_form_recuperar_wrap">
              <CButton
                type="button"
                color="link"
                className="auth_form_enlace auth_form_enlace--secundario"
              >
                ¿Olvidaste tu contraseña?
              </CButton>
            </div>
          </CCol>

          <CCol xs={12}>
            <CButton
              type="submit"
              className="auth_form_btn auth_form_btn--primario"
              disabled={cargando}
            >
              {cargando ? (
                <>
                  <CSpinner size="sm" className="me-2" />
                  Cargando...
                </>
              ) : (
                'Entrar'
              )}
            </CButton>
          </CCol>
        </CRow>
      </CCardBody>

      <CCardFooter className="auth_form_footer border-0 bg-transparent">
        <p className="auth_form_pie">
          ¿No tienes cuenta?{' '}
          <CButton
            type="button"
            color="link"
            className="auth_form_enlace"
            onClick={on_ir_a_registro}
          >
            Regístrate aquí
          </CButton>
        </p>
      </CCardFooter>
    </CForm>
  )
}

Login_form.propTypes = {
  on_ir_a_registro: PropTypes.func.isRequired,
  on_notificacion: PropTypes.func.isRequired,
}

export default Login_form
