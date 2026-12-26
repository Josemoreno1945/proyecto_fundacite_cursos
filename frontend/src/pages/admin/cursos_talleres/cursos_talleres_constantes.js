export const AREAS_CURSO_TALLER = [
  { value: 'matematicas', label: 'Matemáticas' },
  { value: 'fisica', label: 'Física' },
  { value: 'inteligencia_artificial', label: 'Inteligencia Artificial' },
  { value: 'robotica', label: 'Robótica' },
  { value: 'programacion', label: 'Programación' },
  { value: 'electronica', label: 'Electrónica' },
  { value: 'alfabetizacion_tecnologica', label: 'Alfabetización Tecnológica' },
  { value: 'telecomunicaciones', label: 'Telecomunicaciones' },
  { value: 'agroecologia', label: 'Agroecología' },
  { value: 'ciencias_naturales', label: 'Ciencias Naturales' },
  { value: 'diseno_multimedia', label: 'Diseño Multimedia' },
  { value: 'otro', label: 'Otro' },
]

export const AUDIENCIAS_CURSO_TALLER = [
  { value: 'adultos', label: 'Adultos' },
  { value: 'ninos', label: 'Niños' },
]

export const ESTADOS_CURSO_TALLER = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'rechazado', label: 'Rechazado' },
  { value: 'inactivo', label: 'Inactivo' },
  { value: 'en_curso', label: 'En curso' },
  { value: 'culminado', label: 'Culminado' },
  { value: 'cancelado', label: 'Cancelado' },
]

export const ESTADOS_CLASE = [
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'en_curso', label: 'En curso' },
  { value: 'culminada', label: 'Culminada' },
  { value: 'cancelada', label: 'Cancelada' },
]

export const MODALIDADES_CLASE = [
  { value: 'presencial', label: 'Presencial' },
  { value: 'virtual', label: 'Virtual' },
]

export const TRANSICIONES_CURSO_TALLER = {
  pendiente: ['aprobado', 'rechazado'],
  aprobado: ['inactivo', 'en_curso', 'cancelado'],
  inactivo: ['pendiente', 'aprobado', 'cancelado'],
  en_curso: ['culminado', 'cancelado'],
  culminado: [],
  rechazado: [],
  cancelado: [],
}

export const TRANSICIONES_CLASE = {
  pendiente: ['en_curso', 'cancelada'],
  en_curso: ['culminada', 'cancelada'],
  culminada: [],
  cancelada: [],
}

export const OPCIONES_ESTADO_LISTA = [
  { value: 'todos', label: 'Todos' },
  { value: 'pendiente', label: 'Pendiente' },
  { value: 'aprobado', label: 'Aprobado' },
  { value: 'en_curso', label: 'En curso' },
  { value: 'inactivo', label: 'Inactivo' },
  { value: 'culminado', label: 'Culminado' },
  { value: 'rechazado', label: 'Rechazado' },
  { value: 'cancelado', label: 'Cancelado' },
]

export const OPCIONES_DIRIGIDO_FILTRO = [
  { value: 'todos', label: 'Todos' },
  ...AUDIENCIAS_CURSO_TALLER,
]

export const ROLES_ADMIN = ['superadmin', 'administrador']

export const ROLES_GESTION_COMPLETA = ['superadmin', 'administrador', 'facilitador']

export const ESTADOS_VISIBLES_PUBLICO = ['aprobado']

export const ESTADO_INICIAL_REGISTRO = {
  nombre: '',
  descripcion: '',
  area: '',
  dirigido_a: '',
  total_horas: '',
  cupos_totales: '',
}

export const ESTADO_INICIAL_CLASE = {
  numero_clase: '',
  titulo: '',
  descripcion: '',
  fecha: '',
  hora_inicio: '',
  hora_fin: '',
  modalidad: 'presencial',
  institucion_id: '',
  enlace_acceso: '',
}

export { leer_usuario_sesion } from '../../../utils/sesion.js'

export const ROLES_REPRESENTANTES = ['representante', 'representante_institucional']

