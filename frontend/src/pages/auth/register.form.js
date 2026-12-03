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
import { obtener_mensaje_error } from '../../utils/errores.js'



const Register_form = ({ on_ir_a_login, on_notificacion, on_cambio_paso }) => {
  
    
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
