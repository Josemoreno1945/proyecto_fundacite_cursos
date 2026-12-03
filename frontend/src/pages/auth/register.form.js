import { useEffect, useState } from 'react'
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
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilArrowRight,
  cilCheck,
  cilCreditCard,
  cilEnvelopeClosed,
  cilPeople,
  cilPhone,
  cilSchool,
  cilUser,
} from '@coreui/icons'
import Auth_field from '../../components/ui/auth_field.js'
import api from '../../services/api.js'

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

const PASOS_WIZARD = [
  { numero: 1, etiqueta: 'Personal' },
  { numero: 2, etiqueta: 'Contacto' },
  { numero: 3, etiqueta: 'Rol' },
  { numero: 4, etiqueta: 'Clave' },
]

const OPCIONES_SEXO = [
  { value: '', label: '— Seleccionar —' },
  { value: 'femenino', label: 'Femenino' },
  { value: 'masculino', label: 'Masculino' },
  { value: 'otro', label: 'Otro' },
]

const OPCIONES_NIVEL = [
  { value: '', label: '— Seleccionar —' },
  { value: 'primaria', label: 'Primaria' },
  { value: 'bachiller', label: 'Bachiller' },
  { value: 'tsu', label: 'TSU' },
  { value: 'universitario', label: 'Universitario' },
  { value: 'postgrado', label: 'Postgrado' },
  { value: 'otro', label: 'Otro' },
]

const INFO_ROLES = {
  participante: {
    titulo: 'Participante',
    descripcion: 'Inscríbete en cursos y talleres para adultos y consulta tus certificados.',
    icono: cilUser,
  },
  representante: {
    titulo: 'Representante',
    descripcion: 'Registra e inscribe a niños y jóvenes a tu cargo en talleres infantiles.',
    icono: cilPeople,
  },
  facilitador: {
    titulo: 'Facilitador',
    descripcion: 'Imparte sesiones, gestiona tus clases asignadas y registra asistencias.',
    icono: cilSchool,
  },
}

