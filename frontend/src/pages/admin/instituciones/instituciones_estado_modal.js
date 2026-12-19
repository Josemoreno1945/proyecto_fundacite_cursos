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
import {
  formatear_tipo_institucion,
  obtener_clase_badge_tipo,
} from './instituciones_constantes.js'

const Instituciones_estado_modal = ({
  visible,
  institucion_objetivo,
  estado_destino,
  cargando_accion,
  on_confirmar,
  on_cerrar,
}) => {
  const es_desactivar = estado_destino === 'inactivo'
  const nombre_institucion = institucion_objetivo?.nombre || 'esta institución'
  const ubicacion = [
    institucion_objetivo?.parroquia,
    institucion_objetivo?.municipio,
  ]
    .filter(Boolean)
    .join(', ')

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      className={`instituciones_modal ${
        es_desactivar ? 'instituciones_modal--error' : 'instituciones_modal--exito'
      }`}
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon
            icon={es_desactivar ? cilXCircle : cilCheckCircle}
            className={
              es_desactivar
                ? 'instituciones_modal_icono_error'
                : 'instituciones_modal_icono_exito'
            }
          />
          {es_desactivar ? 'Desactivar institución' : 'Activar institución'}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        <p className="instituciones_modal_texto mb-3">
          {es_desactivar
            ? '¿Seguro que deseas desactivar esta institución? Mientras permanezca inactiva no podrá asignarse a nuevos usuarios ni a nuevas clases.'
            : '¿Seguro que deseas activar esta institución? Volverá a estar disponible para asignaciones en la plataforma.'}
        </p>

        {institucion_objetivo && (
          <CCard className="instituciones_resumen_card border-0">
            <CCardBody className="instituciones_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={7}>
                  <p className="instituciones_resumen_nombre">{nombre_institucion}</p>
                  <p className="instituciones_resumen_meta">
                    {ubicacion || 'Ubicación no especificada'}
                  </p>
                </CCol>
                <CCol xs={12} sm={5} className="d-flex flex-wrap gap-2 justify-content-sm-end">
                  <CBadge
                    className={`instituciones_badge_tipo ${obtener_clase_badge_tipo(institucion_objetivo.tipo)}`}
                  >
                    {formatear_tipo_institucion(institucion_objetivo.tipo)}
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
          className="instituciones_btn_secundario"
          onClick={on_cerrar}
          disabled={cargando_accion}
        >
          Cancelar
        </CButton>
        <CButton
          type="button"
          className={es_desactivar ? 'instituciones_btn_peligro' : 'instituciones_btn_exito'}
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

Instituciones_estado_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  institucion_objetivo: PropTypes.object,
  estado_destino: PropTypes.oneOf(['activo', 'inactivo', '']).isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_confirmar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Instituciones_estado_modal
