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
  formatear_rol,
  obtener_clase_badge_rol,
  obtener_nombre_completo,
} from './usuarios_constantes.js'

const Usuarios_estado_modal = ({
  visible,
  usuario_objetivo,
  estado_destino,
  cargando_accion,
  on_confirmar,
  on_cerrar,
}) => {
  const es_desactivar = estado_destino === 'inactivo'
  const nombre_usuario = obtener_nombre_completo(usuario_objetivo) || 'este usuario'

  return (
    <CModal
      visible={visible}
      onClose={on_cerrar}
      backdrop="static"
      keyboard={false}
      alignment="center"
      className={`usuarios_modal ${es_desactivar ? 'usuarios_modal--error' : 'usuarios_modal--exito'}`}
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon
            icon={es_desactivar ? cilXCircle : cilCheckCircle}
            className={es_desactivar ? 'usuarios_modal_icono_error' : 'usuarios_modal_icono_exito'}
          />
          {es_desactivar ? 'Desactivar usuario' : 'Activar usuario'}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        <p className="usuarios_modal_texto mb-3">
          {es_desactivar
            ? '¿Seguro que deseas desactivar este usuario? Mientras permanezca inactivo no podrá iniciar sesión en la plataforma.'
            : '¿Seguro que deseas activar este usuario? Volverá a tener acceso a la plataforma según su rol.'}
        </p>

        {usuario_objetivo && (
          <CCard className="usuarios_resumen_card border-0">
            <CCardBody className="usuarios_resumen_body">
              <CRow className="align-items-center g-2">
                <CCol xs={12} sm={7}>
                  <p className="usuarios_resumen_nombre">{nombre_usuario}</p>
                  <p className="usuarios_resumen_meta">C.I. {usuario_objetivo.cedula}</p>
                </CCol>
                <CCol xs={12} sm={5} className="d-flex flex-wrap gap-2 justify-content-sm-end">
                  <CBadge className={`usuarios_badge_rol ${obtener_clase_badge_rol(usuario_objetivo.rol)}`}>
                    {formatear_rol(usuario_objetivo.rol)}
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
          className="usuarios_btn_secundario"
          onClick={on_cerrar}
          disabled={cargando_accion}
        >
          Cancelar
        </CButton>
        <CButton
          type="button"
          className={es_desactivar ? 'usuarios_btn_peligro' : 'usuarios_btn_exito'}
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

Usuarios_estado_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  usuario_objetivo: PropTypes.object,
  estado_destino: PropTypes.oneOf(['activo', 'inactivo', '']).isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  on_confirmar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Usuarios_estado_modal
