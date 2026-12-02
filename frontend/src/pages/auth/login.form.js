import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CButton,
  CCardBody,
  CCardFooter,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CInputGroup,
  CRow,
  CSpinner,
} from '@coreui/react'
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
    <CForm className="auth_form" onSubmit={post_login} noValidate>
      <CCardBody className="auth_form_body">
        <h2 className="auth_form_titulo">Iniciar sesión</h2>

        <CRow className="g-3">
          <CCol xs={12}>
            <CFormLabel className="auth_form_label" htmlFor="login_cedula">
              Cédula
            </CFormLabel>
            <CInputGroup>
              <CFormInput
                id="login_cedula"
                name="cedula"
                className="auth_form_input"
                type="text"
                placeholder="Ej: V-12345678"
                autoComplete="off"
                value={form_data.cedula}
                onChange={handle_input_change}
              />
            </CInputGroup>
          </CCol>

          <CCol xs={12}>
            <CFormLabel className="auth_form_label" htmlFor="login_contrasena">
              Contraseña
            </CFormLabel>
            <CInputGroup>
              <CFormInput
                id="login_contrasena"
                name="contrasena"
                className="auth_form_input"
                type="password"
                placeholder="••••••••"
                autoComplete="current-password"
                value={form_data.contrasena}
                onChange={handle_input_change}
              />
            </CInputGroup>
          </CCol>
        </CRow>
      </CCardBody>

      <CCardFooter className="auth_form_footer border-0 bg-transparent">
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
