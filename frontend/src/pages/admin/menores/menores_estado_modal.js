import PropTypes from 'prop-types'
import {
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilCheckCircle, cilXCircle } from '@coreui/icons'
import { formatear_grado, obtener_nombre_completo } from './menores_constantes.js'

const Menores_estado_modal = ({
  visible,
  menor_objetivo,
  estado_destino,
  cargando_accion,
  on_confirmar,
  on_cerrar,
}) => {
  const es_desactivar = estado_destino === 'inactivo'
  const nombre_menor = obtener_nombre_completo(menor_objetivo) || 'este menor'

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      className={`menores_modal ${es_desactivar ? 'menores_modal--error' : 'menores_modal--exito'}`}
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon
            icon={es_desactivar ? cilXCircle : cilCheckCircle}
            className={es_desactivar ? 'menores_modal_icono_error' : 'menores_modal_icono_exito'}
          />
          {es_desactivar ? 'Desactivar menor' : 'Activar menor'}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        <p className="menores_modal_texto mb-3">
          {es_desactivar
            ? '¿Seguro que deseas desactivar este menor? Mientras permanezca inactivo no podrá inscribirse en nuevos cursos o talleres.'
            : '¿Seguro que deseas activar este menor? Volverá a estar habilitado para inscripciones en la plataforma.'}
        </p>

        {menor_objetivo && (
          <CCard className="menores_resumen_card border-0">
            <CCardBody className="menores_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={7}>
                  <p className="menores_resumen_nombre">{nombre_menor}</p>
                  <p className="menores_resumen_meta">
                    {menor_objetivo.cedula ? `C.I. ${menor_objetivo.cedula}` : 'Sin cédula'} · Rep.:{' '}
                    {menor_objetivo.representante || '—'}
                  </p>
                </CCol>
                <CCol xs={12} sm={5} className="d-flex justify-content-sm-end">
                  <CBadge className="menores_badge_grado">
                    {formatear_grado(menor_objetivo.grado_escolar)}
                  </CBadge>
                </CCol>
              </CRow>
            </CCardBody>
          </CCard>
        )}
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
          type="button"
          className={es_desactivar ? 'menores_btn_peligro' : 'menores_btn_exito'}
          onClick={on_confirmar}
          disabled={cargando_accion}
        >
          {cargando_accion ? (
            <>
              <CSpinner size="sm" />
              {es_desactivar ? 'Desactivando...' : 'Activando...'}
            </>
          ) : es_desactivar ? (
            'Desactivar'
          ) : (
            'Activar'
          )}
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Menores_estado_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  menor_objetivo: PropTypes.object,
  estado_destino: PropTypes.oneOf(['activo', 'inactivo', '']).isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_confirmar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Menores_estado_modal
