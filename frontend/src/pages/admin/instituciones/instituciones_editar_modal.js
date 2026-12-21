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
  cilCompass,
  cilLocationPin,
  cilMap,
  cilPencil,
  cilTag,
} from '@coreui/icons'
import {
  TIPOS_INSTITUCION,
  formatear_tipo_institucion,
  obtener_clase_badge_tipo,
} from './instituciones_constantes.js'

const Instituciones_editar_modal = ({
  visible,
  institucion_editando,
  datos_editar,
  estados,
  municipios,
  parroquias,
  cargando_estados,
  cargando_municipios,
  cargando_parroquias,
  cargando_accion,
  on_cambiar,
  on_cambiar_estado_geo,
  on_cambiar_municipio,
  on_guardar,
  on_cerrar,
}) => {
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
          <CIcon icon={cilPencil} />
          Editar institución
        </CModalTitle>
      </CModalHeader>

      <CForm onSubmit={on_guardar} noValidate>
        <CModalBody>
          <CCard className="instituciones_resumen_card border-0 mb-3">
            <CCardBody className="instituciones_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol md={7}>
                  <p className="instituciones_resumen_nombre">
                    {institucion_editando?.nombre || 'Institución'}
                  </p>
                  <p className="instituciones_resumen_meta">
                    {[
                      institucion_editando?.parroquia,
                      institucion_editando?.municipio,
                      institucion_editando?.estado_geografico,
                    ]
                      .filter(Boolean)
                      .join(', ') || 'Ubicación actual'}
                  </p>
                </CCol>
                <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                  <CBadge
                    className={`instituciones_badge_tipo ${obtener_clase_badge_tipo(institucion_editando?.tipo)}`}
                  >
                    {formatear_tipo_institucion(institucion_editando?.tipo)}
                  </CBadge>
                  <CBadge
                    className={`instituciones_badge_estado ${
                      institucion_editando?.estado === 'activo'
                        ? 'instituciones_badge_estado--activo'
                        : 'instituciones_badge_estado--inactivo'
                    }`}
                  >
                    <span className="instituciones_badge_estado_punto" aria-hidden="true" />
                    {institucion_editando?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                  </CBadge>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <CRow className="g-3">
            <CCol md={8}>
              <CFormLabel className="instituciones_form_label" htmlFor="edit_inst_nombre">
                Nombre de la institución *
              </CFormLabel>
              <CInputGroup className="instituciones_input_group">
                <CInputGroupText>
                  <CIcon icon={cilBuilding} />
                </CInputGroupText>
                <CFormInput
                  id="edit_inst_nombre"
                  name="nombre"
                  maxLength={150}
                  placeholder="Ej: U.E. Colegio Bolívar"
                  value={datos_editar.nombre}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol md={4}>
              <CFormLabel className="instituciones_form_label" htmlFor="edit_inst_tipo">
                Tipo *
              </CFormLabel>
              <CInputGroup className="instituciones_input_group">
                <CInputGroupText>
                  <CIcon icon={cilTag} />
                </CInputGroupText>
                <CFormSelect
                  id="edit_inst_tipo"
                  name="tipo"
                  value={datos_editar.tipo}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                >
                  <option value="">— Seleccionar —</option>
                  {TIPOS_INSTITUCION.map((item) => (
                    <option key={item.value} value={item.value}>
                      {item.label}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>

            <CCol md={4}>
              <CFormLabel className="instituciones_form_label" htmlFor="edit_inst_estado_geo">
                Estado *
              </CFormLabel>
              <CInputGroup className="instituciones_input_group">
                <CInputGroupText>
                  {cargando_estados ? <CSpinner size="sm" /> : <CIcon icon={cilMap} />}
                </CInputGroupText>
                <CFormSelect
                  id="edit_inst_estado_geo"
                  name="estado_geografico_id"
                  value={datos_editar.estado_geografico_id}
                  onChange={on_cambiar_estado_geo}
                  disabled={cargando_accion || cargando_estados}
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

            <CCol md={4}>
              <CFormLabel className="instituciones_form_label" htmlFor="edit_inst_municipio">
                Municipio *
              </CFormLabel>
              <CInputGroup className="instituciones_input_group">
                <CInputGroupText>
                  {cargando_municipios ? <CSpinner size="sm" /> : <CIcon icon={cilCompass} />}
                </CInputGroupText>
                <CFormSelect
                  id="edit_inst_municipio"
                  name="municipio_id"
                  value={datos_editar.municipio_id}
                  onChange={on_cambiar_municipio}
                  disabled={
                    cargando_accion ||
                    cargando_municipios ||
                    !datos_editar.estado_geografico_id
                  }
                >
                  <option value="">
                    {!datos_editar.estado_geografico_id
                      ? 'Selecciona un estado primero'
                      : municipios.length === 0 && !cargando_municipios
                        ? 'Sin municipios registrados'
                        : '— Seleccionar municipio —'}
                  </option>
                  {municipios.map((municipio) => (
                    <option key={municipio.id} value={municipio.id}>
                      {municipio.nombre}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>

            <CCol md={4}>
              <CFormLabel className="instituciones_form_label" htmlFor="edit_inst_parroquia">
                Parroquia *
              </CFormLabel>
              <CInputGroup className="instituciones_input_group">
                <CInputGroupText>
                  {cargando_parroquias ? <CSpinner size="sm" /> : <CIcon icon={cilLocationPin} />}
                </CInputGroupText>
                <CFormSelect
                  id="edit_inst_parroquia"
                  name="parroquia_id"
                  value={datos_editar.parroquia_id}
                  onChange={on_cambiar}
                  disabled={
                    cargando_accion || cargando_parroquias || !datos_editar.municipio_id
                  }
                >
                  <option value="">
                    {!datos_editar.municipio_id
                      ? 'Selecciona un municipio primero'
                      : parroquias.length === 0 && !cargando_parroquias
                        ? 'Sin parroquias registradas'
                        : '— Seleccionar parroquia —'}
                  </option>
                  {parroquias.map((parroquia) => (
                    <option key={parroquia.id} value={parroquia.id}>
                      {parroquia.nombre}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>

            <CCol xs={12}>
              <CFormLabel className="instituciones_form_label" htmlFor="edit_inst_direccion">
                Dirección (opcional)
              </CFormLabel>
              <CInputGroup className="instituciones_input_group">
                <CInputGroupText>
                  <CIcon icon={cilLocationPin} />
                </CInputGroupText>
                <CFormTextarea
                  id="edit_inst_direccion"
                  name="direccion"
                  rows={2}
                  maxLength={500}
                  placeholder="Ej: Av. Principal, sector centro..."
                  value={datos_editar.direccion}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol xs={12}>
              <CAlert color="info" className="instituciones_form_nota">
                Puedes actualizar el nombre, tipo, ubicación (estado, municipio y parroquia) y la
                dirección de la institución.
              </CAlert>
            </CCol>
          </CRow>
        </CModalBody>

        <CModalFooter>
          <CButton
            type="button"
            className="instituciones_btn_secundario"
            onClick={on_cerrar}
            disabled={cargando_accion}
          >
            Cancelar
          </CButton>
          <CButton
            type="submit"
            className="instituciones_btn_primario"
            disabled={
              cargando_accion ||
              cargando_estados ||
              cargando_municipios ||
              cargando_parroquias
            }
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

Instituciones_editar_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  institucion_editando: PropTypes.object,
  datos_editar: PropTypes.shape({
    nombre: PropTypes.string.isRequired,
    tipo: PropTypes.string.isRequired,
    estado_geografico_id: PropTypes.string.isRequired,
    municipio_id: PropTypes.string.isRequired,
    parroquia_id: PropTypes.string.isRequired,
    direccion: PropTypes.string.isRequired,
  }).isRequired,
  estados: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  municipios: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  parroquias: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_estados: PropTypes.bool.isRequired,
  cargando_municipios: PropTypes.bool.isRequired,
  cargando_parroquias: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_cambiar: PropTypes.func.isRequired,
  on_cambiar_estado_geo: PropTypes.func.isRequired,
  on_cambiar_municipio: PropTypes.func.isRequired,
  on_guardar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Instituciones_editar_modal
