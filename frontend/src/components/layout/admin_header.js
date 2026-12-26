import PropTypes from 'prop-types'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  CBadge,
  CButton,
  CContainer,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CHeader,
  CHeaderNav,
  CHeaderText,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import { cilAccountLogout, cilBell, cilHome, cilMenu, cilMoon, cilSun, cilUser } from '@coreui/icons'
import { buscar_item_por_ruta } from './admin_nav.js'

const POPPER_CONFINADO = {
  modifiers: [{ name: 'preventOverflow', options: { padding: 12 } }],
}

const leer_usuario_sesion = () => {
  try {
    const raw = localStorage.getItem('usuario')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}

const formatear_rol = (rol) => {
  if (!rol || typeof rol !== 'string') return 'Administrador'
  return rol
    .split('_')
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
}

const Admin_header = ({
  sidebar_colapsado,
  drawer_abierto,
  tema,
  on_alternar_sidebar,
  on_alternar_drawer,
  on_alternar_tema,
}) => {
  const navigate = useNavigate()
  const location = useLocation()

  const modulo_actual = buscar_item_por_ruta(location.pathname, leer_usuario_sesion()?.rol)
  const usuario_sesion = leer_usuario_sesion()

  let nombre_mostrar = 'Usuario Fundacite'
  if (usuario_sesion) {
    const nombre_completo = [usuario_sesion.primer_nombre, usuario_sesion.primer_apellido]
      .filter(Boolean)
      .join(' ')
      .trim()
    if (nombre_completo) {
      nombre_mostrar = nombre_completo
    } else if (usuario_sesion.cedula) {
      nombre_mostrar = `C.I. ${usuario_sesion.cedula}`
    }
  }

  const rol_mostrar = formatear_rol(usuario_sesion?.rol)

  const cerrar_sesion = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    navigate('/login', { replace: true })
  }

  return (
    <CHeader position="sticky" className="admin_header border-0">
      <CContainer fluid className="admin_header_inner p-0">
        <CHeaderNav className="admin_header_izq">
          <CButton
            type="button"
            className="admin_icon_btn d-none d-lg-inline-flex"
            onClick={on_alternar_sidebar}
            aria-label={sidebar_colapsado ? 'Expandir barra lateral' : 'Contraer barra lateral'}
            title={sidebar_colapsado ? 'Expandir barra lateral' : 'Contraer barra lateral'}
          >
            <CIcon icon={cilMenu} size="lg" />
          </CButton>

          <CButton
            type="button"
            className="admin_icon_btn d-lg-none"
            onClick={on_alternar_drawer}
            aria-label="Abrir menú lateral"
            aria-expanded={drawer_abierto}
          >
            <CIcon icon={cilMenu} size="lg" />
          </CButton>

          <CHeaderText className="admin_header_titulo_wrap">
            <h1 className="admin_header_titulo">{modulo_actual.name}</h1>
          </CHeaderText>
        </CHeaderNav>

        <CHeaderNav className="admin_header_der">
          <CButton
            type="button"
            className="admin_icon_btn admin_tema_btn"
            onClick={on_alternar_tema}
            aria-label={tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            title={tema === 'dark' ? 'Modo claro' : 'Modo oscuro'}
          >
            <CIcon icon={tema === 'dark' ? cilSun : cilMoon} size="lg" />
          </CButton>

          <CDropdown alignment="end" popperConfig={POPPER_CONFINADO} className="admin_dropdown">
            <CDropdownToggle
              caret={false}
              className="admin_icon_btn admin_notif_btn"
              aria-label="Notificaciones"
              title="Notificaciones"
            >
              <CIcon icon={cilBell} size="lg" />
              <span className="admin_notif_punto" aria-hidden="true" />
            </CDropdownToggle>

            <CDropdownMenu className="admin_dropdown_menu admin_notif_menu">
              <CDropdownHeader className="admin_dropdown_header">
                <span>Notificaciones</span>
                <CBadge className="admin_badge_verde">Al día</CBadge>
              </CDropdownHeader>
              <CContainer fluid className="admin_notif_vacio">
                <span className="admin_notif_vacio_icono" aria-hidden="true">
                  <CIcon icon={cilBell} size="lg" />
                </span>
                <p className="admin_notif_vacio_titulo">Sin notificaciones nuevas</p>
                <p className="admin_notif_vacio_texto">
                  Aquí aparecerán los avisos de inscripciones, cursos y certificados.
                </p>
              </CContainer>
            </CDropdownMenu>
          </CDropdown>

          <CDropdown alignment="end" popperConfig={POPPER_CONFINADO} className="admin_dropdown">
            <CDropdownToggle
              caret={false}
              className="admin_perfil_toggle"
              aria-label="Menú de perfil de usuario"
            >
              <span className="admin_avatar_icono" aria-hidden="true">
                <CIcon icon={cilUser} size="lg" />
                <span className="admin_avatar_estado" />
              </span>
              <span className="admin_perfil_info d-none d-sm-flex">
                <span className="admin_perfil_nombre">{nombre_mostrar}</span>
                <span className="admin_perfil_rol">{rol_mostrar}</span>
              </span>
            </CDropdownToggle>

            <CDropdownMenu className="admin_dropdown_menu admin_perfil_menu">
              <CContainer fluid className="admin_perfil_resumen p-0">
                <span className="admin_avatar_icono admin_avatar_icono--sm" aria-hidden="true">
                  <CIcon icon={cilUser} />
                </span>
                <CContainer fluid className="admin_perfil_resumen_datos p-0">
                  <span className="admin_perfil_resumen_nombre">{nombre_mostrar}</span>
                  <CBadge className="admin_badge_verde">{rol_mostrar}</CBadge>
                </CContainer>
              </CContainer>

              <CDropdownDivider className="admin_dropdown_divider" />

              <CDropdownItem
                as="button"
                type="button"
                className="admin_dropdown_item"
                onClick={() => navigate('/inicio')}
              >
                <CIcon icon={cilHome} size="sm" className="admin_dropdown_icono" />
                <span>Ir al portal público</span>
              </CDropdownItem>

              <CDropdownDivider className="admin_dropdown_divider" />

              <CDropdownItem
                as="button"
                type="button"
                className="admin_dropdown_item admin_dropdown_item--peligro"
                onClick={cerrar_sesion}
              >
                <CIcon icon={cilAccountLogout} size="sm" className="admin_dropdown_icono" />
                <span>Cerrar sesión</span>
              </CDropdownItem>
            </CDropdownMenu>
          </CDropdown>
        </CHeaderNav>
      </CContainer>
    </CHeader>
  )
}

Admin_header.propTypes = {
  sidebar_colapsado: PropTypes.bool.isRequired,
  drawer_abierto: PropTypes.bool.isRequired,
  tema: PropTypes.string.isRequired,
  on_alternar_sidebar: PropTypes.func.isRequired,
  on_alternar_drawer: PropTypes.func.isRequired,
  on_alternar_tema: PropTypes.func.isRequired,
}

export default Admin_header
