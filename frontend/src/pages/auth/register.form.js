import { useEffect, useState } from 'react'
import PropTypes from 'prop-types'
import {
  CButton,
  CCardBody,
  CCardFooter,
  CCol,
  CContainer,
  CForm,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilArrowRight,
  cilCheck,
  cilCreditCard,
  cilEnvelopeClosed,
  cilPhone,
  cilUser,
} from '@coreui/icons'
import Auth_field from '../../components/ui/auth_field.js'
import api from '../../services/api.js'
import { obtener_mensaje_error } from '../../utils/errores.js'

const PASOS_WIZARD = [
  { numero: 1, etiqueta: 'Datos' },
  { numero: 2, etiqueta: 'Contacto' },
  { numero: 3, etiqueta: 'Rol' },
  { numero: 4, etiqueta: 'Clave' },
]

const formatear_etiqueta = (valor) => {
  if (valor === 'tsu') return 'TSU'
  return valor.charAt(0).toUpperCase() + valor.slice(1)
}

const ESTADO_INICIAL = {
  primer_nombre: '',
  primer_apellido: '',
  cedula: '',
  sexo: '',
  nivel_instruccion: '',
  correo: '',
  telefono: '',
  rol_id: '',
  contrasena: '',
  confirmar_contrasena: '',
}

