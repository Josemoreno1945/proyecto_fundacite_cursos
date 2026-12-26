import { useState } from 'react'
import PropTypes from 'prop-types'
import {
  CAlert,
  CBadge,
  CButton,
  CCard,
  CCardBody,
  CCol,
  CContainer,
  CForm,
  CFormLabel,
  CFormSelect,
  CInputGroup,
  CInputGroupText,
  CListGroup,
  CListGroupItem,
  CModal,
  CModalBody,
  CModalFooter,
  CModalHeader,
  CModalTitle,
  CRow,
  CSpinner,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilLockLocked, cilLockUnlocked, cilPlus, cilX } from '@coreui/icons'
import {
  formatear_permiso,
  formatear_rol,
  obtener_clase_badge_rol,
} from './roles_permisos_constantes.js'

const Roles_asignar_permisos_modal = ({
  visible,
  rol_objetivo,
  cargando,
  cargando_accion,
  puede_modificar,
  permisos_asignados,
  catalogo_permisos,
  on_asignar,
  on_quitar,
  on_cerrar,
}) => {
  const [permiso_seleccionado, set_permiso_seleccionado] = useState('')

  const ids_asignados = new Set(permisos_asignados.map((p) => p.id))
  const permisos_disponibles = catalogo_permisos.filter((p) => !ids_asignados.has(p.id))
  const nombre_rol = formatear_rol(rol_objetivo?.nombre)

  const manejar_asignar = async (e) => {
    e.preventDefault()
    if (!puede_modificar || cargando_accion) return
    const asignado = await on_asignar(permiso_seleccionado)
    if (asignado) {
      set_permiso_seleccionado('')
    }
  }

  return (
    <CModal
      visible={visible}
      onClose={() => {
        set_permiso_seleccionado('')
        on_cerrar()
      }}
      backdrop="static"
      keyboard={false}
      alignment="center"
      size="lg"
      className="roles_modal"
    >
      <CModalHeader>
        <CModalTitle>
          <CIcon icon={cilLockUnlocked} />
          Permisos del rol: {nombre_rol}
        </CModalTitle>
      </CModalHeader>

      <CModalBody>
        {cargando ? (
          <CRow className="py-4">
            <CCol
              xs={12}
              className="d-flex flex-column align-items-center justify-content-center gap-2"
            >
              <CSpinner color="primary" />
              <span className="roles_tabla_estado_texto">Cargando permisos del rol...</span>
            </CCol>
          </CRow>
        ) : (
          <>
            <CCard className="roles_resumen_card border-0 mb-3">
              <CCardBody className="roles_resumen_body">
                <CRow className="align-items-center g-2">
                  <CCol md={7}>
                    <p className="roles_resumen_nombre">{nombre_rol}</p>
                    <p className="roles_resumen_meta">
                      {rol_objetivo?.descripcion || 'Gestión de permisos asociados al rol'}
                    </p>
                  </CCol>
                  <CCol md={5} className="d-flex flex-wrap gap-2 justify-content-md-end">
                    <CBadge
                      className={`roles_badge_rol ${obtener_clase_badge_rol(rol_objetivo?.nombre)}`}
                    >
                      {nombre_rol}
                    </CBadge>
                    <CBadge className="roles_contador_badge">
                      {permisos_asignados.length}{' '}
                      {permisos_asignados.length === 1 ? 'permiso' : 'permisos'}
                    </CBadge>
                  </CCol>
                </CRow>
              </CCardBody>
            </CCard>

            {puede_modificar ? (
              <CForm onSubmit={manejar_asignar} className="mb-4" noValidate>
                <CFormLabel className="roles_form_label" htmlFor="select_asignar_permiso">
                  Asignar nuevo permiso
                </CFormLabel>
                <CRow className="g-2 align-items-center">
                  <CCol xs={12} sm={8}>
                    <CInputGroup className="roles_input_group">
                      <CInputGroupText>
                        <CIcon icon={cilLockLocked} />
                      </CInputGroupText>
                      <CFormSelect
                        id="select_asignar_permiso"
                        value={permiso_seleccionado}
                        onChange={(e) => set_permiso_seleccionado(e.target.value)}
                        disabled={cargando_accion || permisos_disponibles.length === 0}
                      >
                        <option value="">
                          {permisos_disponibles.length === 0
                            ? 'Todos los permisos ya están asignados'
                            : '— Seleccionar permiso —'}
                        </option>
                        {permisos_disponibles.map((permiso) => (
                          <option key={permiso.id} value={permiso.id}>
                            {formatear_permiso(permiso.nombre)} ({permiso.nombre})
                          </option>
                        ))}
                      </CFormSelect>
                    </CInputGroup>
                  </CCol>
                  <CCol xs={12} sm={4}>
                    <CButton
                      type="submit"
                      className="roles_btn_primario w-100"
                      disabled={cargando_accion || permisos_disponibles.length === 0}
                    >
                      {cargando_accion ? (
                        <>
                          <CSpinner size="sm" />
                          Guardando...
                        </>
                      ) : (
                        <>
                          <CIcon icon={cilPlus} size="sm" />
                          Asignar
                        </>
                      )}
                    </CButton>
                  </CCol>
                </CRow>
              </CForm>
            ) : (
              <CAlert color="info" className="roles_form_nota mb-3">
                Solo el superadministrador puede modificar los permisos de este rol.
              </CAlert>
            )}

            <CContainer fluid className="p-0">
              <CFormLabel className="roles_form_label">
                Permisos asignados ({permisos_asignados.length})
              </CFormLabel>

              {permisos_asignados.length === 0 ? (
                <p className="roles_tabla_estado_texto m-0">
                  Este rol aún no tiene permisos asignados.
                </p>
              ) : (
                <CListGroup className="roles_permisos_lista">
                  {permisos_asignados.map((permiso) => (
                    <CListGroupItem key={permiso.id} className="roles_permiso_item">
                      <CContainer fluid className="roles_permiso_item_info p-0">
                        <p className="roles_permiso_item_nombre">
                          {formatear_permiso(permiso.nombre)}
                        </p>
                        <p className="roles_permiso_item_desc">
                          {permiso.descripcion || permiso.nombre}
                        </p>
                      </CContainer>

                      {puede_modificar && (
                        <CButton
                          type="button"
                          size="sm"
                          className="roles_permiso_quitar_btn"
                          onClick={() => on_quitar(permiso.id)}
                          disabled={cargando_accion}
                          title={`Quitar permiso ${permiso.nombre}`}
                        >
                          <CIcon icon={cilX} size="sm" />
                          Quitar
                        </CButton>
                      )}
                    </CListGroupItem>
                  ))}
                </CListGroup>
              )}
            </CContainer>
          </>
        )}
      </CModalBody>

      <CModalFooter>
        <CButton
          type="button"
          className="roles_btn_secundario"
          onClick={() => {
            set_permiso_seleccionado('')
            on_cerrar()
          }}
          disabled={cargando_accion}
        >
          Cerrar
        </CButton>
      </CModalFooter>
    </CModal>
  )
}

Roles_asignar_permisos_modal.propTypes = {
  visible: PropTypes.bool.isRequired,
  rol_objetivo: PropTypes.object,
  cargando: PropTypes.bool.isRequired,
  cargando_accion: PropTypes.bool.isRequired,
  puede_modificar: PropTypes.bool.isRequired,
  permisos_asignados: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
      descripcion: PropTypes.string,
    }),
  ).isRequired,
  catalogo_permisos: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      nombre: PropTypes.string.isRequired,
      descripcion: PropTypes.string,
    }),
  ).isRequired,
  on_asignar: PropTypes.func.isRequired,
  on_quitar: PropTypes.func.isRequired,
  on_cerrar: PropTypes.func.isRequired,
}

export default Roles_asignar_permisos_modal
