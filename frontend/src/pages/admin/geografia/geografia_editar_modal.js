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
import { cilCompass, cilLocationPin, cilMap, cilPencil } from '@coreui/icons'

const Geografia_editar_modal = ({
  visible,
  tipo_registro,
  registro_editando,
  datos_editar,
  estados,
  municipios_editar,
  cargando_municipios_editar,
  cargando_accion,
  on_cambiar,
  on_cambiar_estado_parroquia,
  on_guardar,
  on_cerrar,
}) => {
  let titulo_modal = 'Editar estado'
  let etiqueta_nivel = 'Estado'
  let clase_badge = 'geografia_badge_nivel'
  let icono_nombre = cilMap

  if (tipo_registro === 'municipios') {
    titulo_modal = 'Editar municipio'
    etiqueta_nivel = 'Municipio'
    clase_badge = 'geografia_badge_nivel geografia_badge_nivel--municipio'
    icono_nombre = cilCompass
  } else if (tipo_registro === 'parroquias') {
    titulo_modal = 'Editar parroquia'
    etiqueta_nivel = 'Parroquia'
    clase_badge = 'geografia_badge_nivel geografia_badge_nivel--parroquia'
    icono_nombre = cilLocationPin
  }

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
          <CIcon icon={cilPencil} />
          {titulo_modal}
        </CModalTitle>
      </CModalHeader>

      <CForm onSubmit={on_guardar} noValidate>
        <CModalBody>
          <CCard className="geografia_resumen_card border-0 mb-3">
            <CCardBody className="geografia_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol md={8}>
                  <p className="geografia_resumen_nombre">
                    {registro_editando?.nombre || etiqueta_nivel}
                  </p>
                  <p className="geografia_resumen_meta">
                    {tipo_registro === 'estados' && 'Entidad federal'}
                    {tipo_registro === 'municipios' &&
                      `Estado actual: ${registro_editando?.estado || '—'}`}
                    {tipo_registro === 'parroquias' &&
                      `Ubicación actual: ${registro_editando?.municipio || '—'}, ${
                        registro_editando?.estado || '—'
                      }`}
                  </p>
                </CCol>
                <CCol md={4} className="d-flex justify-content-md-end">
                  <CBadge className={clase_badge}>{etiqueta_nivel}</CBadge>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <CRow className="g-3">
            {tipo_registro === 'municipios' && (
              <CCol xs={12}>
                <CFormLabel className="geografia_form_label" htmlFor="edit_geo_estado_id">
                  Estado *
                </CFormLabel>
                <CInputGroup className="geografia_input_group">
                  <CInputGroupText>
                    <CIcon icon={cilMap} />
                  </CInputGroupText>
                  <CFormSelect
                    id="edit_geo_estado_id"
                    name="estado_id"
                    value={datos_editar.estado_id}
                    onChange={on_cambiar}
                    disabled={cargando_accion}
                  >
                    <option value="">— Seleccionar estado —</option>
                    {estados.map((estado) => (
                      <option key={estado.id} value={estado.id}>
                        {estado.nombre}
                      </option>
                    ))}
                  </CFormSelect>
                </CInputGroup>
              </CCol>
            )}

            {tipo_registro === 'parroquias' && (
              <>
                <CCol md={6}>
                  <CFormLabel className="geografia_form_label" htmlFor="edit_geo_parr_estado_id">
                    Estado *
                  </CFormLabel>
                  <CInputGroup className="geografia_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilMap} />
                    </CInputGroupText>
                    <CFormSelect
                      id="edit_geo_parr_estado_id"
                      name="estado_id"
                      value={datos_editar.estado_id}
                      onChange={on_cambiar_estado_parroquia}
                      disabled={cargando_accion}
                    >
                      <option value="">— Seleccionar estado —</option>
                      {estados.map((estado) => (
                        <option key={estado.id} value={estado.id}>
                          {estado.nombre}
                        </option>
                      ))}
                    </CFormSelect>
                  </CInputGroup>
                </CCol>

                <CCol md={6}>
                  <CFormLabel className="geografia_form_label" htmlFor="edit_geo_municipio_id">
                    Municipio *
                  </CFormLabel>
                  <CInputGroup className="geografia_input_group">
                    <CInputGroupText>
                      {cargando_municipios_editar ? (
                        <CSpinner size="sm" />
                      ) : (
                        <CIcon icon={cilCompass} />
                      )}
                    </CInputGroupText>
                    <CFormSelect
                      id="edit_geo_municipio_id"
                      name="municipio_id"
                      value={datos_editar.municipio_id}
                      onChange={on_cambiar}
                      disabled={
                        cargando_accion || cargando_municipios_editar || !datos_editar.estado_id
                      }
                    >
                      <option value="">
                        {!datos_editar.estado_id
                          ? 'Selecciona un estado primero'
                          : municipios_editar.length === 0 && !cargando_municipios_editar
                            ? 'Sin municipios registrados'
                            : '— Seleccionar municipio —'}
                      </option>
                      {municipios_editar.map((municipio) => (
                        <option key={municipio.id} value={municipio.id}>
                          {municipio.nombre}
                        </option>
                      ))}
                    </CFormSelect>
                  </CInputGroup>
                </CCol>
              </>
            )}

            <CCol xs={12}>
              <CFormLabel className="geografia_form_label" htmlFor="edit_geo_nombre">
                Nombre *
              </CFormLabel>
              <CInputGroup className="geografia_input_group">
                <CInputGroupText>
                  <CIcon icon={icono_nombre} />
                </CInputGroupText>
                <CFormInput
                  id="edit_geo_nombre"
                  name="nombre"
                  maxLength={100}
                  placeholder={`Nombre del ${etiqueta_nivel.toLowerCase()}`}
                  value={datos_editar.nombre}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>
          </CRow>
        </CModalBody>

        <CModalFooter>
          <CButton
            type="button"
            className="geografia_btn_secundario"
            onClick={on_cerrar}
            disabled={cargando_accion}
          >
            Cancelar
          </CButton>
          <CButton
            type="submit"
            className="geografia_btn_primario"
            disabled={cargando_accion || cargando_municipios_editar}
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

Geografia_editar_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  tipo_registro: PropTypes.oneOf(['estados', 'municipios', 'parroquias']).isRequired,
  registro_editando: PropTypes.object,
  datos_editar: PropTypes.shape({
    nombre: PropTypes.string.isRequired,
    estado_id: PropTypes.string.isRequired,
    municipio_id: PropTypes.string.isRequired,
  }).isRequired,
  estados: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  municipios_editar: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_municipios_editar: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_cambiar: PropTypes.func.isRequired,
  on_cambiar_estado_parroquia: PropTypes.func.isRequired,
  on_guardar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Geografia_editar_modal
