import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCardSubtitle,
  CCol,
  CContainer,
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilCalendar,
  cilCreditCard,
  cilEducation,
  cilInstitution,
  cilPeople,
  cilPlus,
  cilReload,
  cilUser,
  cilWc,
} from '@coreui/icons'
import {
  ESTADO_INICIAL_REGISTRO,
  GRADOS_ESCOLARES,
  SEXOS,
  formatear_etiqueta,
  formatear_grado,
  obtener_fecha_hoy_iso,
  obtener_nombre_completo,
} from './menores_constantes.js'

const Menores_registro = ({
  es_admin,
  representantes,
  instituciones,
  cargando_catalogos,
  error_catalogos,
  on_reintentar_catalogos,
  cargando_accion,
  on_notificacion,
  on_registrar,
  on_volver_menores,
}) => {
  const [datos_registro, set_datos_registro] = useState(ESTADO_INICIAL_REGISTRO)
  const fecha_max = obtener_fecha_hoy_iso()

  const manejar_cambio = (e) => {
    const { name, value } = e.target
    set_datos_registro((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const seleccionar_estado = (estado) => {
    on_notificacion(null)
    set_datos_registro((prev) => ({
      ...prev,
      estado,
    }))
  }

  const limpiar_formulario = (limpiar_alerta = true) => {
    if (limpiar_alerta) on_notificacion(null)
    set_datos_registro(ESTADO_INICIAL_REGISTRO)
  }

  const manejar_submit = async (e) => {
    e.preventDefault()
    if (cargando_accion) return
    const registrado = await on_registrar(datos_registro)
    if (registrado) {
      limpiar_formulario(false)
    }
  }

  return (
    <CRow className="justify-content-center g-0">
      <CCol xs={12} lg={9} xl={8}>
        <CCard className="menores_card border-0">
          <CCardHeader className="menores_card_header">
            <CRow className="align-items-center g-2">
              <CCol xs={12} sm={8}>
                <h3 className="menores_card_titulo">Registrar nuevo menor</h3>
                <p className="menores_card_subtitulo">
                  Completa los datos personales y académicos del participante menor de 18 años.
                </p>
              </CCol>
              <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                <CButton
                  type="button"
                  className="menores_btn_secundario"
                  onClick={on_volver_menores}
                  disabled={cargando_accion}
                >
                  <CIcon icon={cilArrowLeft} size="sm" />
                  Volver
                </CButton>
              </CCol>
            </CRow>
          </CCardHeader>

          <CForm onSubmit={manejar_submit} noValidate>
            <CCardBody className="menores_card_body">
              {error_catalogos ? (
                <CContainer fluid className="menores_catalogos_estado p-0">
                  <p className="menores_tabla_estado_texto m-0">{error_catalogos}</p>
                  <CButton
                    type="button"
                    size="sm"
                    className="menores_btn_secundario"
                    onClick={on_reintentar_catalogos}
                  >
                    <CIcon icon={cilReload} size="sm" />
                    Reintentar
                  </CButton>
                </CContainer>
              ) : (
                <CRow className="g-3">
                  <CCol xs={12}>
                    <CCardSubtitle as="h4" className="menores_form_seccion_titulo">
                      Datos personales
                    </CCardSubtitle>
                  </CCol>

                  <CCol sm={6}>
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_primer_nombre">
                      Primer nombre *
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        id="reg_menor_primer_nombre"
                        name="primer_nombre"
                        maxLength={100}
                        placeholder="Ej: Juan"
                        value={datos_registro.primer_nombre}
                        onChange={manejar_cambio}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol sm={6}>
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_primer_apellido">
                      Primer apellido *
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilUser} />
                      </CInputGroupText>
                      <CFormInput
                        id="reg_menor_primer_apellido"
                        name="primer_apellido"
                        maxLength={100}
                        placeholder="Ej: Pérez"
                        value={datos_registro.primer_apellido}
                        onChange={manejar_cambio}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol sm={6}>
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_cedula">
                      Cédula (opcional, solo números)
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilCreditCard} />
                      </CInputGroupText>
                      <CFormInput
                        id="reg_menor_cedula"
                        name="cedula"
                        inputMode="numeric"
                        maxLength={20}
                        placeholder="Ej: 35000001"
                        value={datos_registro.cedula}
                        onChange={manejar_cambio}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol sm={6}>
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_fecha_nacimiento">
                      Fecha de nacimiento *
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilCalendar} />
                      </CInputGroupText>
                      <CFormInput
                        id="reg_menor_fecha_nacimiento"
                        type="date"
                        name="fecha_nacimiento"
                        max={fecha_max}
                        value={datos_registro.fecha_nacimiento}
                        onChange={manejar_cambio}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol sm={6}>
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_sexo">
                      Sexo *
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilWc} />
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_menor_sexo"
                        name="sexo"
                        value={datos_registro.sexo}
                        onChange={manejar_cambio}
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
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_grado">
                      Grado escolar *
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilEducation} />
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_menor_grado"
                        name="grado_escolar"
                        value={datos_registro.grado_escolar}
                        onChange={manejar_cambio}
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

                  <CCol xs={12} className="mt-4">
                    <CCardSubtitle as="h4" className="menores_form_seccion_titulo">
                      Representante e institución
                    </CCardSubtitle>
                  </CCol>

                  {es_admin && (
                    <CCol sm={6}>
                      <CFormLabel className="menores_form_label" htmlFor="reg_menor_representante">
                        Representante *
                      </CFormLabel>
                      <CInputGroup className="menores_input_group">
                        <CInputGroupText>
                          {cargando_catalogos ? (
                            <CSpinner size="sm" />
                          ) : (
                            <CIcon icon={cilPeople} />
                          )}
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_menor_representante"
                          name="representante_id"
                          value={datos_registro.representante_id}
                          onChange={manejar_cambio}
                          disabled={cargando_accion || cargando_catalogos}
                        >
                          <option value="">— Seleccionar representante —</option>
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
                    <CFormLabel className="menores_form_label" htmlFor="reg_menor_institucion">
                      Institución educativa (opcional)
                    </CFormLabel>
                    <CInputGroup className="menores_input_group">
                      <CInputGroupText>
                        {cargando_catalogos ? (
                          <CSpinner size="sm" />
                        ) : (
                          <CIcon icon={cilInstitution} />
                        )}
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_menor_institucion"
                        name="institucion_id"
                        value={datos_registro.institucion_id}
                        onChange={manejar_cambio}
                        disabled={cargando_accion || cargando_catalogos}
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

                  {es_admin && (
                    <CCol xs={12}>
                      <span className="menores_filtros_grupo_label">Estado inicial</span>
                      <CRow className="g-2 mt-1">
                        <CCol xs="auto">
                          <CButton
                            type="button"
                            size="sm"
                            className={`menores_chip_btn menores_chip_btn--estado_activo ${
                              datos_registro.estado === 'activo' ? 'menores_chip_btn--activo' : ''
                            }`}
                            onClick={() => seleccionar_estado('activo')}
                            disabled={cargando_accion}
                            aria-pressed={datos_registro.estado === 'activo'}
                          >
                            Activo
                          </CButton>
                        </CCol>
                        <CCol xs="auto">
                          <CButton
                            type="button"
                            size="sm"
                            className={`menores_chip_btn menores_chip_btn--estado_inactivo ${
                              datos_registro.estado === 'inactivo' ? 'menores_chip_btn--activo' : ''
                            }`}
                            onClick={() => seleccionar_estado('inactivo')}
                            disabled={cargando_accion}
                            aria-pressed={datos_registro.estado === 'inactivo'}
                          >
                            Inactivo
                          </CButton>
                        </CCol>
                      </CRow>
                    </CCol>
                  )}

                  <CCol xs={12}>
                    <CAlert color="info" className="menores_form_nota">
                      La cédula es opcional si el niño o niña aún no posee documento de identidad.
                      El participante debe ser menor de 18 años.
                    </CAlert>
                  </CCol>
                </CRow>
              )}
            </CCardBody>

            <CCardFooter className="menores_card_footer pt-3">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={5} className="d-flex gap-2">
                  <CButton
                    type="button"
                    className="menores_btn_secundario"
                    onClick={() => limpiar_formulario()}
                    disabled={cargando_accion}
                  >
                    Limpiar
                  </CButton>
                </CCol>

                <CCol xs={12} sm={7} className="d-flex justify-content-sm-end gap-2">
                  <CButton
                    type="submit"
                    className="menores_btn_primario"
                    disabled={cargando_accion || cargando_catalogos}
                  >
                    {cargando_accion ? (
                      <>
                        <CSpinner size="sm" />
                        Registrando...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilPlus} size="sm" />
                        Registrar menor
                      </>
                    )}
                  </CButton>
                </CCol>
              </CRow>
            </CCardFooter>
          </CForm>
        </CCard>
      </CCol>
    </CRow>
  )
}

Menores_registro.propTypes = {
  es_admin: PropTypes.bool.isRequired,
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
  error_catalogos: PropTypes.string,
  on_reintentar_catalogos: PropTypes.func.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_registrar: PropTypes.func.isRequired,
  on_volver_menores: PropTypes.func.isRequired,
}

export default Menores_registro
