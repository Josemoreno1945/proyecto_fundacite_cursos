export const obtener_mensaje_error = (
  err,
  mensaje_predeterminado = 'Error al procesar la solicitud',
) => {
  if (!err.response) {
    return 'No se pudo conectar con el servidor'
  }

  const { errors, error } = err.response.data || {}

  if (Array.isArray(errors) && errors.length > 0) {
    const mensajes = errors
      .map((issue) => (typeof issue === 'string' ? issue : issue?.message))
      .filter(Boolean)

    if (mensajes.length > 0) {
      return mensajes.length === 1 ? mensajes[0] : mensajes
    }
  }

  return error || mensaje_predeterminado
}
