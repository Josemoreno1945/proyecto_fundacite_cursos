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
  CFormTextarea,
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
import { cilDescription, cilPencil, cilShieldAlt } from '@coreui/icons'
import { formatear_rol, obtener_clase_badge_rol } from './roles_permisos_constantes.js'

const Roles_editar_modal = ({
  visible,
  rol_editando,
  datos_editar,
  cargando_accion,
  on_cambiar,
  on_guardar,
  on_cerrar,
}) => {
  const nombre_mostrar = formatear_rol(rol_editando?.nombre)

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="lg"
      className="roles_modal"
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon icon={cilPencil} />
          Editar rol
        </CModalTitle>
      </CModalHeader>

      <CForm onSubmit={on_guardar} noValidate>
        <CModalBody>
          <CCard className="roles_resumen_card border-0 mb-3">
            <CCardBody className="roles_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol md={7}>
                  <p className="roles_resumen_nombre">{nombre_mostrar}</p>
                  <p className="roles_resumen_meta">
                    Clave: {rol_editando?.nombre || '—'}
                  </p>
                </CCol>
                <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                  <CBadge
                    className={`roles_badge_rol ${obtener_clase_badge_rol(rol_editando?.nombre)}`}
                  >
                    {nombre_mostrar}
                  </CBadge>
                  <CBadge
                    className={`roles_badge_estado ${
                      rol_editando?.estado === 'activo'
                        ? 'roles_badge_estado--activo'
                        : 'roles_badge_estado--inactivo'
                    }`}
                  >
                    <span className="roles_badge_estado_punto" aria-hidden="true" />
                    {rol_editando?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                  </CBadge>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <CRow className="g-3">
            <CCol xs={12}>
              <CFormLabel className="roles_form_label" htmlFor="edit_rol_nombre">
                Rol
              </CFormLabel>
              <CInputGroup className="roles_input_group">
                <CInputGroupText>
                  <CIcon icon={cilShieldAlt} />
                </CInputGroupText>
                <CFormInput id="edit_rol_nombre" value={nombre_mostrar} disabled />
              </CInputGroup>
            </CCol>

            <CCol xs={12}>
              <CFormLabel className="roles_form_label" htmlFor="edit_rol_descripcion">
                Descripción
              </CFormLabel>
              <CInputGroup className="roles_input_group">
                <CInputGroupText>
                  <CIcon icon={cilDescription} />
                </CInputGroupText>
                <CFormTextarea
                  id="edit_rol_descripcion"
                  name="descripcion"
                  rows={3}
                  maxLength={255}
                  placeholder="Describe brevemente las responsabilidades de este rol..."
                  value={datos_editar.descripcion}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol xs={12}>
              <CAlert color="info" className="roles_form_nota">
                Puedes actualizar la descripción del rol. Para gestionar sus permisos usa el botón
                de permisos en la tabla.
              </CAlert>
            </CCol>
          </CRow>
        </CModalBody>

        <CModalFooter>
          <CButton
            type="button"
            className="roles_btn_secundario"
            onClick={on_cerrar}
            disabled={cargando_accion}
          >
            Cancelar
          </CButton>
          <CButton type="submit" className="roles_btn_primario" disabled={cargando_accion}>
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

Roles_editar_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  rol_editando: PropTypes.object,
  datos_editar: PropTypes.shape({
    descripcion: PropTypes.string.isRequired,
  }).isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_cambiar: PropTypes.func.isRequired,
  on_guardar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Roles_editar_modal
