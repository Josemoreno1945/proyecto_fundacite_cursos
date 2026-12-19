import {
  cilBadge,
  cilBell,
  cilBook,
  cilCalendar,
  cilCheckCircle,
  cilChild,
  cilClipboard,
  cilHistory,
  cilInstitution,
  cilMap,
  cilPeople,
  cilShieldAlt,
  cilSpeedometer,
} from '@coreui/icons'

// Menú del panel administrativo. Cada item apunta a una ruta real (/panel/...).
export const SECCIONES_MENU = [
  {
    titulo: 'Principal',
    items: [{ id: 'panel', etiqueta: 'Panel principal', ruta: '/panel', icono: cilSpeedometer }],
  },
  {
    titulo: 'Gestión Académica',
    items: [
      { id: 'cursos_talleres', etiqueta: 'Cursos y Talleres', ruta: '/panel/cursos_talleres', icono: cilBook },
      { id: 'clases', etiqueta: 'Clases y Horarios', ruta: '/panel/clases', icono: cilCalendar },
      { id: 'inscripciones', etiqueta: 'Inscripciones', ruta: '/panel/inscripciones', icono: cilClipboard, indicador: true },
      { id: 'asistencias', etiqueta: 'Asistencias', ruta: '/panel/asistencias', icono: cilCheckCircle },
      { id: 'certificados', etiqueta: 'Certificados', ruta: '/panel/certificados', icono: cilBadge },
    ],
  },
  {
    titulo: 'Comunidad',
    items: [
      { id: 'usuarios', etiqueta: 'Usuarios', ruta: '/panel/usuarios', icono: cilPeople },
      { id: 'menores', etiqueta: 'Menores', ruta: '/panel/menores', icono: cilChild },
      { id: 'instituciones', etiqueta: 'Instituciones', ruta: '/panel/instituciones', icono: cilInstitution },
      { id: 'geografia', etiqueta: 'Geografía', ruta: '/panel/geografia', icono: cilMap },
    ],
  },
  {
    titulo: 'Sistema',
    items: [
      { id: 'notificaciones', etiqueta: 'Notificaciones', ruta: '/panel/notificaciones', icono: cilBell },
      { id: 'roles_permisos', etiqueta: 'Roles y Permisos', ruta: '/panel/roles_permisos', icono: cilShieldAlt },
      { id: 'auditoria', etiqueta: 'Auditoría', ruta: '/panel/auditoria', icono: cilHistory },
    ],
  },
]

export const TODOS_LOS_ITEMS = SECCIONES_MENU.flatMap((seccion) => seccion.items)

export const buscar_item_por_ruta = (pathname) =>
  TODOS_LOS_ITEMS.find((item) => item.ruta === pathname) || TODOS_LOS_ITEMS[0]