export const ESTADOS_INSCRIPCION = [
  { value: 'confirmado', label: 'Confirmado', color: 'success' },
  { value: 'lista_espera', label: 'Lista de espera', color: 'warning' },
  { value: 'cancelado', label: 'Cancelado', color: 'danger' },
]

export const OPCIONES_FILTRO_INSCRITOS = [
  {
    value: 'cedula',
    label: 'Cédula',
    placeholder: 'Buscar inscrito por número de cédula...',
  },
  {
    value: 'nombre',
    label: 'Nombre / Apellido',
    placeholder: 'Buscar inscrito por nombre o apellido...',
  },
  {
    value: 'inscrito_por',
    label: 'Inscrito por',
    placeholder: 'Buscar por quien realizó la inscripción...',
  },
]

export const OPCIONES_ESTADO_INSCRIPCION_FILTRO = [
  { value: 'todos', label: 'Todos' },
  ...ESTADOS_INSCRIPCION.map(({ value, label }) => ({ value, label })),
]

export const ESTADOS_INSCRIPCION_CANCELABLES = ['confirmado', 'lista_espera']

export const ETIQUETA_INSCRITO_PROPIO = 'Yo'

export const es_rol_representante = (rol) => Boolean(rol && ROLES_REPRESENTANTES.includes(rol))

export const formatear_estado_inscripcion = (estado) => {
  const encontrado = ESTADOS_INSCRIPCION.find((item) => item.value === estado)
  return encontrado ? encontrado.label : estado || 'Sin estado'
}

export const obtener_color_estado_inscripcion = (estado) => {
  const encontrado = ESTADOS_INSCRIPCION.find((item) => item.value === estado)
  return encontrado ? encontrado.color : 'secondary'
}

export const obtener_clase_badge_inscripcion = (estado) => {
  switch (estado) {
    case 'confirmado':
      return 'cursos_talleres_badge_estado--aprobado'
    case 'lista_espera':
      return 'cursos_talleres_badge_estado--pendiente'
    case 'cancelado':
      return 'cursos_talleres_badge_estado--cancelado'
    default:
      return 'cursos_talleres_badge_estado--inactivo'
  }
}

export const es_rol_admin = (rol) => Boolean(rol && ROLES_ADMIN.includes(rol))

export const puede_ver_todos_cursos_talleres = (rol) =>
  Boolean(rol && ROLES_GESTION_COMPLETA.includes(rol))

export const es_rol_gestor_clases = (rol) =>
  Boolean(rol && ROLES_GESTION_COMPLETA.includes(rol))

export const formatear_area = (area) => {
  const encontrada = AREAS_CURSO_TALLER.find((item) => item.value === area)
  return encontrada ? encontrada.label : 'Otro'
}

export const formatear_audiencia = (dirigido_a) => {
  const encontrada = AUDIENCIAS_CURSO_TALLER.find((item) => item.value === dirigido_a)
  return encontrada ? encontrada.label : 'No especificado'
}

export const formatear_estado_curso_taller = (estado) => {
  const encontrado = ESTADOS_CURSO_TALLER.find((item) => item.value === estado)
  return encontrado ? encontrado.label : estado || 'Sin estado'
}

export const formatear_estado_curso_taller_corto = (estado) =>
  formatear_estado_curso_taller(estado)

