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
    return 'No se pudo conectar con el servidor'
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

  return error || message || ''
}

export const obtener_mensaje_exito = (respuesta) => {
  if (typeof respuesta === 'string') {
    return respuesta.trim()
  }
  return respuesta?.data?.message || respuesta?.message || ''
}
