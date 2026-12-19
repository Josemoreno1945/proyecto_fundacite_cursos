import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormText,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilArrowRight,
  cilBriefcase,
  cilCheck,
  cilCreditCard,
  cilEducation,
  cilEnvelopeClosed,
  cilInstitution,
  cilLockLocked,
  cilPhone,
  cilReload,
  cilUser,
  cilUserPlus,
  cilWc,
} from '@coreui/icons'
import api from '../../../services/api.js'
import { obtener_mensaje_error } from '../../../utils/errores.js'
import {
  ESTADO_INICIAL_REGISTRO,
  NIVELES_INSTRUCCION,
  PASOS_REGISTRO_USUARIO,
  SEXOS,
  es_rol_con_institucion,
  formatear_etiqueta,
  formatear_rol,
} from './usuarios_constantes.js'

const Icono_ojo = ({ visible }) =>
  visible ? (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
      <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
      <line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  ) : (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  )

Icono_ojo.propTypes = {
  visible: PropTypes.bool.isRequired,
}

const Usuarios_registro = ({
  roles,
  profesiones,
  instituciones,
  cargando_catalogos,
  error_catalogos,
  on_reintentar_catalogos,
  cargando_accion,
  on_notificacion,
  on_registrar,
  on_volver_usuarios,
}) => {
  const [paso_actual, set_paso_actual] = useState(1)
  const [validando_paso, set_validando_paso] = useState(false)
  const [datos_registro, set_datos_registro] = useState(ESTADO_INICIAL_REGISTRO)
  const [mostrar_contrasena, set_mostrar_contrasena] = useState(false)
  const [mostrar_confirmar, set_mostrar_confirmar] = useState(false)

  const ocupado = cargando_accion || validando_paso

  const rol_seleccionado = roles.find((rol) => rol.id === datos_registro.rol_id) || null
  const permite_institucion = es_rol_con_institucion(rol_seleccionado?.nombre)

  const manejar_cambio = (e) => {
    const { name, value } = e.target
    set_datos_registro((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const seleccionar_rol = (rol_id) => {
    on_notificacion(null)
    const nuevo_rol = roles.find((rol) => rol.id === rol_id)
    const mantiene_institucion = es_rol_con_institucion(nuevo_rol?.nombre)
    set_datos_registro((prev) => ({
      ...prev,
      rol_id,
      institucion_id: mantiene_institucion ? prev.institucion_id : '',
    }))
  }

  const seleccionar_estado = (estado) => {
    on_notificacion(null)
    set_datos_registro((prev) => ({
      ...prev,
      estado,
    }))
  }

  const limpiar_formulario = () => {
    on_notificacion(null)
    set_datos_registro(ESTADO_INICIAL_REGISTRO)
    set_paso_actual(1)
    set_mostrar_contrasena(false)
    set_mostrar_confirmar(false)
  }

  const ir_paso_anterior = () => {
    on_notificacion(null)
    set_paso_actual((prev) => Math.max(1, prev - 1))
  }

  const ir_siguiente_paso = async () => {
    on_notificacion(null)
    set_validando_paso(true)

    try {
      if (paso_actual === 1) {
        await api.post('/validar_registro', {
          paso: 1,
          primer_nombre: datos_registro.primer_nombre.trim(),
          primer_apellido: datos_registro.primer_apellido.trim(),
          cedula: datos_registro.cedula.trim(),
          sexo: datos_registro.sexo,
          nivel_instruccion: datos_registro.nivel_instruccion,
          profesion_id: datos_registro.profesion_id || null,
        })
      } else if (paso_actual === 2) {
        await api.post('/validar_registro', {
          paso: 2,
          correo: datos_registro.correo.trim(),
          telefono: datos_registro.telefono.trim(),
        })
      } else if (paso_actual === 3) {
        await api.post('/validar_registro', {
          paso: 3,
          rol_id: datos_registro.rol_id,
          institucion_id: permite_institucion ? datos_registro.institucion_id || null : null,
          estado: datos_registro.estado || 'activo',
        })
      }

      set_paso_actual((prev) => Math.min(4, prev + 1))
    } catch (err) {
      on_notificacion({ tipo: 'error', mensaje: obtener_mensaje_error(err) })
    } finally {
      set_validando_paso(false)
    }
  }

  const manejar_submit = async (e) => {
    e.preventDefault()
    if (ocupado) return
    if (paso_actual < 4) {
      if (paso_actual === 3 && cargando_catalogos) return
      await ir_siguiente_paso()
      return
    }
    const registrado = await on_registrar(datos_registro, permite_institucion)
    if (registrado) {
      set_datos_registro(ESTADO_INICIAL_REGISTRO)
      set_paso_actual(1)
      set_mostrar_contrasena(false)
      set_mostrar_confirmar(false)
    }
  }

  return (
    <CRow className="justify-content-center g-0">
      <CCol xs={12} lg={9} xl={8}>
        <CCard className="usuarios_card border-0">
          <CCardHeader className="usuarios_card_header">
            <CRow className="align-items-center g-2">
              <CCol xs={12} sm={8}>
                <p className="usuarios_wizard_eyebrow">Paso {paso_actual} de 4</p>
                <h3 className="usuarios_card_titulo">Registrar nuevo usuario</h3>
              </CCol>
              <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                <CButton
                  type="button"
                  className="usuarios_btn_secundario"
                  onClick={on_volver_usuarios}
                  disabled={ocupado}
                >
                  <CIcon icon={cilArrowLeft} size="sm" />
                  Volver
                </CButton>
              </CCol>
            </CRow>
          </CCardHeader>

          <CForm onSubmit={manejar_submit} noValidate>
            <CCardBody className="usuarios_card_body">
              <CRow className="g-2 usuarios_wizard_steps" aria-label="Pasos del registro">
                {PASOS_REGISTRO_USUARIO.map((paso) => {
                  const completado = paso.numero < paso_actual
                  const activo = paso.numero === paso_actual

                  return (
                    <CCol xs={3} key={paso.numero}>
                      <CButton
                        type="button"
                        color="light"
                        className={`usuarios_wizard_step w-100 ${
                          activo ? 'usuarios_wizard_step--activo' : ''
                        } ${completado ? 'usuarios_wizard_step--completado' : ''}`}
                        onClick={() => {
                          if (completado && !ocupado) {
                            on_notificacion(null)
                            set_paso_actual(paso.numero)
                          }
                        }}
                        disabled={(!completado && !activo) || ocupado}
                      >
                        <span className="usuarios_wizard_step_num">
                          {completado ? <CIcon icon={cilCheck} size="sm" /> : paso.numero}
                        </span>
                        <span className="usuarios_wizard_step_label">{paso.etiqueta}</span>
                      </CButton>
                    </CCol>
                  )
                })}
              </CRow>

              <CContainer fluid className="usuarios_wizard_body p-0">
                {paso_actual === 1 && (
                  <CRow className="g-3">
                    <CCol sm={6}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_primer_nombre">
                        Primer nombre *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilUser} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_primer_nombre"
                          name="primer_nombre"
                          maxLength={100}
                          placeholder="Ej: María"
                          value={datos_registro.primer_nombre}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                      </CInputGroup>
                    </CCol>

                    <CCol sm={6}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_primer_apellido">
                        Primer apellido *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilUser} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_primer_apellido"
                          name="primer_apellido"
                          maxLength={100}
                          placeholder="Ej: González"
                          value={datos_registro.primer_apellido}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                      </CInputGroup>
                    </CCol>

                    <CCol sm={6}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_cedula">
                        Cédula (solo números) *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilCreditCard} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_cedula"
                          name="cedula"
                          inputMode="numeric"
                          maxLength={15}
                          placeholder="Ej: 12345678"
                          value={datos_registro.cedula}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                      </CInputGroup>
                    </CCol>

                    <CCol sm={6}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_sexo">
                        Sexo *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilWc} />
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_admin_sexo"
                          name="sexo"
                          value={datos_registro.sexo}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        >
                          <option value="">— Seleccionar —</option>
                          {SEXOS.map((sexo) => (
                            <option key={sexo} value={sexo}>
                              {formatear_etiqueta(sexo)}
                            </option>
                          ))}
                        </CFormSelect>
                      </CInputGroup>
                    </CCol>

                    <CCol sm={6}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_nivel_instruccion">
                        Nivel de instrucción *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilEducation} />
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_admin_nivel_instruccion"
                          name="nivel_instruccion"
                          value={datos_registro.nivel_instruccion}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        >
                          <option value="">— Seleccionar —</option>
                          {NIVELES_INSTRUCCION.map((nivel) => (
                            <option key={nivel} value={nivel}>
                              {formatear_etiqueta(nivel)}
                            </option>
                          ))}
                        </CFormSelect>
                      </CInputGroup>
                    </CCol>

                    <CCol sm={6}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_profesion_id">
                        Profesión (opcional)
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          {cargando_catalogos ? <CSpinner size="sm" /> : <CIcon icon={cilBriefcase} />}
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_admin_profesion_id"
                          name="profesion_id"
                          value={datos_registro.profesion_id}
                          onChange={manejar_cambio}
                          disabled={ocupado || cargando_catalogos}
                        >
                          <option value="">Sin profesión específica</option>
                          {profesiones.map((profesion) => (
                            <option key={profesion.id} value={profesion.id}>
                              {profesion.nombre}
                            </option>
                          ))}
                        </CFormSelect>
                      </CInputGroup>
                    </CCol>
                  </CRow>
                )}

                {paso_actual === 2 && (
                  <CRow className="g-3">
                    <CCol xs={12}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_correo">
                        Correo electrónico
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilEnvelopeClosed} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_correo"
                          type="email"
                          name="correo"
                          autoComplete="email"
                          maxLength={150}
                          placeholder="correo@ejemplo.com"
                          value={datos_registro.correo}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                      </CInputGroup>
                    </CCol>

                    <CCol xs={12}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_telefono">
                        Teléfono
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilPhone} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_telefono"
                          type="tel"
                          inputMode="numeric"
                          name="telefono"
                          maxLength={15}
                          placeholder="Ej: 584121234567"
                          value={datos_registro.telefono}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                      </CInputGroup>
                    </CCol>

                    <CCol xs={12}>
                      <CAlert color="info" className="usuarios_form_nota">
                        Debes indicar al menos un correo electrónico o un número de teléfono.
                      </CAlert>
                    </CCol>
                  </CRow>
                )}

                {paso_actual === 3 && (
                  <CRow className="g-3">
                    {cargando_catalogos ? (
                      <CCol xs={12} className="usuarios_roles_estado">
                        <CSpinner size="sm" color="primary" />
                        <span>Cargando roles disponibles...</span>
                      </CCol>
                    ) : error_catalogos ? (
                      <CCol xs={12} className="usuarios_roles_estado">
                        <p className="usuarios_tabla_estado_texto m-0">{error_catalogos}</p>
                        <CButton
                          type="button"
                          size="sm"
                          className="usuarios_btn_secundario"
                          onClick={on_reintentar_catalogos}
                        >
                          <CIcon icon={cilReload} size="sm" />
                          Reintentar
                        </CButton>
                      </CCol>
                    ) : (
                      <>
                        <CCol xs={12}>
                          <span className="usuarios_filtros_grupo_label mb-2">
                            Selecciona el tipo de usuario *
                          </span>
                          <CRow className="g-2">
                            {roles.map((rol) => {
                              const seleccionado = datos_registro.rol_id === rol.id
                              return (
                                <CCol xs={12} sm={6} key={rol.id}>
                                  <CButton
                                    type="button"
                                    color="light"
                                    className={`usuarios_rol_card ${
                                      seleccionado ? 'usuarios_rol_card--activo' : ''
                                    }`}
                                    onClick={() => seleccionar_rol(rol.id)}
                                    disabled={ocupado}
                                  >
                                    <span className="usuarios_rol_icon">
                                      <CIcon icon={cilUser} />
                                    </span>
                                    <span className="usuarios_rol_info">
                                      <span className="usuarios_rol_titulo">
                                        {formatear_rol(rol.nombre)}
                                      </span>
                                      {rol.descripcion && (
                                        <span className="usuarios_rol_desc">{rol.descripcion}</span>
                                      )}
                                    </span>
                                    <span className="usuarios_rol_radio" aria-hidden="true" />
                                  </CButton>
                                </CCol>
                              )
                            })}
                          </CRow>
                        </CCol>

                        {permite_institucion && (
                          <CCol xs={12}>
                            <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_institucion_id">
                              Institución (opcional)
                            </CFormLabel>
                            <CInputGroup className="usuarios_input_group">
                              <CInputGroupText>
                                <CIcon icon={cilInstitution} />
                              </CInputGroupText>
                              <CFormSelect
                                id="reg_admin_institucion_id"
                                name="institucion_id"
                                value={datos_registro.institucion_id}
                                onChange={manejar_cambio}
                                disabled={ocupado}
                              >
                                <option value="">Sin institución asignada</option>
                                {instituciones.map((institucion) => (
                                  <option key={institucion.id} value={institucion.id}>
                                    {institucion.nombre}
                                  </option>
                                ))}
                              </CFormSelect>
                            </CInputGroup>
                          </CCol>
                        )}

                        <CCol xs={12}>
                          <span className="usuarios_filtros_grupo_label">Estado inicial</span>
                          <CRow className="g-2 mt-1">
                            <CCol xs="auto">
                              <CButton
                                type="button"
                                size="sm"
                                className={`usuarios_chip_btn usuarios_chip_btn--estado_activo ${
                                  datos_registro.estado === 'activo'
                                    ? 'usuarios_chip_btn--activo'
                                    : ''
                                }`}
                                onClick={() => seleccionar_estado('activo')}
                                disabled={ocupado}
                                aria-pressed={datos_registro.estado === 'activo'}
                              >
                                Activo
                              </CButton>
                            </CCol>
                            <CCol xs="auto">
                              <CButton
                                type="button"
                                size="sm"
                                className={`usuarios_chip_btn usuarios_chip_btn--estado_inactivo ${
                                  datos_registro.estado === 'inactivo'
                                    ? 'usuarios_chip_btn--activo'
                                    : ''
                                }`}
                                onClick={() => seleccionar_estado('inactivo')}
                                disabled={ocupado}
                                aria-pressed={datos_registro.estado === 'inactivo'}
                              >
                                Inactivo
                              </CButton>
                            </CCol>
                          </CRow>
                        </CCol>
                      </>
                    )}
                  </CRow>
                )}

                {paso_actual === 4 && (
                  <CRow className="g-3">
                    <CCol xs={12}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_contrasena">
                        Contraseña *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilLockLocked} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_contrasena"
                          type={mostrar_contrasena ? 'text' : 'password'}
                          name="contrasena"
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={datos_registro.contrasena}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                        <CButton
                          type="button"
                          color="light"
                          className="usuarios_clave_toggle_btn"
                          onClick={() => set_mostrar_contrasena((prev) => !prev)}
                          aria-label={mostrar_contrasena ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                          disabled={ocupado}
                        >
                          <Icono_ojo visible={mostrar_contrasena} />
                        </CButton>
                      </CInputGroup>
                      <CFormText className="usuarios_form_ayuda">
                        Debe incluir mínimo 8 caracteres, una mayúscula, una minúscula y un número.
                      </CFormText>
                    </CCol>

                    <CCol xs={12}>
                      <CFormLabel className="usuarios_form_label" htmlFor="reg_admin_confirmar_contrasena">
                        Confirmar contraseña *
                      </CFormLabel>
                      <CInputGroup className="usuarios_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilLockLocked} />
                        </CInputGroupText>
                        <CFormInput
                          id="reg_admin_confirmar_contrasena"
                          type={mostrar_confirmar ? 'text' : 'password'}
                          name="confirmar_contrasena"
                          autoComplete="new-password"
                          placeholder="••••••••"
                          value={datos_registro.confirmar_contrasena}
                          onChange={manejar_cambio}
                          disabled={ocupado}
                        />
                        <CButton
                          type="button"
                          color="light"
                          className="usuarios_clave_toggle_btn"
                          onClick={() => set_mostrar_confirmar((prev) => !prev)}
                          aria-label={mostrar_confirmar ? 'Ocultar confirmación' : 'Mostrar confirmación'}
                          disabled={ocupado}
                        >
                          <Icono_ojo visible={mostrar_confirmar} />
                        </CButton>
                      </CInputGroup>
                    </CCol>
                  </CRow>
                )}
              </CContainer>
            </CCardBody>

            <CCardFooter className="usuarios_card_footer pt-3">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={5} className="d-flex gap-2">
                  {paso_actual > 1 ? (
                    <CButton
                      type="button"
                      className="usuarios_btn_secundario"
                      onClick={ir_paso_anterior}
                      disabled={ocupado}
                    >
                      <CIcon icon={cilArrowLeft} size="sm" />
                      Anterior
                    </CButton>
                  ) : (
                    <CButton
                      type="button"
                      className="usuarios_btn_secundario"
                      onClick={limpiar_formulario}
                      disabled={ocupado}
                    >
                      Limpiar
                    </CButton>
                  )}
                </CCol>

                <CCol xs={12} sm={7} className="d-flex justify-content-sm-end gap-2">
                  {paso_actual < 4 ? (
                    <CButton
                      type="button"
                      className="usuarios_btn_primario"
                      onClick={ir_siguiente_paso}
                      disabled={ocupado || (paso_actual === 3 && cargando_catalogos)}
                    >
                      {validando_paso ? (
                        <>
                          <CSpinner size="sm" />
                          Validando...
                        </>
                      ) : (
                        <>
                          Siguiente
                          <CIcon icon={cilArrowRight} size="sm" />
                        </>
                      )}
                    </CButton>
                  ) : (
                    <CButton
                      type="submit"
                      className="usuarios_btn_primario"
                      disabled={ocupado}
                    >
                      {cargando_accion ? (
                        <>
                          <CSpinner size="sm" />
                          Registrando...
                        </>
                      ) : (
                        <>
                          <CIcon icon={cilUserPlus} size="sm" />
                          Registrar usuario
                        </>
                      )}
                    </CButton>
                  )}
                </CCol>
              </CRow>
            </CCardFooter>
          </CForm>
        </CCard>
      </CCol>
    </CRow>
  )
}

Usuarios_registro.propTypes = {
  roles: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
      descripcion: PropTypes.string,
    }),
  ).isRequired,
  profesiones: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  instituciones: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_catalogos: PropTypes.bool.isRequired,
  error_catalogos: PropTypes.string,
  on_reintentar_catalogos: PropTypes.func.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_registrar: PropTypes.func.isRequired,
  on_volver_usuarios: PropTypes.func.isRequired,
}

export default Usuarios_registro