const Register_form = ({ on_ir_a_login, on_notificacion, on_cambio_paso }) => {
  const [paso_actual, set_paso_actual] = useState(1)
  const [cargando, set_cargando] = useState(false)
  const [roles_disponibles, set_roles_disponibles] = useState([])
  const [cargando_roles, set_cargando_roles] = useState(true)
  const [error_roles, set_error_roles] = useState(null)
  const [recargar_roles, set_recargar_roles] = useState(0)
  const [form_data, set_form_data] = useState(ESTADO_INICIAL)

  useEffect(() => {
    let montado = true
    api
      .get('/roles_usuarios')
      .then((response) => {
        if (!montado) return
        set_roles_disponibles(Array.isArray(response.data) ? response.data : [])
        set_error_roles(null)
      })
      .catch(() => {
        if (!montado) return
        set_error_roles('No se pudieron cargar los tipos de usuario disponibles.')
      })
      .finally(() => {
        if (montado) set_cargando_roles(false)
      })

    return () => {
      montado = false
    }
  }, [recargar_roles])

  useEffect(() => {
    if (on_cambio_paso) {
      on_cambio_paso(paso_actual)
    }
  }, [paso_actual, on_cambio_paso])

  const reintentar_cargar_roles = () => {
    set_cargando_roles(true)
    set_error_roles(null)
    set_recargar_roles((prev) => prev + 1)
  }

  const handle_input_change = (e) => {
    const { name, value } = e.target
    set_form_data((prev_state) => ({
      ...prev_state,
      [name]: value,
    }))
  }

  const seleccionar_rol = (rol_id) => {
    set_form_data((prev_state) => ({
      ...prev_state,
      rol_id,
    }))
  }

  const validar_paso_actual = () => {
    if (paso_actual === 1) {
      if (!form_data.primer_nombre.trim()) {
        return 'El primer nombre es obligatorio.'
      }
      if (!form_data.primer_apellido.trim()) {
        return 'El primer apellido es obligatorio.'
      }
      if (!form_data.cedula.trim()) {
        return 'La cédula es obligatoria.'
      }
      if (!/^[0-9]{1,15}$/.test(form_data.cedula.trim())) {
        return 'La cédula debe contener solo números (máximo 15 dígitos).'
      }
      if (!form_data.sexo) {
        return 'Selecciona tu sexo.'
      }
      if (!form_data.nivel_instruccion) {
        return 'Selecciona tu nivel de instrucción.'
      }
    }

    if (paso_actual === 2) {
      const correo_limpio = form_data.correo.trim()
      const telefono_limpio = form_data.telefono.trim()

      if (!correo_limpio && !telefono_limpio) {
        return 'Debes proporcionar al menos un correo electrónico o un teléfono.'
      }
      if (correo_limpio && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo_limpio)) {
        return 'Ingresa un correo electrónico válido.'
      }
      if (telefono_limpio && telefono_limpio.length > 20) {
        return 'El teléfono no debe exceder los 20 caracteres.'
      }
    }

    if (paso_actual === 3) {
      if (!form_data.rol_id) {
        return 'Selecciona el tipo de usuario con el que deseas registrarte.'
      }
    }

    if (paso_actual === 4) {
      if (form_data.contrasena.length < 8) {
        return 'La contraseña debe tener al menos 8 caracteres.'
      }
      if (!/[A-Z]/.test(form_data.contrasena)) {
        return 'La contraseña debe contener al menos una letra mayúscula.'
      }
      if (!/[a-z]/.test(form_data.contrasena)) {
        return 'La contraseña debe contener al menos una letra minúscula.'
      }
      if (!/[0-9]/.test(form_data.contrasena)) {
        return 'La contraseña debe contener al menos un número.'
      }
      if (form_data.contrasena !== form_data.confirmar_contrasena) {
        return 'Las contraseñas no coinciden.'
      }
    }

    return null
  }

  const ir_siguiente_paso = () => {
    const error_paso = validar_paso_actual()
    if (error_paso) {
      on_notificacion({ tipo: 'error', mensaje: error_paso })
      return
    }
    on_notificacion(null)
    set_paso_actual((prev) => Math.min(prev + 1, 4))
  }

  const ir_paso_anterior = () => {
    on_notificacion(null)
    set_paso_actual((prev) => Math.max(prev - 1, 1))
  }

  const post_registro = async (e) => {
    e.preventDefault()

    if (paso_actual < 4) {
      ir_siguiente_paso()
      return
    }

    const error_paso = validar_paso_actual()
    if (error_paso) {
      on_notificacion({ tipo: 'error', mensaje: error_paso })
      return
    }

    on_notificacion(null)
    set_cargando(true)

    try {
      const payload = {
        primer_nombre: form_data.primer_nombre.trim(),
        primer_apellido: form_data.primer_apellido.trim(),
        cedula: form_data.cedula.trim(),
        sexo: form_data.sexo,
        nivel_instruccion: form_data.nivel_instruccion,
        correo: form_data.correo.trim(),
        telefono: form_data.telefono.trim(),
        rol_id: form_data.rol_id,
        contrasena: form_data.contrasena,
      }

      const response = await api.post('/registro', payload)

      on_notificacion({
        tipo: 'exito',
        mensaje: response.data.message || 'Usuario registrado con éxito',
      })
      set_form_data(ESTADO_INICIAL)
      set_paso_actual(1)
      on_ir_a_login(false)
    } catch (err) {
      if (err.response?.data?.errors?.length > 0) {
        const mensajes = err.response.data.errors.map((issue) => issue.message)
        on_notificacion({
          tipo: 'error',
          mensaje: mensajes.length === 1 ? mensajes[0] : mensajes,
        })
      } else if (err.response?.data?.error) {
        const msg = err.response.data.error
        if (/c[eé]dula/i.test(msg)) set_paso_actual(1)
        else if (/email|correo|tel[eé]fono/i.test(msg)) set_paso_actual(2)
        else if (/rol/i.test(msg)) set_paso_actual(3)

        on_notificacion({
          tipo: 'error',
          mensaje: msg,
        })
      } else {
        on_notificacion({
          tipo: 'error',
          mensaje: err.response ? 'Error al registrar usuario' : 'No se pudo conectar con el servidor',
        })
      }
    } finally {
      set_cargando(false)
    }
  }

  const reglas_clave = [
    { texto: 'Mínimo 8 caracteres', cumple: form_data.contrasena.length >= 8 },
    { texto: 'Una letra mayúscula', cumple: /[A-Z]/.test(form_data.contrasena) },
    { texto: 'Una letra minúscula', cumple: /[a-z]/.test(form_data.contrasena) },
    { texto: 'Un número', cumple: /[0-9]/.test(form_data.contrasena) },
  ]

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

        <div className="auth_wizard_body">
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
                  opciones={OPCIONES_SEXO}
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
                  opciones={OPCIONES_NIVEL}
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
              {cargando_roles ? (
                <CCol xs={12} className="auth_roles_estado">
                  <CSpinner size="sm" color="primary" className="me-2" />
                  <span>Cargando tipos de usuario...</span>
                </CCol>
              ) : error_roles ? (
                <CCol xs={12} className="auth_roles_error">
                  <p>{error_roles}</p>
                  <CButton
                    type="button"
                    size="sm"
                    color="primary"
                    variant="outline"
                    onClick={reintentar_cargar_roles}
                  >
                    Reintentar
                  </CButton>
                </CCol>
              ) : (
                roles_disponibles.map((rol) => {
                  const meta = INFO_ROLES[rol.nombre] || {
                    titulo: rol.nombre,
                    descripcion: 'Rol disponible para registro público.',
                    icono: cilUser,
                  }
                  const seleccionado = form_data.rol_id === rol.id

                  return (
                    <CCol xs={12} key={rol.id}>
                      <button
                        type="button"
                        className={`auth_rol_card ${seleccionado ? 'auth_rol_card--activo' : ''}`}
                        onClick={() => seleccionar_rol(rol.id)}
                      >
                        <span className="auth_rol_icon">
                          <CIcon icon={meta.icono} />
                        </span>
                        <span className="auth_rol_info">
                          <span className="auth_rol_titulo">{meta.titulo}</span>
                          <span className="auth_rol_desc">{meta.descripcion}</span>
                        </span>
                        <span className="auth_rol_radio" aria-hidden="true" />
                      </button>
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

              <CCol xs={12}>
                <ul className="auth_clave_reglas">
                  {reglas_clave.map((regla) => (
                    <li
                      key={regla.texto}
                      className={`auth_clave_regla ${regla.cumple ? 'auth_clave_regla--ok' : ''}`}
                    >
                      <CIcon icon={cilCheck} size="sm" />
                      <span>{regla.texto}</span>
                    </li>
                  ))}
                </ul>
              </CCol>
            </CRow>
          )}
        </div>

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
              >
                Siguiente
                <CIcon icon={cilArrowRight} size="sm" className="ms-1" />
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
