import PropTypes from 'prop-types'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilEnvelopeClosed,
  cilInstitution,
  cilPencil,
  cilPhone,
} from '@coreui/icons'
import {
  es_rol_con_institucion,
  formatear_rol,
  obtener_clase_badge_rol,
  obtener_nombre_completo,
} from './usuarios_constantes.js'

const Usuarios_editar_modal = ({
  visible,
  usuario_editando,
  datos_editar,
  instituciones,
  cargando_instituciones,
  cargando_accion,
  on_cambiar,
  on_guardar,
  on_cerrar,
}) => {
  const permite_institucion = es_rol_con_institucion(usuario_editando?.rol)
  const nombre_usuario = obtener_nombre_completo(usuario_editando)

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="lg"
      className="usuarios_modal"
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon icon={cilPencil} />
          Editar usuario
        </CModalTitle>
      </CModalHeader>

      <CForm onSubmit={on_guardar} noValidate>
        <CModalBody>
          <CCard className="usuarios_resumen_card border-0 mb-3">
            <CCardBody className="usuarios_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol md={7}>
                  <p className="usuarios_resumen_nombre">{nombre_usuario || 'Usuario'}</p>
                  <p className="usuarios_resumen_meta">
                    C.I. {usuario_editando?.cedula || '—'}
                  </p>
                </CCol>
                <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                  <CBadge className={`usuarios_badge_rol ${obtener_clase_badge_rol(usuario_editando?.rol)}`}>
                    {formatear_rol(usuario_editando?.rol)}
                  </CBadge>
                  <CBadge
                    className={`usuarios_badge_estado ${
                      usuario_editando?.estado === 'activo'
                        ? 'usuarios_badge_estado--activo'
                        : 'usuarios_badge_estado--inactivo'
                    }`}
                  >
                    <span className="usuarios_badge_estado_punto" aria-hidden="true" />
                    {usuario_editando?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                  </CBadge>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <CRow className="g-3">
            <CCol md={6}>
              <CFormLabel className="usuarios_form_label" htmlFor="edit_correo">
                Correo electrónico
              </CFormLabel>
              <CInputGroup className="usuarios_input_group">
                <CInputGroupText>
                  <CIcon icon={cilEnvelopeClosed} />
                </CInputGroupText>
                <CFormInput
                  id="edit_correo"
                  type="email"
                  name="correo"
                  maxLength={150}
                  placeholder="correo@ejemplo.com"
                  value={datos_editar.correo}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol md={6}>
              <CFormLabel className="usuarios_form_label" htmlFor="edit_telefono">
                Teléfono
              </CFormLabel>
              <CInputGroup className="usuarios_input_group">
                <CInputGroupText>
                  <CIcon icon={cilPhone} />
                </CInputGroupText>
                <CFormInput
                  id="edit_telefono"
                  type="tel"
                  inputMode="numeric"
                  name="telefono"
                  maxLength={15}
                  placeholder="Ej: 584121234567"
                  value={datos_editar.telefono}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            {permite_institucion && (
              <CCol xs={12}>
                <CFormLabel className="usuarios_form_label" htmlFor="edit_institucion_id">
                  Institución asignada
                </CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    {cargando_instituciones ? (
                      <CSpinner size="sm" />
                    ) : (
                      <CIcon icon={cilInstitution} />
                    )}
                  </CInputGroupText>
                  <CFormSelect
                    id="edit_institucion_id"
                    name="institucion_id"
                    value={datos_editar.institucion_id}
                    onChange={on_cambiar}
                    disabled={cargando_accion || cargando_instituciones}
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
              <CAlert color="info" className="usuarios_form_nota">
                {permite_institucion
                  ? 'Puedes actualizar el correo electrónico, el teléfono y la institución asignada. El usuario debe conservar al menos un correo o teléfono.'
                  : 'Puedes actualizar el correo electrónico y el teléfono. El usuario debe conservar al menos un correo o teléfono.'}
              </CAlert>
            </CCol>
          </CRow>
        </CModalBody>

        <CModalFooter>
          <CButton
            type="button"
            className="usuarios_btn_secundario"
            onClick={on_cerrar}
            disabled={cargando_accion}
          >
            Cancelar
          </CButton>
          <CButton
            type="submit"
            className="usuarios_btn_primario"
            disabled={cargando_accion}
          >
            {cargando_accion ? (
              <>
                <CSpinner size="sm" />
                Guardando...
              </>
            ) : (
              'Guardar cambios'
            )}
          </CButton>
        </CModalFooter>
      </CForm>
    </CModal>
  )
}

Usuarios_editar_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  usuario_editando: PropTypes.object,
  datos_editar: PropTypes.shape({
    correo: PropTypes.string.isRequired,
    telefono: PropTypes.string.isRequired,
    institucion_id: PropTypes.string.isRequired,
  }).isRequired,
  instituciones: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_instituciones: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_cambiar: PropTypes.func.isRequired,
  on_guardar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Usuarios_editar_modal
