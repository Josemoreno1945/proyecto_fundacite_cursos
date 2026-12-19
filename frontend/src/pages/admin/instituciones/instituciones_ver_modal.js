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
import {
  cilBuilding,
  cilCalendar,
  cilCompass,
  cilInstitution,
  cilLocationPin,
  cilMap,
  cilTag,
} from '@coreui/icons'
import {
  formatear_fecha,
  formatear_tipo_institucion,
  obtener_clase_badge_tipo,
} from './instituciones_constantes.js'

const Instituciones_ver_modal = ({
  visible,
  cargando,
  institucion_detalle,
  on_cerrar,
}) => {
  const nombre_titulo = institucion_detalle?.nombre || 'Detalle de institución'
  const ubicacion_resumen = [
    institucion_detalle?.parroquia,
    institucion_detalle?.municipio,
    institucion_detalle?.estado_geografico,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="lg"
      className="instituciones_modal"
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon icon={cilInstitution} />
          Institución: {nombre_titulo}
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
              <span className="instituciones_tabla_estado_texto">
                Cargando información de la institución...
              </span>
            </CCol>
          </CRow>
        ) : (
          <CForm>
            <CCard className="instituciones_resumen_card border-0 mb-3">
              <CCardBody className="instituciones_resumen_body">
                <CRow className="align-items-center g-2">
                  <CCol md={7}>
                    <p className="instituciones_resumen_nombre">{nombre_titulo}</p>
                    <p className="instituciones_resumen_meta">
                      {ubicacion_resumen || 'Ubicación no especificada'}
                    </p>
                  </CCol>
                  <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                    <CBadge
                      className={`instituciones_badge_tipo ${obtener_clase_badge_tipo(institucion_detalle?.tipo)}`}
                    >
                      {formatear_tipo_institucion(institucion_detalle?.tipo)}
                    </CBadge>
                    <CBadge
                      className={`instituciones_badge_estado ${
                        institucion_detalle?.estado === 'activo'
                          ? 'instituciones_badge_estado--activo'
                          : 'instituciones_badge_estado--inactivo'
                      }`}
                    >
                      <span className="instituciones_badge_estado_punto" aria-hidden="true" />
                      {institucion_detalle?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                    </CBadge>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <CRow className="g-3">
              <CCol sm={8}>
                <CFormLabel className="instituciones_form_label">Nombre</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilBuilding} />
                  </CInputGroupText>
                  <CFormInput value={institucion_detalle?.nombre || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={4}>
                <CFormLabel className="instituciones_form_label">Tipo</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilTag} />
                  </CInputGroupText>
                  <CFormInput
                    value={formatear_tipo_institucion(institucion_detalle?.tipo)}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol sm={4}>
                <CFormLabel className="instituciones_form_label">Estado</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilMap} />
                  </CInputGroupText>
                  <CFormInput
                    value={institucion_detalle?.estado_geografico || 'No especificado'}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol sm={4}>
                <CFormLabel className="instituciones_form_label">Municipio</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCompass} />
                  </CInputGroupText>
                  <CFormInput
                    value={institucion_detalle?.municipio || 'No especificado'}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol sm={4}>
                <CFormLabel className="instituciones_form_label">Parroquia</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilLocationPin} />
                  </CInputGroupText>
                  <CFormInput
                    value={institucion_detalle?.parroquia || 'No especificada'}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol xs={12}>
                <CFormLabel className="instituciones_form_label">Dirección</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilLocationPin} />
                  </CInputGroupText>
                  <CFormTextarea
                    rows={2}
                    value={institucion_detalle?.direccion || 'Sin dirección registrada'}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="instituciones_form_label">Fecha de registro</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput value={formatear_fecha(institucion_detalle?.creado_en)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="instituciones_form_label">Última actualización</CFormLabel>
                <CInputGroup className="instituciones_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput
                    value={formatear_fecha(institucion_detalle?.actualizado_en)}
                    disabled
                  />
                </CInputGroup>
              </CCol>
            </CRow>
          </CForm>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton type="button" className="instituciones_btn_secundario" onClick={on_cerrar}>
          Cerrar
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Instituciones_ver_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  cargando: PropTypes.bool.isRequired,
  institucion_detalle: PropTypes.object,
  on_cerrar: PropTypes.func.isRequired,
}

export default Instituciones_ver_modal
