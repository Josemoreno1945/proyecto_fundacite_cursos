import { useState } from 'react'
import PropTypes from 'prop-types'
import {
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
  CFormTextarea,
  CInputGroup,
  CInputGroupText,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilArrowLeft,
  cilBuilding,
  cilCompass,
  cilLocationPin,
  cilMap,
  cilPlus,
  cilReload,
  cilTag,
} from '@coreui/icons'
import api from '../../../services/api.js'
import { notificacion_error } from '../../../utils/errores.js'
import {
  ESTADO_INICIAL_REGISTRO,
  TIPOS_INSTITUCION,
} from './instituciones_constantes.js'

const Instituciones_registro = ({
  estados,
  cargando_estados,
  error_estados,
  on_reintentar_estados,
  cargando_accion,
  on_notificacion,
  on_registrar,
  on_volver_instituciones,
}) => {
  const [datos_registro, set_datos_registro] = useState(ESTADO_INICIAL_REGISTRO)
  const [municipios, set_municipios] = useState([])
  const [parroquias, set_parroquias] = useState([])
  const [cargando_municipios, set_cargando_municipios] = useState(false)
  const [cargando_parroquias, set_cargando_parroquias] = useState(false)

  const manejar_cambio = (e) => {
    const { name, value } = e.target
    set_datos_registro((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  const manejar_cambio_estado_geo = async (e) => {
    const estado_id = e.target.value
    set_datos_registro((prev) => ({
      ...prev,
      estado_geografico_id: estado_id,
      municipio_id: '',
      parroquia_id: '',
    }))
    set_municipios([])
    set_parroquias([])

    if (!estado_id) return

    set_cargando_municipios(true)
    try {
      const result = await api.get(`/municipio_por_estado/${estado_id}`)
      set_municipios(result.data)
    } catch (err) {
      on_notificacion(notificacion_error(err))
    } finally {
      set_cargando_municipios(false)
    }
  }

  const manejar_cambio_municipio = async (e) => {
    const municipio_id = e.target.value
    set_datos_registro((prev) => ({
      ...prev,
      municipio_id,
      parroquia_id: '',
    }))
    set_parroquias([])

    if (!municipio_id) return

    set_cargando_parroquias(true)
    try {
      const result = await api.get(`/parroquias_por_municipio/${municipio_id}`)
      set_parroquias(result.data)
    } catch (err) {
      on_notificacion(notificacion_error(err))
    } finally {
      set_cargando_parroquias(false)
    }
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
    set_municipios([])
    set_parroquias([])
  }

  const manejar_submit = async (e) => {
    e.preventDefault()
    if (cargando_accion) return
    const registrada = await on_registrar(datos_registro)
    if (registrada) {
      limpiar_formulario(false)
    }
  }

  return (
    <CRow className="justify-content-center g-0">
      <CCol xs={12} lg={9} xl={8}>
        <CCard className="instituciones_card border-0">
          <CCardHeader className="instituciones_card_header">
            <CRow className="align-items-center g-2">
              <CCol xs={12} sm={8}>
                <h3 className="instituciones_card_titulo">Registrar nueva institución</h3>
                <p className="instituciones_card_subtitulo">
                  Completa los datos básicos y la ubicación geográfica de la institución.
                </p>
              </CCol>
              <CCol xs={12} sm={4} className="d-flex justify-content-sm-end">
                <CButton
                  type="button"
                  className="instituciones_btn_secundario"
                  onClick={on_volver_instituciones}
                  disabled={cargando_accion}
                >
                  <CIcon icon={cilArrowLeft} size="sm" />
                  Volver
                </CButton>
              </CCol>
            </CRow>
          </CCardHeader>

          <CForm onSubmit={manejar_submit} noValidate>
            <CCardBody className="instituciones_card_body">
              {error_estados ? (
                <CContainer fluid className="instituciones_catalogos_estado p-0">
                  <p className="instituciones_tabla_estado_texto m-0">{error_estados}</p>
                  <CButton
                    type="button"
                    size="sm"
                    className="instituciones_btn_secundario"
                    onClick={on_reintentar_estados}
                  >
                    <CIcon icon={cilReload} size="sm" />
                    Reintentar
                  </CButton>
                </CContainer>
              ) : (
                <CRow className="g-3">
                  <CCol xs={12}>
                    <CCardSubtitle as="h4" className="instituciones_form_seccion_titulo">
                      Información general
                    </CCardSubtitle>
                  </CCol>

                  <CCol md={8}>
                    <CFormLabel className="instituciones_form_label" htmlFor="reg_inst_nombre">
                      Nombre de la institución *
                    </CFormLabel>
                    <CInputGroup className="instituciones_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilBuilding} />
                      </CInputGroupText>
                      <CFormInput
                        id="reg_inst_nombre"
                        name="nombre"
                        maxLength={150}
                        placeholder="Ej: U.E. Colegio Bolívar"
                        value={datos_registro.nombre}
                        onChange={manejar_cambio}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol md={4}>
                    <CFormLabel className="instituciones_form_label" htmlFor="reg_inst_tipo">
                      Tipo *
                    </CFormLabel>
                    <CInputGroup className="instituciones_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilTag} />
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_inst_tipo"
                        name="tipo"
                        value={datos_registro.tipo}
                        onChange={manejar_cambio}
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

                  <CCol xs={12} className="mt-4">
                    <CCardSubtitle as="h4" className="instituciones_form_seccion_titulo">
                      Ubicación y estado
                    </CCardSubtitle>
                  </CCol>

                  <CCol md={4}>
                    <CFormLabel className="instituciones_form_label" htmlFor="reg_inst_estado_geo">
                      Estado *
                    </CFormLabel>
                    <CInputGroup className="instituciones_input_group">
                      <CInputGroupText>
                        {cargando_estados ? <CSpinner size="sm" /> : <CIcon icon={cilMap} />}
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_inst_estado_geo"
                        name="estado_geografico_id"
                        value={datos_registro.estado_geografico_id}
                        onChange={manejar_cambio_estado_geo}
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
                    <CFormLabel className="instituciones_form_label" htmlFor="reg_inst_municipio">
                      Municipio *
                    </CFormLabel>
                    <CInputGroup className="instituciones_input_group">
                      <CInputGroupText>
                        {cargando_municipios ? <CSpinner size="sm" /> : <CIcon icon={cilCompass} />}
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_inst_municipio"
                        name="municipio_id"
                        value={datos_registro.municipio_id}
                        onChange={manejar_cambio_municipio}
                        disabled={
                          cargando_accion ||
                          cargando_municipios ||
                          !datos_registro.estado_geografico_id
                        }
                      >
                        <option value="">
                          {!datos_registro.estado_geografico_id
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
                    <CFormLabel className="instituciones_form_label" htmlFor="reg_inst_parroquia">
                      Parroquia *
                    </CFormLabel>
                    <CInputGroup className="instituciones_input_group">
                      <CInputGroupText>
                        {cargando_parroquias ? (
                          <CSpinner size="sm" />
                        ) : (
                          <CIcon icon={cilLocationPin} />
                        )}
                      </CInputGroupText>
                      <CFormSelect
                        id="reg_inst_parroquia"
                        name="parroquia_id"
                        value={datos_registro.parroquia_id}
                        onChange={manejar_cambio}
                        disabled={
                          cargando_accion ||
                          cargando_parroquias ||
                          !datos_registro.municipio_id
                        }
                      >
                        <option value="">
                          {!datos_registro.municipio_id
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
                    <CFormLabel className="instituciones_form_label" htmlFor="reg_inst_direccion">
                      Dirección (opcional)
                    </CFormLabel>
                    <CInputGroup className="instituciones_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilLocationPin} />
                      </CInputGroupText>
                      <CFormTextarea
                        id="reg_inst_direccion"
                        name="direccion"
                        rows={2}
                        maxLength={500}
                        placeholder="Ej: Av. Principal, sector centro, edificio..."
                        value={datos_registro.direccion}
                        onChange={manejar_cambio}
                        disabled={cargando_accion}
                      />
                    </CInputGroup>
                  </CCol>

                  <CCol xs={12}>
                    <span className="instituciones_filtros_grupo_label">Estado inicial</span>
                    <CRow className="g-2 mt-1">
                      <CCol xs="auto">
                        <CButton
                          type="button"
                          size="sm"
                          className={`instituciones_chip_btn instituciones_chip_btn--estado_activo ${
                            datos_registro.estado === 'activo'
                              ? 'instituciones_chip_btn--activo'
                              : ''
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
                          className={`instituciones_chip_btn instituciones_chip_btn--estado_inactivo ${
                            datos_registro.estado === 'inactivo'
                              ? 'instituciones_chip_btn--activo'
                              : ''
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
                </CRow>
              )}
            </CCardBody>

            <CCardFooter className="instituciones_card_footer pt-3">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={5} className="d-flex gap-2">
                  <CButton
                    type="button"
                    className="instituciones_btn_secundario"
                    onClick={() => limpiar_formulario()}
                    disabled={cargando_accion}
                  >
                    Limpiar
                  </CButton>
                </CCol>

                <CCol xs={12} sm={7} className="d-flex justify-content-sm-end gap-2">
                  <CButton
                    type="submit"
                    className="instituciones_btn_primario"
                    disabled={cargando_accion || cargando_estados}
                  >
                    {cargando_accion ? (
                      <>
                        <CSpinner size="sm" />
                        Registrando...
                      </>
                    ) : (
                      <>
                        <CIcon icon={cilPlus} size="sm" />
                        Registrar institución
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

Instituciones_registro.propTypes = {
  estados: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
    }),
  ).isRequired,
  cargando_estados: PropTypes.bool.isRequired,
  error_estados: PropTypes.string,
  on_reintentar_estados: PropTypes.func.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_notificacion: PropTypes.func.isRequired,
  on_registrar: PropTypes.func.isRequired,
  on_volver_instituciones: PropTypes.func.isRequired,
}

export default Instituciones_registro