export const hoy_local_iso = () => {
  const ahora = new Date()
  const anio = ahora.getFullYear()
  const mes = String(ahora.getMonth() + 1).padStart(2, '0')
  const dia = String(ahora.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export const formatear_estado_clase = (estado) => {
  const encontrado = ESTADOS_CLASE.find((item) => item.value === estado)
  return encontrado ? encontrado.label : estado || 'Sin estado'
}

export const formatear_modalidad = (modalidad) => {
  const encontrada = MODALIDADES_CLASE.find((item) => item.value === modalidad)
  return encontrada ? encontrada.label : modalidad || 'No especificada'
}

export const normalizar_fecha_input = (fecha) => {
  if (!fecha) return ''
  return String(fecha).slice(0, 10)
}

export const normalizar_hora_input = (hora) => {
  if (!hora) return ''
  return String(hora).slice(0, 5)
}

export const formatear_fecha_corta = (fecha) => {
  if (!fecha) return 'Sin fecha'
  const iso = String(fecha).slice(0, 10)
  const partes = iso.split('-').map(Number)
  if (partes.length !== 3 || partes.some((n) => Number.isNaN(n))) {
    return iso
  }
  const [anio, mes, dia] = partes
  const fecha_local = new Date(anio, mes - 1, dia)
  if (Number.isNaN(fecha_local.getTime())) return iso
  return new Intl.DateTimeFormat('es-VE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(fecha_local)
}

export const HORA_MIN_CLASE = '08:00'
export const HORA_MAX_CLASE = '18:00'

export const formatear_hora_corta = (hora) => {
  if (!hora) return '--:--'
  const partes = String(hora).slice(0, 5).split(':').map(Number)
  if (partes.length !== 2 || partes.some((n) => Number.isNaN(n))) {
    return String(hora).slice(0, 5)
  }
  const [horas_24, mins_num] = partes
  const mins = String(mins_num).padStart(2, '0')
  const sufijo = horas_24 >= 12 ? 'p. m.' : 'a. m.'
  const horas_12 = horas_24 % 12 === 0 ? 12 : horas_24 % 12
  return `${horas_12}:${mins} ${sufijo}`
}

export const parsear_numero_input = (valor) => {
  if (valor === '' || valor === null || valor === undefined) return undefined
  const numero = Number(valor)
  return Number.isNaN(numero) ? undefined : numero
}

export const es_clase_valida = (clase) => Boolean(clase && clase.estado !== 'cancelada')

export const obtener_siguiente_numero_clase = (clases = []) => {
  if (!Array.isArray(clases) || clases.length === 0) return 1
  const maximo = clases.reduce((acc, clase) => {
    const num = Number(clase?.numero_clase) || 0
    return num > acc ? num : acc
  }, 0)
  return maximo + 1
}

export const calcular_metricas_cupos = (cupos_totales, cupos_disponibles) => {
  const totales = Math.max(0, Number(cupos_totales) || 0)
  const disponibles = Math.max(0, Number(cupos_disponibles) || 0)
  const ocupados = Math.max(0, totales - disponibles)
  const porcentaje_ocupacion = totales > 0 ? Math.min(100, Math.round((ocupados / totales) * 100)) : 0
  return {
    totales,
    disponibles,
    ocupados,
    porcentaje_ocupacion,
  }
}

export const obtener_clase_badge_estado = (estado) => {
  switch (estado) {
    case 'pendiente':
      return 'cursos_talleres_badge_estado--pendiente'
    case 'aprobado':
      return 'cursos_talleres_badge_estado--aprobado'
    case 'en_curso':
      return 'cursos_talleres_badge_estado--en_curso'
    case 'culminado':
      return 'cursos_talleres_badge_estado--culminado'
    case 'inactivo':
      return 'cursos_talleres_badge_estado--inactivo'
    case 'rechazado':
      return 'cursos_talleres_badge_estado--rechazado'
    case 'cancelado':
      return 'cursos_talleres_badge_estado--cancelado'
    default:
      return 'cursos_talleres_badge_estado--inactivo'
  }
}

export const obtener_clase_badge_clase = (estado) => {
  switch (estado) {
    case 'pendiente':
      return 'cursos_talleres_badge_estado--pendiente'
    case 'en_curso':
      return 'cursos_talleres_badge_estado--en_curso'
    case 'culminada':
      return 'cursos_talleres_badge_estado--aprobado'
    case 'cancelada':
      return 'cursos_talleres_badge_estado--cancelado'
    default:
      return 'cursos_talleres_badge_estado--inactivo'
  }
}

export const obtener_clase_badge_audiencia = (dirigido_a) =>
  dirigido_a === 'ninos'
    ? 'cursos_talleres_badge_audiencia--ninos'
    : 'cursos_talleres_badge_audiencia--adultos'
