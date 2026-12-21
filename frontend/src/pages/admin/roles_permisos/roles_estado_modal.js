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
import { formatear_rol, obtener_clase_badge_rol } from './roles_permisos_constantes.js'

const Roles_estado_modal = ({
  visible,
  rol_objetivo,
  estado_destino,
  cargando_accion,
  on_confirmar,
  on_cerrar,
}) => {
  const es_desactivar = estado_destino === 'inactivo'
  const nombre_rol = formatear_rol(rol_objetivo?.nombre)

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      className={`roles_modal ${es_desactivar ? 'roles_modal--error' : 'roles_modal--exito'}`}
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon
            icon={es_desactivar ? cilXCircle : cilCheckCircle}
            className={es_desactivar ? 'roles_modal_icono_error' : 'roles_modal_icono_exito'}
          />
          {es_desactivar ? 'Desactivar rol' : 'Activar rol'}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        <p className="roles_modal_texto mb-3">
          {es_desactivar
            ? '¿Seguro que deseas desactivar este rol? Mientras permanezca inactivo no podrá asignarse a nuevos usuarios.'
            : '¿Seguro que deseas activar este rol? Volverá a estar disponible para asignación en el sistema.'}
        </p>

        {rol_objetivo && (
          <CCard className="roles_resumen_card border-0">
            <CCardBody className="roles_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={7}>
                  <p className="roles_resumen_nombre">{nombre_rol}</p>
                  <p className="roles_resumen_meta">
                    {rol_objetivo.descripcion || rol_objetivo.nombre}
                  </p>
                </CCol>
                <CCol xs={12} sm={5} className="d-flex justify-content-sm-end">
                  <CBadge
                    className={`roles_badge_rol ${obtener_clase_badge_rol(rol_objetivo.nombre)}`}
                  >
                    {nombre_rol}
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
          className="roles_btn_secundario"
          onClick={on_cerrar}
          disabled={cargando_accion}
        >
          Cancelar
        </CButton>
        <CButton
          type="button"
          className={es_desactivar ? 'roles_btn_peligro' : 'roles_btn_exito'}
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

Roles_estado_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  rol_objetivo: PropTypes.object,
  estado_destino: PropTypes.oneOf(['activo', 'inactivo', '']).isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_confirmar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Roles_estado_modal
