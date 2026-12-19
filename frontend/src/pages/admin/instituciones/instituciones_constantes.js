export const TIPOS_INSTITUCION = [
  { value: 'escuela', label: 'Escuela' },
  { value: 'liceo', label: 'Liceo' },
  { value: 'universidad', label: 'Universidad' },
  { value: 'sede_propia', label: 'Sede propia' },
  { value: 'otro', label: 'Otro' },
]

export const OPCIONES_TIPO_FILTRO = [
  { value: 'todos', label: 'Todos' },
  ...TIPOS_INSTITUCION,
]

export const OPCIONES_ESTADO_LISTA = [
  { value: 'todos', label: 'Todos' },
  { value: 'activo', label: 'Activo' },
  { value: 'inactivo', label: 'Inactivo' },
]

export const ESTADO_INICIAL_REGISTRO = {
  nombre: '',
  tipo: '',
  estado_geografico_id: '',
  municipio_id: '',
  parroquia_id: '',
  direccion: '',
  estado: 'activo',
}

export const formatear_tipo_institucion = (tipo) => {
  if (!tipo || typeof tipo !== 'string') return 'Sin tipo'
  const encontrado = TIPOS_INSTITUCION.find((item) => item.value === tipo)
  if (encontrado) return encontrado.label
  return tipo
    .split('_')
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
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

export const obtener_clase_badge_tipo = (tipo) => {
  switch (tipo) {
    case 'sede_propia':
      return 'instituciones_badge_tipo--sede_propia'
    case 'universidad':
      return 'instituciones_badge_tipo--universidad'
    case 'liceo':
      return 'instituciones_badge_tipo--liceo'
    case 'escuela':
      return 'instituciones_badge_tipo--escuela'
    default:
      return 'instituciones_badge_tipo--otro'
  }
}
