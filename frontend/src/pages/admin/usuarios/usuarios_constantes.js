export const PASOS_REGISTRO_USUARIO = [
  { numero: 1, etiqueta: 'Datos' },
  { numero: 2, etiqueta: 'Contacto' },
  { numero: 3, etiqueta: 'Rol' },
  { numero: 4, etiqueta: 'Clave' },
]

export const SEXOS = ['femenino', 'masculino', 'otro']

export const NIVELES_INSTRUCCION = [
  'primaria',
  'bachiller',
  'tsu',
  'universitario',
  'postgrado',
  'otro',
]

export const ROLES_CON_INSTITUCION = ['representante_institucional', 'facilitador']

export const OPCIONES_FILTRO_USUARIOS = [
  {
    value: 'cedula',
    label: 'Cédula',
    placeholder: 'Buscar por número de cédula...',
  },
  {
    value: 'nombre',
    label: 'Nombre / Apellido',
    placeholder: 'Buscar por nombre o apellido...',
  },
  {
    value: 'correo',
    label: 'Correo',
    placeholder: 'Buscar por correo electrónico...',
  },
  {
    value: 'rol',
    label: 'Rol',
    placeholder: 'Buscar por rol (ej: participante, facilitador)...',
  },
]

export const OPCIONES_ESTADO_LISTA = [
  { value: 'todos', label: 'Todos' },
  { value: 'activo', label: 'Activo' },
  { value: 'inactivo', label: 'Inactivo' },
]

export const OPCIONES_POR_PAGINA = [5, 10, 20, 50]

export const ESTADO_INICIAL_REGISTRO = {
  primer_nombre: '',
  primer_apellido: '',
  cedula: '',
  sexo: '',
  nivel_instruccion: '',
  correo: '',
  telefono: '',
  rol_id: '',
  profesion_id: '',
  institucion_id: '',
  estado: 'activo',
  contrasena: '',
  confirmar_contrasena: '',
}

export const formatear_etiqueta = (valor) => {
  if (!valor || typeof valor !== 'string') return 'No especificado'
  if (valor === 'tsu') return 'TSU'
  return valor
    .split('_')
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
}

export const formatear_rol = (rol) => {
  if (!rol || typeof rol !== 'string') return 'Sin rol'
  return formatear_etiqueta(rol)
}

export const obtener_nombre_completo = (usuario) => {
  if (!usuario) return ''
  return [usuario.primer_nombre, usuario.primer_apellido].filter(Boolean).join(' ').trim()
}

export const formatear_fecha = (fecha_iso) => {
  if (!fecha_iso) return 'Sin registros'
  const fecha = new Date(fecha_iso)
  if (Number.isNaN(fecha.getTime())) return 'Sin registros'
  return new Intl.DateTimeFormat('es-VE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(fecha)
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

export const es_rol_con_institucion = (nombre_rol) =>
  Boolean(nombre_rol && ROLES_CON_INSTITUCION.includes(nombre_rol))

export const obtener_clase_badge_rol = (rol) => {
  switch (rol) {
    case 'superadmin':
      return 'usuarios_badge_rol--superadmin'
    case 'administrador':
      return 'usuarios_badge_rol--administrador'
    case 'facilitador':
      return 'usuarios_badge_rol--facilitador'
    case 'representante':
    case 'representante_institucional':
      return 'usuarios_badge_rol--representante'
    default:
      return 'usuarios_badge_rol--participante'
  }
}
