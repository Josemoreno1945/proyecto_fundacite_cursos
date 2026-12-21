export const ROLES_DEL_SISTEMA = [
  { value: 'superadmin', label: 'Superadmin' },
  { value: 'administrador', label: 'Administrador' },
  { value: 'facilitador', label: 'Facilitador' },
  { value: 'participante', label: 'Participante' },
  { value: 'representante', label: 'Representante' },
  { value: 'representante_institucional', label: 'Representante Institucional' },
]

export const ROLES_PROTEGIDOS = ['superadmin', 'administrador']

export const OPCIONES_ESTADO_LISTA = [
  { value: 'todos', label: 'Todos' },
  { value: 'activo', label: 'Activo' },
  { value: 'inactivo', label: 'Inactivo' },
]

export const formatear_rol = (rol) => {
  if (!rol || typeof rol !== 'string') return 'Sin rol'
  const encontrado = ROLES_DEL_SISTEMA.find((item) => item.value === rol)
  if (encontrado) return encontrado.label
  return rol
    .split('_')
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
}

export const formatear_permiso = (nombre) => {
  if (!nombre || typeof nombre !== 'string') return 'Sin nombre'
  return nombre
    .split('_')
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
}

export const obtener_clase_badge_rol = (rol) => {
  switch (rol) {
    case 'superadmin':
      return 'roles_badge_rol--superadmin'
    case 'administrador':
      return 'roles_badge_rol--administrador'
    case 'facilitador':
      return 'roles_badge_rol--facilitador'
    case 'representante':
    case 'representante_institucional':
      return 'roles_badge_rol--representante'
    default:
      return 'roles_badge_rol--participante'
  }
}

export const leer_usuario_sesion = () => {
  try {
    const raw = localStorage.getItem('usuario')
    if (!raw) return null
    const parsed = JSON.parse(raw)
    return parsed && typeof parsed === 'object' ? parsed : null
  } catch {
    return null
  }
}
