import PropTypes from 'prop-types'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CFormTextarea,
  CInputGroup,
  CInputGroupText,
  CListGroup,
  CListGroupItem,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilDescription, cilLockLocked, cilShieldAlt } from '@coreui/icons'
import {
  ROLES_PROTEGIDOS,
  formatear_permiso,
  formatear_rol,
  obtener_clase_badge_rol,
} from './roles_permisos_constantes.js'

const Roles_ver_modal = ({
  visible,
  cargando,
  tipo_registro,
  registro_detalle,
  permisos_del_rol,
  on_cerrar,
}) => {
  const es_rol = tipo_registro === 'roles'
  const nombre_titulo = es_rol
    ? formatear_rol(registro_detalle?.nombre)
    : formatear_permiso(registro_detalle?.nombre)
  const es_protegido = es_rol && ROLES_PROTEGIDOS.includes(registro_detalle?.nombre)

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
          <CIcon icon={es_rol ? cilShieldAlt : cilLockLocked} />
          {es_rol ? `Rol: ${nombre_titulo}` : `Permiso: ${nombre_titulo}`}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        {cargando ? (
          <CRow className="py-4">
            <CCol
              xs={12}
              className="d-flex flex-column align-items-center justify-content-center gap-2"
            >
              <CSpinner color="primary" />
              <span className="roles_tabla_estado_texto">Cargando información...</span>
            </CCol>
          </CRow>
        ) : (
          <CForm>
            <CCard className="roles_resumen_card border-0 mb-3">
              <CCardBody className="roles_resumen_body">
                <CRow className="align-items-center g-2">
                  <CCol md={7}>
                    <p className="roles_resumen_nombre">{nombre_titulo}</p>
                    <p className="roles_resumen_meta">
                      Clave del sistema: {registro_detalle?.nombre || '—'}
                    </p>
                  </CCol>
                  <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                    {es_rol ? (
                      <>
                        <CBadge
                          className={`roles_badge_rol ${obtener_clase_badge_rol(registro_detalle?.nombre)}`}
                        >
                          {nombre_titulo}
                        </CBadge>
                        <CBadge
                          className={`roles_badge_estado ${
                            registro_detalle?.estado === 'activo'
                              ? 'roles_badge_estado--activo'
                              : 'roles_badge_estado--inactivo'
                          }`}
                        >
                          <span className="roles_badge_estado_punto" aria-hidden="true" />
                          {registro_detalle?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                        </CBadge>
                        {es_protegido && (
                          <CBadge className="roles_celda_protegido ms-0">Protegido</CBadge>
                        )}
                      </>
                    ) : (
                      <CBadge className="roles_contador_badge">Permiso del catálogo</CBadge>
                    )}
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <CRow className="g-3">
              <CCol xs={12}>
                <CFormLabel className="roles_form_label">Nombre</CFormLabel>
                <CInputGroup className="roles_input_group">
                  <CInputGroupText>
                    <CIcon icon={es_rol ? cilShieldAlt : cilLockLocked} />
                  </CInputGroupText>
                  <CFormInput value={registro_detalle?.nombre || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol xs={12}>
                <CFormLabel className="roles_form_label">Descripción</CFormLabel>
                <CInputGroup className="roles_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilDescription} />
                  </CInputGroupText>
                  <CFormTextarea
                    rows={2}
                    value={registro_detalle?.descripcion || 'Sin descripción registrada'}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              {es_rol && (
                <CCol xs={12}>
                  <CFormLabel className="roles_form_label">
                    Permisos asignados ({permisos_del_rol.length})
                  </CFormLabel>
                  {permisos_del_rol.length === 0 ? (
                    <p className="roles_tabla_estado_texto m-0">
                      Este rol aún no tiene permisos asignados.
                    </p>
                  ) : (
                    <CListGroup className="roles_permisos_lista">
                      {permisos_del_rol.map((permiso) => (
                        <CListGroupItem key={permiso.id} className="roles_permiso_item">
                          <CContainer fluid className="roles_permiso_item_info p-0">
                            <p className="roles_permiso_item_nombre">
                              {formatear_permiso(permiso.nombre)}
                            </p>
                            <p className="roles_permiso_item_desc">
                              {permiso.descripcion || permiso.nombre}
                            </p>
                          </CContainer>
                          <CBadge className="roles_badge_permisos_count">{permiso.nombre}</CBadge>
                        </CListGroupItem>
                      ))}
                    </CListGroup>
                  )}
                </CCol>
              )}
            </CRow>
          </CForm>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton type="button" className="roles_btn_secundario" onClick={on_cerrar}>
          Cerrar
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Roles_ver_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  cargando: PropTypes.bool.isRequired,
  tipo_registro: PropTypes.oneOf(['roles', 'permisos']).isRequired,
  registro_detalle: PropTypes.object,
  permisos_del_rol: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
      descripcion: PropTypes.string,
    }),
  ).isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Roles_ver_modal
