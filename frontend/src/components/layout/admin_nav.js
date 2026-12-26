import { CNavGroup, CNavItem, CNavTitle } from '@coreui/react'
import {
  cilBadge,
  cilBell,
  cilBook,
  cilChild,
  cilHistory,
  cilInstitution,
  cilMap,
  cilPeople,
  cilShieldAlt,
  cilSpeedometer,
} from '@coreui/icons'

// Roles reales del sistema (enum nombre_rol en BDD.sql)
export const ROLES_ADMIN = ['superadmin', 'administrador']
export const ROLES_USUARIO_NORMAL = ['participante', 'representante', 'representante_institucional']

// Items reutilizables (cada item apunta a una ruta real /panel/...)
const item_panel = {
  component: CNavItem,
  name: 'Panel principal',
  to: '/panel',
  icono: cilSpeedometer,
}

const item_cursos_talleres = {
  component: CNavItem,
  name: 'Cursos/Talleres',
  to: '/panel/cursos_talleres',
  icono: cilBook,
}

const nav_admin = [
  { component: CNavTitle, name: 'Principal' },
  item_panel,
  { component: CNavTitle, name: 'Gestión Académica' },
  item_cursos_talleres,
  { component: CNavItem, name: 'Certificados', to: '/panel/certificados', icono: cilBadge },
  { component: CNavTitle, name: 'Comunidad' },
  { component: CNavItem, name: 'Usuarios', to: '/panel/usuarios', icono: cilPeople },
  { component: CNavItem, name: 'Menores', to: '/panel/menores', icono: cilChild },
  { component: CNavItem, name: 'Instituciones', to: '/panel/instituciones', icono: cilInstitution },
  { component: CNavItem, name: 'Geografía', to: '/panel/geografia', icono: cilMap },
  { component: CNavTitle, name: 'Sistema' },
  { component: CNavItem, name: 'Notificaciones', to: '/panel/notificaciones', icono: cilBell },
  { component: CNavItem, name: 'Roles y Permisos', to: '/panel/roles_permisos', icono: cilShieldAlt },
  { component: CNavItem, name: 'Auditoría', to: '/panel/auditoria', icono: cilHistory },
]

const nav_facilitador = [
  { component: CNavTitle, name: 'Principal' },
  item_panel,
  { component: CNavTitle, name: 'Gestión Académica' },
  item_cursos_talleres,
]

const nav_usuario_normal = [
  { component: CNavTitle, name: 'Principal' },
  item_panel,
  { component: CNavTitle, name: 'Gestión Académica' },
  item_cursos_talleres,
]

// Devuelve el menú del sidebar según el rol autenticado
const _nav = (rol) => {
  if (ROLES_ADMIN.includes(rol)) return nav_admin
  if (rol === 'facilitador') return nav_facilitador
  if (ROLES_USUARIO_NORMAL.includes(rol)) return nav_usuario_normal
  return [{ component: CNavTitle, name: 'Principal' }, item_panel]
}

// Aplana el menú (grupos incluidos) dejando solo los items con ruta
export const obtener_items_nav = (rol) =>
  _nav(rol).flatMap((item) => {
    if (item.component === CNavGroup) return item.items
    if (item.component === CNavItem) return [item]
    return []
  })

export const es_ruta_permitida = (rol, pathname) => {
  if (pathname === '/panel') return true
  return obtener_items_nav(rol).some(
    (item) => pathname === item.to || pathname.startsWith(`${item.to}/`),
  )
}

export const buscar_item_por_ruta = (pathname, rol) => {
  const items = obtener_items_nav(rol)
  return items.find((item) => item.to === pathname) || items[0]
}

export default _nav
