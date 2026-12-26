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
  CForm,
  CFormInput,
  CFormLabel,
  CFormSelect,
  CFormText,
  CFormTextarea,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilBook,
  cilClock,
  cilDescription,
  cilGroup,
  cilLayers,
  cilPeople,
  cilPlus,
} from '@coreui/icons'
import {
  AREAS_CURSO_TALLER,
  AUDIENCIAS_CURSO_TALLER,
  ESTADO_INICIAL_REGISTRO,
} from './cursos_talleres_constantes.js'

const Cursos_talleres_registro = ({
  cargando_accion,
  on_notificacion,
  on_registrar,
  on_volver_cursos_talleres,
}) => {
  const [datos_registro, set_datos_registro] = useState(ESTADO_INICIAL_REGISTRO)

  const manejar_cambio = (e) => {
    const { name, value } = e.target
    set_datos_registro((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const seleccionar_audiencia = (dirigido_a) => {
    on_notificacion(null)
    set_datos_registro((prev) => ({
      ...prev,
      dirigido_a,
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
        <CCard className="cursos_talleres_card border-0">
          <CCardHeader className="cursos_talleres_card_header">
            <CRow className="align-items-center g-2">
              <CCol xs={12} sm={8}>
                <h3 className="cursos_talleres_card_titulo">Registrar nuevo curso/taller</h3>
                <p className="cursos_talleres_card_subtitulo">
                  Define la información base del curso/taller. Luego podrás configurar sus clases y
                  horarios desde la vista de detalle.
                </p>
              </CCol>
              <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                <CButton
                  type="button"
                  className="cursos_talleres_btn_secundario"
                  onClick={on_volver_cursos_talleres}
                  disabled={cargando_accion}
                >
                  <CIcon icon={cilArrowLeft} size="sm" />
                  Volver
                </CButton>
              </CCol>
            </CRow>
          </CCardHeader>

          <CForm onSubmit={manejar_submit} noValidate>
            <CCardBody className="cursos_talleres_card_body">
              <CRow className="g-3">
                <CCol xs={12}>
                  <CCardSubtitle as="h4" className="cursos_talleres_form_seccion_titulo">
                    Información general
                  </CCardSubtitle>
                </CCol>

                <CCol md={7}>
                  <CFormLabel className="cursos_talleres_form_label" htmlFor="reg_ct_nombre">
                    Nombre del curso/taller *
                  </CFormLabel>
                  <CInputGroup className="cursos_talleres_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilBook} />
                    </CInputGroupText>
                    <CFormInput
                      id="reg_ct_nombre"
                      name="nombre"
                      maxLength={150}
                      placeholder="Ej: Introducción a la Robótica Educativa"
                      value={datos_registro.nombre}
                      onChange={manejar_cambio}
                      disabled={cargando_accion}
                    />
                  </CInputGroup>
                </CCol>

                <CCol md={5}>
                  <CFormLabel className="cursos_talleres_form_label" htmlFor="reg_ct_area">
                    Área temática *
                  </CFormLabel>
                  <CInputGroup className="cursos_talleres_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilLayers} />
                    </CInputGroupText>
                    <CFormSelect
                      id="reg_ct_area"
                      name="area"
                      value={datos_registro.area}
                      onChange={manejar_cambio}
                      disabled={cargando_accion}
                    >
                      <option value="">— Seleccionar área —</option>
                      {AREAS_CURSO_TALLER.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.label}
                        </option>
                      ))}
                    </CFormSelect>
                  </CInputGroup>
                </CCol>

                <CCol xs={12}>
                  <span className="cursos_talleres_form_label">
                    <CIcon icon={cilGroup} size="sm" className="me-1" />
                    Dirigido a *
                  </span>
                  <CRow className="g-2">
                    {AUDIENCIAS_CURSO_TALLER.map((audiencia) => {
                      const seleccionado = datos_registro.dirigido_a === audiencia.value
                      return (
                        <CCol xs="auto" key={audiencia.value}>
                          <CButton
                            type="button"
                            size="sm"
                            className={`cursos_talleres_chip_btn ${
                              seleccionado ? 'cursos_talleres_chip_btn--activo' : ''
                            }`}
                            onClick={() => seleccionar_audiencia(audiencia.value)}
                            disabled={cargando_accion}
                            aria-pressed={seleccionado}
                          >
                            {audiencia.label}
                          </CButton>
                        </CCol>
                      )
                    })}
                  </CRow>
                </CCol>

                <CCol xs={12}>
                  <CFormLabel className="cursos_talleres_form_label" htmlFor="reg_ct_descripcion">
                    Descripción (opcional)
                  </CFormLabel>
                  <CInputGroup className="cursos_talleres_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilDescription} />
                    </CInputGroupText>
                    <CFormTextarea
                      id="reg_ct_descripcion"
                      name="descripcion"
                      rows={3}
                      maxLength={1000}
                      placeholder="Describe los objetivos, contenido general y requisitos del curso/taller..."
                      value={datos_registro.descripcion}
                      onChange={manejar_cambio}
                      disabled={cargando_accion}
                    />
                  </CInputGroup>
                </CCol>

                <CCol xs={12} className="mt-4">
                  <CCardSubtitle as="h4" className="cursos_talleres_form_seccion_titulo">
                    Capacidad y duración
                  </CCardSubtitle>
                </CCol>

                <CCol sm={6}>
                  <CFormLabel className="cursos_talleres_form_label" htmlFor="reg_ct_cupos_totales">
                    Cupos totales *
                  </CFormLabel>
                  <CInputGroup className="cursos_talleres_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilPeople} />
                    </CInputGroupText>
                    <CFormInput
                      id="reg_ct_cupos_totales"
                      type="number"
                      inputMode="numeric"
                      name="cupos_totales"
                      min={1}
                      max={10000}
                      placeholder="Ej: 25"
                      value={datos_registro.cupos_totales}
                      onChange={manejar_cambio}
                      disabled={cargando_accion}
                    />
                  </CInputGroup>
                  <CFormText className="cursos_talleres_form_ayuda">
                    Los cupos disponibles iniciarán iguales a los cupos totales.
                  </CFormText>
                </CCol>

                <CCol sm={6}>
                  <CFormLabel className="cursos_talleres_form_label" htmlFor="reg_ct_total_horas">
                    Total de horas (opcional)
                  </CFormLabel>
                  <CInputGroup className="cursos_talleres_input_group">
                    <CInputGroupText>
                      <CIcon icon={cilClock} />
                    </CInputGroupText>
                    <CFormInput
                      id="reg_ct_total_horas"
                      type="number"
                      inputMode="numeric"
                      name="total_horas"
                      min={0}
                      max={10000}
                      placeholder="Ej: 16"
                      value={datos_registro.total_horas}
                      onChange={manejar_cambio}
                      disabled={cargando_accion}
                    />
                  </CInputGroup>
                  <CFormText className="cursos_talleres_form_ayuda">
                    Si se omite, iniciará en 0 horas y podrás actualizarlo luego.
                  </CFormText>
                </CCol>

                <CCol xs={12}>
                  <CAlert color="info" className="cursos_talleres_form_nota">
                    El curso/taller se registrará en estado pendiente. Desde su vista de detalle
                    podrás agregar las clases y horarios para habilitar su aprobación o rechazo.
                  </CAlert>
                </CCol>
              </CRow>
            </CCardBody>

            <CCardFooter className="cursos_talleres_card_footer pt-3">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={5} className="d-flex gap-2">
                  <CButton
                    type="button"
                    className="cursos_talleres_btn_secundario"
                    onClick={() => limpiar_formulario()}
                    disabled={cargando_accion}
                  >
                    Limpiar
                  </CButton>
                </CCol>

                <CCol xs={12} sm={7} className="d-flex justify-content-sm-end gap-2">
                  <CButton
                    type="submit"
                    className="cursos_talleres_btn_primario"
                    disabled={cargando_accion}
                  >
                    {cargando_accion ? (
                      <>
                        <CSpinner size="sm" />
                        Registrando...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilPlus} size="sm" />
                        Registrar curso/taller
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

Cursos_talleres_registro.propTypes = {
  cargando_accion: PropTypes.bool.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_registrar: PropTypes.func.isRequired,
  on_volver_cursos_talleres: PropTypes.func.isRequired,
}

export default Cursos_talleres_registro
