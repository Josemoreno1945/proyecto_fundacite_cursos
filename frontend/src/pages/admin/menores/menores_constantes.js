export const SEXOS = ['femenino', 'masculino', 'otro']

export const GRADOS_ESCOLARES = [
  'Preescolar',
  '1er_Grado',
  '2do_Grado',
  '3er_Grado',
  '4to_Grado',
  '5to_Grado',
  '6to_Grado',
  '1er_Año',
  '2do_Año',
  '3er_Año',
  '4to_Año',
  '5to_Año',
  '6to_Año',
  'No_Escolarizado',
]

export const ROLES_REPRESENTANTE = [
  'superadmin',
  'administrador',
  'representante',
  'representante_institucional',
]

export const OPCIONES_FILTRO_MENORES = [
  {
    value: 'nombre',
    label: 'Nombre / Apellido',
    placeholder: 'Buscar menor por nombre o apellido...',
  },
  {
    value: 'cedula',
    label: 'Cédula',
    placeholder: 'Buscar menor por número de cédula...',
  },
]

export const OPCIONES_ESTADO_LISTA = [
  { value: 'todos', label: 'Todos' },
  { value: 'activo', label: 'Activo' },
  { value: 'inactivo', label: 'Inactivo' },
]

export const ESTADO_INICIAL_REGISTRO = {
  primer_nombre: '',
  primer_apellido: '',
  cedula: '',
  fecha_nacimiento: '',
  sexo: '',
  grado_escolar: '',
  representante_id: '',
  institucion_id: '',
  estado: 'activo',
}

export const formatear_etiqueta = (valor) => {
  if (!valor || typeof valor !== 'string') return 'No especificado'
  return valor
    .split('_')
    .map((palabra) => palabra.charAt(0).toUpperCase() + palabra.slice(1))
    .join(' ')
}

export const formatear_grado = (grado) => {
  if (!grado || typeof grado !== 'string') return 'Sin grado'
  return grado.replace(/_/g, ' ')
}

export const obtener_nombre_completo = (registro) => {
  if (!registro) return ''
  return [registro.primer_nombre, registro.primer_apellido].filter(Boolean).join(' ').trim()
}

export const obtener_fecha_hoy_iso = () => {
  const ahora = new Date()
  const anio = ahora.getFullYear()
  const mes = String(ahora.getMonth() + 1).padStart(2, '0')
  const dia = String(ahora.getDate()).padStart(2, '0')
  return `${anio}-${mes}-${dia}`
}

export const calcular_edad = (fecha_iso) => {
  if (!fecha_iso || typeof fecha_iso !== 'string') return null
  const partes = fecha_iso.slice(0, 10).split('-').map(Number)
  if (partes.length !== 3 || partes.some((n) => Number.isNaN(n))) return null
  const [anio, mes, dia] = partes
  const hoy = new Date()
  let edad = hoy.getFullYear() - anio
  const mes_actual = hoy.getMonth() + 1
  const dia_actual = hoy.getDate()
  if (mes_actual < mes || (mes_actual === mes && dia_actual < dia)) {
    edad -= 1
  }
  return edad >= 0 ? edad : null
}

export const formatear_fecha_nacimiento = (fecha_iso) => {
  if (!fecha_iso) return 'No registrada'
  const solo_fecha = String(fecha_iso).slice(0, 10)
  const partes = solo_fecha.split('-').map(Number)
  if (partes.length !== 3 || partes.some((n) => Number.isNaN(n))) return solo_fecha
  const fecha = new Date(partes[0], partes[1] - 1, partes[2])
  return new Intl.DateTimeFormat('es-VE', { dateStyle: 'medium' }).format(fecha)
}

export const formatear_fecha_hora = (fecha_iso) => {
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
