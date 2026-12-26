export const errores_frontend = {
  sin_conexion: 'No se pudo conectar con el servidor',
  error_inesperado: 'Ocurrió un error inesperado. Intenta nuevamente.',
  contrasenas_no_coinciden: 'Las contraseñas no coinciden',
  acceso_denegado: 'No tienes permiso para acceder a esta sección',
  modulo_no_disponible: 'Este módulo aún no está disponible',
  inscripcion_seleccionar_menor: 'Selecciona un menor para inscribirlo',
  inscripcion_cedula_requerida: 'Ingresa la cédula de la persona a inscribir',
  inscripcion_sin_menores: 'No tienes menores activos registrados para inscribir',
  inscripcion_menores_inscritos: 'Todos tus menores ya están inscritos en este curso/taller',
  inscripcion_ya_inscrito: 'Ya estás inscrito en este curso/taller',
  inscripciones_vacias: 'Aún no tienes inscripciones en cursos/talleres',
  inscritos_vacios: 'Este curso/taller aún no tiene inscritos',
  inscritos_sin_resultados: 'No se encontraron inscritos con los criterios seleccionados',
}

export const obtener_mensaje_error = (err) => {
  if (typeof err === 'string' && err.trim()) {
    return err.trim()
  }

  if (Array.isArray(err)) {
    const mensajes = err.filter((item) => typeof item === 'string' && item.trim())
    if (mensajes.length > 0) {
      return mensajes.length === 1 ? mensajes[0] : mensajes
    }
  }

  if (!err?.response) {
    return errores_frontend.sin_conexion
  }

  const { errors, error, message } = err.response.data || {}

  if (Array.isArray(errors) && errors.length > 0) {
    const mensajes = errors
      .map((issue) => (typeof issue === 'string' ? issue : issue?.message))
      .filter((msg) => typeof msg === 'string' && msg.trim())

    if (mensajes.length > 0) {
      return mensajes.length === 1 ? mensajes[0] : mensajes
    }
  }

  return error || message || errores_frontend.error_inesperado
}

export const obtener_mensaje_error_texto = (err) => {
  const mensaje = obtener_mensaje_error(err)
  return Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
}

export const obtener_mensaje_exito = (respuesta) => {
  if (typeof respuesta === 'string') {
    return respuesta.trim()
  }
  return respuesta?.data?.message || respuesta?.message || ''
}

export const notificacion_error = (err) => ({
  tipo: 'error',
  mensaje: obtener_mensaje_error(err),
})

export const notificacion_exito = (respuesta) => ({
  tipo: 'exito',
  mensaje: obtener_mensaje_exito(respuesta),
})
