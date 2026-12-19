import PropTypes from 'prop-types'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CForm,
  CFormInput,
  CFormLabel,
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
  cilBriefcase,
  cilCalendar,
  cilCreditCard,
  cilEducation,
  cilEnvelopeClosed,
  cilGroup,
  cilInstitution,
  cilPhone,
  cilShieldAlt,
  cilUser,
  cilWc,
} from '@coreui/icons'
import {
  formatear_etiqueta,
  formatear_fecha,
  formatear_rol,
  obtener_clase_badge_rol,
  obtener_nombre_completo,
} from './usuarios_constantes.js'

const Usuarios_ver_modal = ({
  visible,
  cargando,
  usuario_detalle,
  on_cerrar,
}) => {
  const nombre_titulo = obtener_nombre_completo(usuario_detalle) || 'Detalle de usuario'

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
          <CIcon icon={cilUser} />
          Usuario: {nombre_titulo}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        {cargando ? (
          <CRow className="py-4">
            <CCol xs={12} className="d-flex flex-column align-items-center justify-content-center gap-2">
              <CSpinner color="primary" />
              <span className="usuarios_tabla_estado_texto">Cargando información del usuario...</span>
            </CCol>
          </CRow>
        ) : (
          <CForm>
            <CCard className="usuarios_resumen_card border-0 mb-3">
              <CCardBody className="usuarios_resumen_body">
                <CRow className="align-items-center g-2">
                  <CCol md={7}>
                    <p className="usuarios_resumen_nombre">{nombre_titulo}</p>
                    <p className="usuarios_resumen_meta">
                      C.I. {usuario_detalle?.cedula || '—'}
                    </p>
                  </CCol>
                  <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                    <CBadge className={`usuarios_badge_rol ${obtener_clase_badge_rol(usuario_detalle?.rol)}`}>
                      {formatear_rol(usuario_detalle?.rol)}
                    </CBadge>
                    <CBadge
                      className={`usuarios_badge_estado ${
                        usuario_detalle?.estado === 'activo'
                          ? 'usuarios_badge_estado--activo'
                          : 'usuarios_badge_estado--inactivo'
                      }`}
                    >
                      <span className="usuarios_badge_estado_punto" aria-hidden="true" />
                      {usuario_detalle?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                    </CBadge>
                    {usuario_detalle?.usuario_protegido && (
                      <CBadge className="usuarios_celda_protegido ms-0">
                        <CIcon icon={cilShieldAlt} size="sm" className="me-1" />
                        Protegido
                      </CBadge>
                    )}
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <CRow className="g-3">
              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Primer nombre</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilUser} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.primer_nombre || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Primer apellido</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilUser} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.primer_apellido || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Cédula</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCreditCard} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.cedula || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Sexo</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilWc} />
                  </CInputGroupText>
                  <CFormInput value={formatear_etiqueta(usuario_detalle?.sexo)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Nivel de instrucción</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilEducation} />
                  </CInputGroupText>
                  <CFormInput value={formatear_etiqueta(usuario_detalle?.nivel_instruccion)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Profesión</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilBriefcase} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.profesion || 'Sin profesión asignada'} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Correo electrónico</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilEnvelopeClosed} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.correo || 'No registrado'} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Teléfono</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilPhone} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.telefono || 'No registrado'} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Rol</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilGroup} />
                  </CInputGroupText>
                  <CFormInput value={formatear_rol(usuario_detalle?.rol)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Institución</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilInstitution} />
                  </CInputGroupText>
                  <CFormInput value={usuario_detalle?.institucion || 'Sin institución asignada'} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Fecha de registro</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput value={formatear_fecha(usuario_detalle?.creado_en)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="usuarios_form_label">Última actualización</CFormLabel>
                <CInputGroup className="usuarios_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput value={formatear_fecha(usuario_detalle?.actualizado_en)} disabled />
                </CInputGroup>
              </CCol>
            </CRow>
          </CForm>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton type="button" className="usuarios_btn_secundario" onClick={on_cerrar}>
          Cerrar
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Usuarios_ver_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  cargando: PropTypes.bool.isRequired,
  usuario_detalle: PropTypes.object,
  on_cerrar: PropTypes.func.isRequired,
}

export default Usuarios_ver_modal
