import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCardHeader,
  CCol,
  CContainer,
  CRow,
  CSpinner,
  CTable,
  CTableBody,
  CTableDataCell,
  CTableHead,
  CTableHeaderCell,
  CTableRow,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilBook, cilReload, cilXCircle } from '@coreui/icons'
import { errores_frontend } from '../../../utils/errores.js'
import {
  ESTADOS_INSCRIPCION_CANCELABLES,
  ETIQUETA_INSCRITO_PROPIO,
  formatear_area,
  formatear_estado_inscripcion,
  formatear_fecha_corta,
  obtener_color_estado_inscripcion,
} from './cursos_talleres_constantes.js'

// Vista mínima "Mis cursos/talleres": inscripciones propias y de menores a cargo
const Cursos_talleres_mis_cursos = ({
  inscripciones,
  cargando,
  cargando_accion,
  on_recargar,
  on_cancelar,
}) => {
  const [inscripcion_cancelar_id, set_inscripcion_cancelar_id] = useState('')

  const confirmar_cancelacion = async (inscripcion_id) => {
    const ok = await on_cancelar(inscripcion_id)
    if (ok) set_inscripcion_cancelar_id('')
  }

  return (
    <CCard className="cursos_talleres_card border-0">
      <CCardHeader className="cursos_talleres_card_header">
        <CRow className="align-items-center g-2">
          <CCol xs={8}>
            <h3 className="cursos_talleres_card_titulo">Mis cursos/talleres</h3>
          </CCol>
          <CCol xs={4} className="d-flex justify-content-end gap-2">
            <CBadge className="cursos_talleres_contador_badge">Total: {inscripciones.length}</CBadge>
            <CButton
              type="button"
              className="cursos_talleres_filtro_icono_btn"
              onClick={on_recargar}
              disabled={cargando || cargando_accion}
              title="Recargar lista"
              aria-label="Recargar mis cursos/talleres"
            >
              <CIcon icon={cilReload} size="sm" />
            </CButton>
          </CCol>
        </CRow>
      </CCardHeader>

      <CCardBody className="cursos_talleres_card_body cursos_talleres_card_body--tabla">
        {cargando ? (
          <CContainer fluid className="cursos_talleres_estado_vacio p-0">
            <CSpinner color="primary" />
          </CContainer>
        ) : inscripciones.length === 0 ? (
          <CContainer fluid className="cursos_talleres_estado_vacio p-0">
            <span className="cursos_talleres_estado_vacio_icono" aria-hidden="true">
              <CIcon icon={cilBook} size="lg" />
            </span>
            <p className="cursos_talleres_estado_texto m-0">{errores_frontend.inscripciones_vacias}</p>
          </CContainer>
        ) : (
          <CTable responsive align="middle" hover className="cursos_talleres_tabla">
            <CTableHead>
              <CTableRow>
                <CTableHeaderCell scope="col">Curso/Taller</CTableHeaderCell>
                <CTableHeaderCell scope="col">Inscrito</CTableHeaderCell>
                <CTableHeaderCell scope="col">Área</CTableHeaderCell>
                <CTableHeaderCell scope="col">Estado</CTableHeaderCell>
                <CTableHeaderCell scope="col">Fecha</CTableHeaderCell>
                <CTableHeaderCell scope="col">Acción</CTableHeaderCell>
              </CTableRow>
            </CTableHead>
            <CTableBody>
              {inscripciones.map((inscripcion) => {
                const es_cancelable = ESTADOS_INSCRIPCION_CANCELABLES.includes(inscripcion.estado)
                const esta_confirmando = inscripcion_cancelar_id === inscripcion.id

                return (
                  <CTableRow key={inscripcion.id}>
                    <CTableDataCell>{inscripcion.curso_taller}</CTableDataCell>
                    <CTableDataCell>
                      {inscripcion.inscrito_nombre || ETIQUETA_INSCRITO_PROPIO}
                    </CTableDataCell>
                    <CTableDataCell>{formatear_area(inscripcion.area)}</CTableDataCell>
                    <CTableDataCell>
                      <CBadge color={obtener_color_estado_inscripcion(inscripcion.estado)}>
                        {formatear_estado_inscripcion(inscripcion.estado)}
                      </CBadge>
                    </CTableDataCell>
                    <CTableDataCell>{formatear_fecha_corta(inscripcion.inscrito_en)}</CTableDataCell>
                    <CTableDataCell>
                      {es_cancelable &&
                        (esta_confirmando ? (
                          <CRow className="g-2">
                            <CCol xs="auto">
                              <CButton
                                type="button"
                                size="sm"
                                className="cursos_talleres_btn_peligro"
                                onClick={() => confirmar_cancelacion(inscripcion.id)}
                                disabled={cargando_accion}
                              >
                                Confirmar
                              </CButton>
                            </CCol>
                            <CCol xs="auto">
                              <CButton
                                type="button"
                                size="sm"
                                className="cursos_talleres_btn_secundario"
                                onClick={() => set_inscripcion_cancelar_id('')}
                                disabled={cargando_accion}
                              >
                                Volver
                              </CButton>
                            </CCol>
                          </CRow>
                        ) : (
                          <CButton
                            type="button"
                            size="sm"
                            className="cursos_talleres_btn_secundario"
                            onClick={() => set_inscripcion_cancelar_id(inscripcion.id)}
                            disabled={cargando_accion}
                          >
                            <CIcon icon={cilXCircle} size="sm" />
                            Cancelar inscripción
                          </CButton>
                        ))}
                    </CTableDataCell>
                  </CTableRow>
                )
              })}
            </CTableBody>
          </CTable>
        )}
      </CCardBody>
    </CCard>
  )
}

Cursos_talleres_mis_cursos.propTypes = {
  inscripciones: PropTypes.arrayOf(PropTypes.object).isRequired,
  cargando: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_recargar: PropTypes.func.isRequired,
  on_cancelar: PropTypes.func.isRequired,
}

export default Cursos_talleres_mis_cursos
