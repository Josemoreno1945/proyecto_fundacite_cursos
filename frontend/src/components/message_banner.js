import { useEffect } from 'react'
import PropTypes from 'prop-types'
import { CAlert } from '@coreui/react'
import './css/message_banner.css'

const Message_banner = ({ mensaje, tipo = 'error', duracion = 4000, on_cerrar }) => {
  const tiene_mensaje = Array.isArray(mensaje) ? mensaje.length > 0 : Boolean(mensaje)
  const es_exito = tipo === 'exito'

  useEffect(() => {
    if (!tiene_mensaje) return

    const timer = setTimeout(() => {
      on_cerrar()
    }, duracion)

    return () => clearTimeout(timer)
  }, [tiene_mensaje, mensaje, tipo, duracion, on_cerrar])

  if (!tiene_mensaje) return null

  const clave_animacion = Array.isArray(mensaje) ? mensaje.join('|') : mensaje

  return (
    <CAlert
      color={es_exito ? 'success' : 'danger'}
      dismissible
      transition={false}
      visible={tiene_mensaje}
      onClose={on_cerrar}
      ariaCloseLabel="Cerrar notificación"
      className={`message_banner message_banner--${tipo}`}
    >
      {Array.isArray(mensaje) ? (
        <ul className="message_banner_texto message_banner_lista">
          {mensaje.map((msg, idx) => (
            <li key={idx}>{msg}</li>
          ))}
        </ul>
      ) : (
        <span className="message_banner_texto">{mensaje}</span>
      )}

      {/* Barra de progreso */}
      <span
        key={`${clave_animacion}-${tipo}`}
        className="message_banner_barra"
        style={{ animationDuration: `${duracion}ms` }}
      />
    </CAlert>
  )
}

Message_banner.propTypes = {
  mensaje: PropTypes.oneOfType([
    PropTypes.string,
    PropTypes.arrayOf(PropTypes.string),
  ]),
  tipo: PropTypes.oneOf(['error', 'exito']),
  duracion: PropTypes.number,
  on_cerrar: PropTypes.func.isRequired,
}

export default Message_banner
