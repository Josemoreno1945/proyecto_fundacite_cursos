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
  cilCalendar,
  cilChild,
  cilCreditCard,
  cilEducation,
  cilInstitution,
  cilPeople,
  cilUser,
  cilWc,
} from '@coreui/icons'
import {
  calcular_edad,
  formatear_etiqueta,
  formatear_fecha_hora,
  formatear_fecha_nacimiento,
  formatear_grado,
  obtener_nombre_completo,
} from './menores_constantes.js'

const Menores_ver_modal = ({
  visible,
  cargando,
  menor_detalle,
  on_cerrar,
}) => {
  const nombre_titulo = obtener_nombre_completo(menor_detalle) || 'Detalle del menor'
  const edad = calcular_edad(menor_detalle?.fecha_nacimiento)
  const representante_texto = menor_detalle?.representante
    ? menor_detalle?.representante_cedula
      ? `${menor_detalle.representante} (C.I. ${menor_detalle.representante_cedula})`
      : menor_detalle.representante
    : 'No asignado'

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="lg"
      className="menores_modal"
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon icon={cilChild} />
          Menor: {nombre_titulo}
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
              <span className="menores_tabla_estado_texto">
                Cargando información del menor...
              </span>
            </CCol>
          </CRow>
        ) : (
          <CForm>
            <CCard className="menores_resumen_card border-0 mb-3">
              <CCardBody className="menores_resumen_body">
                <CRow className="align-items-center g-2">
                  <CCol md={7}>
                    <p className="menores_resumen_nombre">{nombre_titulo}</p>
                    <p className="menores_resumen_meta">
                      {menor_detalle?.cedula ? `C.I. ${menor_detalle.cedula}` : 'Sin cédula'}
                      {edad !== null && ` · ${edad} ${edad === 1 ? 'año' : 'años'}`}
                    </p>
                  </CCol>
                  <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                    <CBadge className="menores_badge_grado">
                      {formatear_grado(menor_detalle?.grado_escolar)}
                    </CBadge>
                    <CBadge
                      className={`menores_badge_estado ${
                        menor_detalle?.estado === 'activo'
                          ? 'menores_badge_estado--activo'
                          : 'menores_badge_estado--inactivo'
                      }`}
                    >
                      <span className="menores_badge_estado_punto" aria-hidden="true" />
                      {menor_detalle?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                    </CBadge>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <CRow className="g-3">
              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Primer nombre</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilUser} />
                  </CInputGroupText>
                  <CFormInput value={menor_detalle?.primer_nombre || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Primer apellido</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilUser} />
                  </CInputGroupText>
                  <CFormInput value={menor_detalle?.primer_apellido || ''} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Cédula</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCreditCard} />
                  </CInputGroupText>
                  <CFormInput value={menor_detalle?.cedula || 'Sin cédula registrada'} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Fecha de nacimiento</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput
                    value={
                      edad !== null
                        ? `${formatear_fecha_nacimiento(menor_detalle?.fecha_nacimiento)} (${edad} años)`
                        : formatear_fecha_nacimiento(menor_detalle?.fecha_nacimiento)
                    }
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Sexo</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilWc} />
                  </CInputGroupText>
                  <CFormInput value={formatear_etiqueta(menor_detalle?.sexo)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Grado escolar</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilEducation} />
                  </CInputGroupText>
                  <CFormInput value={formatear_grado(menor_detalle?.grado_escolar)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Representante</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilPeople} />
                  </CInputGroupText>
                  <CFormInput value={representante_texto} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Institución educativa</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilInstitution} />
                  </CInputGroupText>
                  <CFormInput
                    value={menor_detalle?.institucion || 'Sin institución asignada'}
                    disabled
                  />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Fecha de registro</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput value={formatear_fecha_hora(menor_detalle?.creado_en)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="menores_form_label">Última actualización</CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput
                    value={formatear_fecha_hora(menor_detalle?.actualizado_en)}
                    disabled
                  />
                </CInputGroup>
              </CCol>
            </CRow>
          </CForm>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton type="button" className="menores_btn_secundario" onClick={on_cerrar}>
          Cerrar
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Menores_ver_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  cargando: PropTypes.bool.isRequired,
  menor_detalle: PropTypes.object,
  on_cerrar: PropTypes.func.isRequired,
}

export default Menores_ver_modal
