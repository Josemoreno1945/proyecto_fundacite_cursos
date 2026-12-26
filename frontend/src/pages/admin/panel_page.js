import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { CBadge, CCard, CCardBody } from '@coreui/react'
import Message_banner from '../../components/message_banner.js'
import { buscar_item_por_ruta } from '../../components/layout/admin_nav.js'
import { leer_usuario_sesion } from '../../utils/sesion.js'

// Contenido de los módulos que aún no tienen página propia.
const Panel_page = () => {
  const location = useLocation()
  const modulo_actual = buscar_item_por_ruta(location.pathname, leer_usuario_sesion()?.rol)
  const [clave_cerrada, set_clave_cerrada] = useState('')

  // Aviso enviado por Ruta_protegida (acceso denegado), asociado a la navegación actual
  const notificacion = clave_cerrada === location.key ? null : location.state?.notificacion

  return (
    <>
      <Message_banner
        mensaje={notificacion?.mensaje}
        tipo={notificacion?.tipo}
        on_cerrar={() => set_clave_cerrada(location.key)}
      />
      <CCard className="admin_shell_card border-0">
        <CCardBody className="admin_shell_card_body">
          <CBadge className="admin_shell_badge">
            <span className="admin_shell_badge_punto" aria-hidden="true" />
            Módulo seleccionado
          </CBadge>
          <h2 className="admin_shell_titulo">{modulo_actual.name}</h2>
          <p className="admin_shell_texto">
            Espacio preparado para integrar el contenido de este módulo.
          </p>
        </CCardBody>
      </CCard>
    </>
  )
}

export default Panel_page
