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
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormTextarea,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilDescription,
  cilLockLocked,
  cilPlus,
  cilShieldAlt,
} from '@coreui/icons'
import { ROLES_DEL_SISTEMA } from './roles_permisos_constantes.js'

const ESTADO_INICIAL_ROL = {
  nombre: '',
  descripcion: '',
  estado: 'activo',
}

const ESTADO_INICIAL_PERMISO = {
  nombre: '',
  descripcion: '',
}

const Roles_permisos_registro = ({
  seccion_activa,
  roles_existentes,
  es_superadmin,
  cargando_accion,
  on_notificacion,
  on_registrar_rol,
  on_registrar_permiso,
  on_volver,
}) => {
  const [datos_rol, set_datos_rol] = useState(ESTADO_INICIAL_ROL)
  const [datos_permiso, set_datos_permiso] = useState(ESTADO_INICIAL_PERMISO)

  const es_rol = seccion_activa === 'roles'

  const nombres_registrados = new Set(roles_existentes.map((r) => r.nombre))
  const roles_disponibles = ROLES_DEL_SISTEMA.filter(
    (item) =>
      !nombres_registrados.has(item.value) && (es_superadmin || item.value !== 'superadmin'),
  )

  const manejar_cambio_rol = (e) => {
    const { name, value } = e.target
    set_datos_rol((prev) => ({ ...prev, [name]: value }))
  }

  const manejar_cambio_permiso = (e) => {
    const { name, value } = e.target
    set_datos_permiso((prev) => ({ ...prev, [name]: value }))
  }

  const limpiar_formulario = (limpiar_alerta = true) => {
    if (limpiar_alerta) on_notificacion(null)
    if (es_rol) {
      set_datos_rol(ESTADO_INICIAL_ROL)
    } else {
      set_datos_permiso(ESTADO_INICIAL_PERMISO)
    }
  }

  const manejar_submit = async (e) => {
    e.preventDefault()
    if (cargando_accion) return

    if (es_rol) {
      const ok = await on_registrar_rol(datos_rol)
      if (ok) limpiar_formulario(false)
    } else {
      const ok = await on_registrar_permiso(datos_permiso)
      if (ok) limpiar_formulario(false)
    }
  }

  return (
    <CRow className="justify-content-center g-0">
      <CCol xs={12} lg={8} xl={7}>
        <CCard className="roles_card border-0">
          <CCardHeader className="roles_card_header">
            <CRow className="align-items-center g-2">
              <CCol xs={12} sm={8}>
                <h3 className="roles_card_titulo">
                  {es_rol ? 'Registrar nuevo rol' : 'Registrar nuevo permiso'}
                </h3>
                <p className="roles_card_subtitulo">
                  {es_rol
                    ? 'Selecciona uno de los roles del sistema que aún no esté registrado.'
                    : 'Agrega un nuevo permiso al catálogo para asignarlo luego a los roles.'}
                </p>
              </CCol>
              <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                <CButton
                  type="button"
                  className="roles_btn_secundario"
                  onClick={on_volver}
                  disabled={cargando_accion}
                >
                  <CIcon icon={cilArrowLeft} size="sm" />
                  Volver
                </CButton>
              </CCol>
            </CRow>
          </CCardHeader>

          <CForm onSubmit={manejar_submit} noValidate>
            <CCardBody className="roles_card_body">
              {es_rol ? (
                roles_disponibles.length === 0 ? (
                  <CAlert color="info" className="roles_form_nota">
                    Todos los roles permitidos por el sistema ya se encuentran registrados. Puedes
                    editar sus descripciones, cambiar su estado o asignarles permisos desde el
                    listado de roles.
                  </CAlert>
                ) : (
                  <CRow className="g-3">
                    <CCol xs={12}>
                      <CFormLabel className="roles_form_label" htmlFor="reg_rol_nombre">
                        Rol disponible *
                      </CFormLabel>
                      <CInputGroup className="roles_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilShieldAlt} />
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_rol_nombre"
                          name="nombre"
                          value={datos_rol.nombre}
                          onChange={manejar_cambio_rol}
                          disabled={cargando_accion}
                        >
                          <option value="">— Seleccionar rol —</option>
                          {roles_disponibles.map((item) => (
                            <option key={item.value} value={item.value}>
                              {item.label}
                            </option>
                          ))}
                        </CFormSelect>
                      </CInputGroup>
                    </CCol>

                    <CCol xs={12}>
                      <CFormLabel className="roles_form_label" htmlFor="reg_rol_descripcion">
                        Descripción (opcional)
                      </CFormLabel>
                      <CInputGroup className="roles_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilDescription} />
                        </CInputGroupText>
                        <CFormTextarea
                          id="reg_rol_descripcion"
                          name="descripcion"
                          rows={3}
                          maxLength={255}
                          placeholder="Describe brevemente el alcance de este rol..."
                          value={datos_rol.descripcion}
                          onChange={manejar_cambio_rol}
                          disabled={cargando_accion}
                        />
                      </CInputGroup>
                    </CCol>

                    <CCol xs={12}>
                      <span className="roles_filtros_grupo_label">Estado inicial</span>
                      <CRow className="g-2 mt-1">
                        <CCol xs="auto">
                          <CButton
                            type="button"
                            size="sm"
                            className={`roles_chip_btn roles_chip_btn--estado_activo ${
                              datos_rol.estado === 'activo' ? 'roles_chip_btn--activo' : ''
                            }`}
                            onClick={() => {
                              on_notificacion(null)
                              set_datos_rol((prev) => ({ ...prev, estado: 'activo' }))
                            }}
                            disabled={cargando_accion}
                            aria-pressed={datos_rol.estado === 'activo'}
                          >
                            Activo
                          </CButton>
                        </CCol>
                        <CCol xs="auto">
                          <CButton
                            type="button"
                            size="sm"
                            className={`roles_chip_btn roles_chip_btn--estado_inactivo ${
                              datos_rol.estado === 'inactivo' ? 'roles_chip_btn--activo' : ''
                            }`}
                            onClick={() => {
                              on_notificacion(null)
                              set_datos_rol((prev) => ({ ...prev, estado: 'inactivo' }))
                            }}
                            disabled={cargando_accion}
                            aria-pressed={datos_rol.estado === 'inactivo'}
                          >
                            Inactivo
                          </CButton>
                        </CCol>
                      </CRow>
                    </CCol>
                  </CRow>
                )
              ) : (
                <CRow className="g-3">
                  <CCol xs={12}>
                    <CFormLabel className="roles_form_label" htmlFor="reg_permiso_nombre">
                      Nombre del permiso *
                    </CFormLabel>
                    <CInputGroup className="roles_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormInput
                        id="reg_permiso_nombre"
                        name="nombre"
                        maxLength={100}
                        placeholder="Ej: gestionar_certificados"
                        value={datos_permiso.nombre}
                        onChange={manejar_cambio_permiso}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol xs={12}>
                    <CFormLabel className="roles_form_label" htmlFor="reg_permiso_descripcion">
                      Descripción (opcional)
                    </CFormLabel>
                    <CInputGroup className="roles_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilDescription} />
                      </CInputGroupText>
                      <CFormTextarea
                        id="reg_permiso_descripcion"
                        name="descripcion"
                        rows={3}
                        maxLength={255}
                        placeholder="Ej: Permite emitir y consultar certificados de cursos/talleres"
                        value={datos_permiso.descripcion}
                        onChange={manejar_cambio_permiso}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol xs={12}>
                    <CAlert color="info" className="roles_form_nota">
                      El nombre del permiso debe ser único (recomendado en formato{' '}
                      <code>snake_case</code>, por ejemplo <code>ver_reportes</code>).
                    </CAlert>
                  </CCol>
                </CRow>
              )}
            </CCardBody>

            <CCardFooter className="roles_card_footer pt-3">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={5} className="d-flex gap-2">
                  {(!es_rol || roles_disponibles.length > 0) && (
                    <CButton
                      type="button"
                      className="roles_btn_secundario"
                      onClick={() => limpiar_formulario()}
                      disabled={cargando_accion}
                    >
                      Limpiar
                    </CButton>
                  )}
                </CCol>

                <CCol xs={12} sm={7} className="d-flex justify-content-sm-end gap-2">
                  {(!es_rol || roles_disponibles.length > 0) && (
                    <CButton
                      type="submit"
                      className="roles_btn_primario"
                      disabled={cargando_accion}
                    >
                      {cargando_accion ? (
                        <>
                          <CSpinner size="sm" />
                          Registrando...
                        </>
                      ) : (
                        <>
                          <CIcon icon={cilPlus} size="sm" />
                          {es_rol ? 'Registrar rol' : 'Registrar permiso'}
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

Roles_permisos_registro.propTypes = {
  seccion_activa: PropTypes.oneOf(['roles', 'permisos']).isRequired,
  roles_existentes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  es_superadmin: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_registrar_rol: PropTypes.func.isRequired,
  on_registrar_permiso: PropTypes.func.isRequired,
  on_volver: PropTypes.func.isRequired,
}

export default Roles_permisos_registro
