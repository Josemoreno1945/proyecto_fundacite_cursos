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
import {
  cilCalendar,
  cilCreditCard,
  cilEducation,
  cilInstitution,
  cilPencil,
  cilPeople,
  cilUser,
  cilWc,
} from '@coreui/icons'
import {
  GRADOS_ESCOLARES,
  SEXOS,
  formatear_etiqueta,
  formatear_grado,
  obtener_fecha_hoy_iso,
  obtener_nombre_completo,
} from './menores_constantes.js'

const Menores_editar_modal = ({
  visible,
  es_admin,
  menor_editando,
  datos_editar,
  representantes,
  instituciones,
  cargando_catalogos,
  cargando_accion,
  on_cambiar,
  on_guardar,
  on_cerrar,
}) => {
  const nombre_menor = obtener_nombre_completo(menor_editando)
  const fecha_max = obtener_fecha_hoy_iso()

  // Si el representante o institución actual está inactivo y no aparece en la lista de activos,
  // lo mostramos como opción actual para no perder la selección al editar otros campos.
  const representante_en_lista = representantes.some(
    (rep) => rep.id === menor_editando?.representante_id,
  )
  const institucion_en_lista = instituciones.some(
    (inst) => inst.id === menor_editando?.institucion_id,
  )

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
          <CIcon icon={cilPencil} />
          Editar menor
        </CModalTitle>
      </CModalHeader>

      <CForm onSubmit={on_guardar} noValidate>
        <CModalBody>
          <CCard className="menores_resumen_card border-0 mb-3">
            <CCardBody className="menores_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol md={7}>
                  <p className="menores_resumen_nombre">{nombre_menor || 'Menor'}</p>
                  <p className="menores_resumen_meta">
                    {menor_editando?.cedula ? `C.I. ${menor_editando.cedula}` : 'Sin cédula'}
                  </p>
                </CCol>
                <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                  <CBadge className="menores_badge_grado">
                    {formatear_grado(menor_editando?.grado_escolar)}
                  </CBadge>
                  <CBadge
                    className={`menores_badge_estado ${
                      menor_editando?.estado === 'activo'
                        ? 'menores_badge_estado--activo'
                        : 'menores_badge_estado--inactivo'
                    }`}
                  >
                    <span className="menores_badge_estado_punto" aria-hidden="true" />
                    {menor_editando?.estado === 'activo' ? 'Activo' : 'Inactivo'}
                  </CBadge>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>

          <CRow className="g-3">
            <CCol sm={6}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_primer_nombre">
                Primer nombre *
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  <CIcon icon={cilUser} />
                </CInputGroupText>
                <CFormInput
                  id="edit_menor_primer_nombre"
                  name="primer_nombre"
                  maxLength={100}
                  placeholder="Ej: Juan"
                  value={datos_editar.primer_nombre}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol sm={6}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_primer_apellido">
                Primer apellido *
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  <CIcon icon={cilUser} />
                </CInputGroupText>
                <CFormInput
                  id="edit_menor_primer_apellido"
                  name="primer_apellido"
                  maxLength={100}
                  placeholder="Ej: Pérez"
                  value={datos_editar.primer_apellido}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol sm={6}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_cedula">
                Cédula (opcional, solo números)
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  <CIcon icon={cilCreditCard} />
                </CInputGroupText>
                <CFormInput
                  id="edit_menor_cedula"
                  name="cedula"
                  inputMode="numeric"
                  maxLength={20}
                  placeholder="Ej: 35000001"
                  value={datos_editar.cedula}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol sm={6}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_fecha_nacimiento">
                Fecha de nacimiento *
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  <CIcon icon={cilCalendar} />
                </CInputGroupText>
                <CFormInput
                  id="edit_menor_fecha_nacimiento"
                  type="date"
                  name="fecha_nacimiento"
                  max={fecha_max}
                  value={datos_editar.fecha_nacimiento}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                />
              </CInputGroup>
            </CCol>

            <CCol sm={6}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_sexo">
                Sexo *
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  <CIcon icon={cilWc} />
                </CInputGroupText>
                <CFormSelect
                  id="edit_menor_sexo"
                  name="sexo"
                  value={datos_editar.sexo}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                >
                  <option value="">— Seleccionar —</option>
                  {SEXOS.map((sexo) => (
                    <option key={sexo} value={sexo}>
                      {formatear_etiqueta(sexo)}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>

            <CCol sm={6}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_grado">
                Grado escolar *
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  <CIcon icon={cilEducation} />
                </CInputGroupText>
                <CFormSelect
                  id="edit_menor_grado"
                  name="grado_escolar"
                  value={datos_editar.grado_escolar}
                  onChange={on_cambiar}
                  disabled={cargando_accion}
                >
                  <option value="">— Seleccionar —</option>
                  {GRADOS_ESCOLARES.map((grado) => (
                    <option key={grado} value={grado}>
                      {formatear_grado(grado)}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>

            {es_admin && (
              <CCol sm={6}>
                <CFormLabel className="menores_form_label" htmlFor="edit_menor_representante">
                  Representante *
                </CFormLabel>
                <CInputGroup className="menores_input_group">
                  <CInputGroupText>
                    {cargando_catalogos ? <CSpinner size="sm" /> : <CIcon icon={cilPeople} />}
                  </CInputGroupText>
                  <CFormSelect
                    id="edit_menor_representante"
                    name="representante_id"
                    value={datos_editar.representante_id}
                    onChange={on_cambiar}
                    disabled={cargando_accion || cargando_catalogos}
                  >
                    <option value="">— Seleccionar representante —</option>
                    {!representante_en_lista && menor_editando?.representante_id && (
                      <option value={menor_editando.representante_id}>
                        {menor_editando.representante} (actual)
                      </option>
                    )}
                    {representantes.map((rep) => (
                      <option key={rep.id} value={rep.id}>
                        {obtener_nombre_completo(rep)} — C.I. {rep.cedula}
                      </option>
                    ))}
                  </CFormSelect>
                </CInputGroup>
              </CCol>
            )}

            <CCol sm={es_admin ? 6 : 12}>
              <CFormLabel className="menores_form_label" htmlFor="edit_menor_institucion">
                Institución educativa (opcional)
              </CFormLabel>
              <CInputGroup className="menores_input_group">
                <CInputGroupText>
                  {cargando_catalogos ? <CSpinner size="sm" /> : <CIcon icon={cilInstitution} />}
                </CInputGroupText>
                <CFormSelect
                  id="edit_menor_institucion"
                  name="institucion_id"
                  value={datos_editar.institucion_id}
                  onChange={on_cambiar}
                  disabled={cargando_accion || cargando_catalogos}
                >
                  <option value="">Sin institución asignada</option>
                  {!institucion_en_lista && menor_editando?.institucion_id && (
                    <option value={menor_editando.institucion_id}>
                      {menor_editando.institucion || 'Institución asignada'} (actual)
                    </option>
                  )}
                  {instituciones.map((institucion) => (
                    <option key={institucion.id} value={institucion.id}>
                      {institucion.nombre}
                    </option>
                  ))}
                </CFormSelect>
              </CInputGroup>
            </CCol>
          </CRow>
        </CModalBody>

        <CModalFooter>
          <CButton
            type="button"
            className="menores_btn_secundario"
            onClick={on_cerrar}
            disabled={cargando_accion}
          >
            Cancelar
          </CButton>
          <CButton
            type="submit"
            className="menores_btn_primario"
            disabled={cargando_accion || cargando_catalogos}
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

Menores_editar_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  es_admin: PropTypes.bool.isRequired,
  menor_editando: PropTypes.object,
  datos_editar: PropTypes.shape({
    primer_nombre: PropTypes.string.isRequired,
    primer_apellido: PropTypes.string.isRequired,
    cedula: PropTypes.string.isRequired,
    fecha_nacimiento: PropTypes.string.isRequired,
    sexo: PropTypes.string.isRequired,
    grado_escolar: PropTypes.string.isRequired,
    representante_id: PropTypes.string.isRequired,
    institucion_id: PropTypes.string.isRequired,
  }).isRequired,
  representantes: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      cedula: PropTypes.string,
      primer_nombre: PropTypes.string,
      primer_apellido: PropTypes.string,
    }),
  ).isRequired,
  instituciones: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_catalogos: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_cambiar: PropTypes.func.isRequired,
  on_guardar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Menores_editar_modal
