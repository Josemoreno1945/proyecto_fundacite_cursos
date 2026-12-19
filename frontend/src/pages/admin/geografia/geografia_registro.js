import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CButton,
  CCard,
  CCardBody,
  CCardFooter,
  CCardHeader,
  CCol,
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
import { cilArrowLeft, cilCompass, cilLocationPin, cilMap, cilPlus } from '@coreui/icons'
import api from '../../../services/api.js'
import { obtener_mensaje_error } from '../../../utils/errores.js'

const ESTADO_INICIAL = {
  nombre: '',
  estado_id: '',
  municipio_id: '',
}

const Geografia_registro = ({
  seccion_activa,
  estados,
  cargando_accion,
  on_notificacion,
  on_registrar,
  on_volver,
}) => {
  const [datos_registro, set_datos_registro] = useState(ESTADO_INICIAL)
  const [municipios_por_estado, set_municipios_por_estado] = useState([])
  const [cargando_municipios, set_cargando_municipios] = useState(false)

  let titulo = 'Registrar nuevo estado'
  let subtitulo = 'Ingresa el nombre de la nueva entidad federal.'
  let texto_boton = 'Registrar estado'
  let placeholder_nombre = 'Ej: Táchira'
  let icono_nombre = cilMap

  if (seccion_activa === 'municipios') {
    titulo = 'Registrar nuevo municipio'
    subtitulo = 'Selecciona el estado al que pertenece e indica el nombre del municipio.'
    texto_boton = 'Registrar municipio'
    placeholder_nombre = 'Ej: San Cristóbal'
    icono_nombre = cilCompass
  } else if (seccion_activa === 'parroquias') {
    titulo = 'Registrar nueva parroquia'
    subtitulo = 'Selecciona el estado y el municipio e indica el nombre de la parroquia.'
    texto_boton = 'Registrar parroquia'
    placeholder_nombre = 'Ej: La Concordia'
    icono_nombre = cilLocationPin
  }

  const manejar_cambio = (e) => {
    const { name, value } = e.target
    set_datos_registro((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const manejar_cambio_estado_parroquia = async (e) => {
    const estado_id = e.target.value
    set_datos_registro((prev) => ({
      ...prev,
      estado_id,
      municipio_id: '',
    }))
    set_municipios_por_estado([])

    if (!estado_id) return

    set_cargando_municipios(true)
    try {
      const result = await api.get(`/municipio_por_estado/${estado_id}`)
      set_municipios_por_estado(result.data)
    } catch (err) {
      on_notificacion({ tipo: 'error', mensaje: obtener_mensaje_error(err) })
    } finally {
      set_cargando_municipios(false)
    }
  }

  const limpiar_formulario = (limpiar_alerta = true) => {
    if (limpiar_alerta) on_notificacion(null)
    set_datos_registro(ESTADO_INICIAL)
    set_municipios_por_estado([])
  }

  const manejar_submit = async (e) => {
    e.preventDefault()
    if (cargando_accion) return
    const registrado = await on_registrar(seccion_activa, datos_registro)
    if (registrado) {
      limpiar_formulario(false)
    }
  }

  return (
    <CRow className="justify-content-center g-0">
      <CCol xs={12} lg={8} xl={7}>
        <CCard className="geografia_card border-0">
          <CCardHeader className="geografia_card_header">
            <CRow className="align-items-center g-2">
              <CCol xs={12} sm={8}>
                <h3 className="geografia_card_titulo">{titulo}</h3>
                <p className="geografia_card_subtitulo">{subtitulo}</p>
              </CCol>
              <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                <CButton
                  type="button"
                  className="geografia_btn_secundario"
                  onClick={on_volver}
                  disabled={cargando_accion}
                >
                  <CIcon icon={cilArrowLeft} size="sm" />
                  Volver
                </CButton>
              </CCol>
            </CRow>
          </CCardHeader>

          <CForm onSubmit={manejar_submit} noValidate>
            <CCardBody className="geografia_card_body">
              <CRow className="g-3">
                {seccion_activa === 'municipios' && (
                  <CCol xs={12}>
                    <CFormLabel className="geografia_form_label" htmlFor="reg_geo_estado_id">
                      Estado *
                    </CFormLabel>
                    <CInputGroup className="geografia_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilMap} />
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_geo_estado_id"
                        name="estado_id"
                        value={datos_registro.estado_id}
                        onChange={manejar_cambio}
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

                {seccion_activa === 'parroquias' && (
                  <>
                    <CCol md={6}>
                      <CFormLabel
                        className="geografia_form_label"
                        htmlFor="reg_geo_parr_estado_id"
                      >
                        Estado *
                      </CFormLabel>
                      <CInputGroup className="geografia_input_group">
                        <CInputGroupText>
                          <CIcon icon={cilMap} />
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_geo_parr_estado_id"
                          name="estado_id"
                          value={datos_registro.estado_id}
                          onChange={manejar_cambio_estado_parroquia}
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
                      <CFormLabel className="geografia_form_label" htmlFor="reg_geo_municipio_id">
                        Municipio *
                      </CFormLabel>
                      <CInputGroup className="geografia_input_group">
                        <CInputGroupText>
                          {cargando_municipios ? (
                            <CSpinner size="sm" />
                          ) : (
                            <CIcon icon={cilCompass} />
                          )}
                        </CInputGroupText>
                        <CFormSelect
                          id="reg_geo_municipio_id"
                          name="municipio_id"
                          value={datos_registro.municipio_id}
                          onChange={manejar_cambio}
                          disabled={
                            cargando_accion || cargando_municipios || !datos_registro.estado_id
                          }
                        >
                          <option value="">
                            {!datos_registro.estado_id
                              ? 'Selecciona un estado primero'
                              : municipios_por_estado.length === 0 && !cargando_municipios
                                ? 'Sin municipios registrados'
                                : '— Seleccionar municipio —'}
                          </option>
                          {municipios_por_estado.map((municipio) => (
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
                  <CFormLabel className="geografia_form_label" htmlFor="reg_geo_nombre">
                    Nombre *
                  </CFormLabel>
                  <CInputGroup className="geografia_input_group">
                    <CInputGroupText>
                      <CIcon icon={icono_nombre} />
                    </CInputGroupText>
                    <CFormInput
                      id="reg_geo_nombre"
                      name="nombre"
                      maxLength={100}
                      placeholder={placeholder_nombre}
                      value={datos_registro.nombre}
                      onChange={manejar_cambio}
                      disabled={cargando_accion}
                    />
                  </CInputGroup>
                </CCol>

                <CCol xs={12}>
                  <CAlert color="info" className="geografia_form_nota">
                    {seccion_activa === 'estados' &&
                      'El nombre del estado debe ser único en el sistema.'}
                    {seccion_activa === 'municipios' &&
                      'El nombre del municipio debe ser único dentro del estado seleccionado.'}
                    {seccion_activa === 'parroquias' &&
                      'El nombre de la parroquia debe ser único dentro del municipio seleccionado.'}
                  </CAlert>
                </CCol>
              </CRow>
            </CCardBody>

            <CCardFooter className="geografia_card_footer pt-3">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={5} className="d-flex gap-2">
                  <CButton
                    type="button"
                    className="geografia_btn_secundario"
                    onClick={() => limpiar_formulario()}
                    disabled={cargando_accion}
                  >
                    Limpiar
                  </CButton>
                </CCol>

                <CCol xs={12} sm={7} className="d-flex justify-content-sm-end gap-2">
                  <CButton
                    type="submit"
                    className="geografia_btn_primario"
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
                        {texto_boton}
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

Geografia_registro.propTypes = {
  seccion_activa: PropTypes.oneOf(['estados', 'municipios', 'parroquias']).isRequired,
  estados: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_registrar: PropTypes.func.isRequired,
  on_volver: PropTypes.func.isRequired,
}

export default Geografia_registro
