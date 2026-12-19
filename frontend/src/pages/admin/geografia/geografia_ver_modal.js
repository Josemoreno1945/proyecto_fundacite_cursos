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
import { cilCalendar, cilCompass, cilLocationPin, cilMap } from '@coreui/icons'

const formatear_fecha = (fecha_iso) => {
  if (!fecha_iso) return 'Sin registros'
  const fecha = new Date(fecha_iso)
  if (Number.isNaN(fecha.getTime())) return 'Sin registros'
  return new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(fecha)
}

const Geografia_ver_modal = ({
  visible,
  cargando,
  tipo_registro,
  registro_detalle,
  on_cerrar,
}) => {
  let titulo_tipo = 'Estado'
  let icono_titulo = cilMap
  let clase_badge = 'geografia_badge_nivel'

  if (tipo_registro === 'municipios') {
    titulo_tipo = 'Municipio'
    icono_titulo = cilCompass
    clase_badge = 'geografia_badge_nivel geografia_badge_nivel--municipio'
  } else if (tipo_registro === 'parroquias') {
    titulo_tipo = 'Parroquia'
    icono_titulo = cilLocationPin
    clase_badge = 'geografia_badge_nivel geografia_badge_nivel--parroquia'
  }

  const nombre_titulo = registro_detalle?.nombre || `Detalle de ${titulo_tipo.toLowerCase()}`

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="lg"
      className="geografia_modal"
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon icon={icono_titulo} />
          {titulo_tipo}: {nombre_titulo}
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
              <span className="geografia_tabla_estado_texto">Cargando información...</span>
            </CCol>
          </CRow>
        ) : (
          <CForm>
            <CCard className="geografia_resumen_card border-0 mb-3">
              <CCardBody className="geografia_resumen_body">
                <CRow className="align-items-center g-2">
                  <CCol md={8}>
                    <p className="geografia_resumen_nombre">{nombre_titulo}</p>
                    <p className="geografia_resumen_meta">
                      {tipo_registro === 'estados' && 'Entidad federal registrada'}
                      {tipo_registro === 'municipios' &&
                        `Estado: ${registro_detalle?.estado || 'No especificado'}`}
                      {tipo_registro === 'parroquias' &&
                        `${registro_detalle?.municipio || 'Sin municipio'}, ${
                          registro_detalle?.estado || 'Sin estado'
                        }`}
                    </p>
                  </CCol>
                  <CCol md={4} className="d-flex justify-content-md-end">
                    <CBadge className={clase_badge}>{titulo_tipo}</CBadge>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            <CRow className="g-3">
              <CCol xs={12}>
                <CFormLabel className="geografia_form_label">Nombre</CFormLabel>
                <CInputGroup className="geografia_input_group">
                  <CInputGroupText>
                    <CIcon icon={icono_titulo} />
                  </CInputGroupText>
                  <CFormInput value={registro_detalle?.nombre || ''} disabled />
                </CInputGroup>
              </CCol>

              {tipo_registro === 'municipios' && (
                <CCol xs={12}>
                  <CFormLabel className="geografia_form_label">Estado</CFormLabel>
                  <CInputGroup className="geografia_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilMap} />
                    </CInputGroupText>
                    <CFormInput value={registro_detalle?.estado || 'No especificado'} disabled />
                  </CInputGroup>
                </CCol>
              )}

              {tipo_registro === 'parroquias' && (
                <>
                  <CCol sm={6}>
                    <CFormLabel className="geografia_form_label">Estado</CFormLabel>
                    <CInputGroup className="geografia_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilMap} />
                      </CInputGroupText>
                      <CFormInput value={registro_detalle?.estado || 'No especificado'} disabled />
                    </CInputGroup>
                  </CCol>
                  <CCol sm={6}>
                    <CFormLabel className="geografia_form_label">Municipio</CFormLabel>
                    <CInputGroup className="geografia_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilCompass} />
                      </CInputGroupText>
                      <CFormInput
                        value={registro_detalle?.municipio || 'No especificado'}
                        disabled
                      />
                    </CInputGroup>
                  </CCol>
                </>
              )}

              <CCol sm={6}>
                <CFormLabel className="geografia_form_label">Fecha de registro</CFormLabel>
                <CInputGroup className="geografia_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput value={formatear_fecha(registro_detalle?.creado_en)} disabled />
                </CInputGroup>
              </CCol>

              <CCol sm={6}>
                <CFormLabel className="geografia_form_label">Última actualización</CFormLabel>
                <CInputGroup className="geografia_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilCalendar} />
                  </CInputGroupText>
                  <CFormInput value={formatear_fecha(registro_detalle?.actualizado_en)} disabled />
                </CInputGroup>
              </CCol>
            </CRow>
          </CForm>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton type="button" className="geografia_btn_secundario" onClick={on_cerrar}>
          Cerrar
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Geografia_ver_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  cargando: PropTypes.bool.isRequired,
  tipo_registro: PropTypes.oneOf(['estados', 'municipios', 'parroquias']).isRequired,
  registro_detalle: PropTypes.object,
  on_cerrar: PropTypes.func.isRequired,
}

export default Geografia_ver_modal
