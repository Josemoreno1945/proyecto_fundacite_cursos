import { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'
import {
  CBadge,
  CButton,
  CDropdown,
  CDropdownDivider,
  CDropdownHeader,
  CDropdownItem,
  CDropdownMenu,
  CDropdownToggle,
  CFooter,
  CHeader,
  CImage,
} from '@coreui/react'
import CIcon from '@coreui/icons-react'
import {
  cilAccountLogout,
  cilBadge,
  cilBell,
  cilBook,
  cilCalendar,
  cilCheckCircle,
  cilChevronLeft,
  cilChevronRight,
  cilChild,
  cilClipboard,
  cilHistory,
  cilHome,
  cilInstitution,
  cilMenu,
  cilMoon,
  cilPeople,
  cilShieldAlt,
  cilSpeedometer,
  cilSun,
  cilUser,
  cilX,
} from '@coreui/icons'
import logo_fundacite from '../../assets/img/auth/fundacitelogo.jpg'
import '../css/admin_layout.css'

const CLAVE_TEMA_STORAGE = 'fundacite_admin_tema'

const SECCIONES_MENU = [
  {
    titulo: 'Principal',
    items: [
      { id: 'panel', etiqueta: 'Panel principal', icono: cilSpeedometer },
    ],
  },
  {
    titulo: 'Gestión Académica',
    items: [
      { id: 'cursos_talleres', etiqueta: 'Cursos y Talleres', icono: cilBook },
      { id: 'clases', etiqueta: 'Clases y Horarios', icono: cilCalendar },
      { id: 'inscripciones', etiqueta: 'Inscripciones', icono: cilClipboard, indicador: true },
      { id: 'asistencias', etiqueta: 'Asistencias', icono: cilCheckCircle },
      { id: 'certificados', etiqueta: 'Certificados', icono: cilBadge },
    ],
  },
  {
    titulo: 'Comunidad',
    items: [
      { id: 'usuarios', etiqueta: 'Usuarios', icono: cilPeople },
      { id: 'menores', etiqueta: 'Menores', icono: cilChild },
      { id: 'instituciones', etiqueta: 'Instituciones', icono: cilInstitution },
    ],
  },
  {
    titulo: 'Sistema',
    items: [
      { id: 'notificaciones', etiqueta: 'Notificaciones', icono: cilBell },
      { id: 'roles_permisos', etiqueta: 'Roles y Permisos', icono: cilShieldAlt },
      { id: 'auditoria', etiqueta: 'Auditoría', icono: cilHistory },
    ],
  },
]

const TODOS_LOS_ITEMS = SECCIONES_MENU.flatMap((seccion) => seccion.items)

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

const leer_tema_inicial = () => {
  try {
    const guardado = localStorage.getItem(CLAVE_TEMA_STORAGE)
    return guardado === 'dark' ? 'dark' : 'light'
  } catch {
    return 'light'
  }
}

const POPPER_CONFINADO = {
  modifiers: [
    {
      name: 'preventOverflow',
      options: { padding: 12 },
    },
  ],
}

const Admin_layout = ({
  children,
  modulo_inicial = 'panel',
  on_cambiar_modulo,
}) => {
  const navigate = useNavigate()
  const [sidebar_colapsado, set_sidebar_colapsado] = useState(false)
  const [drawer_movil_abierto, set_drawer_movil_abierto] = useState(false)
  const [modulo_activo_id, set_modulo_activo_id] = useState(modulo_inicial)
  const [tema, set_tema] = useState(leer_tema_inicial)

  const usuario_sesion = useMemo(() => leer_usuario_sesion(), [])

  const nombre_mostrar = useMemo(() => {
    if (!usuario_sesion) return 'Usuario Fundacite'
    const nombre_completo = [usuario_sesion.primer_nombre, usuario_sesion.primer_apellido]
      .filter(Boolean)
      .join(' ')
      .trim()
    if (nombre_completo) return nombre_completo
    if (usuario_sesion.cedula) return `C.I. ${usuario_sesion.cedula}`
    return 'Usuario Fundacite'
  }, [usuario_sesion])

  const rol_mostrar = useMemo(
    () => formatear_rol(usuario_sesion?.rol),
    [usuario_sesion],
  )

  const modulo_actual = useMemo(
    () => TODOS_LOS_ITEMS.find((item) => item.id === modulo_activo_id) || TODOS_LOS_ITEMS[0],
    [modulo_activo_id],
  )

  useEffect(() => {
    document.body.setAttribute('data-admin_tema', tema)
    try {
      localStorage.setItem(CLAVE_TEMA_STORAGE, tema)
    } catch {
      // Ignorar errores de almacenamiento privado
    }
    return () => {
      document.body.removeAttribute('data-admin_tema')
    }
  }, [tema])

  useEffect(() => {
    if (!drawer_movil_abierto) return undefined

    const manejar_escape = (e) => {
      if (e.key === 'Escape') {
        set_drawer_movil_abierto(false)
      }
    }

    const media_desktop = window.matchMedia('(min-width: 992px)')
    const manejar_cambio_pantalla = (e) => {
      if (e.matches) {
        set_drawer_movil_abierto(false)
      }
    }

    const overflow_previo = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', manejar_escape)
    media_desktop.addEventListener('change', manejar_cambio_pantalla)

    return () => {
      document.body.style.overflow = overflow_previo
      window.removeEventListener('keydown', manejar_escape)
      media_desktop.removeEventListener('change', manejar_cambio_pantalla)
    }
  }, [drawer_movil_abierto])

  const alternar_sidebar_desktop = () => {
    set_sidebar_colapsado((prev) => !prev)
  }

  const alternar_drawer_movil = () => {
    set_drawer_movil_abierto((prev) => !prev)
  }

  const alternar_tema = () => {
    set_tema((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  const seleccionar_modulo = (item) => {
    set_modulo_activo_id(item.id)
    set_drawer_movil_abierto(false)
    on_cambiar_modulo?.(item)
  }

  const cerrar_sesion = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    set_drawer_movil_abierto(false)
    navigate('/login', { replace: true })
  }

  const ir_al_inicio_publico = () => {
    set_drawer_movil_abierto(false)
    navigate('/inicio')
  }

  const contenido_render =
    typeof children === 'function' ? children(modulo_actual) : children

  return (
    <div
      className={`admin_layout ${sidebar_colapsado ? 'admin_layout--colapsado' : ''} ${
        drawer_movil_abierto ? 'admin_layout--drawer_abierto' : ''
      }`}
      data-theme={tema}
    >
      <div
        className={`admin_backdrop ${drawer_movil_abierto ? 'admin_backdrop--visible' : ''}`}
        onClick={() => set_drawer_movil_abierto(false)}
        aria-hidden="true"
      />

      <aside className="admin_sidebar" aria-label="Menú lateral">
        <div className="admin_sidebar_header">
          <button
            type="button"
            className="admin_sidebar_brand_btn"
            onClick={() => seleccionar_modulo(TODOS_LOS_ITEMS[0])}
            title="FUNDACITE Táchira"
          >
            <span className="admin_sidebar_logo_full">
              <CImage
                src={logo_fundacite}
                alt="Logo oficial FUNDACITE Táchira"
                className="admin_sidebar_logo"
              />
            </span>
            <span className="admin_sidebar_isotipo" aria-hidden="true">
              <CImage
                src={logo_fundacite}
                alt=""
                className="admin_sidebar_isotipo_img"
              />
            </span>
          </button>

          <CButton
            type="button"
            className="admin_sidebar_close_btn d-lg-none"
            onClick={() => set_drawer_movil_abierto(false)}
            aria-label="Cerrar menú lateral"
          >
            <CIcon icon={cilX} size="sm" />
          </CButton>
        </div>

        <nav className="admin_sidebar_nav" aria-label="Módulos del panel">
          {SECCIONES_MENU.map((seccion) => (
            <div key={seccion.titulo} className="admin_nav_grupo">
              <span className="admin_nav_grupo_titulo">{seccion.titulo}</span>
              <ul className="admin_nav_lista">
                {seccion.items.map((item) => {
                  const es_activo = item.id === modulo_actual.id
                  return (
                    <li key={item.id} className="admin_nav_item">
                      <button
                        type="button"
                        className={`admin_nav_btn ${es_activo ? 'admin_nav_btn--activo' : ''}`}
                        onClick={() => seleccionar_modulo(item)}
                        aria-current={es_activo ? 'page' : undefined}
                        title={sidebar_colapsado ? item.etiqueta : undefined}
                      >
                        {es_activo && (
                          <span className="admin_nav_fondo_activo" aria-hidden="true" />
                        )}
                        <span className="admin_nav_icono_wrap" aria-hidden="true">
                          <CIcon icon={item.icono} className="admin_nav_icono" />
                        </span>
                        <span className="admin_nav_texto">{item.etiqueta}</span>
                        {es_activo ? (
                          <span className="admin_nav_punto_activo" aria-hidden="true" />
                        ) : item.indicador ? (
                          <span className="admin_nav_badge_sutil" aria-hidden="true" />
                        ) : null}
                      </button>
                    </li>
                  )
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="admin_sidebar_footer">
          <button
            type="button"
            className="admin_sidebar_collapse_btn d-none d-lg-inline-flex"
            onClick={alternar_sidebar_desktop}
            aria-label={sidebar_colapsado ? 'Expandir menú lateral' : 'Colapsar menú lateral'}
            title={sidebar_colapsado ? 'Expandir menú' : 'Colapsar menú'}
          >
            <CIcon
              icon={sidebar_colapsado ? cilChevronRight : cilChevronLeft}
              size="sm"
            />
            <span className="admin_sidebar_collapse_texto">Contraer menú</span>
          </button>
        </div>
      </aside>

      <div className="admin_workspace">
        <CHeader position="sticky" className="admin_header border-0">
          <div className="admin_header_inner">
            <div className="admin_header_izq">
              <CButton
                type="button"
                className="admin_icon_btn d-none d-lg-inline-flex"
                onClick={alternar_sidebar_desktop}
                aria-label={sidebar_colapsado ? 'Expandir barra lateral' : 'Contraer barra lateral'}
                title={sidebar_colapsado ? 'Expandir barra lateral' : 'Contraer barra lateral'}
              >
                <CIcon icon={cilMenu} size="lg" />
              </CButton>

              <CButton
                type="button"
                className="admin_icon_btn d-lg-none"
                onClick={alternar_drawer_movil}
                aria-label="Abrir menú lateral"
                aria-expanded={drawer_movil_abierto}
              >
                <CIcon icon={cilMenu} size="lg" />
              </CButton>

              <div className="admin_header_titulo_wrap">
                <h1 className="admin_header_titulo">{modulo_actual.etiqueta}</h1>
              </div>
            </div>

            <div className="admin_header_der">
              <CButton
                type="button"
                className="admin_icon_btn admin_tema_btn"
                onClick={alternar_tema}
                aria-label={tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
                title={tema === 'dark' ? 'Modo claro' : 'Modo oscuro'}
              >
                <CIcon icon={tema === 'dark' ? cilSun : cilMoon} size="lg" />
              </CButton>

              <CDropdown
                alignment="end"
                popperConfig={POPPER_CONFINADO}
                className="admin_dropdown"
              >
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
                  <div className="admin_notif_vacio">
                    <span className="admin_notif_vacio_icono" aria-hidden="true">
                      <CIcon icon={cilBell} size="lg" />
                    </span>
                    <p className="admin_notif_vacio_titulo">Sin notificaciones nuevas</p>
                    <p className="admin_notif_vacio_texto">
                      Aquí aparecerán los avisos de inscripciones, cursos y certificados.
                    </p>
                  </div>
                </CDropdownMenu>
              </CDropdown>

              <CDropdown
                alignment="end"
                popperConfig={POPPER_CONFINADO}
                className="admin_dropdown"
              >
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
                  <div className="admin_perfil_resumen">
                    <span className="admin_avatar_icono admin_avatar_icono--sm" aria-hidden="true">
                      <CIcon icon={cilUser} />
                    </span>
                    <div className="admin_perfil_resumen_datos">
                      <span className="admin_perfil_resumen_nombre">{nombre_mostrar}</span>
                      <CBadge className="admin_badge_verde">{rol_mostrar}</CBadge>
                    </div>
                  </div>

                  <CDropdownDivider className="admin_dropdown_divider" />

                  <CDropdownItem
                    as="button"
                    type="button"
                    className="admin_dropdown_item"
                    onClick={ir_al_inicio_publico}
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
            </div>
          </div>
        </CHeader>

        <main className="admin_content">
          <div className="admin_content_inner">{contenido_render}</div>
        </main>

        <CFooter className="admin_footer border-0">
          <div className="admin_footer_inner">
            <span className="admin_footer_izq">
              © 2026 <strong>FUNDACITE Táchira</strong>
            </span>
            <span className="admin_footer_der">
              <span className="admin_footer_estado" aria-hidden="true" />
              Plataforma de Cursos y Talleres
            </span>
          </div>
        </CFooter>
      </div>
    </div>
  )
}

Admin_layout.propTypes = {
  children: PropTypes.oneOfType([PropTypes.node, PropTypes.func]),
  modulo_inicial: PropTypes.string,
  on_cambiar_modulo: PropTypes.func,
}

export default Admin_layout