const Register_form = ({ on_ir_a_login, on_notificacion, on_cambio_paso }) => {
  const [paso_actual, set_paso_actual] = useState(1)
  const [cargando, set_cargando] = useState(false)
  const [catalogos, set_catalogos] = useState({
    sexo: [],
    nivel_instruccion: [],
    roles: [],
  })
  const [cargando_catalogos, set_cargando_catalogos] = useState(true)
  const [error_catalogos, set_error_catalogos] = useState('')
  const [form_data, set_form_data] = useState(ESTADO_INICIAL)

  const cargar_catalogos = async () => {
    set_cargando_catalogos(true)
    set_error_catalogos('')
    try {
      const response = await api.get('/catalogos_registro')
      set_catalogos({
        sexo: Array.isArray(response.data?.sexo) ? response.data.sexo : [],
        nivel_instruccion: Array.isArray(response.data?.nivel_instruccion)
          ? response.data.nivel_instruccion
          : [],
        roles: Array.isArray(response.data?.roles) ? response.data.roles : [],
      })
    } catch (err) {
      const msg = obtener_mensaje_error(err, 'No se pudieron cargar los datos del registro')
      set_error_catalogos(Array.isArray(msg) ? msg.join(', ') : msg)
    } finally {
      set_cargando_catalogos(false)
    }
  }

  useEffect(() => {
    let activo = true

    api
      .get('/catalogos_registro')
      .then((response) => {
        if (!activo) return
        set_catalogos({
          sexo: Array.isArray(response.data?.sexo) ? response.data.sexo : [],
          nivel_instruccion: Array.isArray(response.data?.nivel_instruccion)
            ? response.data.nivel_instruccion
            : [],
          roles: Array.isArray(response.data?.roles) ? response.data.roles : [],
        })
      })
      .catch((err) => {
        if (!activo) return
        const msg = obtener_mensaje_error(err, 'No se pudieron cargar los datos del registro')
        set_error_catalogos(Array.isArray(msg) ? msg.join(', ') : msg)
      })
      .finally(() => {
        if (!activo) return
        set_cargando_catalogos(false)
      })

    return () => {
      activo = false
    }
  }, [])

  useEffect(() => {
    on_cambio_paso?.(paso_actual)
  }, [paso_actual, on_cambio_paso])

  const handle_input_change = (e) => {
    const { name, value } = e.target
    set_form_data((prev_state) => ({
      ...prev_state,
      [name]: value,
    }))
  }

  const seleccionar_rol = (rol_id) => {
    on_notificacion(null)
    set_form_data((prev_state) => ({
      ...prev_state,
      rol_id,
    }))
  }

  const ir_paso_anterior = () => {
    on_notificacion(null)
    set_paso_actual((prev) => Math.max(1, prev - 1))
  }

  const ir_siguiente_paso = async () => {
    on_notificacion(null)
    set_cargando(true)

    try {
      await api.post('/validar_registro', {
        paso: paso_actual,
        primer_nombre: form_data.primer_nombre.trim(),
        primer_apellido: form_data.primer_apellido.trim(),
        cedula: form_data.cedula.trim(),
        sexo: form_data.sexo,
        nivel_instruccion: form_data.nivel_instruccion,
        correo: form_data.correo.trim(),
        telefono: form_data.telefono.trim(),
        rol_id: form_data.rol_id,
      })

      set_paso_actual((prev) => Math.min(4, prev + 1))
    } catch (err) {
      on_notificacion({
        tipo: 'error',
        mensaje: obtener_mensaje_error(err, 'Completa los campos requeridos para continuar'),
      })
    } finally {
      set_cargando(false)
    }
  }

  const opciones_sexo = [
    { value: '', label: '— Seleccionar —' },
    ...catalogos.sexo.map((valor) => ({
      value: valor,
      label: formatear_etiqueta(valor),
    })),
  ]

  const opciones_nivel = [
    { value: '', label: '— Seleccionar —' },
    ...catalogos.nivel_instruccion.map((valor) => ({
      value: valor,
      label: formatear_etiqueta(valor),
    })),
  ]

  const post_registro = async (e) => {
    e.preventDefault()
    on_notificacion(null)

    if (form_data.contrasena !== form_data.confirmar_contrasena) {
      on_notificacion({
        tipo: 'error',
        mensaje: 'Las contraseñas no coinciden',
      })
      return
    }

    set_cargando(true)

    try {
      const response = await api.post('/registro', {
        primer_nombre: form_data.primer_nombre.trim(),
        primer_apellido: form_data.primer_apellido.trim(),
        cedula: form_data.cedula.trim(),
        sexo: form_data.sexo,
        nivel_instruccion: form_data.nivel_instruccion,
        correo: form_data.correo.trim(),
        telefono: form_data.telefono.trim(),
        rol_id: form_data.rol_id,
        contrasena: form_data.contrasena,
      })

      set_form_data(ESTADO_INICIAL)
      set_paso_actual(1)

      on_notificacion({
        tipo: 'exito',
        mensaje: response.data.message || 'Usuario registrado con éxito',
      })
      on_ir_a_login(false)
    } catch (err) {
      on_notificacion({
        tipo: 'error',
        mensaje: obtener_mensaje_error(err, 'Error al registrar usuario'),
      })
    } finally {
      set_cargando(false)
    }
  }

  return (
    <CForm className="auth_form auth_form--register" onSubmit={post_registro} noValidate>
      <CCardBody className="auth_form_main">
        <p className="auth_eyebrow">Paso {paso_actual} de 4</p>
        <h2 className="auth_heading">Crear cuenta en FUNDACITE</h2>

        <CRow className="g-2 auth_wizard_steps" aria-label="Pasos del registro">
          {PASOS_WIZARD.map((paso) => {
            const completado = paso.numero < paso_actual
            const activo = paso.numero === paso_actual
            return (
              <CCol xs={3} key={paso.numero}>
                <CButton
                  type="button"
                  color="light"
                  className={`auth_wizard_step w-100 ${activo ? 'auth_wizard_step--activo' : ''} ${
                    completado ? 'auth_wizard_step--completado' : ''
                  }`}
                  onClick={() => {
                    if (completado) {
                      on_notificacion(null)
                      set_paso_actual(paso.numero)
                    }
                  }}
                  disabled={!completado && !activo}
                >
                  <span className="auth_wizard_step_num">
                    {completado ? <CIcon icon={cilCheck} size="sm" /> : paso.numero}
                  </span>
                  <span className="auth_wizard_step_label">{paso.etiqueta}</span>
                </CButton>
              </CCol>
            )
          })}
        </CRow>

        <CContainer fluid className="auth_wizard_body p-0">
          {paso_actual === 1 && (
            <CRow className="g-3">
              <CCol sm={6}>
                <Auth_field
                  id="reg_primer_nombre"
                  name="primer_nombre"
                  label="Primer nombre"
                  placeholder="María"
                  max_length={100}
                  value={form_data.primer_nombre}
                  on_change={handle_input_change}
                  icono={cilUser}
                />
              </CCol>

              <CCol sm={6}>
                <Auth_field
                  id="reg_primer_apellido"
                  name="primer_apellido"
                  label="Primer apellido"
                  placeholder="González"
                  max_length={100}
                  value={form_data.primer_apellido}
                  on_change={handle_input_change}
                  icono={cilUser}
                />
              </CCol>

              <CCol xs={12}>
                <Auth_field
                  id="reg_cedula"
                  name="cedula"
                  label="Cédula (solo números)"
                  placeholder="Ej: 12345678"
                  input_mode="numeric"
                  max_length={15}
                  value={form_data.cedula}
                  on_change={handle_input_change}
                  icono={cilCreditCard}
                />
              </CCol>

              <CCol sm={6}>
                <Auth_field
                  id="reg_sexo"
                  name="sexo"
                  label="Sexo"
                  value={form_data.sexo}
                  on_change={handle_input_change}
                  es_select
                  opciones={opciones_sexo}
                />
              </CCol>

              <CCol sm={6}>
                <Auth_field
                  id="reg_nivel_instruccion"
                  name="nivel_instruccion"
                  label="Nivel de instrucción"
                  value={form_data.nivel_instruccion}
                  on_change={handle_input_change}
                  es_select
                  opciones={opciones_nivel}
                />
              </CCol>
            </CRow>
          )}

          {paso_actual === 2 && (
            <CRow className="g-3">
              <CCol xs={12}>
                <Auth_field
                  id="reg_correo"
                  name="correo"
                  label="Correo electrónico"
                  type="email"
                  placeholder="correo@ejemplo.com"
                  auto_complete="email"
                  max_length={150}
                  value={form_data.correo}
                  on_change={handle_input_change}
                  icono={cilEnvelopeClosed}
                />
              </CCol>

              <CCol xs={12}>
                <Auth_field
                  id="reg_telefono"
                  name="telefono"
                  label="Teléfono"
                  type="tel"
                  placeholder="Ej: 584121234567"
                  max_length={20}
                  value={form_data.telefono}
                  on_change={handle_input_change}
                  icono={cilPhone}
                />
              </CCol>

              <CCol xs={12}>
                <p className="auth_wizard_nota">
                  Debes indicar al menos un correo electrónico o un número de teléfono para comunicarnos contigo.
                </p>
              </CCol>
            </CRow>
          )}

          {paso_actual === 3 && (
            <CRow className="g-2">
              {cargando_catalogos ? (
                <CCol xs={12} className="auth_roles_estado">
                  <CSpinner size="sm" color="primary" className="me-2" />
                  <span>Cargando tipos de usuario...</span>
                </CCol>
              ) : error_catalogos ? (
                <CCol xs={12} className="auth_roles_error">
                  <p>{error_catalogos}</p>
                  <CButton
                    type="button"
                    size="sm"
                    color="primary"
                    variant="outline"
                    onClick={cargar_catalogos}
                  >
                    Reintentar
                  </CButton>
                </CCol>
              ) : (
                catalogos.roles.map((rol) => {
                  const seleccionado = form_data.rol_id === rol.id

                  return (
                    <CCol xs={12} key={rol.id}>
                      <CButton
                        type="button"
                        color="light"
                        className={`auth_rol_card ${seleccionado ? 'auth_rol_card--activo' : ''}`}
                        onClick={() => seleccionar_rol(rol.id)}
                      >
                        <span className="auth_rol_icon">
                          <CIcon icon={cilUser} />
                        </span>
                        <span className="auth_rol_info">
                          <span className="auth_rol_titulo">
                            {formatear_etiqueta(rol.nombre)}
                          </span>
                          {rol.descripcion && (
                            <span className="auth_rol_desc">{rol.descripcion}</span>
                          )}
                        </span>
                        <span className="auth_rol_radio" aria-hidden="true" />
                      </CButton>
                    </CCol>
                  )
                })
              )}
            </CRow>
          )}

          {paso_actual === 4 && (
            <CRow className="g-3">
              <CCol xs={12}>
                <Auth_field
                  id="reg_contrasena"
                  name="contrasena"
                  label="Contraseña"
                  type="password"
                  placeholder="••••••••"
                  auto_complete="new-password"
                  value={form_data.contrasena}
                  on_change={handle_input_change}
                  permitir_ver_clave
                />
              </CCol>

              <CCol xs={12}>
                <Auth_field
                  id="reg_confirmar_contrasena"
                  name="confirmar_contrasena"
                  label="Confirmar contraseña"
                  type="password"
                  placeholder="••••••••"
                  auto_complete="new-password"
                  value={form_data.confirmar_contrasena}
                  on_change={handle_input_change}
                  permitir_ver_clave
                />
              </CCol>
            </CRow>
          )}
        </CContainer>

        <CRow className="g-2 auth_wizard_acciones">
          {paso_actual > 1 && (
            <CCol xs={5}>
              <CButton
                type="button"
                color="light"
                className="auth_form_btn auth_form_btn--secundario"
                onClick={ir_paso_anterior}
                disabled={cargando}
              >
                <CIcon icon={cilArrowLeft} size="sm" className="me-1" />
                Anterior
              </CButton>
            </CCol>
          )}

          <CCol xs={paso_actual > 1 ? 7 : 12}>
            {paso_actual < 4 ? (
              <CButton
                type="button"
                className="auth_form_btn auth_form_btn--primario"
                onClick={ir_siguiente_paso}
                disabled={cargando}
              >
                {cargando ? (
                  <>
                    <CSpinner size="sm" className="me-2" />
                    Validando...
                  </>
                ) : (
                  <>
                    Siguiente
                    <CIcon icon={cilArrowRight} size="sm" className="ms-1" />
                  </>
                )}
              </CButton>
            ) : (
              <CButton
                type="submit"
                className="auth_form_btn auth_form_btn--primario"
                disabled={cargando}
              >
                {cargando ? (
                  <>
                    <CSpinner size="sm" className="me-2" />
                    Registrando...
                  </>
                ) : (
                  'Crear cuenta'
                )}
              </CButton>
            )}
          </CCol>
        </CRow>
      </CCardBody>

      <CCardFooter className="auth_form_footer border-0 bg-transparent">
        <p className="auth_form_pie">
          ¿Ya tienes cuenta?{' '}
          <CButton
            type="button"
            color="link"
            className="auth_form_enlace"
            onClick={() => on_ir_a_login(true)}
          >
            Inicia sesión
          </CButton>
        </p>
      </CCardFooter>
    </CForm>
  )
}

Register_form.propTypes = {
  on_ir_a_login: PropTypes.func.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_cambio_paso: PropTypes.func,
}

export default Register_form
