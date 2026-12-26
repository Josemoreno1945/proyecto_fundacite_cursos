import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { errores_frontend, notificacion_error } from '../../utils/errores.js'
import { leer_usuario_sesion } from '../../utils/sesion.js'
import { es_ruta_permitida } from './admin_nav.js'

// Protege las rutas /panel/* según el menú del rol autenticado
const Ruta_protegida = () => {
  const location = useLocation()
  const usuario_sesion = leer_usuario_sesion()

  if (!es_ruta_permitida(usuario_sesion?.rol, location.pathname)) {
    return (
      <Navigate
        to="/panel"
        replace
        state={{ notificacion: notificacion_error(errores_frontend.acceso_denegado) }}
      />
    )
  }

  return <Outlet />
}

export default Ruta_protegida
